import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "../../../domain/locale";
import { AppointmentDemo } from "../../../presentation/health/appointment-demo";
import { PortfolioShell } from "../../../presentation/portfolio/portfolio-shell";
import { previewMetadata } from "../../../presentation/seo/preview-metadata";

const copy = {
  es: {
    title: "Demo interactiva de citas médicas",
    intro:
      "Elige un horario, confirma una reserva simulada y prueba cómo se cambia o se cancela. No hay pacientes, mensajes ni citas reales.",
    back: "Ver cómo funciona para tu clínica",
  },
  en: {
    title: "Interactive medical appointment demo",
    intro:
      "Choose a time, confirm a simulated booking, and try rescheduling or cancelling it. No real patients, messages, or appointments are involved.",
    back: "See how this works for your clinic",
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return previewMetadata(locale, copy[locale].title, copy[locale].intro);
}

export default async function DemoPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  return (
    <PortfolioShell locale={locale} path="/demo">
      <p className="eyebrow">GENYX LAB / 01</p>
      <h1>{t.title}</h1>
      <p className="description">{t.intro}</p>
      <AppointmentDemo locale={locale} />
      <Link className="action action-secondary" href={`/${locale}/salud`}>
        {t.back}
      </Link>
    </PortfolioShell>
  );
}
