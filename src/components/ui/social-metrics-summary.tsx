import { Bookmark, Eye, Heart, MessageCircle } from "lucide-react";
import { socialMetricKeys, type SocialMetrics } from "@/lib/social-metrics";

const icons = { views: Eye, likes: Heart, comments: MessageCircle, saves: Bookmark };
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const exact = new Intl.NumberFormat("en-US");

export function SocialMetricsSummary({ type, metrics }: { type: string; metrics?: SocialMetrics | null }) {
  const entries = socialMetricKeys.filter((key) => typeof metrics?.[key] === "number" &&
    Number.isSafeInteger(metrics[key]) && metrics[key]! >= 0);
  if (type !== "video" || !entries.length) return null;

  return (
    <section aria-label="Social media performance" className="mt-6 border-t border-white/10 pt-5">
      <p className="text-xs font-medium uppercase tracking-[0.12em] text-white/65">Social media performance</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4">
        {entries.map((key) => {
          const Icon = icons[key];
          const value = metrics![key]!;
          return (
            <div key={key} className="min-w-0">
              <dt className="flex items-center gap-2 text-xs text-white/60">
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />{key[0].toUpperCase() + key.slice(1)}
              </dt>
              <dd title={exact.format(value)} aria-label={exact.format(value)}
                className="mt-1.5 break-words text-2xl font-medium tabular-nums text-white">{compact.format(value)}</dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-4 text-xs text-white/50">Results reported by the owner.</p>
    </section>
  );
}
