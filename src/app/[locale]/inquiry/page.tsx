import Link from "next/link";
import { notFound } from "next/navigation";
import { getServices } from "../../../application/catalog/catalog";
import { getWhatsAppNumber } from "../../../config/whatsapp";
import { isLocale } from "../../../domain/locale";
import { staticCatalog } from "../../../infrastructure/catalog/static-catalog";
import { InquiryForm } from "../../../presentation/inquiry/inquiry-form";
import { WhatsAppAction } from "../../../presentation/contact/whatsapp-action";
import { PortfolioShell } from "../../../presentation/portfolio/portfolio-shell";
import { previewMetadata } from "../../../presentation/seo/preview-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return previewMetadata(
    locale,
    locale === "es" ? "Preparar proyecto" : "Prepare your project",
    locale === "es"
      ? "Organiza los requisitos de tu proyecto antes de una consulta."
      : "Organize your project requirements before a consultation.",
  );
}

export default async function InquiryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const services = getServices(staticCatalog, locale).map(({ slug, title }) => ({ slug, title }));
  return (
    <PortfolioShell locale={locale} path="/inquiry">
      <p className="eyebrow">GENYX / DISCOVERY</p>
      <h1>{locale === "es" ? "Prepara tu proyecto." : "Prepare your project."}</h1>
      <p className="description">
        {locale === "es"
          ? "Describe únicamente el proceso administrativo de tu clínica. No ingreses nombres de pacientes ni información médica."
          : "Describe only your clinic’s administrative workflow. Do not enter patient names or medical information."}
      </p>
      <InquiryForm locale={locale} services={services} />
      <Link href={`/${locale}/privacy`}>
        {locale === "es" ? "Aviso de privacidad del prototipo" : "Prototype privacy notice"}
      </Link>
      <Link className="action action-secondary" href={`/${locale}/consultation`}>
        {locale === "es" ? "Conocer la consultoría inicial" : "Explore the initial consultation"}
      </Link>
      <WhatsAppAction
        locale={locale}
        number={getWhatsAppNumber(process.env.GENYX_WHATSAPP_NUMBER)}
      />
    </PortfolioShell>
  );
}
