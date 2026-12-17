import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { Dialog } from "radix-ui";
import { Lock, Menu, PackageSearch, X } from "lucide-react";
import { Logo, LogoTuile } from "@/components/marque/Logo";
import { useDonnees } from "@/store/donnees";
import { useSession } from "@/store/session";
import { avecServeur } from "@/lib/api";
import { calculerEcheances, rappelAFaire } from "@/lib/rappels";
import { cn } from "@/lib/utils";
import { NAVIGATION } from "./navigation";

function useBadges(): Record<string, number> {
  const atelier = useDonnees((s) => s.atelier);
  const messages = useDonnees((s) => s.messages);
  const vehicules = useDonnees((s) => s.vehicules);
  const clients = useDonnees((s) => s.clients);
  const rappels = useDonnees((s) => s.rappels);
  const reglages = useDonnees((s) => s.reglages);
  return useMemo(() => {
    const aValider = messages.filter((m) => m.statut === "a_valider" || m.statut === "transfere").length;
    const echeances = calculerEcheances({ vehicules, clients, rappels, atelier, reglages }).filter(rappelAFaire).length;
    return {
      "/atelier": atelier.filter((c) => c.etape !== "rendue").length + aValider,
      "/rappels": echeances,
    };
  }, [atelier, messages, vehicules, clients, rappels, reglages]);
}

function ContenuNav({ idActif, surNaviguer }: { idActif: string; surNaviguer?: () => void }) {
  const badges = useBadges();
  const verrouiller = useSession((s) => s.verrouiller);
  const garage = useDonnees((s) => s.reglages.garage);
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4 scrollbar-fine" aria-label="Navigation principale">
        {NAVIGATION.map((e, i) => (
          <NavLink
            key={e.chemin}
            to={e.chemin}
            onClick={surNaviguer}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-xl px-2.5 py-2 text-[14.5px] font-medium transition-colors",
                isActive ? "text-texte" : "text-doux hover:text-texte",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive ? (
                  <motion.span
                    layoutId={`nav-${idActif}`}
                    className="absolute inset-0 rounded-xl border border-bleu/25 bg-bleu/[0.09]"
                    transition={{ type: "spring", stiffness: 480, damping: 38 }}
                  />
                ) : (
                  <span className="absolute inset-0 rounded-xl opacity-0 transition-opacity group-hover:bg-carte-2 group-hover:opacity-100" />
                )}
                <span
                  className={cn(
                    "relative grid size-9 shrink-0 place-items-center rounded-[11px] border transition-all duration-300 [&_svg]:size-[18px]",
                    isActive ? "border-bleu/60 bg-bleu text-white lueur" : "border-ligne bg-carte-2 text-doux group-hover:text-texte",
                  )}
                >
                  <e.icone />
                </span>
                <span className="relative flex-1 truncate">{e.libelle}</span>
                {i === 0 ? (
                  <span className="relative rounded-md bg-gradient-to-r from-bleu to-violet px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">IA</span>
                ) : null}
                {badges[e.chemin] ? (
                  <span
                    className={cn(
                      "relative min-w-6 rounded-full px-1.5 py-0.5 text-center text-[11.5px] font-bold tabular",
                      e.chemin === "/rappels" ? "bg-ambre/15 text-ambre" : "bg-carte-3 text-doux",
                    )}
                  >
                    {badges[e.chemin]}
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-ligne px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-[#334155] to-[#1e293b] text-sm font-bold text-white ring-1 ring-ligne-2">
            {garage.patron.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-sm font-semibold">{garage.patron}</div>
            <div className="truncate text-xs text-doux">{"Patron · connecté"}</div>
          </div>
          {avecServeur ? (
            <button
              type="button"
              onClick={verrouiller}
              className="grid size-9 place-items-center rounded-xl text-doux transition-colors hover:bg-carte-2 hover:text-texte"
              aria-label="Verrouiller"
              title="Verrouiller"
            >
              <Lock className="size-[18px]" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Page affichée : à jour tant qu'elle est présente, figée pendant son animation de sortie. */
function SortieFigee() {
  const sortie = useOutlet();
  const presente = useIsPresent();
  const derniere = useRef(sortie);
  if (presente) derniere.current = sortie;
  return derniere.current;
}

export function Coquille() {
  const { pathname } = useLocation();
  const [tiroir, setTiroir] = useState(false);
  const titre = NAVIGATION.find((e) => pathname.startsWith(e.chemin))?.libelle ?? "Garage Marlot";

  useEffect(() => {
    setTiroir(false);
  }, [pathname]);

  return (
    <div className="min-h-dvh">
      {/* Navigation ordinateur */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[268px] border-r border-ligne bg-[#0b0d10] lg:block">
        <ContenuNav idActif="bureau" />
      </aside>

      {/* Barre du haut téléphone */}
      <header className="haut-sur sticky top-0 z-30 border-b border-ligne/80 bg-fond/80 backdrop-blur-xl lg:hidden">
        <div className="flex h-14 items-center gap-2 px-3">
          <button
            type="button"
            onClick={() => setTiroir(true)}
            className="grid size-10 place-items-center rounded-xl text-texte transition-colors hover:bg-carte-2"
            aria-label="Ouvrir le menu"
          >
            <Menu className="size-[22px]" />
          </button>
          <Link to="/tableau-de-bord" className="flex min-w-0 flex-1 items-center gap-2.5" aria-label={`Garage Marlot — ${titre}`}>
            <LogoTuile taille={30} className="drop-shadow-[0_4px_14px_rgba(59,130,246,0.45)]" />
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[15px] font-extrabold tracking-tight">Garage Marlot</div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={titre}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="truncate text-[11.5px] font-medium text-doux"
                >
                  {titre}
                </motion.div>
              </AnimatePresence>
            </div>
          </Link>
          {!pathname.startsWith("/pieces") ? (
            <Link
              to="/pieces"
              className="flex h-9 items-center gap-1.5 rounded-xl bg-bleu px-3 text-[13px] font-semibold text-white lueur"
              aria-label="Trouver une pièce"
            >
              <PackageSearch className="size-4" />
              Pièce
            </Link>
          ) : null}
        </div>
      </header>

      {/* Tiroir téléphone */}
      <Dialog.Root open={tiroir} onOpenChange={setTiroir}>
        <AnimatePresence>
          {tiroir ? (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] lg:hidden"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                />
              </Dialog.Overlay>
              <Dialog.Content asChild forceMount>
                <motion.aside
                  className="haut-sur fixed inset-y-0 left-0 z-50 w-[86vw] max-w-[320px] border-r border-ligne bg-[#0b0d10] shadow-2xl outline-none lg:hidden"
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", stiffness: 420, damping: 40 }}
                >
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  <Dialog.Description className="sr-only">Navigation du Garage Marlot</Dialog.Description>
                  <Dialog.Close
                    className="absolute right-3 top-[calc(env(safe-area-inset-top)+1.4rem)] grid size-9 place-items-center rounded-xl text-doux hover:bg-carte-2 hover:text-texte"
                    aria-label="Fermer le menu"
                  >
                    <X className="size-5" />
                  </Dialog.Close>
                  <ContenuNav idActif="tiroir" surNaviguer={() => setTiroir(false)} />
                </motion.aside>
              </Dialog.Content>
            </Dialog.Portal>
          ) : null}
        </AnimatePresence>
      </Dialog.Root>

      <main className="lg:pl-[268px]">
        <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo({ top: 0 })}>
          <motion.div
            key={pathname.split("/")[1]}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.26, ease: [0.25, 0.8, 0.25, 1] } }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.14, ease: "easeIn" } }}
          >
            <SortieFigee />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

/** En-tête de page commun. */
export function EntetePage({
  titre,
  sousTitre,
  actions,
  className,
}: {
  titre: React.ReactNode;
  sousTitre?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-5 flex flex-wrap items-end justify-between gap-3 lg:mb-7", className)}>
      <div className="min-w-0">
        <h1 className="text-[26px] font-extrabold leading-tight tracking-tight lg:text-[32px]">{titre}</h1>
        {sousTitre ? <p className="mt-1 text-[14.5px] text-doux">{sousTitre}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function ConteneurPage({ children, className, large }: { children: React.ReactNode; className?: string; large?: boolean }) {
  return <div className={cn("mx-auto w-full px-4 pb-24 pt-5 sm:px-6 lg:px-10 lg:pt-9", large ? "max-w-[1600px]" : "max-w-6xl", className)}>{children}</div>;
}
