import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export function OptionCard({
  title,
  description,
  emoji,
  price,
  selected,
  disabled,
  onClick,
  compact,
  badge,
}: {
  title: string;
  description?: string;
  emoji?: string;
  price?: string;
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  compact?: boolean;
  badge?: string | undefined;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        "glass-tile group relative flex w-full flex-col items-start justify-between gap-1.5 rounded-2xl p-4 text-left transition-colors duration-150",
        "hover:border-white/25 hover:bg-white/[0.11] active:scale-[0.985]",
        selected && "!border-gold/75 !bg-gold/[0.15] shadow-[0_0_0_1px_oklch(0.82_0.16_85/0.35)]",
        disabled && !selected && "cursor-not-allowed opacity-40 hover:border-white/12 hover:bg-white/[0.05]",
        compact && "gap-1 p-3",
      )}
    >
      <div className="flex w-full items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {badge ? (
            <span className="mb-1 inline-block rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-semibold text-gold">
              {badge}
            </span>
          ) : null}
          <div className="flex items-center gap-2">
            {emoji ? (
              emoji.startsWith("/") || emoji.startsWith("http") ? (
                <img src={emoji} alt={title} className="size-5 shrink-0 object-contain" />
              ) : (
                <span className="shrink-0 text-lg leading-none">{emoji}</span>
              )
            ) : null}
            <span
              className={cn(
                "font-semibold text-foreground",
                compact ? "text-sm leading-snug" : "text-[15px]",
              )}
            >
              {title}
            </span>
          </div>
        </div>
        <span
          className={cn(
            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors duration-150",
            selected
              ? "border-gold bg-gradient-gold text-primary-foreground"
              : "border-white/20 bg-white/5",
          )}
        >
          {selected ? <Check className="size-3" /> : null}
        </span>
      </div>

      {description ? (
        <span className="text-xs leading-relaxed text-muted-foreground">{description}</span>
      ) : null}
      {price ? (
        <span className="mt-1 font-display text-lg font-semibold tabular-nums text-gold">
          {price}
        </span>
      ) : null}
    </button>
  );
}
