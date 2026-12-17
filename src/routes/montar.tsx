import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { EmojiRotator, Reveal, Stepper } from "@/components/kit";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import {
  BEVERAGE_CATEGORIES,
  brl,
  DESSERT_ITEMS,
  getTodayDailyPasta,
  LASAGNA_ITEMS,
  LASAGNA_WEIGHT_INFO,
  SIZES,
} from "@/lib/menu";
import { isItemUnavailable } from "@/lib/stock";

export const Route = createFileRoute("/montar")({
  head: () => ({
    meta: [
      { title: "Fazer pedido — Sr e Sra Massas" },
      {
        name: "description",
        content: "Monte sua massa, peça lasanhas de 800g, bebidas e sobremesas e feche tudo na sacola.",
      },
    ],
  }),
  component: Pedir,
});

const CATEGORIES = [
  { id: "massas", label: "Massas", emoji: "🍝" },
  { id: "lasanhas", label: "Lasanhas", emoji: "🧀" },
  { id: "bebidas", label: "Bebidas", emoji: "🥤" },
  { id: "doces", label: "Doces", emoji: "🍫" },
] as const;

function StockTag() {
  return (
    <span className="rounded-full bg-destructive/15 px-2 py-0.5 text-[10px] font-semibold text-destructive">
      Esgotado
    </span>
  );
}

function Pedir() {
  const cart = useCart();
  const today = getTodayDailyPasta();
  const [active, setActive] = useState<string>("massas");

  // Destaca a categoria visível enquanto rola a página
  useEffect(() => {
    const els = CATEGORIES.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(id);
  };

  return (
    <div className="min-h-screen pt-3">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 pb-28 sm:px-6">
        {/* Cabeçalho do cardápio */}
        <section className="pt-8 pb-5 sm:pt-12">
          <h1 className="font-display text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
            O que vai ser{" "}
            <span className="whitespace-nowrap">
              hoje?
              <EmojiRotator className="ml-3 align-middle text-3xl sm:text-4xl" interval={1700} />
            </span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Toque em um item para colocar na sacola. Quando terminar, abra a sacola lá em cima e finalize.
          </p>
        </section>

        {/* Abas de categoria (ficam coladas no topo, como em app de delivery) */}
        <nav className="sticky top-[4.75rem] z-40 -mx-1 mb-8">
          <div className="glass-strong flex gap-1.5 overflow-x-auto rounded-full p-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => goTo(c.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                  active === c.id ? "bg-gradient-gold text-primary-foreground shadow-gold" : "text-muted-foreground hover:bg-white/10 hover:text-foreground"
                }`}
              >
                <span>{c.emoji}</span>
                {c.label}
              </button>
            ))}
          </div>
        </nav>

        {/* MASSAS */}
        <section id="massas" className="scroll-mt-40">
          <div className="grid gap-4 lg:grid-cols-5">
            <button
              type="button"
              onClick={() => cart.openBuilder()}
              className="glass-gold glass-shine group relative overflow-hidden rounded-[2rem] p-6 text-left transition-transform active:scale-[0.99] lg:col-span-3 sm:p-8"
            >
              <div className="animate-float absolute -top-2 -right-2 text-[7rem] opacity-90 sm:text-[9rem]">
                <EmojiRotator interval={1800} />
              </div>
              <p className="text-xs font-semibold text-gold">Monte do seu jeito</p>
              <h2 className="mt-2 max-w-[14rem] font-display text-3xl leading-tight font-semibold sm:max-w-xs sm:text-4xl">
                Sua massa, suas regras
              </h2>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                Tamanho, massa, molho, até 8 ingredientes, refogado e finalização.
              </p>
              <span className="bg-gradient-gold text-primary-foreground mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold shadow-gold transition-transform group-hover:scale-105">
                Começar a montar · a partir de {brl(SIZES[0]?.price ?? 19.99)}
              </span>
            </button>

            <div className="grid gap-3 lg:col-span-2">
              {SIZES.map((s) => {
                const out = isItemUnavailable([s.id, s.label], cart.unavailable);
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={out}
                    onClick={() => cart.openBuilder({ size: s.id })}
                    className="glass glass-shine flex items-center justify-between gap-3 rounded-2xl p-4 text-left transition-all hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-45"
                  >
                    <div>
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        {s.label} {out ? <StockTag /> : null}
                      </p>
                      <p className="text-xs text-muted-foreground">Até {s.limit} ingredientes</p>
                    </div>
                    <span className="font-display text-lg font-semibold tabular-nums text-gold">{brl(s.price)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {today ? (
            <button
              type="button"
              onClick={() => cart.openBuilder({ daily: true })}
              className="glass glass-shine mt-4 flex w-full items-center gap-4 rounded-2xl p-4 text-left transition-all hover:-translate-y-0.5 active:scale-[0.99]"
            >
              <span className="glass-gold grid size-14 shrink-0 place-items-center rounded-2xl text-3xl">{today.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-gold">Massa do dia · {today.dayName.toLowerCase()}</p>
                <p className="font-display text-lg font-semibold">{today.title}</p>
                <p className="truncate text-xs text-muted-foreground">{today.desc}</p>
              </div>
              <span className="hidden text-right text-xs text-muted-foreground sm:block">
                Kids {brl(19.99)}
                <br />
                Pequena {brl(24)} · Grande {brl(27)}
              </span>
            </button>
          ) : null}
        </section>

        {/* LASANHAS */}
        <section id="lasanhas" className="mt-14 scroll-mt-40">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold">Lasanhas</h2>
            <p className="mt-1 text-sm text-muted-foreground">{LASAGNA_WEIGHT_INFO}</p>
          </Reveal>
          <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {LASAGNA_ITEMS.map((item, idx) => {
              const out = isItemUnavailable([item.id, item.name], cart.unavailable);
              const count = cart.lasagnas[item.id] || 0;
              return (
                <Reveal key={item.id} delay={idx * 80}>
                  <div className={`glass glass-shine flex h-full flex-col justify-between gap-4 rounded-3xl p-5 ${out ? "opacity-55" : ""}`}>
                    <div>
                      <div className="glass-gold grid size-14 place-items-center rounded-2xl text-3xl">
                        🧀
                      </div>
                      <h3 className="mt-4 flex items-center gap-2 font-display text-lg font-semibold">
                        {item.name} {out ? <StockTag /> : null}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-display text-xl font-semibold tabular-nums text-gold">{brl(item.price)}</p>
                        <p className="text-[11px] text-muted-foreground">800g · serve até 2</p>
                      </div>
                      {out ? null : (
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

        {/* BEBIDAS */}
        <section id="bebidas" className="mt-14 scroll-mt-40">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold">Bebidas</h2>
          </Reveal>
          <div className="mt-5 space-y-4">
            {BEVERAGE_CATEGORIES.map((cat) => (
              <Reveal key={cat.id}>
                <div className="glass rounded-3xl p-4 sm:p-5">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                    <img src={cat.image} alt={cat.name} loading="lazy" className="size-12 rounded-xl border border-white/10 object-cover" />
                    <h3 className="flex-1 font-display text-base font-semibold">{cat.name}</h3>
                    {cat.defaultPrice ? (
                      <span className="text-sm font-semibold tabular-nums text-gold">{brl(cat.defaultPrice)}</span>
                    ) : null}
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {cat.items.map((item) => {
                      const out = isItemUnavailable(
                        [item.id, item.name, `${cat.name} — ${item.name}`, `${cat.name} - ${item.name}`],
                        cart.unavailable,
                      );
                      const count = cart.beverages[item.id] || 0;
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-white/[0.04] px-3.5 py-2.5 ${out ? "opacity-50" : ""}`}
                        >
                          <div className="min-w-0">
                            <p className={`truncate text-sm font-medium ${out ? "line-through" : ""}`}>{item.name}</p>
                            <p className="text-xs tabular-nums text-muted-foreground">{brl(item.price)}</p>
                          </div>
                          {out ? (
                            <StockTag />
                          ) : (
                            <Stepper
                              count={count}
                              label={item.name}
                              onAdd={() => cart.changeBeverage(item.id, 1)}
                              onRemove={() => cart.changeBeverage(item.id, -1)}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* DOCES */}
        <section id="doces" className="mt-14 scroll-mt-40">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold">Doces e sobremesas</h2>
          </Reveal>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DESSERT_ITEMS.flatMap((item) =>
              item.hasFlavors && item.flavors
                ? item.flavors.map((f) => ({
                    key: `${item.id}_${f}`,
                    name: `${item.name} — ${f}`,
                    price: item.price,
                    image: item.image,
                    aliases: [`${item.id}_${f}`, `${item.name} — ${f}`, `${item.name} - ${f}`, f],
                  }))
                : [{ key: item.id, name: item.name, price: item.price, image: item.image, aliases: [item.id, item.name] }],
            ).map((d, idx) => {
              const out = isItemUnavailable(d.aliases, cart.unavailable);
              const count = cart.desserts[d.key] || 0;
              return (
                <Reveal key={d.key} delay={(idx % 3) * 70}>
                  <div className={`glass glass-shine flex items-center gap-3 rounded-2xl p-3.5 ${out ? "opacity-55" : ""}`}>
                    {d.image ? (
                      <img src={d.image} alt={d.name} loading="lazy" className="size-14 shrink-0 rounded-xl border border-white/10 object-cover" />
                    ) : (
                      <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-white/5 text-2xl">🍫</span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-semibold ${out ? "line-through" : ""}`}>{d.name}</p>
                      <p className="text-sm font-semibold tabular-nums text-gold">{brl(d.price)}</p>
                    </div>
                    {out ? (
                      <StockTag />
                    ) : (
                      <Stepper
                        count={count}
                        label={d.name}
                        onAdd={() => cart.changeDessert(d.key, 1)}
                        onRemove={() => cart.changeDessert(d.key, -1)}
                      />
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        <div className="mt-14 flex justify-center">
          <Button variant="gold" size="xl" onClick={() => cart.setBagOpen(true)}>
            Abrir minha sacola
          </Button>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
