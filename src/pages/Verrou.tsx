import { useCallback, useEffect, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { ArrowRight, Delete, ShieldCheck } from "lucide-react";
import { LogoTuile } from "@/components/marque/Logo";
import { useSession } from "@/store/session";
import { cn } from "@/lib/utils";

const TOUCHES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "ok", "0", "effacer"] as const;

export default function Verrou() {
  const essayerPin = useSession((s) => s.essayerPin);
  const statut = useSession((s) => s.statut);
  const [pin, setPin] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [verif, setVerif] = useState(false);
  const secousse = useAnimationControls();

  const valider = useCallback(
    async (code: string) => {
      if (code.length < 4 || verif) return;
      setVerif(true);
      setErreur(null);
      const res = await essayerPin(code);
      setVerif(false);
      if (res !== true) {
        setErreur(res);
        setPin("");
        void secousse.start({ x: [0, -14, 12, -8, 6, -3, 0], transition: { duration: 0.45 } });
      }
    },
    [essayerPin, secousse, verif],
  );

  const appuyer = useCallback(
    (t: (typeof TOUCHES)[number]) => {
      if (verif) return;
      if (t === "effacer") setPin((p) => p.slice(0, -1));
      else if (t === "ok") void valider(pin);
      else {
        setErreur(null);
        setPin((p) => {
          const n = (p + t).slice(0, 8);
          if (n.length === 6) setTimeout(() => void valider(n), 120);
          return n;
        });
      }
    },
    [pin, valider, verif],
  );

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) appuyer(e.key as (typeof TOUCHES)[number]);
      else if (e.key === "Backspace") appuyer("effacer");
      else if (e.key === "Enter") appuyer("ok");
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [appuyer]);

  return (
    <div className="fond-grille haut-sur bas-sur flex min-h-dvh flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="flex w-full max-w-[340px] flex-col items-center"
      >
        <motion.div initial={{ scale: 0.7, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.05 }}>
          <LogoTuile taille={72} className="drop-shadow-[0_12px_40px_rgba(59,130,246,0.55)]" />
        </motion.div>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">Garage Marlot</h1>
        <p className="mt-1 text-sm text-doux">Réparé juste, payé juste</p>

        <div className="mt-9 flex items-center gap-2 text-sm font-medium text-doux">
          <ShieldCheck className="size-4 text-bleu-clair" />
          Code d'accès
        </div>

        <motion.div animate={secousse} className="mt-4 flex h-6 items-center gap-3">
          {Array.from({ length: Math.max(6, pin.length) }).map((_, i) => (
            <motion.span
              key={i}
              className={cn("size-3.5 rounded-full border", i < pin.length ? "border-bleu bg-bleu shadow-[0_0_12px_rgba(59,130,246,0.8)]" : "border-ligne-2 bg-transparent")}
              animate={i < pin.length ? { scale: [0.6, 1.15, 1] } : { scale: 1 }}
              transition={{ duration: 0.25 }}
            />
          ))}
        </motion.div>
        <div className="mt-3 h-5 text-center text-sm text-[#f87171]">{erreur ?? (statut && !statut.pin ? "Ajoute ta clé GARAGE_PIN dans les secrets Supabase pour activer l'accès." : "")}</div>

        <div className="mt-5 grid w-full grid-cols-3 gap-3.5">
          {TOUCHES.map((t) => (
            <motion.button
              key={t}
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 600, damping: 26 }}
              onClick={() => appuyer(t)}
              disabled={verif || (t === "ok" && pin.length < 4)}
              aria-label={t === "ok" ? "Valider" : t === "effacer" ? "Effacer" : t}
              className={cn(
                "grid h-[68px] place-items-center rounded-2xl text-[26px] font-semibold tabular transition-colors disabled:opacity-35",
                t === "ok"
                  ? "bg-bleu text-white lueur [&_svg]:size-6"
                  : t === "effacer"
                    ? "text-doux hover:bg-carte-2 [&_svg]:size-6"
                    : "border border-ligne bg-carte hover:bg-carte-2 active:bg-carte-3",
              )}
            >
              {t === "ok" ? <ArrowRight /> : t === "effacer" ? <Delete /> : t}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
