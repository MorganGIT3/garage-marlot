import { create } from "zustand";
import { appel, avecServeur, definirPin, ErreurApi, statutServeur } from "@/lib/api";

const CLE_PIN = "garage-marlot-pin";

export interface StatutServeur {
  pin: boolean;
  anthropic: boolean;
  sms: "twilio" | "brevo" | null;
  entrant: boolean;
}

interface EtatSession {
  pret: boolean;
  deverrouille: boolean;
  statut: StatutServeur | null;
  initialiser(): Promise<void>;
  essayerPin(pin: string): Promise<true | string>;
  verrouiller(): void;
  rafraichirStatut(): Promise<void>;
}

function lirePin(): string {
  try {
    return localStorage.getItem(CLE_PIN) ?? "";
  } catch {
    return "";
  }
}

function ecrirePin(pin: string | null) {
  try {
    if (pin) localStorage.setItem(CLE_PIN, pin);
    else localStorage.removeItem(CLE_PIN);
  } catch {
    // stockage indisponible (navigation privée) : le PIN reste en mémoire
  }
}

export const useSession = create<EtatSession>()((set, get) => ({
  pret: false,
  deverrouille: false,
  statut: null,

  async initialiser() {
    if (!avecServeur) {
      // Mode démo : tout est « connecté ».
      set({ pret: true, deverrouille: true, statut: await statutServeur() });
      return;
    }
    const [statut] = await Promise.all([statutServeur()]);
    set({ statut });
    const pin = lirePin();
    if (pin) {
      definirPin(pin);
      try {
        await appel("/pin");
        set({ pret: true, deverrouille: true });
        return;
      } catch (e) {
        if (e instanceof ErreurApi && e.status === 401) ecrirePin(null);
        else {
          // serveur injoignable : on garde le PIN, l'écran de chargement affichera l'erreur
          set({ pret: true, deverrouille: true });
          return;
        }
      }
    }
    set({ pret: true, deverrouille: false });
  },

  async essayerPin(pin) {
    definirPin(pin);
    try {
      await appel("/pin");
      ecrirePin(pin);
      set({ deverrouille: true });
      if (!get().statut) void get().rafraichirStatut();
      return true;
    } catch (e) {
      if (e instanceof ErreurApi) return e.message;
      return "Vérification impossible.";
    }
  },

  verrouiller() {
    ecrirePin(null);
    definirPin("");
    set({ deverrouille: false });
  },

  async rafraichirStatut() {
    set({ statut: await statutServeur() });
  },
}));
