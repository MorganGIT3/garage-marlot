import { forwardRef, type ButtonHTMLAttributes } from "react";
import { motion } from "framer-motion";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export const variantesBouton = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold select-none outline-none transition-[background-color,box-shadow,color,opacity,border-color] duration-200 disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0",
  {
    variants: {
      variante: {
        primaire: "bg-bleu text-white lueur hover:bg-[#4d8ff8] active:bg-bleu-fonce",
        secondaire: "border border-ligne-2 bg-carte-3 text-texte hover:bg-[#2a303d]",
        contour: "border border-ligne-2 text-texte hover:bg-carte-2",
        fantome: "text-doux hover:bg-carte-2 hover:text-texte",
        vert: "bg-vert text-[#04220e] lueur-verte hover:bg-[#33d475]",
        ambre: "bg-ambre text-[#2a1a00] lueur-ambre hover:bg-[#fbb02a]",
        danger: "border border-rouge/30 bg-rouge/12 text-[#fca5a5] hover:bg-rouge/20",
        lien: "h-auto px-0 text-bleu-clair hover:underline",
      },
      taille: {
        sm: "h-8 rounded-lg px-3 text-[13px] [&_svg]:size-4",
        md: "h-10 rounded-xl px-4 text-sm [&_svg]:size-[18px]",
        lg: "h-12 rounded-xl px-5 text-[15px] [&_svg]:size-5",
        xl: "h-14 rounded-2xl px-6 text-base [&_svg]:size-5",
        icone: "size-10 rounded-xl [&_svg]:size-5",
        "icone-sm": "size-8 rounded-lg [&_svg]:size-4",
      },
    },
    defaultVariants: { variante: "secondaire", taille: "md" },
  },
);

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd" | "style"> &
  VariantProps<typeof variantesBouton> & {
    asChild?: boolean;
    chargement?: boolean;
    style?: React.CSSProperties;
  };

export const Bouton = forwardRef<HTMLButtonElement, Props>(function Bouton(
  { className, variante, taille, asChild, chargement, children, disabled, ...props },
  ref,
) {
  if (asChild) {
    return (
      <Slot.Root ref={ref} className={cn(variantesBouton({ variante, taille }), className)} {...props}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <motion.button
      ref={ref}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={cn(variantesBouton({ variante, taille }), className)}
      disabled={disabled || chargement}
      {...props}
    >
      {chargement ? <LoaderCircle className="animate-spin" /> : null}
      {children}
    </motion.button>
  );
});
