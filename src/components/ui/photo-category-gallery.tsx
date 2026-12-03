import { useEffect, useMemo, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import type { Media } from "@workspace/api-client-react";

type GalleryImage = { src: string; title: string; mediaIndex: number; key: string };

type PhotoCategoryGalleryProps = {
  /** Category being shown; null closes the gallery. */
  category: string | null;
  /** Photo projects in that category. */
  items: Media[];
  location?: string;
  onClose: () => void;
  /** Opens a project in the detail modal. */
  onOpenItem: (index: number) => void;
};

// Editorial rhythm from the reference: wide + single, three singles, single + wide.
const SPAN_PATTERN = [2, 1, 1, 1, 1, 1, 2];

function flattenImages(items: Media[]): GalleryImage[] {
  return items.flatMap((item, mediaIndex) => {
    const urls = item.galleryUrls?.length ? item.galleryUrls : [item.thumbnailUrl || item.url].filter(Boolean);
    return urls.map((src, i) => ({ src: src as string, title: item.title, mediaIndex, key: `${item.id}-${i}` }));
  });
}

function GalleryTile({
  image,
  index,
  wide,
  container,
  onOpen,
}: {
  image: GalleryImage;
  index: number;
  wide: boolean;
  container: RefObject<HTMLDivElement | null>;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  // Reveal: blurred, lower and smaller until the tile climbs into the reading zone.
  const { scrollYProgress: reveal } = useScroll({
    target: ref,
    container: container as RefObject<HTMLElement>,
    offset: ["start end", "start 0.62"],
  });
  const eased = useSpring(reveal, { stiffness: 140, damping: 26, mass: 0.35 });
  const blur = useTransform(eased, [0, 1], [18, 0]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  const y = useTransform(eased, [0, 1], [110, 0]);
  const scale = useTransform(eased, [0, 1], [0.9, 1]);
  const opacity = useTransform(eased, [0, 1], [0.3, 1]);

  // Drift: the photo moves slightly slower than its frame while it passes.
  const { scrollYProgress: pass } = useScroll({
    target: ref,
    container: container as RefObject<HTMLElement>,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(pass, [0, 1], ["-7%", "7%"]);

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onOpen}
      aria-label={`Open ${image.title}`}
      style={reduce ? undefined : { filter, y, scale, opacity }}
      className={`group relative h-full w-full overflow-hidden rounded-[1.1rem] bg-[#e9e5dd] text-left outline-none focus-visible:ring-2 focus-visible:ring-[#151515] focus-visible:ring-offset-2 ${wide ? "sm:col-span-2" : ""}`}
    >
      <motion.img
        src={image.src}
        alt={image.title}
        loading={index < 4 ? "eager" : "lazy"}
        draggable={false}
        style={reduce ? undefined : { y: imageY }}
        className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
      <span className="pointer-events-none absolute inset-x-4 bottom-4 flex translate-y-2 items-end justify-between gap-3 opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
        <span className="text-sm font-medium text-white">{image.title}</span>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/90 text-[#151515]">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </span>
    </motion.button>
  );
}

export function PhotoCategoryGallery({ category, items, location = "Bandung", onClose, onOpenItem }: PhotoCategoryGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const images = useMemo(() => flattenImages(items), [items]);
  const open = category !== null;

  // Lock the page behind the gallery and give focus back when it closes.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60);
    // Window capture runs before the project modal (which sits above the gallery)
    // handles Escape and unmounts, so one Escape closes only the top layer.
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector(".portfolio-dialog")) onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = previous;
      opener?.focus?.();
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="photo-gallery"
          role="dialog"
          aria-modal="true"
          aria-label={`${category} photo gallery`}
          data-lenis-prevent
          className="fixed inset-0 z-[200]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <div className="absolute inset-0 bg-[#050606]/80 backdrop-blur-md" aria-hidden="true" />
          <motion.div
            ref={containerRef}
            className="relative h-full overflow-y-auto overscroll-contain px-3 py-3 md:px-8 md:py-8"
            onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="mx-auto max-w-[1180px] rounded-[1.75rem] bg-[#fbfaf7] px-5 pb-14 pt-5 text-[#151515] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.6)] md:rounded-[2.25rem] md:px-10 md:pt-7">
              <header className="sticky top-0 z-10 -mx-5 flex items-center justify-between gap-4 rounded-t-[1.75rem] bg-[#fbfaf7]/85 px-5 py-3 backdrop-blur-md md:-mx-10 md:px-10">
                <span className="text-sm font-medium tracking-tight">Richard Juan</span>
                <span className="hidden text-sm text-[#151515]/55 sm:inline">
                  Based in: <span className="text-[#151515]">{location}</span>
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  className="flex min-h-10 items-center gap-2 rounded-full border border-[#151515]/12 px-4 text-sm transition-colors hover:bg-[#151515] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#151515]"
                >
                  Close <X className="h-4 w-4" />
                </button>
              </header>

              <div className="mb-10 mt-10 grid gap-6 md:mb-12 md:mt-16 md:grid-cols-[1fr_auto] md:items-end">
                <div>
                  <motion.span
                    className="inline-flex rounded-full bg-[#151515]/[0.06] px-3.5 py-1.5 text-xs font-medium"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    Photo Stories
                  </motion.span>
                  <h2 className="mt-6 overflow-hidden font-display text-[clamp(3rem,9vw,7rem)] font-medium leading-[0.95] tracking-[-0.045em] md:pl-[6%]">
                    <motion.span
                      className="block"
                      initial={{ y: "105%" }}
                      animate={{ y: 0 }}
                      transition={{ delay: 0.2, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
                    >
                      {category}
                    </motion.span>
                  </h2>
                </div>
                <motion.p
                  className="max-w-[17rem] text-[15px] leading-6 text-[#151515]/70 md:text-right"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {items.length} {items.length === 1 ? "project" : "projects"} · {images.length} photos. Captured moments from
                  every shoot in this collection.
                </motion.p>
              </div>

              <div className="grid grid-flow-row-dense auto-rows-[16rem] grid-cols-1 gap-2 sm:auto-rows-[19rem] sm:grid-cols-3 md:gap-2.5 lg:auto-rows-[23rem]">
                {images.map((image, index) => (
                  <GalleryTile
                    key={image.key}
                    image={image}
                    index={index}
                    wide={SPAN_PATTERN[index % SPAN_PATTERN.length] === 2}
                    container={containerRef}
                    onOpen={() => onOpenItem(image.mediaIndex)}
                  />
                ))}
              </div>

              <div className="mt-12 flex flex-col items-center gap-4 text-center">
                <p className="text-xs uppercase tracking-[0.18em] text-[#151515]/45">End of {category}</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-11 rounded-full bg-[#151515] px-6 text-sm text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#151515] focus-visible:ring-offset-2"
                >
                  Back to portfolio
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
