import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";

import heroImage from "@/assets/hero-massa.jpg";
import { EmojiRotator, Reveal, Stepper } from "@/components/kit";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import {
  brl,
  getTodayDailyPasta,
  LASAGNA_ITEMS,
  LASAGNA_PRICE,
  SIZES,
} from "@/lib/menu";
import { isItemUnavailable } from "@/lib/stock";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sr e Sra Massas — Massas artesanais e lasanhas" },
      {
        name: "description",
        content:
          "Massas artesanais montadas na hora e lasanhas de 800g. Peça online para entrega, retirada ou consumo no local.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const cart = useCart();
  const today = getTodayDailyPasta();

  return (
    <div className="min-h-screen pt-3">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* HERO */}
        <section className="grid items-center gap-10 pt-10 pb-16 lg:grid-cols-12 lg:pt-16 lg:pb-24">
          <div className="lg:col-span-6">
            <span className="glass animate-rise inline-flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-3 text-xs font-medium">
              <span className="relative flex size-2">
                <span className="animate-ping-dot absolute inline-flex size-full rounded-full bg-emerald-400/70" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              Terça a domingo · Entrega, retirada e salão
            </span>

            <h1
              className="animate-rise mt-6 font-display text-[2.6rem] leading-[1.05] font-semibold tracking-tight sm:text-6xl"
              style={{ animationDelay: "80ms" }}
            >
              Massas artesanais feitas do seu{" "}
              <span className="whitespace-nowrap">
                jeito
                <EmojiRotator className="ml-3 align-middle text-4xl sm:text-5xl" interval={1600} />
              </span>
            </h1>

            <p
              className="animate-rise mt-5 max-w-md text-base leading-relaxed text-muted-foreground"
              style={{ animationDelay: "160ms" }}
            >
              Escolha a massa, o molho e até oito ingredientes frescos. Ou peça uma lasanha de 800g
              para dividir.
            </p>

            <div className="animate-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
              <Button variant="gold" size="xl" onClick={() => cart.openBuilder()}>
                <Sparkles className="size-4" /> Montar minha massa
              </Button>
              <Button asChild variant="glass" size="xl">
                <Link to="/montar">
                  Ver cardápio de pedidos <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="glass animate-rise overflow-hidden rounded-[2.5rem] p-2" style={{ animationDelay: "120ms" }}>
              <img
                src={heroImage}
                alt="Prato de espaguete artesanal ao molho bolonhesa com parmesão e manjericão"
                width={1408}
                height={1408}
                className="aspect-[5/4] w-full rounded-[2.1rem] object-cover"
              />
            </div>

            {/* Cartões de vidro flutuando sobre a foto */}
            <div className="glass-strong animate-float absolute -bottom-5 -left-2 flex items-center gap-3 rounded-2xl p-3 pr-5 sm:-left-6">
              <span className="glass-gold grid size-12 place-items-center rounded-xl text-2xl">
                🧀
              </span>
              <div>
                <p className="text-[11px] text-muted-foreground">Lasanha 800g</p>
                <p className="font-display text-lg font-semibold tabular-nums text-gold">{brl(LASAGNA_PRICE)}</p>
              </div>
            </div>
            <div className="glass-strong animate-float-slow absolute -top-4 -right-1 rounded-2xl px-4 py-3 sm:-right-5">
              <p className="text-[11px] text-muted-foreground">Massa a partir de</p>
              <p className="font-display text-lg font-semibold tabular-nums text-gold">{brl(SIZES[0]?.price ?? 19.99)}</p>
            </div>
          </div>
        </section>

        {/* TAMANHOS */}
        <section className="pb-20">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">Escolha o tamanho e comece</h2>
            <p className="mt-2 text-sm text-muted-foreground">Toque em um tamanho para abrir o montador já com ele selecionado.</p>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {SIZES.map((s, i) => {
              const out = isItemUnavailable([s.id, s.label], cart.unavailable);
              return (
                <Reveal key={s.id} delay={i * 90}>
                  <button
                    type="button"
                    disabled={out}
                    onClick={() => cart.openBuilder({ size: s.id })}
                    className="glass glass-shine group w-full rounded-3xl p-6 text-left transition-all hover:-translate-y-1 active:scale-[0.98] disabled:opacity-45"
                  >
                    <p className="text-sm font-medium text-muted-foreground">{s.label}</p>
                    <p className="mt-2 font-display text-4xl font-semibold tabular-nums text-gold">{brl(s.price)}</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {out ? "Esgotado no momento" : `Até ${s.limit} ingredientes inclusos`}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground transition-all group-hover:gap-3">
                      Montar <ArrowRight className="size-4 text-gold" />
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* LASANHAS */}
        <section className="pb-20">
          <Reveal>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">Lasanhas de 800g</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Gratinadas na hora, servem até duas pessoas. {brl(LASAGNA_PRICE)} cada.
                </p>
              </div>
              <Button asChild variant="goldOutline">
                <Link to="/montar" hash="lasanhas">
                  Ver todas
                </Link>
              </Button>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {LASAGNA_ITEMS.map((item, i) => {
              const out = isItemUnavailable([item.id, item.name], cart.unavailable);
              const count = cart.lasagnas[item.id] || 0;
              return (
                <Reveal key={item.id} delay={i * 90}>
                  <div className={`glass glass-shine flex h-full flex-col justify-between gap-5 rounded-3xl p-6 ${out ? "opacity-55" : ""}`}>
                    <div>
                      <span className="glass-gold grid size-14 place-items-center rounded-2xl text-3xl">
                        🧀
                      </span>
                      <h3 className="mt-4 font-display text-xl font-semibold">{item.name}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="font-display text-xl font-semibold tabular-nums text-gold">{brl(item.price)}</p>
                      {out ? (
                        <span className="rounded-full bg-destructive/15 px-3 py-1 text-xs font-semibold text-destructive">Esgotado</span>
                      ) : (
                        <Stepper
                          count={count}
                          label={item.name}
                          onAdd={() => cart.changeLasagna(item.id, 1)}
                          onRemove={() => cart.changeLasagna(item.id, -1)}
                        />
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* MASSA DO DIA */}
        {today ? (
          <section className="pb-8">
            <Reveal>
              <div className="glass-gold glass-shine flex flex-col items-start justify-between gap-5 rounded-[2rem] p-6 sm:flex-row sm:items-center sm:p-8">
                <div className="flex items-center gap-5">
                  <span className="animate-float text-5xl">{today.emoji}</span>
                  <div>
                    <p className="text-xs font-semibold text-gold">Massa do dia · {today.dayName.toLowerCase()}</p>
                    <h3 className="font-display text-2xl font-semibold">{today.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {today.desc} · Kids {brl(19.99)} · Pequena {brl(24)} · Grande {brl(27)}
                    </p>
                  </div>
                </div>
                <Button variant="gold" size="lg" onClick={() => cart.openBuilder({ daily: true })}>
                  Pedir a massa do dia
                </Button>
              </div>
            </Reveal>
          </section>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}
