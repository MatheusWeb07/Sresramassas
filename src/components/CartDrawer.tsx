import { useRouterState } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Loader2, MessageCircle, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { EmojiRotator, Stepper, useSmoothContainer } from "@/components/kit";
import { OptionCard } from "@/components/order/OptionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import {
  BEVERAGE_CATEGORIES,
  brl,
  CREDIT_CARD_FEE,
  DELIVERY_FEE,
  DESSERT_ITEMS,
  LASAGNA_ITEMS,
  LASAGNA_WEIGHT_INFO,
  PAYMENT_METHODS,
  type PaymentMethod,
  RESTAURANT_WHATSAPP,
  SHRIMP_PRICE,
  sizeInfo,
  whatsappLink,
} from "@/lib/menu";

type Customer = {
  name: string;
  phone: string;
  orderType: "retirada" | "entrega" | "local";
  address: string;
  number: string;
  complement: string;
  neighborhood: string;
  reference: string;
  notes: string;
};

const EMPTY_CUSTOMER: Customer = {
  name: "",
  phone: "",
  orderType: "retirada",
  address: "",
  number: "",
  complement: "",
  neighborhood: "",
  reference: "",
  notes: "",
};

/** Botão flutuante da sacola no celular. */
export function FloatingBagBar() {
  const { count, totals, bagOpen, builderOpen, setBagOpen, bumpKey } = useCart();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname.startsWith("/admin") || count === 0 || bagOpen || builderOpen) return null;
  return (
    <div className="animate-sheet-up fixed inset-x-4 bottom-4 z-40 md:hidden">
      <button
        type="button"
        onClick={() => setBagOpen(true)}
        className="glass-gold glass-shine flex w-full items-center justify-between rounded-full p-2 pl-5 active:scale-[0.98]"
      >
        <span className="flex items-center gap-3 text-sm font-semibold">
          <span key={bumpKey} className="animate-bump relative grid place-items-center">
            <ShoppingBag className="size-5 text-gold" />
            <span className="absolute -top-2 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] leading-none font-bold text-white shadow">
              {count}
            </span>
          </span>
          Ver sacola
        </span>
        <span className="bg-gradient-gold text-primary-foreground rounded-full px-5 py-2.5 text-sm font-bold tabular-nums">
          {brl(totals.subtotal)}
        </span>
      </button>
    </div>
  );
}

export function CartDrawer() {
  const cart = useCart();
  const { bagOpen, setBagOpen } = cart;
  const scrollRef = useRef<HTMLDivElement>(null);
  useSmoothContainer(scrollRef, bagOpen);
  const [view, setView] = useState<"bag" | "checkout">("bag");
  const [customer, setCustomer] = useState<Customer>(EMPTY_CUSTOMER);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!bagOpen) return;
    setView("bag");
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBagOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [bagOpen, setBagOpen]);

  if (!bagOpen) return null;

  const deliveryFee = customer.orderType === "entrega" ? DELIVERY_FEE : 0;
  const creditFee = paymentMethod === "cartao_credito" ? CREDIT_CARD_FEE : 0;
  const finalTotal = cart.totals.subtotal + deliveryFee + creditFee;
  const isEmpty = cart.count === 0;

  async function submitOrder() {
    if (cart.count === 0) {
      toast.error("Sua sacola está vazia.");
      return;
    }
    if (customer.name.trim().length < 2) {
      toast.error("Informe seu nome para continuar.");
      return;
    }
    if (customer.orderType !== "local" && customer.phone.replace(/\D/g, "").length < 10) {
      toast.error("Informe um WhatsApp válido com DDD.");
      return;
    }
    if (customer.orderType === "entrega" && (!customer.address.trim() || !customer.neighborhood.trim())) {
      toast.error("Preencha o endereço e o bairro para a entrega.");
      return;
    }
    if (!paymentMethod) {
      toast.error("Selecione a forma de pagamento.");
      return;
    }

    setSubmitting(true);

    const lasagnaList = LASAGNA_ITEMS.flatMap((item) => {
      const count = cart.lasagnas[item.id] || 0;
      return count > 0 ? [{ ...item, count, total: item.price * count }] : [];
    });

    const beverageList: { name: string; count: number; total: number }[] = [];
    for (const cat of BEVERAGE_CATEGORIES) {
      for (const item of cat.items) {
        const count = cart.beverages[item.id] || 0;
        if (count > 0) {
          const fullName =
            cat.name === item.name || cat.items.length === 1
              ? item.name
              : `${cat.name} — ${item.name}`;
          beverageList.push({ name: fullName, count, total: item.price * count });
        }
      }
    }

    const dessertList: { name: string; count: number; total: number }[] = [];
    for (const item of DESSERT_ITEMS) {
      if (item.hasFlavors && item.flavors) {
        for (const f of item.flavors) {
          const count = cart.desserts[`${item.id}_${f}`] || 0;
          if (count > 0) {
            dessertList.push({ name: `${item.name} — ${f}`, count, total: item.price * count });
          }
        }
      } else {
        const count = cart.desserts[item.id] || 0;
        if (count > 0) dessertList.push({ name: item.name, count, total: item.price * count });
      }
    }

    const paymentLabel = PAYMENT_METHODS.find((p) => p.id === paymentMethod)?.label ?? "A combinar";
    const isCreditWithFee = paymentMethod === "cartao_credito" && CREDIT_CARD_FEE > 0;
    const paymentNote = `[Pagamento: ${paymentLabel}${isCreditWithFee ? ` (+ ${brl(CREDIT_CARD_FEE)} taxa da maquininha)` : ""}]`;
    const orderNumbers: number[] = [];

    const extrasNote = (isFirst: boolean) => {
      const parts: string[] = [];
      if (isFirst && beverageList.length > 0) {
        parts.push(`[Bebidas: ${beverageList.map((b) => `${b.count}x ${b.name}`).join(", ")}]`);
      }
      if (isFirst && dessertList.length > 0) {
        parts.push(`[Doces: ${dessertList.map((d) => `${d.count}x ${d.name}`).join(", ")}]`);
      }
      if (customer.notes) parts.push(customer.notes);
      return parts;
    };

    let firstRow = true;

    // Massas
    for (const item of cart.pastas) {
      const notes = [`[Para: ${item.massaLabel}]`, paymentNote, ...extrasNote(firstRow)];
      firstRow = false;
      try {
        const { data, error } = await supabase.rpc("create_order", {
          p_customer_name: customer.name,
          p_phone: customer.phone,
          p_order_type: customer.orderType,
          p_address: customer.address,
          p_number: customer.number,
          p_complement: customer.complement,
          p_neighborhood: customer.neighborhood,
          p_reference: customer.reference,
          p_size: item.size,
          p_pasta_type: item.pasta,
          p_sauce: item.sauces.join(" + "),
          p_ingredients: item.ingredients,
          p_shrimp: item.shrimp,
          p_saute_type: item.saute,
          p_finishing: item.finishing,
          p_notes: notes.join(" "),
        });
        if (!error) {
          const row = (data as { order_number: number }[] | null)?.[0] ?? null;
          if (row) orderNumbers.push(row.order_number);
        }
      } catch (err) {
        console.error("Erro ao criar pedido no Supabase:", err);
      }
    }

    // Lasanhas
    for (const l of lasagnaList) {
      for (let q = 0; q < l.count; q++) {
        const notes = [
          `[Para: ${customer.name.trim()}]`,
          `[Lasanha ${l.weightInfo}]`,
          paymentNote,
          ...extrasNote(firstRow),
        ];
        firstRow = false;
        try {
          const payload = {
            customer_name: customer.name.trim(),
            phone: customer.phone.trim(),
            order_type: customer.orderType,
            address: customer.address.trim() || null,
            number: customer.number.trim() || null,
            complement: customer.complement.trim() || null,
            neighborhood: customer.neighborhood.trim() || null,
            reference: customer.reference.trim() || null,
            size: "800g",
            base_price: l.price,
            pasta_type: l.name,
            sauce: l.sauce,
            ingredients: l.ingredients,
            shrimp: false,
            shrimp_price: 0,
            saute_type: "Forno",
            finishing: [] as string[],
            notes: notes.join(" "),
            total: l.price,
          };
          const r1 = await supabase.from("orders").insert(payload).select("order_number").maybeSingle();
          if (r1.error) {
            const r2 = await supabase
              .from("orders")
              .insert({ ...payload, size: "Grande" })
              .select("order_number")
              .maybeSingle();
            if (!r2.error && r2.data?.order_number) orderNumbers.push(r2.data.order_number);
          } else if (r1.data?.order_number) {
            orderNumbers.push(r1.data.order_number);
          }
        } catch (err) {
          console.error("Erro ao criar pedido de lasanha no Supabase:", err);
        }
      }
    }

    const massasText =
      cart.pastas.length > 0
        ? cart.pastas
            .map((item, idx) => {
              const extraCount = item.extraIngredientsFee ? Math.round(item.extraIngredientsFee) : 0;
              return [
                `*Massa ${idx + 1} — ${item.massaLabel}*${item.isDailyPasta ? " (Massa do Dia)" : ""}`,
                `• Tamanho: ${sizeInfo(item.size)?.label}`,
                `• Massa: ${item.pasta}`,
                `• Molhos: ${item.sauces.join(", ")}`,
                `• Adicionais: ${item.ingredients.length ? item.ingredients.join(", ") : "Nenhum"}`,
                extraCount > 0 ? `• Ingredientes Extras: ${extraCount} (+ ${brl(item.extraIngredientsFee)})` : null,
                item.shrimp ? `• Camarão: Sim (+ ${brl(SHRIMP_PRICE)})` : null,
                `• Refogado: ${item.saute}`,
                `• Finalização: ${item.finishing.length ? item.finishing.join(", ") : "Nenhuma"}`,
                `• Valor: ${brl(item.total)}`,
              ]
                .filter(Boolean)
                .join("\n");
            })
            .join("\n\n")
        : null;

    const lasagnasText =
      lasagnaList.length > 0
        ? `*LASANHAS (${LASAGNA_WEIGHT_INFO})*\n` +
          lasagnaList.map((l) => `• ${l.count}x ${l.name} — ${brl(l.total)}\n  _${l.desc}_`).join("\n")
        : null;
    const beveragesText =
      beverageList.length > 0
        ? `*BEBIDAS*\n` + beverageList.map((b) => `• ${b.count}x ${b.name} — ${brl(b.total)}`).join("\n")
        : null;
    const dessertsText =
      dessertList.length > 0
        ? `*DOCES*\n` + dessertList.map((d) => `• ${d.count}x ${d.name} — ${brl(d.total)}`).join("\n")
        : null;

    const message = [
      `*NOVO PEDIDO* — Sr e Sra Massas`,
      orderNumbers.length > 0 ? `(Painel: #${orderNumbers.join(", #")})` : null,
      ``,
      `*Cliente:* ${customer.name}`,
      customer.orderType === "entrega"
        ? `*Entrega:* ${customer.address}${customer.number ? `, ${customer.number}` : ""}${customer.complement ? ` - ${customer.complement}` : ""}${customer.neighborhood ? ` - ${customer.neighborhood}` : ""}`
        : customer.orderType === "retirada"
          ? "*Retirada no restaurante*"
          : "*Comer no local*",
      customer.phone ? `*Telefone:* ${customer.phone}` : null,
      customer.notes ? `*Obs. Gerais:* ${customer.notes}` : null,
      massasText ? `\n${massasText}` : null,
      lasagnasText ? `\n${lasagnasText}` : null,
      beveragesText ? `\n${beveragesText}` : null,
      dessertsText ? `\n${dessertsText}` : null,
      ``,
      `*FORMA DE PAGAMENTO*`,
      paymentLabel,
      isCreditWithFee ? `• Taxa maquininha (Crédito): ${brl(CREDIT_CARD_FEE)}` : null,
      ``,
      customer.orderType === "entrega" ? `*Taxa de entrega:* ${brl(DELIVERY_FEE)}` : null,
      `*TOTAL DO PEDIDO: ${brl(finalTotal)}*`,
    ]
      .filter((l) => l !== null)
      .join("\n");

    const link = whatsappLink(RESTAURANT_WHATSAPP, message);
    setSubmitting(false);
    cart.clear();
    setBagOpen(false);
    window.location.href = link;
  }

  return (
    <div className="fixed inset-0 z-[80]">
      <button
        type="button"
        aria-label="Fechar sacola"
        onClick={() => setBagOpen(false)}
        className="animate-fade-in absolute inset-0 bg-black/45"
      />

      <aside className="glass-strong animate-sheet-right absolute inset-y-0 right-0 flex w-full max-w-md flex-col sm:inset-y-3 sm:right-3 sm:rounded-[2rem]">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 p-5">
          <div className="flex items-center gap-3">
            {view === "checkout" ? (
              <button
                type="button"
                aria-label="Voltar para a sacola"
                onClick={() => setView("bag")}
                className="glass grid size-10 place-items-center rounded-full active:scale-90"
              >
                <ArrowLeft className="size-4" />
              </button>
            ) : null}
            <div>
              <h2 className="font-display text-xl font-semibold">
                {view === "bag" ? "Sua sacola" : "Entrega e pagamento"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {isEmpty
                  ? "Nenhum item ainda"
                  : `${cart.count} ${cart.count === 1 ? "item" : "itens"} · ${brl(cart.totals.subtotal)}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => setBagOpen(false)}
            className="glass grid size-10 place-items-center rounded-full active:scale-90"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Conteúdo */}
        <div
          ref={scrollRef}
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain p-5"
        >
          <div className="space-y-5">
          {view === "bag" ? (
            isEmpty ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 py-16 text-center">
                <div className="glass animate-float grid size-28 place-items-center rounded-[2rem]">
                  <EmojiRotator className="text-5xl" interval={1100} />
                </div>
                <div>
                  <p className="font-display text-xl font-semibold">Sua sacola está vazia</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Monte uma massa ou adicione uma lasanha para começar.
                  </p>
                </div>
                <Button variant="gold" onClick={() => setBagOpen(false)}>
                  Ver o cardápio
                </Button>
              </div>
            ) : (
              <>
                {cart.pastas.length > 0 ? (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold text-muted-foreground">Massas</h3>
                    {cart.pastas.map((item, idx) => (
                      <div key={item.id} className="glass animate-pop flex items-start gap-3 rounded-2xl p-3.5">
                        <span className="text-2xl">🍝</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">
                            Massa {idx + 1} · {item.massaLabel}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            {sizeInfo(item.size)?.label} · {item.pasta} · {item.sauces.join(", ")}
                            {item.ingredients.length ? ` · ${item.ingredients.join(", ")}` : ""}
                            {item.shrimp ? " · Camarão" : ""}
                          </p>
                          <p className="mt-1 text-sm font-semibold tabular-nums text-gold">{brl(item.total)}</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Remover massa"
                          onClick={() => cart.removePasta(item.id)}
                          className="grid size-9 place-items-center rounded-full text-muted-foreground transition hover:bg-white/10 hover:text-destructive active:scale-90"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ))}
                  </section>
                ) : null}

                {Object.keys(cart.lasagnas).length > 0 ? (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold text-muted-foreground">Lasanhas · {LASAGNA_WEIGHT_INFO}</h3>
                    {LASAGNA_ITEMS.map((item) => {
                      const count = cart.lasagnas[item.id] || 0;
                      if (!count) return null;
                      return (
                        <div key={item.id} className="glass flex items-center gap-3 rounded-2xl p-3.5">
                          <span className="text-2xl">🧀</span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">{item.name}</p>
                            <p className="text-sm font-semibold tabular-nums text-gold">{brl(item.price * count)}</p>
                          </div>
                          <Stepper
                            count={count}
                            label={item.name}
                            onAdd={() => cart.changeLasagna(item.id, 1)}
                            onRemove={() => cart.changeLasagna(item.id, -1)}
                          />
                        </div>
                      );
                    })}
                  </section>
                ) : null}

                {Object.keys(cart.beverages).length > 0 ? (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold text-muted-foreground">Bebidas</h3>
                    {BEVERAGE_CATEGORIES.flatMap((c) => c.items.map((i) => ({ cat: c.name, ...i }))).map((item) => {
                      const count = cart.beverages[item.id] || 0;
                      if (!count) return null;
                      return (
                        <div key={item.id} className="glass flex items-center gap-3 rounded-2xl p-3.5">
                          <span className="text-2xl">🥤</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{item.name}</p>
                            <p className="text-xs text-muted-foreground">{item.cat}</p>
                            <p className="text-sm font-semibold tabular-nums text-gold">{brl(item.price * count)}</p>
                          </div>
                          <Stepper
                            count={count}
                            label={item.name}
                            onAdd={() => cart.changeBeverage(item.id, 1)}
                            onRemove={() => cart.changeBeverage(item.id, -1)}
                          />
                        </div>
                      );
                    })}
                  </section>
                ) : null}

                {Object.keys(cart.desserts).length > 0 ? (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold text-muted-foreground">Doces</h3>
                    {DESSERT_ITEMS.flatMap((item) =>
                      item.hasFlavors && item.flavors
                        ? item.flavors.map((f) => ({ key: `${item.id}_${f}`, name: `${item.name} — ${f}`, price: item.price }))
                        : [{ key: item.id, name: item.name, price: item.price }],
                    ).map((d) => {
                      const count = cart.desserts[d.key] || 0;
                      if (!count) return null;
                      return (
                        <div key={d.key} className="glass flex items-center gap-3 rounded-2xl p-3.5">
                          <span className="text-2xl">🍫</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{d.name}</p>
                            <p className="text-sm font-semibold tabular-nums text-gold">{brl(d.price * count)}</p>
                          </div>
                          <Stepper
                            count={count}
                            label={d.name}
                            onAdd={() => cart.changeDessert(d.key, 1)}
                            onRemove={() => cart.changeDessert(d.key, -1)}
                          />
                        </div>
                      );
                    })}
                  </section>
                ) : null}
              </>
            )
          ) : (
            <div className="space-y-5">
              <div className="grid gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="c-name">Seu nome</Label>
                  <Input id="c-name" value={customer.name} maxLength={80} placeholder="Nome completo" onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
                </div>
                {customer.orderType !== "local" ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="c-phone">WhatsApp</Label>
                    <Input id="c-phone" value={customer.phone} maxLength={20} inputMode="tel" placeholder="(31) 99999-9999" onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
                  </div>
                ) : null}
              </div>

              <div>
                <Label className="mb-2 block">Como deseja receber?</Label>
                <div className="grid gap-2.5">
                  <OptionCard compact title="Retirada" description="Buscar no balcão" selected={customer.orderType === "retirada"} onClick={() => setCustomer({ ...customer, orderType: "retirada" })} />
                  <OptionCard compact title="Comer no local" description="Servimos na mesa" selected={customer.orderType === "local"} onClick={() => setCustomer({ ...customer, orderType: "local" })} />
                  <OptionCard compact title="Entrega" description={`Taxa fixa de ${brl(DELIVERY_FEE)}`} selected={customer.orderType === "entrega"} onClick={() => setCustomer({ ...customer, orderType: "entrega" })} />
                </div>
              </div>

              {customer.orderType === "entrega" ? (
                <div className="glass animate-pop grid gap-3 rounded-2xl p-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="c-addr">Endereço</Label>
                    <Input id="c-addr" value={customer.address} placeholder="Rua, avenida…" onChange={(e) => setCustomer({ ...customer, address: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="c-num">Número</Label>
                      <Input id="c-num" value={customer.number} placeholder="Nº" onChange={(e) => setCustomer({ ...customer, number: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-comp">Complemento</Label>
                      <Input id="c-comp" value={customer.complement} placeholder="Apto, bloco…" onChange={(e) => setCustomer({ ...customer, complement: e.target.value })} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-neigh">Bairro</Label>
                    <Input id="c-neigh" value={customer.neighborhood} placeholder="Seu bairro" onChange={(e) => setCustomer({ ...customer, neighborhood: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-ref">Ponto de referência (opcional)</Label>
                    <Input id="c-ref" value={customer.reference} placeholder="Próximo a…" onChange={(e) => setCustomer({ ...customer, reference: e.target.value })} />
                  </div>
                </div>
              ) : null}

              <div>
                <Label className="mb-2 block">Forma de pagamento</Label>
                <div className="grid grid-cols-2 gap-2.5">
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`glass glass-shine rounded-2xl p-3 text-left transition-all active:scale-[0.97] ${selected ? "!border-gold/70 !bg-gold/[0.14]" : ""}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold">{pm.label}</span>
                          {selected ? <Check className="animate-pop size-4 text-gold" /> : null}
                        </div>
                        {pm.feeNotice ? <span className="mt-0.5 block text-[11px] text-muted-foreground">{pm.feeNotice}</span> : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="c-notes">Observações (opcional)</Label>
                <Textarea id="c-notes" value={customer.notes} maxLength={400} placeholder="Ex.: troco para 50, sem cebola…" onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} />
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Rodapé fixo */}
        {!isEmpty ? (
          <div className="border-t border-white/10 p-5">
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-foreground">{brl(cart.totals.subtotal)}</dd>
              </div>
              {deliveryFee > 0 ? (
                <div className="flex justify-between text-muted-foreground">
                  <dt>Taxa de entrega</dt>
                  <dd className="tabular-nums text-foreground">{brl(deliveryFee)}</dd>
                </div>
              ) : null}
              {creditFee > 0 ? (
                <div className="flex justify-between text-muted-foreground">
                  <dt>Taxa da maquininha</dt>
                  <dd className="tabular-nums text-foreground">{brl(creditFee)}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between pt-2">
                <dt className="font-semibold">Total</dt>
                <dd className="font-display text-2xl font-semibold tabular-nums text-gold">{brl(finalTotal)}</dd>
              </div>
            </dl>

            {view === "bag" ? (
              <Button variant="gold" size="lg" className="mt-4 w-full" onClick={() => setView("checkout")}>
                Continuar <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button variant="gold" size="lg" className="mt-4 w-full" disabled={submitting} onClick={submitOrder}>
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Enviando…{" "}
                    <EmojiRotator interval={350} emojis={["🍝", "🧀", "🍅"]} />
                  </>
                ) : (
                  <>
                    <MessageCircle className="size-4" /> Enviar pedido no WhatsApp
                  </>
                )}
              </Button>
            )}
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Aguarde a confirmação do restaurante pelo WhatsApp.
            </p>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
