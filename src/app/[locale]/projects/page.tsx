import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "../../../domain/locale";
import { PortfolioShell } from "../../../presentation/portfolio/portfolio-shell";
import { previewMetadata } from "../../../presentation/seo/preview-metadata";

const copy = {
  es: [
    "Demostraciones propias de Genyx",
    "Ejemplos interactivos con datos ficticios, no proyectos de clientes.",
    "Probar la demo de citas",
  ],
  en: [
    "First-party Genyx demos",
    "Interactive examples with fictional data, not client projects.",
    "Try the appointment demo",
  ],
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return previewMetadata(locale, copy[locale][0], copy[locale][1]);
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [title, description, action] = copy[locale];
  return (
    <PortfolioShell locale={locale} path="/projects">
      <p className="eyebrow">GENYX LAB</p>
      <h1>{title}</h1>
      <p className="description">{description}</p>
      <Link className="action action-primary" href={`/${locale}/demo`}>
        {action}
      </Link>
    </PortfolioShell>
  );
}
