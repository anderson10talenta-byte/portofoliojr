import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Image as ImageIcon, Play } from "lucide-react";
import { MediaDetailModal } from "@/components/ui/MediaDetailModal";
import type { SocialMetrics } from "@/lib/social-metrics";

export interface BentoGalleryItem {
  socialMetrics?: SocialMetrics | null;
  id: number;
  type: string;
  title: string;
  desc: string;
  url: string;
  thumbnailUrl?: string | null;
  span?: string;
  category?: string | null;
}

interface InteractiveBentoGalleryProps {
  mediaItems: BentoGalleryItem[];
  title: string;
  description: string;
  onItemOpen?: (item: BentoGalleryItem, index: number, items: BentoGalleryItem[]) => void;
}

export function GalleryCover({ item }: { item: Pick<BentoGalleryItem, "url" | "thumbnailUrl" | "type" | "title"> }) {
  const [failed, setFailed] = useState(false);
  const source = item.thumbnailUrl || (item.type !== "video" ? item.url : "");
  useEffect(() => setFailed(false), [source]);

  return (
    <div data-protected-media className="absolute inset-0 overflow-hidden bg-[#151c1b]">
      {source && !failed ? (
        <img src={source} alt="" loading="lazy" decoding="async" draggable={false}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.035]" />
      ) : (
        <div className="absolute inset-0 grid place-content-center gap-3 bg-[radial-gradient(ellipse_at_top_right,#2d3b37,transparent)] text-center text-white/50">
          <ImageIcon className="mx-auto h-9 w-9" strokeWidth={1} aria-hidden="true" />
          <span className="text-xs">Preview unavailable</span>
        </div>
      )}
      {item.type === "video" && (
        <span className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-black/65 text-white">
          <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
        </span>
      )}
    </div>
  );
}

export default function InteractiveBentoGallery({ mediaItems, title, description, onItemOpen }: InteractiveBentoGalleryProps) {
  const [items, setItems] = useState(mediaItems);
  const [limit, setLimit] = useState(12);
  const [selected, setSelected] = useState<number | null>(null);
  const dragEndedAt = useRef(0);
  const [finePointer, setFinePointer] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setItems(mediaItems);
    setLimit(12);
  }, [mediaItems]);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const visible = items.slice(0, limit);
  return (
    <div className="min-w-0 max-w-full">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="min-w-0">
          <h3 className="font-display text-xl font-normal text-white sm:text-2xl">{title}</h3>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/60">{description}</p>
        </div>
        <p className="text-xs tabular-nums text-white/60" role="status">{items.length} {items.length === 1 ? "work" : "works"}</p>
      </div>
      <div className="portfolio-grid" data-testid="portfolio-grid">
        {visible.map((item, index) => (
          <motion.button
            data-protected-media
            key={item.id}
            type="button"
            className="portfolio-tile group flex min-w-0 w-full cursor-pointer flex-col items-stretch text-left"
            layout={!reducedMotion}
            initial={false}
            whileTap={reducedMotion ? undefined : { scale: 0.99 }}
            drag={finePointer && !reducedMotion ? "x" : false}
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
            dragElastic={0.12}
            dragMomentum={false}
            onDragStart={() => { dragEndedAt.current = Infinity; }}
            onDragEnd={(_, info) => {
              dragEndedAt.current = performance.now();
              if (Math.abs(info.offset.x) < 70) return;
              const target = Math.max(0, Math.min(visible.length - 1, index + Math.sign(info.offset.x)));
              setItems((previous) => {
                const next = [...previous];
                const [moved] = next.splice(index, 1);
                next.splice(target, 0, moved);
                return next;
              });
            }}
            onClick={() => {
              if (performance.now() - dragEndedAt.current < 250) return;
              if (onItemOpen) onItemOpen(item, index, items);
              else setSelected(index);
            }}
            aria-label={`Open ${item.title}`}
          >
            <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl border border-white/10">
              <GalleryCover item={item} />
              <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1.5 text-[11px] font-medium text-white/90">
                {item.category || item.type}
              </span>
            </div>
            <div className="flex min-w-0 items-start justify-between gap-4 px-1 pb-2 pt-4">
              <div className="min-w-0">
                <h4 className="line-clamp-2 break-words text-base font-medium leading-6 text-white">{item.title}</h4>
                <p className="mt-1 line-clamp-2 break-words text-sm leading-6 text-white/60">{item.desc}</p>
              </div>
              <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-white/50 transition-colors group-hover:text-[#d4a454]" aria-hidden="true" />
            </div>
          </motion.button>
        ))}
      </div>
      {limit < items.length && (
        <div className="mt-10 text-center">
          <button type="button" onClick={() => setLimit((value) => value + 12)}
            className="inline-flex min-h-12 items-center gap-3 rounded-full border border-white/20 px-6 text-sm text-white transition-colors hover:bg-white/10">
            Load more work <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="mt-3 text-xs text-white/55">{visible.length} of {items.length} works</p>
        </div>
      )}
      {!onItemOpen && (
        <MediaDetailModal
          items={items.map((item) => ({ ...item, description: item.desc }))}
          initialIndex={selected ?? 0} open={selected !== null} onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
