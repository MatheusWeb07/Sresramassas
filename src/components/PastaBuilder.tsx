import { Check, ChevronDown, Minus, Plus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { EmojiRotator, useSmoothContainer } from "@/components/kit";
import { OptionCard } from "@/components/order/OptionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/lib/cart";
import {
  BASE_MIXABLE_SAUCES,
  BEVERAGE_CATEGORIES,
  brl,
  DESSERT_ITEMS,
  FINISHINGS,
  getTodayDailyPasta,
  INGREDIENTS,
  LASAGNA_ITEMS,
  LASAGNA_WEIGHT_INFO,
  MIXED_SAUCE_PRICE,
  PASTAS,
  SAUCES,
  SAUTES,
  SHRIMP_PRICE,
  SIZES,
  sizeInfo,
  type SizeId,
} from "@/lib/menu";
import { isItemUnavailable } from "@/lib/stock";

function Section({
  title,
  hint,
  meta,
  done,
  children,
}: {
  title: string;
  hint?: string | undefined;
  meta?: string | undefined;
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-primary-foreground transition-all duration-200 ${
              done ? "border-gold bg-gradient-gold" : "border-white/20 bg-white/5"
            }`}
          >
            {done ? <Check className="size-3.5" /> : null}
          </span>
          <div>
            <h3 className="font-display text-lg leading-tight font-semibold">{title}</h3>
            {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
          </div>
        </div>
        {meta ? <span className="shrink-0 text-xs font-medium text-gold">{meta}</span> : null}
      </div>
      {children}
    </section>
  );
}

function MiniCounter({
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
        className="bg-gradient-gold text-primary-foreground grid size-8 shrink-0 place-items-center rounded-full transition-transform hover:scale-105 active:scale-90"
      >
        <Plus className="size-3.5" />
      </button>
    );
  }
  return (
    <div className="inline-flex shrink-0 items-center rounded-full border border-white/15 bg-white/[0.06] p-0.5">
      <button
        type="button"
        aria-label={`Remover ${label}`}
        onClick={onRemove}
        className="grid size-7 place-items-center rounded-full text-foreground hover:bg-white/10 active:scale-90"
      >
        <Minus className="size-3" />
      </button>
      <span className="w-6 text-center text-xs font-bold tabular-nums">{count}</span>
      <button
        type="button"
        aria-label={`Adicionar mais ${label}`}
        onClick={onAdd}
        className="bg-gradient-gold text-primary-foreground grid size-7 place-items-center rounded-full active:scale-90"
      >
        <Plus className="size-3" />
      </button>
    </div>
  );
}

function adjustCount(prev: Record<string, number>, key: string, delta: number) {
  const next = Math.max(0, (prev[key] || 0) + delta);
  if (next === 0) {
    const copy = { ...prev };
    delete copy[key];
    return copy;
  }
  return { ...prev, [key]: next };
}

export function PastaBuilder() {
  const {
    builderOpen,
    builderOpts,
    closeBuilder,
    addPasta,
    changeLasagna,
    changeBeverage,
    changeDessert,
    unavailable,
  } = useCart();

  const scrollRef = useRef<HTMLDivElement>(null);
  useSmoothContainer(scrollRef, builderOpen);

  // Tipo de prato principal: Macarrão ou Lasanha
  const [dishType, setDishType] = useState<"macarrao" | "lasanha">("macarrao");

  // Estado do Macarrão
  const [size, setSize] = useState<SizeId | null>(null);
  const [pasta, setPasta] = useState<string | null>(null);
  const [sauceMode, setSauceMode] = useState<string | null>(null);
  const [sauces, setSauces] = useState<string[]>([]);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [isDailyPasta, setIsDailyPasta] = useState(false);
  const [shrimp, setShrimp] = useState(false);
  const [saute, setSaute] = useState<string | null>(null);
  const [finishing, setFinishing] = useState<string[]>([]);
  const [massaLabel, setMassaLabel] = useState("");

  // Rascunho de Lasanhas, Bebidas e Doces adicionados junto na montagem
  const [draftLasagnas, setDraftLasagnas] = useState<Record<string, number>>({});
  const [draftBeverages, setDraftBeverages] = useState<Record<string, number>>({});
  const [draftDesserts, setDraftDesserts] = useState<Record<string, number>>({});
  const [openDrinks, setOpenDrinks] = useState(false);
  const [openDesserts, setOpenDesserts] = useState(false);

  const todayDaily = getTodayDailyPasta();
  const isSundayDaily = isDailyPasta && todayDaily?.dayOfWeek === 0;
  const isFixedSauceDaily = isDailyPasta && !isSundayDaily;

  function resetAll() {
    setDishType("macarrao");
    setSize(null);
    setPasta(null);
    setSauceMode(null);
    setSauces([]);
    setIngredients([]);
    setIsDailyPasta(false);
    setShrimp(false);
    setSaute(null);
    setFinishing([]);
    setMassaLabel("");
    setDraftLasagnas({});
    setDraftBeverages({});
    setDraftDesserts({});
    setOpenDrinks(false);
    setOpenDesserts(false);
  }

  function applyDaily(preferredSize?: SizeId) {
    if (!todayDaily) return;
    setDishType("macarrao");
    setIsDailyPasta(true);
    const firstAvailable = SIZES.find((s) => !isItemUnavailable([s.id, s.label], unavailable))?.id;
    const chosen = preferredSize ?? firstAvailable;
    if (chosen) setSize(chosen);
    if (PASTAS.some((p) => p.id === todayDaily.pasta)) setPasta(todayDaily.pasta);
    if (todayDaily.sauce === "Misturado") {
      setSauceMode("Misturado");
      setSauces(["Molho Branco", "Bolonhesa"]);
    } else if (SAUCES.some((s) => s.id === todayDaily.sauce)) {
      setSauceMode(todayDaily.sauce);
      setSauces([todayDaily.sauce]);
    }
    setIngredients(todayDaily.ingredients);
  }

  useEffect(() => {
    if (!builderOpen) return;
    resetAll();
    if (builderOpts?.dish) setDishType(builderOpts.dish);
    if (builderOpts?.daily) applyDaily(builderOpts.size);
    else if (builderOpts?.size) setSize(builderOpts.size);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBuilder();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [builderOpen]);

  const info = sizeInfo(size);
  const sizeLimit = info?.limit ?? 0;

  const baseSizePrice = useMemo(() => {
    if (!size) return 0;
    if (isDailyPasta) return size === "kids" ? 19.99 : size === "pequeno" ? 24 : 27;
    return info?.price ?? 0;
  }, [size, isDailyPasta, info]);

  const extraCount = isDailyPasta ? 0 : Math.max(0, ingredients.length - sizeLimit);
  const extraFee = extraCount * 1;
  const mixedFee = sauceMode === "Misturado" ? MIXED_SAUCE_PRICE : 0;
  const pastaTotal = baseSizePrice + extraFee + (shrimp ? SHRIMP_PRICE : 0) + mixedFee;

  const draftLasagnaCount = useMemo(
    () => Object.values(draftLasagnas).reduce((a, b) => a + b, 0),
    [draftLasagnas],
  );
  const draftLasagnaTotal = useMemo(
    () => LASAGNA_ITEMS.reduce((sum, item) => sum + item.price * (draftLasagnas[item.id] || 0), 0),
    [draftLasagnas],
  );

  const draftBeverageCount = useMemo(
    () => Object.values(draftBeverages).reduce((a, b) => a + b, 0),
    [draftBeverages],
  );
  const draftBeverageTotal = useMemo(() => {
    let sum = 0;
    for (const cat of BEVERAGE_CATEGORIES) {
      for (const item of cat.items) {
        sum += item.price * (draftBeverages[item.id] || 0);
      }
    }
    return sum;
  }, [draftBeverages]);

  const draftDessertCount = useMemo(
    () => Object.values(draftDesserts).reduce((a, b) => a + b, 0),
    [draftDesserts],
  );
  const draftDessertTotal = useMemo(() => {
    let sum = 0;
    for (const item of DESSERT_ITEMS) {
      if (item.hasFlavors && item.flavors) {
        for (const f of item.flavors) {
          sum += item.price * (draftDesserts[`${item.id}_${f}`] || 0);
        }
      } else {
        sum += item.price * (draftDesserts[item.id] || 0);
      }
    }
    return sum;
  }, [draftDesserts]);

  const total =
    (dishType === "macarrao" ? pastaTotal : draftLasagnaTotal) +
    draftBeverageTotal +
    draftDessertTotal;

  const sauceOk =
    sauceMode === "Misturado" ? sauces.length === 2 : !!sauceMode && sauces.length === 1;

  const pastaChecks = [
    { ok: !!size, label: "o tamanho" },
    { ok: !!pasta, label: "o tipo de massa" },
    { ok: sauceOk, label: sauceMode === "Misturado" ? "2 molhos" : "o molho" },
    { ok: ingredients.length > 0, label: "ao menos 1 ingrediente" },
    { ok: !!saute, label: "o refogado" },
    { ok: massaLabel.trim().length > 0, label: "o nome de quem vai comer" },
  ];

  const missing =
    dishType === "macarrao"
      ? pastaChecks.find((c) => !c.ok)
      : draftLasagnaCount === 0
        ? { ok: false, label: "pelo menos 1 sabor de lasanha" }
        : undefined;

  const progress =
    dishType === "macarrao"
      ? (pastaChecks.filter((c) => c.ok).length / pastaChecks.length) * 100
      : draftLasagnaCount > 0
        ? 100
        : 20;

  function toggleIngredient(id: string) {
    if (
      isItemUnavailable(
        [id, id === "Azeitona comum" ? "Azeitona preta" : undefined],
        unavailable,
      )
    ) {
      toast.error("Ingrediente esgotado", { description: `${id} está indisponível hoje.` });
      return;
    }
    if (isDailyPasta) {
      toast.info("Ingredientes fixos", { description: "Na Massa do Dia a receita é fixa." });
      return;
    }
    setIngredients((prev) => {
      if (prev.includes(id)) return prev.filter((i) => i !== id);
      if (sizeLimit > 0 && prev.length + 1 > sizeLimit) {
        toast.info("Ingrediente extra (+ R$ 1,00)", {
          description: `${id} passa dos ${sizeLimit} inclusos no tamanho escolhido.`,
        });
      }
      return [...prev, id];
    });
  }

  function toggleFinishing(id: string) {
    setFinishing((prev) => {
      if (prev.includes(id)) return prev.filter((f) => f !== id);
      if (prev.length >= 3) {
        toast.info("Máximo de 3 finalizações por prato.");
        return prev;
      }
      return [...prev, id];
    });
  }

  function submit() {
    if (missing) return;

    if (dishType === "macarrao") {
      if (!size || !pasta || !saute) return;
      const formattedSauce =
        sauceMode === "Misturado"
          ? `Misturado (${sauces.join(" + ")})`
          : sauces[0] || sauceMode || "";
      addPasta({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        size,
        pasta,
        sauces: [formattedSauce],
        isMixedSauce: sauceMode === "Misturado",
        ingredients,
        isDailyPasta,
        extraIngredientsFee: extraFee,
        shrimp,
        saute,
        finishing,
        massaLabel: massaLabel.trim(),
        total: pastaTotal,
      });
    } else {
      for (const [id, qty] of Object.entries(draftLasagnas)) {
        if (qty > 0) changeLasagna(id, qty);
      }
    }

    // Bebidas e doces entram separados na sacola
    for (const [id, qty] of Object.entries(draftBeverages)) {
      if (qty > 0) changeBeverage(id, qty);
    }
    for (const [key, qty] of Object.entries(draftDesserts)) {
      if (qty > 0) changeDessert(key, qty);
    }

    const extrasCount = draftBeverageCount + draftDessertCount;
    toast.success("Adicionado à sacola", {
      description:
        dishType === "macarrao"
          ? `${info?.label} · ${pasta}${extrasCount > 0 ? ` + ${extrasCount} extra(s) separados na sacola` : ""}`
          : `${draftLasagnaCount} lasanha(s)${extrasCount > 0 ? ` + ${extrasCount} extra(s) separados na sacola` : ""}`,
    });
    closeBuilder();
  }

  if (!builderOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Fechar montador"
        onClick={closeBuilder}
        className="animate-fade-in absolute inset-0 bg-black/45"
      />

      <div className="glass-strong animate-sheet-up relative flex max-h-[94dvh] w-full max-w-2xl flex-col rounded-t-[2rem] sm:rounded-[2rem]">
        {/* Topo */}
        <div className="border-b border-white/10 px-5 pt-5 pb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="glass-tile grid size-12 place-items-center rounded-2xl">
                {dishType === "macarrao" ? (
                  <EmojiRotator className="text-2xl" interval={1200} />
                ) : (
                  <span className="text-2xl">🧀</span>
                )}
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold">Monte seu pedido</h2>
                <p className="text-xs text-muted-foreground">
                  {missing
                    ? `Falta escolher ${missing.label}`
                    : "Tudo certo, pode adicionar à sacola"}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Fechar"
              onClick={closeBuilder}
              className="glass-tile grid size-10 place-items-center rounded-full hover:bg-white/10 active:scale-90"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Seletor principal: Macarrão ou Lasanha */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-full border border-white/15 bg-white/[0.05] p-1">
            <button
              type="button"
              onClick={() => setDishType("macarrao")}
              className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-semibold transition-all sm:text-sm ${
                dishType === "macarrao"
                  ? "bg-gradient-gold text-primary-foreground shadow-gold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>🍝</span> Macarrão
            </button>
            <button
              type="button"
              onClick={() => setDishType("lasanha")}
              className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-semibold transition-all sm:text-sm ${
                dishType === "lasanha"
                  ? "bg-gradient-gold text-primary-foreground shadow-gold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>🧀</span> Lasanha (800g)
            </button>
          </div>

          <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-gold transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Corpo */}
        <div
          ref={scrollRef}
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-6"
        >
          <div className="space-y-8">
            {dishType === "macarrao" ? (
              <>
                {todayDaily ? (
                  <div className="glass-gold flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-semibold text-gold">
                        Massa do dia · {todayDaily.dayName.toLowerCase()}
                      </p>
                      <p className="font-display font-semibold">{todayDaily.title}</p>
                      <p className="text-xs text-muted-foreground">{todayDaily.desc}</p>
                    </div>
                    {isDailyPasta ? (
                      <Button
                        type="button"
                        variant="glass"
                        size="sm"
                        onClick={() => {
                          setIsDailyPasta(false);
                          setIngredients([]);
                        }}
                      >
                        Montar do zero
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="gold"
                        size="sm"
                        onClick={() => applyDaily(size ?? undefined)}
                      >
                        Aplicar
                      </Button>
                    )}
                  </div>
                ) : null}

                <Section
                  title="Tamanho"
                  hint={
                    isDailyPasta
                      ? "Preços promocionais da Massa do Dia."
                      : "Define quantos ingredientes entram sem custo (extra + R$ 1,00)."
                  }
                  done={!!size}
                >
                  <div className="grid gap-3 sm:grid-cols-3">
                    {SIZES.map((s) => {
                      const out = isItemUnavailable([s.id, s.label], unavailable);
                      const price = isDailyPasta
                        ? s.id === "kids"
                          ? 19.99
                          : s.id === "pequeno"
                            ? 24
                            : 27
                        : s.price;
                      return (
                        <OptionCard
                          key={s.id}
                          title={s.label}
                          description={
                            out ? "Temporariamente esgotado" : `Até ${s.limit} ingredientes`
                          }
                          price={brl(price)}
                          selected={size === s.id}
                          disabled={out}
                          badge={out ? "Esgotado" : isDailyPasta ? "Promoção" : undefined}
                          onClick={() => setSize(s.id)}
                        />
                      );
                    })}
                  </div>
                </Section>

                <Section title="Tipo de macarrão" done={!!pasta}>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {PASTAS.map((p) => {
                      const out = isItemUnavailable(p.id, unavailable);
                      return (
                        <OptionCard
                          key={p.id}
                          title={p.id}
                          description={out ? "Temporariamente esgotado" : p.desc}
                          selected={pasta === p.id}
                          disabled={out}
                          badge={out ? "Esgotado" : undefined}
                          onClick={() => setPasta(p.id)}
                        />
                      );
                    })}
                  </div>
                </Section>

                <Section
                  title="Molho"
                  hint={
                    isFixedSauceDaily
                      ? "Na Massa do Dia o molho segue a receita."
                      : "Escolha um molho ou misture dois."
                  }
                  done={sauceOk}
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    {SAUCES.map((s) => {
                      const out = isItemUnavailable(s.id, unavailable);
                      const locked = isFixedSauceDaily && sauceMode !== s.id;
                      return (
                        <OptionCard
                          key={s.id}
                          title={s.id}
                          description={out ? "Temporariamente esgotado" : s.desc}
                          selected={sauceMode === s.id}
                          disabled={out || locked}
                          badge={out ? "Esgotado" : undefined}
                          onClick={() => {
                            setSauceMode(s.id);
                            setSauces(s.id === "Misturado" ? [] : [s.id]);
                          }}
                        />
                      );
                    })}
                  </div>
                  {sauceMode === "Misturado" ? (
                    <div className="glass-tile animate-pop rounded-2xl p-4">
                      <p className="text-xs font-semibold">
                        Escolha exatamente 2 molhos ({sauces.length}/2)
                      </p>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {BASE_MIXABLE_SAUCES.map((ms) => {
                          const out = isItemUnavailable(ms.id, unavailable);
                          const selected = sauces.includes(ms.id);
                          return (
                            <OptionCard
                              key={ms.id}
                              compact
                              title={ms.id}
                              selected={selected}
                              disabled={out || (!selected && sauces.length >= 2)}
                              badge={out ? "Esgotado" : undefined}
                              onClick={() =>
                                setSauces((prev) =>
                                  prev.includes(ms.id)
                                    ? prev.filter((x) => x !== ms.id)
                                    : prev.length >= 2
                                      ? prev
                                      : [...prev, ms.id],
                                )
                              }
                            />
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </Section>

                <Section
                  title="Ingredientes"
                  hint={
                    isDailyPasta
                      ? "Receita fixa da Massa do Dia."
                      : sizeLimit > 0
                        ? `Até ${sizeLimit} inclusos. Cada extra custa R$ 1,00.`
                        : "Escolha o tamanho para ver quantos entram inclusos."
                  }
                  meta={`${ingredients.length} selecionados${extraCount > 0 ? ` (+${extraCount} extra)` : ""}`}
                  done={ingredients.length > 0}
                >
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {INGREDIENTS.map((i) => {
                      const out = isItemUnavailable(
                        [i.id, i.id === "Azeitona comum" ? "Azeitona preta" : undefined],
                        unavailable,
                      );
                      const selected = ingredients.includes(i.id);
                      const disabled = out || (isDailyPasta && !selected);
                      return (
                        <button
                          key={i.id}
                          type="button"
                          disabled={disabled}
                          aria-pressed={selected}
                          onClick={() => toggleIngredient(i.id)}
                          className={`glass-tile flex h-12 w-full items-center justify-between gap-2 rounded-xl px-3 text-left transition-colors duration-150 ${
                            selected
                              ? "!border-gold/75 !bg-gold/[0.16]"
                              : "hover:border-white/25 hover:bg-white/[0.1]"
                          } ${disabled && !selected ? "cursor-not-allowed opacity-40" : "active:scale-[0.98]"}`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {i.emoji.startsWith("/") ? (
                              <img
                                src={i.emoji}
                                alt={i.id}
                                className="size-4 shrink-0 object-contain"
                              />
                            ) : (
                              <span className="shrink-0 text-base leading-none">{i.emoji}</span>
                            )}
                            <span
                              className={`truncate text-xs font-medium sm:text-[13px] ${
                                out ? "line-through text-muted-foreground" : "text-foreground"
                              }`}
                              title={i.id}
                            >
                              {i.id}
                            </span>
                          </span>
                          {out ? (
                            <span className="shrink-0 rounded-full bg-destructive/20 px-1.5 py-0.5 text-[9px] font-semibold text-destructive">
                              Esg.
                            </span>
                          ) : (
                            <span
                              className={`grid size-4 shrink-0 place-items-center rounded-full border ${
                                selected
                                  ? "border-gold bg-gradient-gold text-primary-foreground"
                                  : "border-white/20 bg-white/5"
                              }`}
                            >
                              {selected ? <Check className="size-2.5" /> : null}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </Section>

                <div className="grid gap-8 sm:grid-cols-2">
                  <Section title="Camarão" hint="Opcional." done={shrimp}>
                    <OptionCard
                      title="Adicionar camarão"
                      description="Camarão salteado no prato."
                      emoji="🍤"
                      price={`+ ${brl(SHRIMP_PRICE)}`}
                      selected={shrimp}
                      onClick={() => setShrimp((v) => !v)}
                    />
                  </Section>

                  <Section title="Refogado" done={!!saute}>
                    <div className="grid gap-2.5">
                      {SAUTES.map((s) => {
                        const out = isItemUnavailable(s.id, unavailable);
                        return (
                          <OptionCard
                            key={s.id}
                            compact
                            title={s.id}
                            emoji={s.emoji}
                            description={out ? "Indisponível" : s.desc}
                            selected={saute === s.id}
                            disabled={out}
                            badge={out ? "Esgotado" : undefined}
                            onClick={() => setSaute(s.id)}
                          />
                        );
                      })}
                    </div>
                  </Section>
                </div>

                <Section
                  title="Finalização"
                  hint="Escolha até 3 (opcional)."
                  meta={`${finishing.length}/3`}
                  done={finishing.length > 0}
                >
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {FINISHINGS.map((f) => {
                      const out = isItemUnavailable(f.id, unavailable);
                      const selected = finishing.includes(f.id);
                      const disabled = out || (!selected && finishing.length >= 3);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          disabled={disabled}
                          aria-pressed={selected}
                          onClick={() => toggleFinishing(f.id)}
                          className={`glass-tile flex h-12 w-full items-center justify-between gap-2 rounded-xl px-3 text-left transition-colors duration-150 ${
                            selected
                              ? "!border-gold/75 !bg-gold/[0.16]"
                              : "hover:border-white/25 hover:bg-white/[0.1]"
                          } ${disabled && !selected ? "cursor-not-allowed opacity-40" : "active:scale-[0.98]"}`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="shrink-0 text-base leading-none">{f.emoji}</span>
                            <span
                              className={`truncate text-xs font-medium sm:text-[13px] ${
                                out ? "line-through text-muted-foreground" : "text-foreground"
                              }`}
                              title={f.id}
                            >
                              {f.id}
                            </span>
                          </span>
                          {out ? (
                            <span className="shrink-0 rounded-full bg-destructive/20 px-1.5 py-0.5 text-[9px] font-semibold text-destructive">
                              Esg.
                            </span>
                          ) : (
                            <span
                              className={`grid size-4 shrink-0 place-items-center rounded-full border ${
                                selected
                                  ? "border-gold bg-gradient-gold text-primary-foreground"
                                  : "border-white/20 bg-white/5"
                              }`}
                            >
                              {selected ? <Check className="size-2.5" /> : null}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </Section>

                <Section
                  title="Para quem é esta massa?"
                  hint="Identificamos a embalagem com este nome."
                  done={massaLabel.trim().length > 0}
                >
                  <Label htmlFor="massa-label" className="sr-only">
                    Nome
                  </Label>
                  <Input
                    id="massa-label"
                    value={massaLabel}
                    maxLength={50}
                    placeholder="Ex.: Maria, João, Meu prato…"
                    onChange={(e) => setMassaLabel(e.target.value)}
                  />
                </Section>
              </>
            ) : (
              /* ESCOLHA DE LASANHA (800g) */
              <Section
                title="Escolha o sabor da lasanha"
                hint={`Porção única de ${LASAGNA_WEIGHT_INFO}.`}
                meta={draftLasagnaCount > 0 ? `${draftLasagnaCount} selecionada(s)` : undefined}
                done={draftLasagnaCount > 0}
              >
                <div className="space-y-2.5">
                  {LASAGNA_ITEMS.map((item) => {
                    const out = isItemUnavailable([item.id, item.name], unavailable);
                    const qty = draftLasagnas[item.id] || 0;
                    return (
                      <div
                        key={item.id}
                        className={`glass-tile flex items-center justify-between gap-3 rounded-2xl p-4 ${
                          qty > 0 ? "!border-gold/70 !bg-gold/[0.12]" : ""
                        } ${out ? "opacity-45" : ""}`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">🧀</span>
                            <p
                              className={`font-display text-base font-semibold ${
                                out ? "line-through text-muted-foreground" : ""
                              }`}
                            >
                              {item.name}
                            </p>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {item.desc}
                          </p>
                          <p className="mt-1.5 text-sm font-semibold tabular-nums text-gold">
                            {brl(item.price)}
                          </p>
                        </div>
                        {out ? (
                          <span className="shrink-0 rounded-full bg-destructive/20 px-2.5 py-0.5 text-[10px] font-semibold text-destructive">
                            Esgotado
                          </span>
                        ) : (
                          <MiniCounter
                            count={qty}
                            label={item.name}
                            onAdd={() => setDraftLasagnas((p) => adjustCount(p, item.id, 1))}
                            onRemove={() => setDraftLasagnas((p) => adjustCount(p, item.id, -1))}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </Section>
            )}

            {/* ADICIONAR BEBIDAS E DOCES JUNTO (ENTRAM SEPARADOS NA SACOLA) */}
            <div className="space-y-3 border-t border-white/10 pt-6">
              <div>
                <p className="font-display text-base font-semibold">
                  Quer acompanhar com bebidas ou doces?
                </p>
                <p className="text-xs text-muted-foreground">
                  Opcional — eles serão adicionados separados na sua sacola.
                </p>
              </div>

              {/* Acordeão de Bebidas */}
              <div className="glass-tile overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => setOpenDrinks((v) => !v)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-white/[0.04]"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold">
                    <span className="text-lg">🥤</span>
                    Bebidas
                    {draftBeverageCount > 0 ? (
                      <span className="rounded-full bg-gradient-gold px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                        {draftBeverageCount}
                      </span>
                    ) : null}
                  </span>
                  <ChevronDown
                    className={`size-4 text-muted-foreground transition-transform duration-200 ${
                      openDrinks ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openDrinks ? (
                  <div className="space-y-3 border-t border-white/10 p-3.5">
                    {BEVERAGE_CATEGORIES.map((cat) => (
                      <div key={cat.id} className="space-y-1.5">
                        <p className="text-xs font-semibold text-gold">{cat.name}</p>
                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {cat.items.map((item) => {
                            const out = isItemUnavailable(
                              [
                                item.id,
                                item.name,
                                `${cat.name} — ${item.name}`,
                                `${cat.name} - ${item.name}`,
                              ],
                              unavailable,
                            );
                            const qty = draftBeverages[item.id] || 0;
                            return (
                              <div
                                key={item.id}
                                className={`flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 ${
                                  qty > 0 ? "border-gold/60 bg-gold/10" : ""
                                } ${out ? "opacity-45" : ""}`}
                              >
                                <div className="min-w-0">
                                  <p
                                    className={`truncate text-xs font-medium ${
                                      out ? "line-through" : ""
                                    }`}
                                  >
                                    {item.name}
                                  </p>
                                  <p className="text-[11px] tabular-nums text-muted-foreground">
                                    {brl(item.price)}
                                  </p>
                                </div>
                                {out ? (
                                  <span className="text-[10px] font-semibold text-destructive">
                                    Esg.
                                  </span>
                                ) : (
                                  <MiniCounter
                                    count={qty}
                                    label={item.name}
                                    onAdd={() =>
                                      setDraftBeverages((p) => adjustCount(p, item.id, 1))
                                    }
                                    onRemove={() =>
                                      setDraftBeverages((p) => adjustCount(p, item.id, -1))
                                    }
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Acordeão de Doces */}
              <div className="glass-tile overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => setOpenDesserts((v) => !v)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-white/[0.04]"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold">
                    <span className="text-lg">🍫</span>
                    Doces e sobremesas
                    {draftDessertCount > 0 ? (
                      <span className="rounded-full bg-gradient-gold px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                        {draftDessertCount}
                      </span>
                    ) : null}
                  </span>
                  <ChevronDown
                    className={`size-4 text-muted-foreground transition-transform duration-200 ${
                      openDesserts ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openDesserts ? (
                  <div className="grid gap-1.5 border-t border-white/10 p-3.5 sm:grid-cols-2">
                    {DESSERT_ITEMS.flatMap((item) =>
                      item.hasFlavors && item.flavors
                        ? item.flavors.map((f) => ({
                            key: `${item.id}_${f}`,
                            name: `${item.name} — ${f}`,
                            price: item.price,
                            aliases: [
                              `${item.id}_${f}`,
                              `${item.name} — ${f}`,
                              `${item.name} - ${f}`,
                              f,
                            ],
                          }))
                        : [
                            {
                              key: item.id,
                              name: item.name,
                              price: item.price,
                              aliases: [item.id, item.name],
                            },
                          ],
                    ).map((d) => {
                      const out = isItemUnavailable(d.aliases, unavailable);
                      const qty = draftDesserts[d.key] || 0;
                      return (
                        <div
                          key={d.key}
                          className={`flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 ${
                            qty > 0 ? "border-gold/60 bg-gold/10" : ""
                          } ${out ? "opacity-45" : ""}`}
                        >
                          <div className="min-w-0">
                            <p
                              className={`truncate text-xs font-medium ${
                                out ? "line-through" : ""
                              }`}
                            >
                              {d.name}
                            </p>
                            <p className="text-[11px] tabular-nums text-muted-foreground">
                              {brl(d.price)}
                            </p>
                          </div>
                          {out ? (
                            <span className="text-[10px] font-semibold text-destructive">Esg.</span>
                          ) : (
                            <MiniCounter
                              count={qty}
                              label={d.name}
                              onAdd={() => setDraftDesserts((p) => adjustCount(p, d.key, 1))}
                              onRemove={() => setDraftDesserts((p) => adjustCount(p, d.key, -1))}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé */}
        <div className="flex items-center justify-between gap-4 border-t border-white/10 p-4 sm:p-5">
          <div>
            <p className="text-[11px] text-muted-foreground">Total a adicionar</p>
            <p className="font-display text-2xl font-semibold tabular-nums text-gold">
              {brl(total)}
            </p>
          </div>
          <Button variant="gold" size="lg" disabled={!!missing} onClick={submit}>
            <Plus className="size-4" /> Adicionar à sacola
          </Button>
        </div>
      </div>
    </div>
  );
}
