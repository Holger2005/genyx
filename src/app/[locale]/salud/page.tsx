import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "../../../domain/locale";
import { PortfolioShell } from "../../../presentation/portfolio/portfolio-shell";
import { previewMetadata } from "../../../presentation/seo/preview-metadata";

const copy = {
  es: {
    title: "Menos mensajes para coordinar cada cita",
    description:
      "Automatización para clínicas y consultorios: organiza reservas, confirmaciones y cambios de horario en un solo flujo.",
    watch: "Ver el flujo en acción",
    call: "Agendar diagnóstico gratuito",
    stepsTitle: "Así se vería en tu clínica",
    steps: [
      [
        "La persona elige un horario",
        "La solicitud llega a recepción sin tener que acordar la hora en varios mensajes.",
      ],
      [
        "Recepción sabe qué quedó confirmado",
        "El equipo ve qué citas están confirmadas y cuáles todavía requieren seguimiento.",
      ],
      [
        "Los cambios no se pierden",
        "Si una cita se mueve o se cancela, recepción ve su estado actualizado.",
      ],
    ],
    proof:
      "Pruébalo en nuestra demo con datos ficticios. No mostramos testimonios ni resultados de clientes.",
    next: "En una llamada gratuita revisamos tu agenda actual y decidimos por dónde empezar. No compartas información de pacientes.",
  },
  en: {
    title: "Fewer messages to coordinate each appointment",
    description:
      "Automation for clinics and practices: organize bookings, confirmations, and schedule changes in one workflow.",
    watch: "See the workflow in action",
    call: "Book a free discovery call",
    stepsTitle: "What this could look like at your clinic",
    steps: [
      [
        "A person chooses an available time",
        "The request reaches the front desk without several messages to agree on a time.",
      ],
      [
        "The front desk can see confirmations",
        "The team sees which bookings are confirmed and which still need follow-up.",
      ],
      [
        "Changes don’t get lost",
        "If an appointment moves or is cancelled, the front desk sees its updated status.",
      ],
    ],
    proof: "Try our demo with fictional data. It does not show customer testimonials or results.",
    next: "On a free call we review your current scheduling process and decide where to start. Please do not share patient information.",
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return previewMetadata(locale, copy[locale].title, copy[locale].description);
}

export default async function HealthPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  return (
    <PortfolioShell locale={locale} path="/salud">
      <p className="eyebrow">
        GENYX / {locale === "es" ? "AUTOMATIZACIÓN PARA SALUD" : "HEALTHCARE AUTOMATION"}
      </p>
      <h1>{t.title}</h1>
      <p className="description">{t.description}</p>
      <div className="hero-actions">
        <Link className="action action-primary" href={`/${locale}/demo`}>
          {t.watch}
        </Link>
        <Link className="action action-secondary" href={`/${locale}/consultation`}>
          {t.call}
        </Link>
      </div>
      <section className="section">
        <h2>{t.stepsTitle}</h2>
        <ol className="service-grid process-grid">
          {t.steps.map(([title, description]) => (
            <li className="service-card" key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
        <p>{t.proof}</p>
      </section>
      <section className="section feature-panel">
        <h2>{t.call}</h2>
        <p className="description">{t.next}</p>
        <Link className="action action-primary" href={`/${locale}/consultation`}>
          {t.call}
        </Link>
      </section>
    </PortfolioShell>
  );
}
