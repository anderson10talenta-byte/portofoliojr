import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { ProtectedVideo } from "@/components/ui/public-media-protection";
import { SocialMetricsSummary } from "@/components/ui/social-metrics-summary";
import type { Media } from "@workspace/api-client-react";

type PreviewMedia = Pick<Media, "id" | "title" | "url" | "description" | "category" | "socialMetrics"> & {
  type: string;
  galleryUrls?: string[];
};

function MediaDisplay({ item }: { item: PreviewMedia }) {
  const [imageIndex, setImageIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const touchX = useRef<number | null>(null);
  const images = item.galleryUrls?.length ? item.galleryUrls : [item.url];
  if (item.type === "video") {
    const youtube = item.url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    const direct = /\.(mp4|webm|mov|ogg)(\?|$)/i.test(item.url) || item.url.includes("/api/uploads/");
    return (
      <div data-protected-media className="w-full min-w-0">
        {youtube ? (
          <iframe src={`https://www.youtube.com/embed/${youtube[1]}?rel=0`} title={item.title}
            allow="accelerometer; autoplay; encrypted-media; gyroscope"
            allowFullScreen className={item.url.includes("/shorts/") ? "portfolio-short-video rounded-xl" : "aspect-video w-full rounded-xl bg-black"} />
        ) : direct ? (
          <ProtectedVideo src={item.url} preload="metadata" className="portfolio-native-video rounded-xl" />
        ) : (
          <p className="flex min-h-60 items-center justify-center rounded-xl bg-white/5 p-6 text-sm text-white/70">A video preview is not available for this format.</p>
        )}
      </div>
    );
  }
  return (
    <div data-protected-media className="min-w-0">
      <div className="relative flex min-h-48 items-center justify-center overflow-hidden rounded-xl bg-black/30"
        onTouchStart={(event) => { touchX.current = event.touches[0].clientX; }}
        onTouchEnd={(event) => {
          if (touchX.current === null || zoomed) return;
          const delta = event.changedTouches[0].clientX - touchX.current;
          if (Math.abs(delta) > 60) setImageIndex((value) => (value + (delta < 0 ? 1 : -1) + images.length) % images.length);
          touchX.current = null;
        }}>
        <img src={images[imageIndex]} alt={item.title} draggable={false} onClick={() => setZoomed((value) => !value)}
          style={{ transform: zoomed ? "scale(1.8)" : undefined }}
          className="max-h-[60dvh] w-full cursor-zoom-in object-contain" />
        <button type="button" aria-label={zoomed ? "Zoom out" : "Zoom in"} onClick={() => setZoomed((value) => !value)}
          className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-black/70 text-white">
          {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
        </button>
        {images.length > 1 && !zoomed && (
          <>
            <button type="button" aria-label="Previous image" onClick={() => setImageIndex((value) => (value - 1 + images.length) % images.length)}
              className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/70 text-white">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next image" onClick={() => setImageIndex((value) => (value + 1) % images.length)}
              className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/70 text-white">
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-4 grid max-h-36 grid-cols-[repeat(auto-fill,minmax(48px,1fr))] gap-2 overflow-y-auto p-1" aria-label="Project images">
          {images.map((src, index) => (
            <button type="button" key={index} aria-label={`View image ${index + 1}`} aria-pressed={imageIndex === index}
              onClick={() => { setImageIndex(index); setZoomed(false); }}
              className={`aspect-square min-w-0 overflow-hidden rounded-lg border-2 ${imageIndex === index ? "border-[#d4a454]" : "border-transparent"}`}>
              <img src={src} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface MediaDetailModalProps {
  items: PreviewMedia[];
  initialIndex: number;
  open: boolean;
  onClose: () => void;
}

export function MediaDetailModal({ items, initialIndex, open, onClose }: MediaDetailModalProps) {
  const [index, setIndex] = useState(initialIndex);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (open) {
      setIndex(initialIndex);
    }
  }, [open, initialIndex]);
  const currentIndex = Math.max(0, Math.min(index, items.length - 1));
  const current = items[currentIndex];
  if (!current) return null;
  const previous = () => setIndex((currentIndex - 1 + items.length) % items.length);
  const next = () => setIndex((currentIndex + 1) % items.length);

  return (
    <Dialog.Root open={open} onOpenChange={(value) => { if (!value) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[300] bg-black/85" />
        <Dialog.Content
          className="portfolio-dialog fixed left-1/2 top-1/2 z-[301] max-h-[92dvh] w-[calc(100%_-_2rem)] max-w-6xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-white/15 bg-[#101514] text-white shadow-2xl"
          onOpenAutoFocus={() => { opener.current = document.activeElement as HTMLElement; }}
          onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus(); }}
          onKeyDown={(event) => {
            // Native media controls retain their own seek and volume shortcuts.
            if ((event.target as HTMLElement).closest("video, iframe, input, textarea")) return;
            if (event.key === "ArrowLeft") { event.preventDefault(); previous(); }
            if (event.key === "ArrowRight") { event.preventDefault(); next(); }
          }}
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-white/65">Portfolio / {current.category || current.type}</p>
            <Dialog.Close aria-label="Close project" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 hover:bg-white/10">
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <div className="grid min-w-0 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
            <div className="min-w-0 p-4 sm:p-7">
              <MediaDisplay key={current.id} item={current} />
            </div>
            <div className="flex min-w-0 flex-col border-t border-white/10 p-5 sm:p-7 lg:border-l lg:border-t-0">
              <Dialog.Title className="break-words font-display text-2xl font-medium leading-tight sm:text-3xl">{current.title}</Dialog.Title>
              <Dialog.Description className="mt-5 whitespace-pre-line break-words text-sm leading-7 text-white/65">
                {current.description || "Explore the images and details of this project."}
              </Dialog.Description>
              <SocialMetricsSummary type={current.type} metrics={current.socialMetrics} />
              {items.length > 1 && (
                <nav aria-label="Project navigation" className="mt-8 flex min-w-0 items-center justify-between gap-2 border-t border-white/10 pt-5 lg:mt-auto lg:pt-6">
                  <button type="button" onClick={previous} aria-label="Previous project" className="inline-flex min-h-11 items-center gap-1 rounded-full border border-white/15 px-3 text-sm hover:bg-white/10">
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </button>
                  <span aria-live="polite" className="shrink-0 text-xs tabular-nums text-white/65">{currentIndex + 1} / {items.length}</span>
                  <button type="button" onClick={next} aria-label="Next project" className="inline-flex min-h-11 items-center gap-1 rounded-full border border-white/15 px-3 text-sm hover:bg-white/10">
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </nav>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
