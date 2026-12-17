import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import {
  BEVERAGE_CATEGORIES,
  DESSERT_ITEMS,
  LASAGNA_ITEMS,
  type SizeId,
} from "@/lib/menu";
import {
  fetchUnavailableIngredients,
  isItemUnavailable,
  subscribeToStockRealtime,
} from "@/lib/stock";

export type PastaItem = {
  id: string;
  size: SizeId;
  pasta: string;
  sauces: string[];
  isMixedSauce: boolean;
  ingredients: string[];
  isDailyPasta: boolean;
  extraIngredientsFee: number;
  shrimp: boolean;
  saute: string;
  finishing: string[];
  massaLabel: string;
  total: number;
};

export type BuilderOpts =
  | { size?: SizeId; daily?: boolean; dish?: "macarrao" | "lasanha" }
  | undefined;

type Counts = Record<string, number>;

type PersistedCart = {
  pastas: PastaItem[];
  lasagnas: Counts;
  beverages: Counts;
  desserts: Counts;
};

const BAG_STORAGE_KEY = "sresramassas_bag_v2";

type CartContextValue = {
  pastas: PastaItem[];
  lasagnas: Counts;
  beverages: Counts;
  desserts: Counts;
  unavailable: string[];
  count: number;
  totals: {
    pastas: number;
    lasagnas: number;
    beverages: number;
    desserts: number;
    subtotal: number;
  };
  bumpKey: number;
  addPasta: (item: PastaItem) => void;
  removePasta: (id: string) => void;
  changeLasagna: (id: string, delta: number) => void;
  changeBeverage: (id: string, delta: number) => void;
  changeDessert: (key: string, delta: number) => void;
  clear: () => void;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  builderOpen: boolean;
  builderOpts: BuilderOpts;
  openBuilder: (opts?: BuilderOpts) => void;
  closeBuilder: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart precisa estar dentro de <CartProvider>");
  return ctx;
}

function adjust(prev: Counts, key: string, delta: number): Counts {
  const next = Math.max(0, (prev[key] || 0) + delta);
  if (next === 0) {
    const copy = { ...prev };
    delete copy[key];
    return copy;
  }
  return { ...prev, [key]: next };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [pastas, setPastas] = useState<PastaItem[]>([]);
  const [lasagnas, setLasagnas] = useState<Counts>({});
  const [beverages, setBeverages] = useState<Counts>({});
  const [desserts, setDesserts] = useState<Counts>({});
  const [hydrated, setHydrated] = useState(false);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [bumpKey, setBumpKey] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderOpts, setBuilderOpts] = useState<BuilderOpts>(undefined);

  // Restaura sacola salva no navegador
  useEffect(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedCart>;
        if (Array.isArray(parsed.pastas)) setPastas(parsed.pastas);
        if (parsed.lasagnas && typeof parsed.lasagnas === "object") setLasagnas(parsed.lasagnas);
        if (parsed.beverages && typeof parsed.beverages === "object") setBeverages(parsed.beverages);
        if (parsed.desserts && typeof parsed.desserts === "object") setDesserts(parsed.desserts);
      }
    } catch {
      // ignora erro de leitura
    }
    setHydrated(true);
  }, []);

  // Persiste alterações da sacola
  useEffect(() => {
    if (!hydrated) return;
    try {
      const data: PersistedCart = { pastas, lasagnas, beverages, desserts };
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignora erro de gravação
    }
  }, [hydrated, pastas, lasagnas, beverages, desserts]);

  useEffect(() => {
    void fetchUnavailableIngredients().then(setUnavailable);
    return subscribeToStockRealtime("stock-realtime-cart", setUnavailable);
  }, []);

  const bump = useCallback(() => setBumpKey((k) => k + 1), []);

  const addPasta = useCallback(
    (item: PastaItem) => {
      setPastas((prev) => [...prev, item]);
      bump();
    },
    [bump],
  );

  const removePasta = useCallback((id: string) => {
    setPastas((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const changeLasagna = useCallback(
    (id: string, delta: number) => {
      const found = LASAGNA_ITEMS.find((l) => l.id === id);
      const aliases = found ? [found.id, found.name] : [id];
      if (delta > 0 && isItemUnavailable(aliases, unavailable)) {
        toast.error("Lasanha esgotada", {
          description: "Este sabor está temporariamente indisponível.",
        });
        return;
      }
      setLasagnas((prev) => adjust(prev, id, delta));
      if (delta > 0) bump();
    },
    [unavailable, bump],
  );

  const changeBeverage = useCallback(
    (id: string, delta: number) => {
      let aliases: string[] = [id];
      for (const cat of BEVERAGE_CATEGORIES) {
        const found = cat.items.find((i) => i.id === id);
        if (found) {
          aliases = [
            found.id,
            found.name,
            `${cat.name} — ${found.name}`,
            `${cat.name} - ${found.name}`,
          ];
          break;
        }
      }
      if (delta > 0 && isItemUnavailable(aliases, unavailable)) {
        toast.error("Bebida esgotada", {
          description: "Esta bebida está temporariamente indisponível.",
        });
        return;
      }
      setBeverages((prev) => adjust(prev, id, delta));
      if (delta > 0) bump();
    },
    [unavailable, bump],
  );

  const changeDessert = useCallback(
    (key: string, delta: number) => {
      if (delta > 0 && isItemUnavailable(key, unavailable)) {
        toast.error("Doce esgotado", {
          description: "Este doce está temporariamente indisponível.",
        });
        return;
      }
      setDesserts((prev) => adjust(prev, key, delta));
      if (delta > 0) bump();
    },
    [unavailable, bump],
  );

  const clear = useCallback(() => {
    setPastas([]);
    setLasagnas({});
    setBeverages({});
    setDesserts({});
    try {
      localStorage.removeItem(BAG_STORAGE_KEY);
    } catch {}
  }, []);

  const openBuilder = useCallback((opts?: BuilderOpts) => {
    setBuilderOpts(opts);
    setBuilderOpen(true);
  }, []);
  const closeBuilder = useCallback(() => setBuilderOpen(false), []);

  const totals = useMemo(() => {
    const pastasTotal = pastas.reduce((acc, p) => acc + p.total, 0);

    let lasagnasTotal = 0;
    for (const item of LASAGNA_ITEMS) {
      lasagnasTotal += item.price * (lasagnas[item.id] || 0);
    }

    let beveragesTotal = 0;
    for (const cat of BEVERAGE_CATEGORIES) {
      for (const item of cat.items) {
        beveragesTotal += item.price * (beverages[item.id] || 0);
      }
    }

    let dessertsTotal = 0;
    for (const item of DESSERT_ITEMS) {
      if (item.hasFlavors && item.flavors) {
        for (const f of item.flavors) {
          dessertsTotal += item.price * (desserts[`${item.id}_${f}`] || 0);
        }
      } else {
        dessertsTotal += item.price * (desserts[item.id] || 0);
      }
    }

    return {
      pastas: pastasTotal,
      lasagnas: lasagnasTotal,
      beverages: beveragesTotal,
      desserts: dessertsTotal,
      subtotal: pastasTotal + lasagnasTotal + beveragesTotal + dessertsTotal,
    };
  }, [pastas, lasagnas, beverages, desserts]);

  const sum = (c: Counts) => Object.values(c).reduce((a, b) => a + b, 0);
  const count = pastas.length + sum(lasagnas) + sum(beverages) + sum(desserts);

  const value: CartContextValue = {
    pastas,
    lasagnas,
    beverages,
    desserts,
    unavailable,
    count,
    totals,
    bumpKey,
    addPasta,
    removePasta,
    changeLasagna,
    changeBeverage,
    changeDessert,
    clear,
    bagOpen,
    setBagOpen,
    builderOpen,
    builderOpts,
    openBuilder,
    closeBuilder,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
