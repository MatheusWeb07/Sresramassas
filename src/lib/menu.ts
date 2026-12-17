export type SizeId = "kids" | "pequeno" | "grande";

export const SIZES: { id: SizeId; label: string; price: number; limit: number; badge?: string; desc?: string }[] = [
  { id: "kids", label: "Massa Kids (PP)", price: 19.99, limit: 3, badge: "NOVIDADE!", desc: "Porção especial para os pequenos (3 ingredientes)" },
  { id: "pequeno", label: "Pequeno", price: 26, limit: 6, desc: "Porção individual tradicional (6 ingredientes)" },
  { id: "grande", label: "Grande", price: 29, limit: 8, desc: "Porção reforçada (8 ingredientes)" },
];

export const SHRIMP_PRICE = 10;

/** WhatsApp oficial do restaurante (somente dígitos, com DDI) */
export const RESTAURANT_WHATSAPP = "5531999101195";
export const RESTAURANT_WHATSAPP_LABEL = "+55 31 99910-1195";

export function whatsappLink(phone: string, message?: string) {
  const digits = phone.replace(/\D/g, "");
  const withDdi = digits.startsWith("55") ? digits : `55${digits}`;
  return `https://wa.me/${withDdi}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export const MIXED_SAUCE_PRICE = 0;

export const PASTAS = [
  { id: "Penne", desc: "Tubos curtos, perfeitos para molhos encorpados" },
  { id: "Talharim", desc: "Fitas largas e sedosas, clássicas da casa" },
  { id: "Espaguete", desc: "O fio tradicional que todo mundo ama" },
];

export const BASE_MIXABLE_SAUCES: { id: string; desc: string; badge?: string }[] = [
  { id: "Molho Branco", desc: "Cremoso, delicado e aveludado" },
  { id: "Bolonhesa", desc: "Carne moída apurada no tomate" },
  { id: "Ao Sugo", desc: "Tomate fresco, alho e manjericão" },
  { id: "Alho e Óleo", desc: "Clássico leve e aromático com alho dourado e azeite", badge: "NOVO!" },
];

export const SAUCES = [
  { id: "Molho Branco", desc: "Cremoso, delicado e aveludado" },
  { id: "Bolonhesa", desc: "Carne moída apurada no tomate" },
  { id: "Ao Sugo", desc: "Tomate fresco, alho e manjericão" },
  { id: "Alho e Óleo", desc: "Clássico leve e aromático com alho dourado e azeite", badge: "NOVO!" },
  { id: "Misturado", desc: "Escolha exatamente 2 molhos para misturar" },
];

export const INGREDIENTS: { id: string; emoji: string }[] = [
  { id: "Tomate", emoji: "🍅" },
  { id: "Palmito", emoji: "🌱" },
  { id: "Milho", emoji: "🌽" },
  { id: "Calabresa", emoji: "/images/calabresa.png" },
  { id: "Bacon", emoji: "🥓" },
  { id: "Presunto", emoji: "🍖" },
  { id: "Peito de peru", emoji: "🦃" },
  { id: "Queijo branco", emoji: "🧀" },
  { id: "Queijo parmesão", emoji: "🧀" },
  { id: "Queijo mussarela", emoji: "🧀" },
  { id: "Passas", emoji: "🍇" },
  { id: "Cebola", emoji: "🧅" },
  { id: "Alho-poró", emoji: "🥬" },
  { id: "Carne seca", emoji: "🥩" },
  { id: "Salsa", emoji: "🌿" },
  { id: "Brócolis", emoji: "🥦" },
  { id: "Frango", emoji: "🍗" },
  { id: "Ovo de codorna", emoji: "🥚" },
  { id: "Azeitona comum", emoji: "🫒" },
  { id: "Ervilha", emoji: "🟢" },
];

export const SAUTES = [
  { id: "Na manteiga", emoji: "🧈", desc: "Sabor clássico e marcante" },
  { id: "No azeite", emoji: "🫗", desc: "Leve, aromático e italiano" },
];

export const FINISHINGS: { id: string; emoji: string; badge?: string }[] = [
  { id: "Queijo ralado", emoji: "🧀" },
  { id: "Orégano", emoji: "🌿" },
  { id: "Manjericão", emoji: "🌱" },
  { id: "Alho frito", emoji: "🧄" },
  { id: "Pimenta calabresa", emoji: "🌶️" },
  { id: "Azeite", emoji: "🫒" },
  { id: "Molho de alho", emoji: "🧄", badge: "NOVO!" },
  { id: "Molho de chimichurri", emoji: "🌿", badge: "NOVO!" },
];

// --- BEBIDAS ---
export type BeverageItem = {
  id: string;
  name: string;
  price: number;
};

export type BeverageCategory = {
  id: string;
  name: string;
  image: string;
  defaultPrice?: number;
  items: BeverageItem[];
};

export const BEVERAGE_CATEGORIES: BeverageCategory[] = [
  {
    id: "long_neck",
    name: "Long neck",
    image: "/images/long-neck.jpg",
    items: [
      { id: "heineken", name: "Heineken", price: 14 },
      { id: "stella", name: "Stella", price: 12 },
      { id: "eisenbahn", name: "Eisenbahn", price: 12 },
      { id: "corona", name: "Corona", price: 15 },
      { id: "ice", name: "Ice", price: 10 },
    ],
  },
  {
    id: "refri_600",
    name: "Refrigerante 600 ml",
    image: "/images/refri-600.jpg",
    defaultPrice: 10,
    items: [
      { id: "coca_600_zero", name: "Coca-Cola Zero", price: 10 },
      { id: "coca_600", name: "Coca-Cola", price: 10 },
      { id: "fanta_600", name: "Fanta", price: 10 },
      { id: "fanta_uva_600", name: "Fanta Uva", price: 10 },
      { id: "sprite_600", name: "Sprite", price: 10 },
    ],
  },
  {
    id: "refri_mini",
    name: "Refrigerante Mini",
    image: "/images/refri-mini.jpg",
    defaultPrice: 4,
    items: [
      { id: "coca_mini_zero", name: "Coca-Cola Zero", price: 4 },
      { id: "coca_mini", name: "Coca-Cola", price: 4 },
      { id: "guarana_mini_zero", name: "Guaraná Zero", price: 4 },
      { id: "guarana_mini", name: "Guaraná", price: 4 },
      { id: "soda_mini", name: "Soda", price: 4 },
      { id: "pepsi_mini", name: "Pepsi", price: 4 },
      { id: "sukita_mini", name: "Sukita", price: 4 },
    ],
  },
  {
    id: "agua_sem_gas",
    name: "Água sem gás",
    image: "/images/agua-sem-gas.jpg",
    defaultPrice: 4,
    items: [{ id: "agua_sem_gas", name: "Água sem gás", price: 4 }],
  },
  {
    id: "agua_com_gas",
    name: "Água com gás",
    image: "/images/agua-com-gas.jpg",
    defaultPrice: 5,
    items: [{ id: "agua_com_gas", name: "Água com gás", price: 5 }],
  },
  {
    id: "gatorade",
    name: "Gatorade / Powerade",
    image: "/images/gatorade.jpg",
    defaultPrice: 9,
    items: [
      { id: "gatorade_uva", name: "Uva", price: 9 },
      { id: "gatorade_limao", name: "Limão", price: 9 },
      { id: "gatorade_laranja", name: "Laranja", price: 9 },
      { id: "gatorade_frutas_tropicais", name: "Frutas tropicais", price: 9 },
    ],
  },
  {
    id: "h2oh",
    name: "H2OH! Limoneto",
    image: "/images/h2oh.jpg",
    defaultPrice: 8,
    items: [{ id: "h2oh_limoneto", name: "H2OH! Limoneto", price: 8 }],
  },
  {
    id: "red_bull",
    name: "Red Bull",
    image: "/images/red-bull.jpg",
    defaultPrice: 13,
    items: [{ id: "red_bull_tradicional", name: "Red Bull", price: 13 }],
  },
  {
    id: "suco_del_valle",
    name: "Suco Del Valle",
    image: "/images/suco-del-valle.jpg",
    defaultPrice: 7,
    items: [
      { id: "del_valle_maracuja", name: "Maracujá", price: 7 },
      { id: "del_valle_goiaba", name: "Goiaba", price: 7 },
      { id: "del_valle_uva", name: "Uva", price: 7 },
    ],
  },
];

// --- DOCES ---
export type DessertItem = {
  id: string;
  name: string;
  price: number;
  image?: string; // Opcional (Patê e Pavê SEM imagem)
  hasFlavors?: boolean;
  flavors?: string[];
};

export const DESSERT_ITEMS: DessertItem[] = [
  {
    id: "laka",
    name: "Laka",
    price: 4.5,
    image: "/images/laka.jpg",
  },
  {
    id: "prestigio",
    name: "Prestígio",
    price: 4.5,
    image: "/images/prestigio.jpg",
  },
  {
    id: "trento",
    name: "Trento",
    price: 4.5,
    image: "/images/trento.jpg",
  },
  {
    id: "batom",
    name: "Batom",
    price: 3.5,
    image: "/images/batom.jpg",
  },
  {
    id: "halls",
    name: "Halls",
    price: 3.5,
    image: "/images/halls.jpg",
  },
  {
    id: "trident",
    name: "Trident",
    price: 4.0,
    image: "/images/trident.jpg",
  },
  {
    id: "mentos",
    name: "Mentos",
    price: 4.0,
    image: "/images/mentos.jpg",
  },
  {
    id: "pave",
    name: "Pavê",
    price: 13.0,
    image: "/images/PAVE.jpeg",
    hasFlavors: true,
    flavors: ["Amendoim", "Coco", "Morango"],
  },
];

// --- FORMAS DE PAGAMENTO ---
export type PaymentMethod = "pix" | "cartao_credito" | "cartao_debito" | "dinheiro";

export const CREDIT_CARD_FEE = 2.0;
export const DELIVERY_FEE = 8;

export const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  group: string;
  iconEmoji: string;
  feeNotice?: string;
}[] = [
  { id: "pix", label: "Pix", group: "Pix", iconEmoji: "⚡" },
  {
    id: "cartao_credito",
    label: "Cartão — Crédito",
    group: "Cartão",
    iconEmoji: "💳",
    feeNotice: "(+ R$ 2,00 taxa da maquininha)",
  },
  { id: "cartao_debito", label: "Cartão — Débito", group: "Cartão", iconEmoji: "💳" },
  { id: "dinheiro", label: "Dinheiro", group: "Dinheiro", iconEmoji: "💵" },
];

export const STATUS_FLOW = [
  { id: "novo", label: "Novo" },
  { id: "em_preparo", label: "Em preparo" },
  { id: "pronto", label: "Pronto" },
  { id: "saiu_entrega", label: "Saiu para entrega" },
  { id: "concluido", label: "Concluído" },
] as const;

export type OrderStatus = (typeof STATUS_FLOW)[number]["id"];

export type DailyPasta = {
  dayOfWeek: number;
  dayName: string;
  emoji: string;
  title: string;
  pasta: string;
  sauce: string;
  ingredients: string[];
  prices: {
    kids: number;
    pequeno: number;
    grande: number;
  };
  desc: string;
};

export const DAILY_PASTAS: DailyPasta[] = [
  {
    dayOfWeek: 2,
    dayName: "TERÇA-FEIRA",
    emoji: "🍅",
    title: "Espaguete à Bolonhesa",
    pasta: "Espaguete",
    sauce: "Bolonhesa",
    ingredients: ["Carne seca", "Queijo mussarela", "Queijo parmesão", "Cebola"],
    prices: { kids: 19.99, pequeno: 24.0, grande: 27.0 },
    desc: "Molho bolonhesa + carne seca + mussarela + parmesão + cebola",
  },
  {
    dayOfWeek: 3,
    dayName: "QUARTA-FEIRA",
    emoji: "🧀",
    title: "Penne 4 Queijos",
    pasta: "Penne",
    sauce: "Molho Branco",
    ingredients: ["Queijo mussarela", "Queijo branco", "Queijo parmesão", "Peito de peru"],
    prices: { kids: 19.99, pequeno: 24.0, grande: 27.0 },
    desc: "Molho branco + mussarela + queijo branco + parmesão + peito de peru",
  },
  {
    dayOfWeek: 4,
    dayName: "QUINTA-FEIRA",
    emoji: "🍗",
    title: "Talharim com Frango",
    pasta: "Talharim",
    sauce: "Molho Branco",
    ingredients: ["Frango", "Brócolis", "Milho", "Queijo mussarela"],
    prices: { kids: 19.99, pequeno: 24.0, grande: 27.0 },
    desc: "Molho branco + frango + brócolis + milho + mussarela",
  },
  {
    dayOfWeek: 5,
    dayName: "SEXTA-FEIRA",
    emoji: "🥓",
    title: "Penne com Bacon e Molho Branco",
    pasta: "Penne",
    sauce: "Molho Branco",
    ingredients: ["Bacon", "Milho", "Queijo mussarela", "Alho-poró"],
    prices: { kids: 19.99, pequeno: 24.0, grande: 27.0 },
    desc: "Molho branco + bacon + milho + mussarela + alho-poró",
  },
  {
    dayOfWeek: 6,
    dayName: "SÁBADO",
    emoji: "🍝",
    title: "Especial da Casa",
    pasta: "Talharim",
    sauce: "Misturado",
    ingredients: ["Calabresa", "Bacon", "Palmito", "Queijo mussarela"],
    prices: { kids: 19.99, pequeno: 24.0, grande: 27.0 },
    desc: "Molho misto + calabresa + bacon + palmito + mussarela",
  },
  {
    dayOfWeek: 0,
    dayName: "DOMINGO",
    emoji: "❤️",
    title: "Massa da Família",
    pasta: "Penne",
    sauce: "Ao Sugo",
    ingredients: ["Frango", "Presunto", "Milho", "Queijo mussarela"],
    prices: { kids: 19.99, pequeno: 24.0, grande: 27.0 },
    desc: "Molho à escolha + frango + presunto + milho + mussarela",
  },
];

export function getTodayDailyPasta(): DailyPasta | null {
  const day = new Date().getDay();
  return DAILY_PASTAS.find((dp) => dp.dayOfWeek === day) ?? null;
}

// --- LASANHAS ---
export const LASAGNA_PRICE = 39.99;
export const LASAGNA_WEIGHT_INFO = "800g (serve até 2 pessoas)";

export type LasagnaItem = {
  id: string;
  name: string;
  price: number;
  weightInfo: string;
  desc: string;
  sauce: string;
  ingredients: string[];
};

export const LASAGNA_ITEMS: LasagnaItem[] = [
  {
    id: "lasanha_tradicional",
    name: "Lasanha Tradicional",
    price: LASAGNA_PRICE,
    weightInfo: LASAGNA_WEIGHT_INFO,
    desc: "Molho bolonhesa, presunto, mussarela, parmesão e orégano.",
    sauce: "Bolonhesa",
    ingredients: ["Presunto", "Mussarela", "Parmesão", "Orégano"],
  },
  {
    id: "lasanha_frango",
    name: "Lasanha Cremosa de Frango",
    price: LASAGNA_PRICE,
    weightInfo: LASAGNA_WEIGHT_INFO,
    desc: "Frango desfiado, molho branco, milho, mussarela e parmesão.",
    sauce: "Molho Branco",
    ingredients: ["Frango desfiado", "Milho", "Mussarela", "Parmesão"],
  },
  {
    id: "lasanha_calabresa",
    name: "Lasanha Cremosa de Calabresa",
    price: LASAGNA_PRICE,
    weightInfo: LASAGNA_WEIGHT_INFO,
    desc: "Calabresa, molho ao sugo, mussarela e orégano.",
    sauce: "Ao Sugo",
    ingredients: ["Calabresa", "Mussarela", "Orégano"],
  },
];

export function sizeInfo(size: SizeId | null) {
  return SIZES.find((s) => s.id === size) ?? null;
}

export function brl(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}