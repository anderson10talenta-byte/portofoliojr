import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { socialMetricKeys, type SocialMetricsDraft } from "@/lib/social-metrics";

export function SocialMetricsFields({ enabled, onEnabledChange, value, onChange, error }: {
  enabled: boolean;
  onEnabledChange: (value: boolean) => void;
  value: SocialMetricsDraft;
  onChange: (value: SocialMetricsDraft) => void;
  error: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <label htmlFor="social-metrics-enabled" className="block text-sm font-medium text-white">Social media performance</label>
          <p id="social-metrics-help" className="mt-1 text-xs leading-5 text-muted-foreground">
            Optional, for social media videos. Enter the actual counts from your post insights.
          </p>
        </div>
        <Switch id="social-metrics-enabled" checked={enabled} onCheckedChange={onEnabledChange} aria-describedby="social-metrics-help" />
      </div>
      {enabled && (
        <fieldset className="mt-4" aria-describedby={error ? "social-metrics-error" : "social-metrics-note"}>
          <legend className="sr-only">Post performance metrics</legend>
          <div className="grid grid-cols-2 gap-3">
            {socialMetricKeys.map((key) => (
              <div key={key} className="min-w-0">
                <label htmlFor={`social-metric-${key}`} className="mb-1.5 block text-sm text-white/80">{key[0].toUpperCase() + key.slice(1)}</label>
                <Input id={`social-metric-${key}`} type="text" inputMode="numeric" pattern="[0-9]*"
                  value={value[key]} placeholder="Not provided" aria-invalid={Boolean(error)}
                  onChange={(event) => onChange({ ...value, [key]: event.target.value })}
                  className="h-11 bg-background" />
              </div>
            ))}
          </div>
          <p id="social-metrics-note" className="mt-3 text-xs leading-5 text-muted-foreground">
            Blank counts stay hidden. Zero is shown as 0. These owner-reported counts appear below this video's description, not as live analytics.
          </p>
          {error && <p id="social-metrics-error" role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
        </fieldset>
      )}
    </div>
  );
}
