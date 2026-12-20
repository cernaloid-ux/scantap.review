import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CASE_STUDIES } from "@/data/cases";
import { useI18n } from "@/i18n/provider";

export function CasesPixelSection({ page = false }: { page?: boolean }) {
  const { locale, t } = useI18n();
  const Title = page ? "h1" : "h2";
  return (
    <section
      className={page ? "dt-blueprint-grid" : "border-y border-dt-elevated"}
    >
      <div className="dt-wrap py-12 sm:py-20">
        <div className="dt-eyebrow mb-6">{t.home.casesEyebrow}</div>
        <Title className="dt-heading max-w-2xl mb-8">{t.home.casesTitle}</Title>
        <div className="grid md:grid-cols-3 gap-6">
          {CASE_STUDIES.map(({ title, description, media, href }) => (
            <article
              className="dt-card overflow-hidden flex flex-col"
              key={href}
            >
              <Image
                unoptimized
                loading="lazy"
                src={media.src}
                alt=""
                width={media.width}
                height={media.height}
                className="aspect-video w-full object-cover"
              />
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-xl font-medium tracking-tight">
                  {title[locale]}
                </h3>
                <p className="text-dt-ash text-sm leading-relaxed mt-2 mb-6 grow">
                  {description[locale]}
                </p>
                <Link className="dt-link" href={href}>
                  {href === "/google-reviews"
                    ? t.nav.googleReviews
                    : href === "/tripadvisor"
                      ? t.nav.tripadvisor
                      : t.nav.howItWorks}
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mt-8">
          <Link className="dt-btn-primary" href="/catalog">
            {t.common.goToCatalog}
          </Link>
          <Link className="dt-btn-secondary" href="/industries">
            {t.nav.industries}
          </Link>
        </div>
      </div>
    </section>
  );
}
