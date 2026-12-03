import { SectionLink } from "@/lib/section-navigation";
import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";

export interface HeroPartner {
  name: string;
  logoUrl?: string;
  href?: string | null;
}

interface ResponsiveHeroBannerProps {
  backgroundImageUrl?: string;
  fallbackImageUrl: string;
  badgeText?: string;
  badgeLabel?: string;
  title: string;
  titleLine2?: string;
  description: string;
  primaryButtonText?: string;
  primaryButtonHref?: string;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
  partnersTitle?: string;
  partners?: HeroPartner[];
}

function PartnerLogo({ partner }: { partner: HeroPartner }) {
  const [failed, setFailed] = useState(false);
  return partner.logoUrl && !failed ? (
    <span className="inline-flex h-12 min-w-16 items-center justify-center">
      <img src={partner.logoUrl} alt={partner.name} loading="lazy" decoding="async" crossOrigin="anonymous"
        onLoad={(event) => {
          // An opaque upload is usually a cover photo, not a transparent brand mark.
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 32;
          const context = canvas.getContext("2d");
          if (!context) return;
          try {
            context.drawImage(event.currentTarget, 0, 0, 32, 32);
            const pixels = context.getImageData(0, 0, 32, 32).data;
            const transparent = pixels.some((value, index) => index % 4 === 3 && value < 32);
            if (!transparent) setFailed(true);
          } catch { setFailed(true); }
        }}
        onError={() => setFailed(true)} className="max-h-11 max-w-28 object-contain brightness-0 invert opacity-75 transition-opacity hover:opacity-100" />
    </span>
  ) : <span className="text-center text-sm font-medium tracking-wide text-white/75">{partner.name}</span>;
}

export default function ResponsiveHeroBanner({
  backgroundImageUrl, fallbackImageUrl,
  badgeLabel = "Independent creative", badgeText = "Based in Bandung",
  title, titleLine2 = "Visual storytelling.", description,
  primaryButtonText = "Explore my work", primaryButtonHref = "#work",
  secondaryButtonText = "Let's work together", secondaryButtonHref = "#contact",
  partnersTitle = "A few of the brands I've worked with", partners = [],
}: ResponsiveHeroBannerProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const source = backgroundImageUrl && failedSource !== backgroundImageUrl ? backgroundImageUrl : fallbackImageUrl;

  return (
    <section id="top" data-parallax-layers aria-labelledby="hero-heading" className="hero-banner relative isolate w-full overflow-hidden bg-[#080a0a]">
      <div data-parallax-layer="26" aria-hidden="true" className="pointer-events-none absolute -inset-y-[18%] inset-x-0">
        <img src={source} alt="" fetchPriority="high" decoding="async"
          onError={() => setFailedSource(source)}
          className="h-full w-full object-cover object-[50%_42%]" />
        <div className="absolute inset-0 bg-[#080a0a]/40" />
      </div>
      <div data-parallax-layer="14" aria-hidden="true" className="pointer-events-none absolute -inset-y-1/4 inset-x-0 bg-[radial-gradient(ellipse_at_center,rgba(8,10,10,.68)_0%,rgba(8,10,10,.24)_70%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080a0a]/60 via-transparent to-[#080a0a]" />

      <div className="relative mx-auto flex min-h-[inherit] w-full max-w-[1440px] flex-col px-6 pb-8 pt-36 sm:px-10 sm:pt-44 lg:px-20">
        <div data-parallax-layer="7" className="mx-auto my-auto w-full max-w-5xl pb-16 text-center sm:pb-20">
          <div className="hero-enter mb-8 inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-full border border-white/20 bg-black/20 px-4 py-2 text-xs text-white/90">
            <span className="inline-flex items-center gap-2 font-medium"><span className="h-1.5 w-1.5 rounded-full bg-[#d4a454]" />{badgeLabel}</span>
            <span className="hidden h-3 w-px bg-white/25 sm:block" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 text-white/75"><MapPin className="h-3 w-3" aria-hidden="true" />{badgeText}</span>
          </div>
          <h1 id="hero-heading" className="hero-banner-title hero-enter font-display font-light text-white" style={{ animationDelay: "80ms" }}>
            {title}
            <span className="mt-2 block font-editorial italic text-[#e8d4b0]">{titleLine2}</span>
          </h1>
          <p className="hero-enter mx-auto mt-7 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8" style={{ animationDelay: "160ms" }}>{description}</p>
          <div className="hero-enter mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5" style={{ animationDelay: "240ms" }}>
            <SectionLink href={primaryButtonHref} className="group inline-flex min-h-12 w-full items-center justify-center gap-5 rounded-full bg-[#f5f0e8] px-6 py-3 text-sm font-medium text-[#101212] transition-colors hover:bg-[#e8d4b0] sm:w-auto">
              {primaryButtonText}<ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
            </SectionLink>
            <SectionLink href={secondaryButtonHref} className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-white/30 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10 sm:w-auto">
              {secondaryButtonText}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </SectionLink>
          </div>
        </div>

        <div className="relative w-full border-t border-white/15 pt-7">
          {partners.length > 0 && (
            <div className="mx-auto max-w-5xl pb-8">
              <p className="text-center text-xs tracking-wide text-white/60">{partnersTitle}</p>
              <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 sm:gap-x-14" aria-label="Companies and clients">
                {partners.map((partner) => (
                  <li key={partner.name} className="flex min-h-11 max-w-40 items-center justify-center">
                    {partner.href ? <a href={partner.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center" aria-label={partner.name}><PartnerLogo partner={partner} /></a> : <PartnerLogo partner={partner} />}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-white/60">
            <span>Photography / Film / Creative direction</span>
            <SectionLink href="#selected" className="inline-flex min-h-11 items-center gap-3 hover:text-white">Discover the work<ArrowDown className="h-4 w-4" aria-hidden="true" /></SectionLink>
          </div>
        </div>
      </div>
    </section>
  );
}
