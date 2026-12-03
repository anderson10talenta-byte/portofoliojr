import { useCallback, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Camera,
  CheckSquare,
  Film,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Play,
  Rocket,
  Smartphone,
  Video,
} from "lucide-react";
import { useListMedia, type Media } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BentoGrid, type BentoItem } from "@/components/ui/bento-grid";
import { MediaDetailModal } from "@/components/ui/MediaDetailModal";
import InteractiveBentoGallery, { GalleryCover, type BentoGalleryItem } from "@/components/ui/interactive-bento-gallery";
import ResponsiveHeroBanner from "@/components/ui/responsive-hero-banner";
import GlassFolder from "@/components/ui/glass-folder-cards";
import { PhotoCategoryGallery } from "@/components/ui/photo-category-gallery";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";
import { useCompanies } from "@/lib/companies";
import { usePublicSectionRoute } from "@/lib/section-navigation";
import { applySeo, defaultSiteSettings, useSiteSettings } from "@/lib/siteSettings";
import { usePortfolioCategories } from "@/lib/categories";

const asset = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;
const EMPTY_MEDIA: Media[] = [];

const serviceItems: BentoItem[] = [
  {
    title: "Videography",
    meta: "Motion",
    description: "Cinematic production for brands, events, documentaries, and campaigns with clear story direction.",
    icon: <Video className="h-5 w-5" strokeWidth={1.5} />,
    status: "Core",
    tags: ["Campaign", "Event", "Story"],
    cta: "Book video ->",
    colSpan: 2,
    hasPersistentHover: true,
  },
  {
    title: "Photography",
    meta: "Still",
    description: "Commercial, portrait, product, and event photography shaped around strong visual intent.",
    icon: <Camera className="h-5 w-5" strokeWidth={1.5} />,
    status: "Ready",
    tags: ["Portrait", "Product"],
    cta: "Plan shoot ->",
  },
  {
    title: "Graphic Design",
    meta: "Visual",
    description: "Visual identity, branding, and marketing materials that make the message easier to understand.",
    icon: <Palette className="h-5 w-5" strokeWidth={1.5} />,
    status: "Studio",
    tags: ["Branding", "Layout", "Assets"],
    cta: "Design brief ->",
    colSpan: 2,
  },
  {
    title: "Social Media Content",
    meta: "Short-form",
    description: "Platform-ready content systems for feeds, reels, stories, and campaigns that need consistency.",
    icon: <Smartphone className="h-5 w-5" strokeWidth={1.5} />,
    status: "Monthly",
    tags: ["Reels", "Feeds"],
    cta: "Build content ->",
  },
];

const process = [
  [BriefcaseBusiness, "01", "Discover", "We discuss your goals, audience, and key message."],
  [CalendarDays, "02", "Plan", "We shape the concept, strategy, and creative direction."],
  [Film, "03", "Produce", "We create with intention and attention to every detail."],
  [CheckSquare, "04", "Deliver", "We deliver polished content that is ready to make an impact."],
  [Rocket, "05", "Grow", "We review the results and refine for long-term growth."],
] as const;

const workExperience = [
  {
    period: "Oct 2024 - Present",
    role: "Creative Department (Full-time)",
    company: "Free and Safe Indonesia",
    description: "Produced 12+ contents/month, managed Instagram (Bowlah), and documented events & program.",
  },
  {
    period: "Oct 2024 - Dec 2024",
    role: "Videographer & Video Editor (Freelance)",
    company: "Blessings Cafe",
    description: "Produced and edited 3 video content for YouTube and social media, focusing on storytelling and audience engagement.",
  },
  {
    period: "Aug 2024 - Oct 2024",
    role: "Social Media Marketing Specialist",
    company: "Jefs.marketing",
    description: "Managed 4 client accounts, producing 12+ feeds/reels and 16+ stories/month with end-to-end content execution.",
  },
  {
    period: "Mar 2024 - Jun 2024",
    role: "Social Media Marketing Intern",
    company: "Comvee Adaptive Clothing",
    description: "Produced 40+ social media contents and supported brand communication through visual content & photoshoots for the brand catalog.",
  },
  {
    period: "Jul 2023 - Aug 2023",
    role: "Social Media Marketing Intern",
    company: "CV Samara Micron Saleronell",
    description: "Developed content planning and design, and executed social media content including posting and audience insights.",
  },
  {
    period: "Sep 2022 - Nov 2022",
    role: "Social Media Marketing Specialist (Freelance)",
    company: "Ropang Citepus",
    description: "Created 10+ TikTok videos to increase brand visibility and engagement through short-form content.",
  },
  {
    period: "Dec 2020 - May 2022",
    role: "Photographer & Videographer",
    company: "Dreampict.shoots",
    description: "Delivered 25+ client projects, producing 65+ photos and 2+ video contents while managing social media to attract clients.",
  },
];

function toBentoGalleryItems(items: Media[]): BentoGalleryItem[] {
  return items.map((item) => ({
    id: item.id,
    type: item.type,
    title: item.title,
    desc: item.description || "Purposeful visual story for modern brands.",
    socialMetrics: item.socialMetrics,
    url: item.url,
    thumbnailUrl: item.thumbnailUrl || item.galleryUrls?.[0],
    category: item.category,
  }));
}

function PortfolioCard({ media, onOpen, featured = false }: { media: Media; onOpen: () => void; featured?: boolean }) {
  return (
    <button
      onClick={onOpen}
      className={`group relative block w-full overflow-hidden rounded-[1.25rem] border border-white/10 bg-[#101313] text-left transition duration-500 hover:-translate-y-0.5 hover:border-white/24 ${featured ? "aspect-[4/4.35]" : "aspect-[4/2.95]"}`}
    >
      <GalleryCover item={{ ...media, thumbnailUrl: media.thumbnailUrl || media.galleryUrls?.[0] }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/84 via-black/8 to-transparent" />
      <div className="absolute inset-0 opacity-0 ring-1 ring-inset ring-white/14 transition duration-500 group-hover:opacity-100" />
      {media.type === "video" && (
        <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/55 bg-black/22 text-white backdrop-blur-sm transition group-hover:scale-105">
          <Play className="ml-0.5 h-4 w-4 fill-current" />
        </span>
      )}
      <div className="absolute left-4 top-4 rounded-full border border-white/12 bg-black/24 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/64 backdrop-blur-md">
        {media.category || media.type}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.04em] text-white">{media.title}</h3>
          <p className="mt-1 line-clamp-1 max-w-[18rem] text-xs text-white/62">{media.description || "Purposeful visual story for modern brands."}</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-white/80 backdrop-blur-md">
          {media.type === "video" ? <Video className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}
        </span>
      </div>
    </button>
  );
}

type PhotoFolder = { category: string; items: Media[]; photoCount: number };

const coverOf = (item: Media) => item.thumbnailUrl || item.galleryUrls?.[0] || undefined;

/** Folder width follows the viewport so a folder never overflows a phone screen. */
function useFolderWidth() {
  const measure = () => (typeof window === "undefined" ? 320 : Math.max(260, Math.min(320, window.innerWidth - 56)));
  const [width, setWidth] = useState(measure);
  useEffect(() => {
    const onResize = () => setWidth(measure());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return width;
}

function SectionIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="section-label">{eyebrow}</p>
        <h2 className="mt-4 max-w-3xl font-display text-4xl font-light leading-tight text-white md:text-6xl">{title}</h2>
      </div>
      {text && <p className="max-w-md text-sm leading-7 text-white/52">{text}</p>}
    </div>
  );
}

export default function Home() {
  const [galleryCategory, setGalleryCategory] = useState<string | null>(null);
  const folderWidth = useFolderWidth();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalItems, setModalItems] = useState<Media[]>([]);
  const [modalIndex, setModalIndex] = useState(0);
  const mediaQuery = useListMedia();
  const liveMedia = Array.isArray(mediaQuery.data) ? mediaQuery.data : EMPTY_MEDIA;
  const media = liveMedia;
  const { data: settings = defaultSiteSettings } = useSiteSettings();
  const { data: portfolioCategories = [] } = usePortfolioCategories();
  const { data: companies = [], isLoading: companiesLoading } = useCompanies();
  usePublicSectionRoute(!mediaQuery.isLoading && !companiesLoading);

  useEffect(() => { applySeo(settings); }, [settings]);

  const videoMedia = useMemo(() => media.filter((item) => item.type === "video"), [media]);
  const photoFolders = useMemo<PhotoFolder[]>(() => {
    const order = portfolioCategories.map((category) => category.name.toLowerCase());
    const groups = new Map<string, Media[]>();
    for (const item of media) {
      if (item.type === "video") continue;
      const name = item.category?.trim() || "Other";
      groups.set(name, [...(groups.get(name) ?? []), item]);
    }
    const rank = (name: string) => {
      const at = order.indexOf(name.toLowerCase());
      return at === -1 ? order.length : at;
    };
    return [...groups.entries()]
      .sort(([a], [b]) => rank(a) - rank(b))
      .map(([category, items]) => ({
        category,
        items,
        photoCount: items.reduce((total, item) => total + (item.galleryUrls?.length || 1), 0),
      }));
  }, [media, portfolioCategories]);
  const galleryItems = useMemo(
    () => photoFolders.find((folder) => folder.category === galleryCategory)?.items ?? EMPTY_MEDIA,
    [photoFolders, galleryCategory],
  );
  const selectedMedia = useMemo(() => media.filter((item) => item.featured).slice(0, 4), [media]);
  const videoBentoItems = useMemo(() => toBentoGalleryItems(videoMedia), [videoMedia]);
  const closeGallery = useCallback(() => setGalleryCategory(null), []);

  const openMedia = (items: Media[], index: number) => {
    setModalItems(items);
    setModalIndex(index);
    setModalOpen(true);
  };

  const openBentoMedia = (item: BentoGalleryItem) => {
    const index = videoMedia.findIndex((mediaItem) => mediaItem.id === item.id);
    openMedia(videoMedia, Math.max(index, 0));
  };

  return (
    <MotionConfig reducedMotion="user">
    <ParallaxComponent className="portfolio-page min-h-screen bg-[#080a0a] text-[#e9ece8]">
      <Navbar variant="hero" />

      <main>
        <ResponsiveHeroBanner
          title={settings.heroTitle}
          description={settings.heroSubtitle}
          backgroundImageUrl={selectedMedia[0]?.thumbnailUrl || selectedMedia[0]?.galleryUrls?.[0]}
          fallbackImageUrl={asset("about-portrait-1080w.webp")}
          partners={companies.filter((company) => company.active).map((company) => ({
            name: company.name, logoUrl: company.logoUrl, href: company.websiteUrl,
          }))}
        />

        <div className="mx-auto max-w-[1440px] space-y-24 px-6 pb-8 pt-20 md:px-12 lg:px-20">

          <section id="selected" className="scroll-mt-24 pt-2">
            <SectionIntro eyebrow="Selected Work" title="Stories worth a closer look." text="A selection of photography, films, and brand stories, made with intention." />
            {mediaQuery.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => <div key={index} className="aspect-[4/4.1] animate-pulse rounded-[1.75rem] bg-white/5" />)}
              </div>
            ) : mediaQuery.isError ? (
              <div className="border border-red-400/20 bg-red-400/5 px-6 py-14 text-center">
                <p className="text-sm text-red-200/70">Featured work could not be loaded. Please try again shortly.</p>
              </div>
            ) : selectedMedia.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {selectedMedia.map((item, index) => <PortfolioCard key={item.id} media={item} featured onOpen={() => openMedia(selectedMedia, index)} />)}
              </div>
            ) : (
              <div className="border border-white/10 bg-[#0d1212] px-6 py-14 text-center">
                <p className="text-sm text-white/45">No featured work has been published yet.</p>
              </div>
            )}
          </section>

          <section id="services" className="scroll-mt-24">
            <SectionIntro eyebrow="Services" title="From first idea to final frame." text="Photography, films, design, and social content shaped around your brand." />
            <BentoGrid items={serviceItems} />
          </section>

          <section id="work" className="min-w-0 scroll-mt-24">
            <div className="mb-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="section-label mb-4">Portfolio</p>
                <h2 className="max-w-2xl font-display text-4xl font-light leading-tight text-white md:text-6xl">Different formats.<br /><span className="text-white/60">The same attention to detail.</span></h2>
              </div>
              <p className="max-w-sm text-sm leading-7 text-white/52">Photo work is filed by category. Open a folder to walk through the full collection.</p>
            </div>
            {mediaQuery.isLoading ? (
              <div className="mt-12 grid grid-cols-1 justify-items-center gap-12 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading portfolio">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="aspect-[340/326] w-[min(320px,100%)] animate-pulse rounded-[1.5rem] bg-white/5" />
                ))}
              </div>
            ) : mediaQuery.isError ? (
              <div className="border border-red-400/20 bg-red-400/5 px-6 py-14 text-center">
                <p className="text-sm text-red-200/70">Portfolio content could not be loaded. Please try again shortly.</p>
              </div>
            ) : (
              <>
                {photoFolders.length > 0 && (
                  <div className="mt-8">
                    <div className="grid grid-cols-1 items-end justify-items-center gap-x-10 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
                      {photoFolders.map((folder, index) => (
                        <GlassFolder
                          key={`${folder.category}-${folder.items.length}`}
                          label={folder.category}
                          meta={`${folder.items.length} ${folder.items.length === 1 ? "project" : "projects"} · ${folder.photoCount} photos`}
                          tone="dark"
                          cover={coverOf(folder.items[0])}
                          image={coverOf(folder.items[1] ?? folder.items[0])}
                          files={folder.items.slice(-4).map((item) => ({
                            name: item.title,
                            meta: `${item.galleryUrls?.length || 1} photos`,
                            image: coverOf(item),
                          }))}
                          action="none"
                          open={false}
                          onOpenChange={(next) => { if (next) setGalleryCategory(folder.category); }}
                          width={folderWidth}
                          appearDelay={index * 120}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {videoBentoItems.length > 0 && (
                  <div className="mt-16">
                    <InteractiveBentoGallery
                      mediaItems={videoBentoItems}
                      title="Films & motion"
                      description="Cinematic edits, events, and brand films."
                      onItemOpen={openBentoMedia}
                    />
                  </div>
                )}
                {photoFolders.length === 0 && videoBentoItems.length === 0 && (
                  <div className="border border-white/10 bg-[#0d1212] px-6 py-14 text-center">
                    <p className="text-sm text-white/45">No published work is available yet.</p>
                  </div>
                )}
              </>
            )}
          </section>

          <section id="about" className="scroll-mt-24">
            <div className="grid gap-10 border-y border-white/10 py-10 lg:grid-cols-[0.74fr_1.26fr] lg:items-center">
              <div className="relative">
                <div className="aspect-[4/5] overflow-hidden rounded-[1.15rem]">
                  <img data-parallax-image src={asset("about-portrait-1080w.webp")} alt="Richard Juan" loading="lazy" className="h-full w-full scale-110 object-cover grayscale-[10%]" />
                </div>
                <div className="absolute -bottom-5 left-5 border border-white/12 bg-[#080a0a]/88 px-5 py-4 backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#75b7bb]">Available in</p>
                  <p className="mt-1 text-sm font-semibold text-white">{settings.location}</p>
                </div>
              </div>
              <div className="p-2 md:p-6">
                <p className="section-label mb-6">About Me</p>
                <h2 className="font-display text-4xl font-light leading-tight text-white md:text-6xl">{settings.aboutTitle}</h2>
                <p className="mt-6 max-w-2xl text-base leading-8 text-white/62">{settings.aboutBody}</p>
                <p className="mt-4 max-w-2xl text-base leading-8 text-white/52">With 5+ years of experience, I combine creativity with strategy to deliver content that looks good and works hard.</p>
              </div>
            </div>
            <div className="mt-20 grid gap-10 border-t border-white/10 pt-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16 lg:pt-16">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <p className="section-label">Career Timeline</p>
                <h3 className="mt-5 max-w-md font-display text-4xl font-light leading-[1.08] text-white md:text-5xl">
                  Experience built through real creative work.
                </h3>
                <p className="mt-5 max-w-md text-base leading-7 text-white/55">
                  From independent production to in-house creative teams, each role sharpened the balance between visual craft, strategy, and delivery.
                </p>
                <div className="mt-8 flex flex-wrap gap-2" aria-label="Career summary">
                  <span className="rounded-full border border-white/10 px-4 py-2 text-xs text-white/60">{workExperience.length} work experiences</span>
                  <span className="rounded-full border border-white/10 px-4 py-2 text-xs text-white/60">5+ years</span>
                  <span className="rounded-full border border-[#75b7bb]/25 px-4 py-2 text-xs text-[#75b7bb]">Social, photo &amp; video</span>
                </div>
              </div>

              <ol className="relative border-l border-white/10 pl-5 sm:pl-8" aria-label="Work experience timeline">
                {workExperience.map((experience, index) => {
                  const isCurrent = experience.period.includes("Present");

                  return (
                    <li key={`${experience.period}-${experience.company}`} className="group relative pb-4 last:pb-0">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[25px] top-8 h-2 w-2 rounded-full ring-4 ring-[#080a0a] transition-colors duration-300 sm:-left-[37px] ${isCurrent ? "bg-[#d4a454]" : "bg-[#75b7bb]/55 group-hover:bg-[#75b7bb]"}`}
                      />
                      <article className={`relative overflow-hidden rounded-[1.15rem] border p-5 transition duration-300 sm:p-7 ${isCurrent ? "border-[#d4a454]/25 bg-[#d4a454]/[0.045]" : "border-white/8 bg-white/[0.018] hover:border-white/16 hover:bg-white/[0.03]"}`}>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[10px] tracking-[0.16em] text-white/28">{String(index + 1).padStart(2, "0")}</span>
                            <span className="h-px w-7 bg-white/12" />
                            <p className="inline-flex items-center gap-2 text-xs font-medium text-[#75b7bb]">
                              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                              {experience.period}
                            </p>
                          </div>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#d4a454]/25 bg-[#d4a454]/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#e1b86f]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#d4a454]" /> Current
                            </span>
                          )}
                        </div>

                        <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:gap-8">
                          <div>
                            <h4 className="text-lg font-semibold leading-snug text-white sm:text-xl">{experience.role}</h4>
                            <p className="mt-2 inline-flex items-center gap-2 text-sm text-[#d4a454]">
                              <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
                              {experience.company}
                            </p>
                          </div>
                          <p className="text-sm leading-7 text-white/58">{experience.description}</p>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          <section id="process" className="scroll-mt-24">
            <SectionIntro eyebrow="Process" title="A calm production flow for cleaner results." />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {process.map(([Icon, number, title, text]) => (
                <article key={number} className="relative rounded-[1rem] border border-white/10 bg-white/[0.018] p-5">
                  <div className="flex items-center gap-3 text-[#75b7bb]"><Icon className="h-7 w-7" strokeWidth={1.4} /><span className="text-[10px] text-white/38">{number}</span></div>
                  <h3 className="mt-4 text-sm font-semibold uppercase text-white">{title}</h3>
                  <p className="mt-3 text-xs leading-6 text-white/50">{text}</p>
                  <ArrowRight className="absolute right-5 top-6 h-4 w-4 text-white/24" />
                </article>
              ))}
            </div>
          </section>

          <section id="contact" className="scroll-mt-24 border-y border-white/10 py-16 md:py-24">
            <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="max-w-3xl">
                <p className="section-label">Let's Work Together</p>
                <h2 className="mt-5 font-display text-5xl font-light leading-tight text-white md:text-7xl">Have a project in mind?</h2>
                <p className="mt-5 max-w-xl text-base leading-7 text-white/52">Tell me what you are building. We can discuss the right visual direction, scope, and production plan directly.</p>
                <div className="mt-7 flex items-center gap-3 text-sm text-white/55"><MapPin className="h-5 w-5 text-[#75b7bb]" />{settings.location}</div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <a href={`https://wa.me/${settings.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex h-14 min-w-52 items-center justify-between gap-8 rounded-full bg-white px-6 text-sm font-medium text-[#101212] transition hover:bg-[#d4a454]"><span className="inline-flex items-center gap-3"><MessageCircle className="h-5 w-5" />WhatsApp</span><ArrowRight className="h-4 w-4" /></a>
                <a href={`mailto:${settings.email}`} className="inline-flex h-14 min-w-52 items-center justify-between gap-8 rounded-full border border-white/18 px-6 text-sm font-medium text-white/76 transition hover:border-white/32 hover:text-white"><span className="inline-flex items-center gap-3"><Mail className="h-5 w-5" />Email</span><ArrowRight className="h-4 w-4" /></a>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
      <PhotoCategoryGallery
        category={galleryCategory}
        items={galleryItems}
        location={settings.location}
        onClose={closeGallery}
        onOpenItem={(index) => openMedia(galleryItems, index)}
      />
      <MediaDetailModal items={modalItems} initialIndex={modalIndex} open={modalOpen} onClose={() => setModalOpen(false)} />
    </ParallaxComponent>
    </MotionConfig>
  );
}
