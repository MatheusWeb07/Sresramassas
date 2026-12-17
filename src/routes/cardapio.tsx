import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";

import { Reveal, Stepper } from "@/components/kit";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import {
  BEVERAGE_CATEGORIES,
  brl,
  DAILY_PASTAS,
  DESSERT_ITEMS,
  FINISHINGS,
  INGREDIENTS,
  LASAGNA_ITEMS,
  LASAGNA_PRICE,
  LASAGNA_WEIGHT_INFO,
  MIXED_SAUCE_PRICE,
  PASTAS,
  SAUCES,
  SAUTES,
  SHRIMP_PRICE,
  SIZES,
} from "@/lib/menu";
import { isItemUnavailable } from "@/lib/stock";

export const Route = createFileRoute("/cardapio")({
  head: () => ({
    meta: [
      { title: "Cardápio — Sr e Sra Massas" },
      {
        name: "description",
        content:
          "Confira nossas lasanhas de 800g, massas artesanais montadas na hora, molhos, ingredientes, bebidas e sobremesas.",
      },
    ],
  }),
  component: Cardapio,
});

function StockPill() {
  return (
    <span className="shrink-0 rounded-full bg-destructive/20 px-2 py-0.5 text-[10px] font-semibold text-destructive">
      Esgotado
    </span>
  );
}

function Cardapio() {
  const cart = useCart();
  const today = new Date().getDay();

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen pt-3">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        {/* Cabeçalho */}
        <header className="flex flex-col justify-between gap-5 pt-8 pb-6 sm:pt-12 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-gold">Disponibilidade atualizada em tempo real</p>
            <h1 className="mt-1.5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Nosso Cardápio
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Explore todas as opções da casa. Você pode adicionar lasanhas, bebidas e doces direto na
              sacola ou abrir o montador de massas a qualquer momento.
            </p>
          </div>
          <Button variant="gold" size="lg" className="shrink-0" onClick={() => cart.openBuilder()}>
            <Sparkles className="size-4" /> Montar minha massa
          </Button>
        </header>

        {/* Barra de categorias flutuante em vidro */}
        <nav className="sticky top-[4.75rem] z-40 -mx-1 mb-10">
          <div className="glass-strong flex gap-1.5 overflow-x-auto rounded-full p-1.5">
            {[
              { id: "lasanhas", label: "Lasanhas 800g" },
              { id: "massa-do-dia", label: "Massa do dia" },
              { id: "monte-sua-massa", label: "Monte sua massa" },
              { id: "bebidas", label: "Bebidas" },
              { id: "doces", label: "Doces" },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => jumpTo(c.id)}
                className="shrink-0 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
              >
                {c.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="space-y-16">
          {/* LASANHAS */}
          <section id="lasanhas" className="scroll-mt-40">
            <Reveal>
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-3xl font-semibold">Lasanhas artesanais</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Porção única de {LASAGNA_WEIGHT_INFO} · {brl(LASAGNA_PRICE)} cada
                  </p>
                </div>
              </div>
            </Reveal>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {LASAGNA_ITEMS.map((item, idx) => {
                const out = isItemUnavailable([item.id, item.name], cart.unavailable);
                const count = cart.lasagnas[item.id] || 0;
                return (
                  <Reveal key={item.id} delay={idx * 60}>
                    <div
                      className={`glass flex h-full flex-col justify-between gap-4 rounded-3xl p-5 ${
                        out ? "opacity-55" : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="glass-gold grid size-12 place-items-center rounded-2xl text-2xl">
                            🧀
                          </span>
                          {out ? <StockPill /> : null}
                        </div>
                        <h3
                          className={`mt-4 font-display text-xl font-semibold ${
                            out ? "line-through text-muted-foreground" : ""
                          }`}
                        >
                          {item.name}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {item.desc}
                        </p>
                      </div>
                      <div className="flex items-center justify-between border-t border-white/10 pt-3">
                        <div>
                          <p className="font-display text-xl font-semibold tabular-nums text-gold">
                            {brl(item.price)}
                          </p>
                          <p className="text-[11px] text-muted-foreground">800g · serve até 2</p>
                        </div>
                        {!out ? (
                          <Stepper
                            count={count}
                            label={item.name}
                            onAdd={() => cart.changeLasagna(item.id, 1)}
                            onRemove={() => cart.changeLasagna(item.id, -1)}
                          />
                        ) : null}
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>

          {/* MASSA DO DIA */}
          <section id="massa-do-dia" className="scroll-mt-40">
            <Reveal>
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-3xl font-semibold">Massa do dia</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Kids {brl(19.99)} · Pequena {brl(24)} · Grande {brl(27)} · Segunda-feira fechado
                  </p>
                </div>
              </div>
            </Reveal>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DAILY_PASTAS.map((dp) => {
                const isToday = today === dp.dayOfWeek;
                return (
                  <div
                    key={dp.dayOfWeek}
                    className={`flex flex-col justify-between rounded-3xl p-5 ${
                      isToday ? "glass-gold" : "glass"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-gold">
                          {dp.dayName.charAt(0) + dp.dayName.slice(1).toLowerCase()}
                        </span>
                        <span className="flex items-center gap-2">
                          {isToday ? (
                            <span className="rounded-full bg-gradient-gold px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                              Hoje
                            </span>
                          ) : null}
                          <span className="text-xl">{dp.emoji}</span>
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold">{dp.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{dp.desc}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-muted-foreground">
                      <span>
                        {dp.pasta} · {dp.sauce}
                      </span>
                      {isToday ? (
                        <button
                          type="button"
                          onClick={() => cart.openBuilder({ daily: true })}
                          className="font-semibold text-gold hover:underline"
                        >
                          Pedir →
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* MONTE SUA MASSA */}
          <section id="monte-sua-massa" className="scroll-mt-40 space-y-6">
            <Reveal>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-3xl font-semibold">Monte sua massa</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Tudo o que você pode combinar no seu prato artesanal
                  </p>
                </div>
                <Button variant="goldOutline" size="sm" onClick={() => cart.openBuilder()}>
                  Abrir montador <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </Reveal>

            {/* Tamanhos */}
            <div className="grid gap-3 sm:grid-cols-3">
              {SIZES.map((s) => {
                const out = isItemUnavailable([s.id, s.label], cart.unavailable);
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={out}
                    onClick={() => cart.openBuilder({ size: s.id })}
                    className={`glass flex flex-col items-start justify-between rounded-3xl p-5 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98] ${
                      out ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          out ? "line-through text-muted-foreground" : "text-foreground"
                        }`}
                      >
                        {s.label}
                      </span>
                      {out ? <StockPill /> : null}
                    </div>
                    <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-gold">
                      {brl(s.price)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Até {s.limit} ingredientes inclusos (extra + R$ 1,00)
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Massas e Molhos */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="glass rounded-3xl p-5">
                <h3 className="font-display text-lg font-semibold text-gold">Tipos de massa</h3>
                <ul className="mt-3 divide-y divide-white/10">
                  {PASTAS.map((p) => {
                    const out = isItemUnavailable(p.id, cart.unavailable);
                    return (
                      <li
                        key={p.id}
                        className={`flex items-baseline justify-between gap-3 py-3 ${
                          out ? "opacity-50" : ""
                        }`}
                      >
                        <div>
                          <p className={`text-sm font-semibold ${out ? "line-through" : ""}`}>
                            {p.id}
                          </p>
                          <p className="text-xs text-muted-foreground">{p.desc}</p>
                        </div>
                        {out ? <StockPill /> : null}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="glass rounded-3xl p-5">
                <h3 className="font-display text-lg font-semibold text-gold">Molhos</h3>
                <ul className="mt-3 divide-y divide-white/10">
                  {SAUCES.map((s) => {
                    const out = isItemUnavailable(s.id, cart.unavailable);
                    return (
                      <li
                        key={s.id}
                        className={`flex items-baseline justify-between gap-3 py-3 ${
                          out ? "opacity-50" : ""
                        }`}
                      >
                        <div>
                          <p className={`text-sm font-semibold ${out ? "line-through" : ""}`}>
                            {s.id}
                          </p>
                          <p className="text-xs text-muted-foreground">{s.desc}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {s.id === "Misturado" && MIXED_SAUCE_PRICE > 0 ? (
                            <span className="text-xs font-semibold tabular-nums text-gold">
                              + {brl(MIXED_SAUCE_PRICE)}
                            </span>
                          ) : null}
                          {out ? <StockPill /> : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Ingredientes em grade uniforme */}
            <div className="glass rounded-3xl p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-gold">Ingredientes</h3>
                <span className="text-xs text-muted-foreground">{INGREDIENTS.length} opções</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {INGREDIENTS.map((i) => {
                  const out = isItemUnavailable(
                    [i.id, i.id === "Azeitona comum" ? "Azeitona preta" : undefined],
                    cart.unavailable,
                  );
                  return (
                    <div
                      key={i.id}
                      className={`glass-tile flex h-11 items-center justify-between gap-2 rounded-xl px-3 ${
                        out ? "opacity-45" : ""
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {i.emoji.startsWith("/") ? (
                          <img src={i.emoji} alt={i.id} className="size-4 shrink-0 object-contain" />
                        ) : (
                          <span className="shrink-0 text-base leading-none">{i.emoji}</span>
                        )}
                        <span
                          className={`truncate text-xs font-medium sm:text-[13px] ${
                            out ? "line-through text-muted-foreground" : "text-foreground"
                          }`}
                        >
                          {i.id}
                        </span>
                      </span>
                      {out ? <StockPill /> : null}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Camarão, Refogado e Finalizações */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="glass rounded-3xl p-5">
                <p className="text-xs font-semibold text-gold">Adicional especial</p>
                <div className="mt-3 flex items-baseline justify-between">
                  <p className="font-display text-lg font-semibold">🍤 Camarão</p>
                  <p className="font-display text-lg font-semibold tabular-nums text-gold">
                    + {brl(SHRIMP_PRICE)}
                  </p>
                </div>
              </div>

              <div className="glass rounded-3xl p-5">
                <p className="text-xs font-semibold text-gold">Refogado</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {SAUTES.map((s) => {
                    const out = isItemUnavailable(s.id, cart.unavailable);
                    return (
                      <li key={s.id} className="flex items-center justify-between gap-2">
                        <span className={out ? "line-through text-muted-foreground" : ""}>
                          {s.emoji} {s.id}
                        </span>
                        {out ? <StockPill /> : null}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="glass rounded-3xl p-5">
                <p className="text-xs font-semibold text-gold">Finalizações (até 3)</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {FINISHINGS.map((f) => {
                    const out = isItemUnavailable(f.id, cart.unavailable);
                    return (
                      <span
                        key={f.id}
                        className={`glass-tile rounded-lg px-2.5 py-1 text-xs ${
                          out ? "line-through text-muted-foreground opacity-50" : "text-foreground"
                        }`}
                      >
                        {f.emoji} {f.id}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* BEBIDAS */}
          <section id="bebidas" className="scroll-mt-40">
            <Reveal>
              <h2 className="font-display text-3xl font-semibold">Bebidas</h2>
            </Reveal>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {BEVERAGE_CATEGORIES.map((cat) => (
                <div key={cat.id} className="glass rounded-3xl p-5">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="size-12 shrink-0 rounded-xl border border-white/10 object-cover"
                    />
                    <h3 className="flex-1 font-display text-base font-semibold">{cat.name}</h3>
                    {cat.defaultPrice ? (
                      <span className="text-sm font-semibold tabular-nums text-gold">
                        {brl(cat.defaultPrice)}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 space-y-2">
                    {cat.items.map((item) => {
                      const out = isItemUnavailable(
                        [
                          item.id,
                          item.name,
                          `${cat.name} — ${item.name}`,
                          `${cat.name} - ${item.name}`,
                        ],
                        cart.unavailable,
                      );
                      const count = cart.beverages[item.id] || 0;
                      return (
                        <div
                          key={item.id}
                          className={`glass-tile flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2 ${
                            out ? "opacity-50" : ""
                          }`}
                        >
                          <div className="min-w-0">
                            <p className={`truncate text-sm font-medium ${out ? "line-through" : ""}`}>
                              {item.name}
                            </p>
                            <p className="text-xs tabular-nums text-muted-foreground">
                              {brl(item.price)}
                            </p>
                          </div>
                          {out ? (
                            <StockPill />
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
              ))}
            </div>
          </section>

          {/* DOCES */}
          <section id="doces" className="scroll-mt-40">
            <Reveal>
              <h2 className="font-display text-3xl font-semibold">Doces e sobremesas</h2>
            </Reveal>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DESSERT_ITEMS.flatMap((item) =>
                item.hasFlavors && item.flavors
                  ? item.flavors.map((f) => ({
                      key: `${item.id}_${f}`,
                      name: `${item.name} — ${f}`,
                      price: item.price,
                      image: item.image,
                      aliases: [`${item.id}_${f}`, `${item.name} — ${f}`, `${item.name} - ${f}`, f],
                    }))
                  : [
                      {
                        key: item.id,
                        name: item.name,
                        price: item.price,
                        image: item.image,
                        aliases: [item.id, item.name],
                      },
                    ],
              ).map((d) => {
                const out = isItemUnavailable(d.aliases, cart.unavailable);
                const count = cart.desserts[d.key] || 0;
                return (
                  <div
                    key={d.key}
                    className={`glass flex items-center gap-3 rounded-2xl p-3.5 ${
                      out ? "opacity-55" : ""
                    }`}
                  >
                    {d.image ? (
                      <img
                        src={d.image}
                        alt={d.name}
                        loading="lazy"
                        className="size-13 shrink-0 rounded-xl border border-white/10 object-cover"
                      />
                    ) : (
                      <span className="glass-tile grid size-13 shrink-0 place-items-center rounded-xl text-2xl">
                        🍫
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-semibold ${out ? "line-through" : ""}`}>
                        {d.name}
                      </p>
                      <p className="text-sm font-semibold tabular-nums text-gold">{brl(d.price)}</p>
                    </div>
                    {out ? (
                      <StockPill />
                    ) : (
                      <Stepper
                        count={count}
                        label={d.name}
                        onAdd={() => cart.changeDessert(d.key, 1)}
                        onRemove={() => cart.changeDessert(d.key, -1)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
