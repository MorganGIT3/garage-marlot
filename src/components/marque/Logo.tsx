import { useId } from "react";
import { cn } from "@/lib/utils";

export function LogoTuile({ taille = 36, className }: { taille?: number; className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 56 56" width={taille} height={taille} className={cn("shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b9bff" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id={`${uid}-r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="56" height="56" rx="14" fill={`url(#${uid}-g)`} />
      <rect width="56" height="56" rx="14" fill={`url(#${uid}-r)`} />
      <path
        d="M13 41V16.5c0-1.3 1.6-1.9 2.4-.9L28 30.6l12.6-15c.8-1 2.4-.4 2.4.9V41"
        fill="none"
        stroke="#fff"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="43" r="3" fill="#bfdbfe" />
    </svg>
  );
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <LogoTuile taille={compact ? 32 : 38} className="drop-shadow-[0_6px_18px_rgba(59,130,246,0.45)]" />
      <div className="leading-tight">
        <div className={cn("font-extrabold tracking-tight", compact ? "text-[15px]" : "text-[17px]")}>Garage Marlot</div>
        {!compact ? <div className="text-[11.5px] font-medium text-doux">Réparé juste, payé juste</div> : null}
      </div>
    </div>
  );
}
