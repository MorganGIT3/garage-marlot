import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { Toaster } from "sonner";
import { Database, RefreshCw } from "lucide-react";
import { Coquille } from "@/components/coquille/Coquille";
import { LogoTuile } from "@/components/marque/Logo";
import { Bouton } from "@/components/ui/bouton";
import { AlerteErreur } from "@/components/ia/ia";
import { useSession } from "@/store/session";
import { useDonnees } from "@/store/donnees";
import Verrou from "@/pages/Verrou";

const pages = {
  pieces: () => import("@/pages/Pieces"),
  tableau: () => import("@/pages/TableauDeBord"),
  ct: () => import("@/pages/ControleTechnique"),
  atelier: () => import("@/pages/Atelier"),
  factures: () => import("@/pages/Factures"),
  rappels: () => import("@/pages/Rappels"),
  agenda: () => import("@/pages/Agenda"),
  clients: () => import("@/pages/Clients"),
  reglages: () => import("@/pages/Reglages"),
};

const Pieces = lazy(pages.pieces);
const TableauDeBord = lazy(pages.tableau);
const ControleTechnique = lazy(pages.ct);
const Atelier = lazy(pages.atelier);
const Factures = lazy(pages.factures);
const Rappels = lazy(pages.rappels);
const Agenda = lazy(pages.agenda);
const Clients = lazy(pages.clients);
const Reglages = lazy(pages.reglages);
const PhotoClient = lazy(() => import("@/pages/publiques/PhotoClient"));
const Reservation = lazy(() => import("@/pages/publiques/Reservation"));

function Ecran({ children }: { children: ReactNode }) {
  return <div className="fond-grille flex min-h-dvh flex-col items-center justify-center px-6 text-center">{children}</div>;
}

function Demarrage() {
  return (
    <Ecran>
      <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
        <LogoTuile taille={64} className="drop-shadow-[0_12px_40px_rgba(59,130,246,0.5)]" />
      </motion.div>
    </Ecran>
  );
}

function Protege() {
  const { pret, deverrouille, initialiser } = useSession();
  const donnees = useDonnees();

  useEffect(() => {
    void initialiser();
  }, [initialiser]);

  useEffect(() => {
    if (deverrouille && !donnees.pret) void donnees.charger();
    if (deverrouille) {
      // Précharge toutes les pages : les transitions restent instantanées pendant le tournage.
      const t = setTimeout(() => Object.values(pages).forEach((p) => void p()), 600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deverrouille]);

  if (!pret) return <Demarrage />;
  if (!deverrouille) return <Verrou />;
  if (!donnees.pret) return <Demarrage />;
  if (donnees.erreur) {
    return (
      <Ecran>
        <div className="w-full max-w-md text-left">
          <AlerteErreur erreur={new Error(donnees.erreur)} />
          <Bouton className="mt-4 w-full" onClick={() => location.reload()}>
            <RefreshCw /> Recharger
          </Bouton>
        </div>
      </Ecran>
    );
  }
  if (donnees.vide) {
    return (
      <Ecran>
        <div className="carte w-full max-w-md p-6 text-left">
          <div className="mb-3 grid size-11 place-items-center rounded-xl bg-bleu/15 text-bleu-clair">
            <Database className="size-5" />
          </div>
          <h1 className="text-xl font-bold">La base est vide</h1>
          <p className="mt-1 text-sm text-doux">
            Remplis-la avec les données de démo du Garage Marlot : 25 clients, 30 voitures, 2 ans d'historique, 8 voitures à l'atelier, 6 devis.
          </p>
          <Bouton variante="primaire" taille="lg" className="mt-5 w-full" onClick={() => void donnees.reinitialiser()}>
            Remplir avec les données de démo
          </Bouton>
        </div>
      </Ecran>
    );
  }
  return <Coquille />;
}

function Page({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="min-h-[60dvh]" />}>{children}</Suspense>;
}

const routeur = createBrowserRouter([
  {
    path: "/v/:jeton",
    element: (
      <Page>
        <PhotoClient />
      </Page>
    ),
  },
  {
    path: "/r/:jeton",
    element: (
      <Page>
        <Reservation />
      </Page>
    ),
  },
  {
    path: "/",
    element: <Protege />,
    children: [
      { index: true, element: <Navigate to="/pieces" replace /> },
      { path: "pieces", element: <Page><Pieces /></Page> },
      { path: "tableau-de-bord", element: <Page><TableauDeBord /></Page> },
      { path: "controle-technique", element: <Page><ControleTechnique /></Page> },
      { path: "atelier", element: <Page><Atelier /></Page> },
      { path: "factures", element: <Page><Factures /></Page> },
      { path: "rappels", element: <Page><Rappels /></Page> },
      { path: "agenda", element: <Page><Agenda /></Page> },
      { path: "clients", element: <Page><Clients /></Page> },
      { path: "clients/:id", element: <Page><Clients /></Page> },
      { path: "reglages", element: <Page><Reglages /></Page> },
      { path: "*", element: <Navigate to="/pieces" replace /> },
    ],
  },
]);

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={routeur} />
      <Toaster
        theme="dark"
        position="top-center"
        offset={16}
        toastOptions={{
          classNames: {
            toast: "!bg-carte-2 !border !border-ligne-2 !text-texte !rounded-2xl !shadow-2xl",
            description: "!text-doux",
          },
        }}
      />
    </MotionConfig>
  );
}
