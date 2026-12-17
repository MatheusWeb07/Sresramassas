import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";

const NAV = [
  { to: "/", label: "Início" },
  { to: "/montar", label: "Pedir" },
  { to: "/cardapio", label: "Cardápio" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { count, bumpKey, setBagOpen } = useCart();

  return (
    <header className="sticky top-3 z-50 mx-auto w-full max-w-6xl px-3">
      <div className="glass-strong flex h-16 items-center justify-between gap-3 rounded-full pr-2.5 pl-3">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Logo size={40} className="ring-1 ring-gold/40" />
          <span className="hidden leading-tight sm:block">
            <span className="block font-display text-sm font-semibold tracking-tight">
              Sr e Sra Massas
            </span>
            <span className="block text-[11px] text-muted-foreground">Massas e lasanhas</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground data-[status=active]:bg-white/10 data-[status=active]:text-gold"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Apenas o ícone da sacola com bolinha vermelha de notificação */}
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            aria-label={count > 0 ? `Abrir sacola com ${count} itens` : "Abrir sacola"}
            className="glass-gold relative grid size-11 place-items-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <span key={bumpKey} className="animate-bump grid place-items-center">
              <ShoppingBag className="size-[19px] text-gold" />
            </span>
            {count > 0 ? (
              <span
                key={`badge-${count}`}
                className="animate-pop absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1.5 text-[11px] leading-none font-bold text-white shadow-[0_2px_10px_rgba(220,38,38,0.65)] ring-2 ring-background tabular-nums"
              >
                {count}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            aria-label="Abrir menu"
            onClick={() => setOpen((v) => !v)}
            className="glass grid size-11 place-items-center rounded-full md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav className="glass-strong animate-pop mt-2 rounded-3xl p-2 md:hidden">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="block rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground data-[status=active]:bg-white/10 data-[status=active]:text-gold"
            >
              {item.label}
            </Link>
          ))}
          <Button asChild variant="gold" className="mt-2 w-full">
            <Link to="/montar" onClick={() => setOpen(false)}>
              Fazer pedido
            </Link>
          </Button>
        </nav>
      ) : null}
    </header>
  );
}
