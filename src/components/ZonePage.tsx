import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Clock } from "lucide-react";
import heroImg from "@/assets/hero-kebab.jpg";
import MenuSection from "@/components/MenuSection";
import OrderForm from "@/components/OrderForm";

const zoneCanonicals: Record<string, string> = {
  Moratalaz: "https://almascomilonas.es/kebab-moratalaz",
  Valdebernardo: "https://almascomilonas.es/kebab-valdebernardo",
  Vicálvaro: "https://almascomilonas.es/kebab-vicalvaro",
};

const zoneMeta: Record<string, { title: string; description: string }> = {
  Moratalaz: {
    title: "Kebab a domicilio en Moratalaz | Almas Comilonas",
    description:
      "Kebab, durum y pizzas turcas a domicilio en Moratalaz. Nuestro local está en Calle Doctor García Tapia 159. Pide online, por teléfono o por WhatsApp.",
  },
  Valdebernardo: {
    title: "Kebab a domicilio en Valdebernardo | Almas Comilonas",
    description:
      "Kebab, durum y pizzas turcas a domicilio en Valdebernardo con reparto propio desde nuestro local de Moratalaz. Pide online, por teléfono o por WhatsApp.",
  },
  Vicálvaro: {
    title: "Kebab a domicilio en Vicálvaro | Almas Comilonas",
    description:
      "Kebab, durum y pizzas turcas a domicilio en Vicálvaro con reparto propio desde nuestro local de Moratalaz. Pide online, por teléfono o por WhatsApp.",
  },
};

interface ZonePageProps {
  zone: string;
  description: string;
  highlightTitle?: string;
  highlightText?: string;
  deliveryTime?: string;
}

// Sitewide tags shipped in index.html. Helmet only manages the tags it creates
// itself, so these would stay next to the per-zone ones and crawlers could keep
// the sitewide value instead of the page's own.
const SITEWIDE_META_SELECTORS = [
  "meta[name='description']",
  "meta[property='og:title']",
  "meta[property='og:description']",
  "meta[name='twitter:title']",
  "meta[name='twitter:description']",
];

const useSitewideMetaForZone = () => {
  useEffect(() => {
    const head = document.head;
    const taken: { node: Element; next: Node | null }[] = [];

    SITEWIDE_META_SELECTORS.forEach((selector) => {
      head.querySelectorAll(`${selector}:not([data-rh])`).forEach((node) => {
        taken.push({ node, next: node.nextSibling });
        node.parentNode?.removeChild(node);
      });
    });

    return () => {
      taken.forEach(({ node, next }) => {
        if (node.parentNode) return;
        if (next && next.parentNode === head) head.insertBefore(node, next);
        else head.appendChild(node);
      });
    };
  }, []);
};

const ZonePage = ({
  zone,
  description,
  highlightTitle,
  highlightText,
  deliveryTime,
}: ZonePageProps) => {
  const canonical = zoneCanonicals[zone];
  const meta = zoneMeta[zone];
  useSitewideMetaForZone();

  return (
    <main className="pt-16">
      <Helmet>
        {meta && <title>{meta.title}</title>}
        {meta && <meta name="description" content={meta.description} />}
        {meta && <meta property="og:title" content={meta.title} />}
        {meta && <meta property="og:description" content={meta.description} />}
        {meta && <meta name="twitter:title" content={meta.title} />}
        {meta && <meta name="twitter:description" content={meta.description} />}
        {canonical && <meta property="og:url" content={canonical} />}
        {canonical && <link rel="canonical" href={canonical} />}
      </Helmet>
    {/* Hero */}
    <section className="relative h-[60vh] min-h-[400px] flex items-center justify-center overflow-hidden">
      <img
        src={heroImg}
        alt={`Kebab a domicilio en ${zone}`}
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div
        className="absolute inset-0"
        style={{ background: "var(--gradient-hero-overlay)" }}
      />
      <div className="relative z-10 text-center px-4 max-w-2xl animate-fade-in-up">
        <h1 className="font-display text-4xl md:text-5xl text-foreground mb-6">
          Kebab a domicilio en {zone}
        </h1>
        <p className="text-foreground/80 text-lg mb-8 leading-relaxed">
          {description}
        </p>
        <a
          href="#pedido-online"
          className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-8 py-4 text-lg font-bold shadow-[var(--shadow-gold)] animate-pulse-glow hover:brightness-110 transition"
        >
          PEDIR KEBAB EN {zone.toUpperCase()}
        </a>
      </div>
    </section>

    {/* Destacado de la zona */}
    {highlightTitle && highlightText && deliveryTime && (
      <section className="py-14 bg-secondary">
        <div className="container max-w-2xl text-center">
          <h2 className="font-display text-3xl md:text-4xl text-foreground mb-4">
            {highlightTitle}
          </h2>
          <p className="text-foreground/80 text-base md:text-lg leading-relaxed mb-8">
            {highlightText}
          </p>
          <div className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-primary-foreground shadow-[var(--shadow-gold)]">
            <Clock size={18} className="shrink-0" aria-hidden="true" />
            <p className="text-sm md:text-base font-bold leading-snug">
              Tiempo de entrega aproximado en {zone}: {deliveryTime}
            </p>
          </div>
        </div>
      </section>
    )}

    {/* Carta */}
    <MenuSection />

    {/* Formulario de pedido */}
      <OrderForm />
    </main>
  );
};

export default ZonePage;
