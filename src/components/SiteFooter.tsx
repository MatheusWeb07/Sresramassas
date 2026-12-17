import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/brand/Logo";
import { RESTAURANT_WHATSAPP, RESTAURANT_WHATSAPP_LABEL, whatsappLink } from "@/lib/menu";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-16 w-full max-w-6xl px-3 pb-28 md:pb-8">
      <div className="glass flex flex-col gap-6 rounded-[2rem] p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="flex items-center gap-4">
          <Logo size={52} className="ring-1 ring-gold/40" />
          <div>
            <p className="font-display text-lg font-semibold">Sr e Sra Massas</p>
            <p className="text-xs text-muted-foreground">
              Terça a domingo · Entrega, retirada e salão
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/montar" className="transition-colors hover:text-gold">
            Fazer pedido
          </Link>
          <Link to="/cardapio" className="transition-colors hover:text-gold">
            Cardápio
          </Link>
          <a
            href={whatsappLink(RESTAURANT_WHATSAPP)}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-gold"
          >
            WhatsApp {RESTAURANT_WHATSAPP_LABEL}
          </a>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground/70">
        © {new Date().getFullYear()} Sr e Sra Massas
      </p>
    </footer>
  );
}
