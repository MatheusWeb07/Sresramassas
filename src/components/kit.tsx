import { useRouterState } from "@tanstack/react-router";
import Lenis from "lenis";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

export const FOOD_EMOJIS = ["🍝", "🧀", "🍅", "🌿", "🥓", "🍤", "🧄", "🍷"];

/** Rolagem suave global com Lenis (mesma configuração do site Monarch). */
export function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    function tick(now: number) {
      rafId = requestAnimationFrame(tick);
      lenis.raf(now);
    }
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return null;
}

/** Rolagem suave dedicada para contêineres roláveis dentro de modais/gavetas. */
export function useSmoothContainer(
  wrapperRef: React.RefObject<HTMLDivElement | null>,
  active: boolean,
) {
  useEffect(() => {
    if (!active) return;
    const wrapper = wrapperRef.current;
    const content = wrapper?.firstElementChild as HTMLElement | null;
    if (!wrapper || !content || typeof window === "undefined") return;

    const lenis = new Lenis({
      wrapper,
      content,
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    function tick(now: number) {
      rafId = requestAnimationFrame(tick);
      lenis.raf(now);
    }
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [wrapperRef, active]);
}

/**
 * Carrossel contínuo de emojis em sequência vertical (sem corte e sem ficar vazio).
 * Um emoji desliza para cima enquanto o próximo entra imediatamente no mesmo instante.
 */
export function EmojiRotator({
  emojis = FOOD_EMOJIS,
  interval = 1600,
  className,
}: {
  emojis?: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const track = [...emojis, emojis[0]];

  useEffect(() => {
    if (emojis.length <= 1) return;
    let resetTimer: ReturnType<typeof setTimeout> | undefined;

    const tick = setInterval(() => {
      setAnimate(true);
      setIndex((prev) => {
        const next = prev + 1;
        if (next === emojis.length) {
          resetTimer = setTimeout(() => {
            setAnimate(false);
            setIndex(0);
          }, 520);
        }
        return next;
      });
    }, interval);

    return () => {
      clearInterval(tick);
      if (resetTimer) clearTimeout(resetTimer);
    };
  }, [emojis.length, interval]);

  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block h-[1.25em] w-[1.25em] overflow-hidden align-middle leading-none select-none",
        className,
      )}
    >
      <span
        className="flex flex-col will-change-transform"
        style={{
          transform: `translate3d(0, -${index * 1.25}em, 0)`,
          transition: animate ? "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
        }}
      >
        {track.map((emoji, i) => (
          <span
            key={i}
            className="flex h-[1.25em] w-[1.25em] shrink-0 items-center justify-center leading-none"
          >
            {emoji}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Revela o conteúdo suavemente quando entra na tela (com garantia de exibição imediata). */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 80) {
      setShown(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "80px 0px" },
    );
    io.observe(el);

    const fallback = setTimeout(() => setShown(true), 650);
    return () => {
      io.disconnect();
      clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "transition-all duration-600 ease-out will-change-transform",
        shown ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Luz ambiente luminosa em radial-gradient (realça o vidro fosco sem pesar na GPU). */
export function AmbientBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10"
      style={{
        backgroundImage: [
          "radial-gradient(640px circle at 14% 12%, oklch(0.82 0.16 85 / 0.28), transparent 62%)",
          "radial-gradient(600px circle at 88% 32%, oklch(0.55 0.18 32 / 0.24), transparent 60%)",
          "radial-gradient(580px circle at 24% 88%, oklch(0.75 0.15 75 / 0.22), transparent 62%)",
          "radial-gradient(480px circle at 76% 85%, oklch(0.84 0.14 88 / 0.16), transparent 60%)",
        ].join(", "),
      }}
    />
  );
}

/** Tela de carregamento com emojis rolando em sequência contínua. */
export function SplashLoader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/admin");
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (isAdmin || sessionStorage.getItem("splash_seen")) {
      setVisible(false);
      return;
    }
    const t1 = setTimeout(() => setLeaving(true), 1750);
    const t2 = setTimeout(() => {
      sessionStorage.setItem("splash_seen", "1");
      setVisible(false);
    }, 2250);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isAdmin]);

  if (!visible || isAdmin) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-all duration-500",
        leaving ? "scale-105 opacity-0" : "opacity-100",
      )}
    >
      <AmbientBackground />
      <div className="glass-strong animate-float grid size-32 place-items-center rounded-[2.2rem]">
        <EmojiRotator interval={560} className="text-6xl" />
      </div>
      <div className="mt-8 flex items-center gap-3">
        <Logo size={36} className="ring-1 ring-gold/40" />
        <p className="font-display text-2xl font-semibold tracking-tight">Sr e Sra Massas</p>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Preparando o seu cardápio…</p>
      <div className="glass mt-7 h-1.5 w-56 overflow-hidden rounded-full">
        <div className="animate-load-bar h-full rounded-full bg-gradient-gold" />
      </div>
    </div>
  );
}

/** Botão + / contador − n + usado em todos os itens vendáveis. */
export function Stepper({
  count,
  onAdd,
  onRemove,
  label,
}: {
  count: number;
  onAdd: () => void;
  onRemove: () => void;
  label: string;
}) {
  if (count === 0) {
    return (
      <button
        type="button"
        aria-label={`Adicionar ${label}`}
        onClick={onAdd}
        className="bg-gradient-gold text-primary-foreground shadow-gold grid size-10 place-items-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-90"
      >
        <Plus className="size-4" />
      </button>
    );
  }
  return (
    <div className="glass animate-pop inline-flex items-center rounded-full p-0.5">
      <button
        type="button"
        aria-label={`Remover ${label}`}
        onClick={onRemove}
        className="grid size-9 place-items-center rounded-full text-foreground transition hover:bg-white/10 active:scale-90"
      >
        {count === 1 ? <Trash2 className="size-3.5" /> : <Minus className="size-3.5" />}
      </button>
      <span key={count} className="animate-pop w-7 text-center text-sm font-bold tabular-nums">
        {count}
      </span>
      <button
        type="button"
        aria-label={`Adicionar mais ${label}`}
        onClick={onAdd}
        className="bg-gradient-gold text-primary-foreground grid size-9 place-items-center rounded-full transition hover:brightness-110 active:scale-90"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
