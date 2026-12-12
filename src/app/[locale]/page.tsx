import { notFound } from "next/navigation";
import { getWhatsAppNumber } from "../../config/whatsapp";
import { isLocale } from "../../domain/locale";
import { getSiteContent } from "../../application/site-content";
import { staticContentRepository } from "../../infrastructure/content/static-content";
import { FoundationScreen } from "../../presentation/components/foundation-screen";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const content = getSiteContent(staticContentRepository, locale);
  return (
    <FoundationScreen
      locale={locale}
      content={content}
      whatsappNumber={getWhatsAppNumber(process.env.GENYX_WHATSAPP_NUMBER)}
    />
  );
}
