# Garage Marlot — plan de construction

Application de démo pour un garage indépendant fictif (« Garage Marlot — Réparé juste, payé juste », patron Karim, 3 mécanos).
Téléphone d'abord (vidéos verticales), ordinateur ensuite. Toute l'interface en français.

## Principes non négociables

1. **Jamais de faux résultat IA.** Chaque fonction IA fait un vrai appel à l'API Anthropic via une Edge Function Supabase. Si une clé manque, l'écran affiche « Ajoute ta clé … pour activer » et ne simule rien.
2. **Jamais de fausse offre.** Les offres de pièces viennent uniquement de la recherche web (outil `web_search` de l'API Anthropic). Le serveur rejette toute offre dont le lien n'a pas été vu pendant la recherche. Chaque prix affiche « vu à [heure] sur [site] ».
3. **Jamais de faux « envoyé ».** Un SMS n'est marqué « envoyé » que si Brevo ou Twilio a confirmé. Sans clé SMS : bouton WhatsApp avec le message prêt (et partage avec photo sur téléphone).
4. **Aucune clé API dans le front.** Le front ne connaît que l'URL Supabase et la clé publique. Toutes les données et tous les appels IA passent par l'Edge Function `garage`, qui refuse tout appel sans le code PIN.

## Architecture

```
Front (Vite + React + TS)          Supabase
┌──────────────────────────┐       ┌───────────────────────────────────────────┐
│ Écran PIN                │       │ Edge Function « garage » (Deno)           │
│ Store zustand (mémoire)  │──────▶│  · vérifie le PIN (en-tête x-garage-pin)  │
│ Pages + Framer Motion    │ HTTPS │  · /data : lecture/écriture des tables    │
│ Dictée fr-FR (navigateur)│  SSE  │  · /ia/* : Claude (streaming SSE)         │
│ PDF (react-pdf, à la     │◀──────│  · /sms : Brevo ou Twilio                 │
│ demande)                 │       │  · /public/* : page photo, réservation    │
└──────────────────────────┘       │ Edge Function « sms-entrant » (webhook)   │
                                   │ Postgres (RLS fermé) + Storage « photos » │
                                   └───────────────────────────────────────────┘
```

- **Données** : tables Postgres avec RLS activé et aucune policy publique → seule la fonction (clé service) lit/écrit. Le front charge tout en un appel (`bootstrap`), garde les données en mémoire (interface instantanée pendant le tournage) et écrit en arrière-plan.
- **Mode local** : sans `VITE_SUPABASE_URL`, l'app tourne avec les mêmes données de démo dans le navigateur (pour voir le design tout de suite). Les fonctions IA affichent alors « Connecte Supabase … pour activer ».
- **Générateur de données de démo** unique (`supabase/functions/_shared/demo.ts`, TypeScript pur) utilisé par : le script `npm run seed`, le bouton « Réinitialiser la démo » (Réglages), le mode local. Les dates sont relatives à aujourd'hui → la démo est toujours « fraîche ».

## Modèles et appels IA (Edge Function, SDK `@anthropic-ai/sdk`)

| Fonction | Modèle | Détail |
|---|---|---|
| Carte grise (photo → champs) | `claude-sonnet-5-5` | vision, streaming ligne par ligne → chaque champ se remplit dès qu'il est lu |
| Recherche de pièces | `claude-sonnet-5-5` | `web_search_20260209` + `web_fetch_20260209`, sites consultés relayés en direct, offres rendues via un outil strict `rapporter_offres`, validation des liens côté serveur, photo via `og:image` de la page |
| PV de contrôle technique | `claude-sonnet-5-5` | vision, NDJSON : en-tête PV → défauts → lignes de devis (prix = tarifs du garage) |
| Facture en vocal | `claude-sonnet-5-5` | NDJSON : lignes pièces + main-d'œuvre au tarif du garage, oublis signalés |
| Messages clients, réponses, rappels | `claude-haiku-5-5` | texte court en streaming |

Refus (`stop_reason: "refusal"`) gérés partout ; repli serveur `fallbacks: "default"` activé sur les appels Sonnet.

## Pages (ordre de la navigation)

1. **Pièces d'occasion** (l'app s'ouvre dessus) — carte grise (photo ou plaque) → pièce (voix ou texte) → recherche en direct → offres triées port compris, économie vs neuf → devis neuf / occasion côte à côte → PDF au logo.
2. **Tableau de bord** — bouton « Trouver une pièce » en grand, voitures à l'atelier, CA de la semaine, devis en attente, rappels.
3. **Contrôle technique** — photo du PV → défauts, gravité, date limite de contre-visite → réparations, pièces, main-d'œuvre → devis ligne par ligne.
4. **Atelier** — colonnes Arrivée → Diagnostic → Attente pièce → En réparation → Prête → Rendue, glisser-déposer (doigt et souris). À chaque étape, message IA au client avec photo, envoi auto ou après validation ; conversation façon téléphone ; réponses du client traitées par l'IA ou transmises au patron.
5. **Factures en vocal** — dictée en direct → facture → oublis signalés → PDF.
6. **Rappels** — révision / CT selon l'historique et la règle du garage → l'IA écrit, le patron valide → SMS avec lien de réservation et STOP.
7. **Agenda** — rendez-vous de la semaine (dont ceux pris via le lien SMS).
8. **Clients et véhicules** — fiches, voitures, historique.
9. **Réglages** — taux horaire, marge pièces, mentions du devis, modèles de messages, règles de rappel, état des clés, documents SPÉCIMEN, réinitialisation de la démo.

Pages publiques (sans PIN, jeton aléatoire) : `/v/:jeton` (photo + message envoyé au client), `/r/:jeton` (réservation depuis un rappel).

## Design

Mode sombre « atelier haut de gamme » : fond `#0E1013`, cartes `#171A20`, bordures `#262A33`, accent `#3B82F6`, vert `#22C55E` (Prête), ambre `#F59E0B` (Attente pièce). Inter, chiffres en `tabular-nums`, cartes arrondies, lueur sur l'accent. Plaques au style français (bandeau bleu F + département). Voitures dessinées en SVG à leur couleur. Navigation à gauche, tiroir sur téléphone.

Animations Framer Motion 150–400 ms, `MotionConfig reducedMotion="user"` : transitions de page, cascades, compteurs, champs qui se remplissent, sites qui défilent, offres qui tombent avec ressort, glisser-déposer avec ressort et lueur, bulles de conversation, bordure qui scintille pendant que l'IA travaille, coche animée.

## Ordre de construction

1. Design system + navigation + écran PIN
2. Schéma Supabase + générateur de données de démo + seed
3. Edge Functions (PIN, données, IA, SMS, webhook, pages publiques)
4. Pièces d'occasion (carte grise → devis PDF)
5. Contrôle technique
6. Atelier
7. Factures en vocal
8. Rappels + réservation
9. Tableau de bord, Agenda, Clients, Réglages
10. Finitions animations, vérification téléphone (375 px) et ordinateur
11. README + déploiement (Vercel ou Netlify, HTTPS pour micro et caméra)

Après chaque page : `npm run build` sans erreur + contrôle visuel téléphone/ordinateur dans le navigateur intégré.
