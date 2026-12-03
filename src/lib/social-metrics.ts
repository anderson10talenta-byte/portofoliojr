export const socialMetricKeys = ["views", "likes", "comments", "saves"] as const;
export type SocialMetricKey = (typeof socialMetricKeys)[number];
export type SocialMetrics = Partial<Record<SocialMetricKey, number | null>>;
export type SocialMetricsDraft = Record<SocialMetricKey, string>;

export function socialMetricsDraft(metrics?: SocialMetrics | null): SocialMetricsDraft {
  return Object.fromEntries(socialMetricKeys.map((key) => [key, metrics?.[key]?.toString() ?? ""])) as SocialMetricsDraft;
}

export function parseSocialMetrics(draft: SocialMetricsDraft): SocialMetrics | null {
  const result: SocialMetrics = {};
  for (const key of socialMetricKeys) {
    const raw = draft[key].trim();
    if (!raw) continue;
    const value = Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value < 0) {
      throw new Error("Use whole numbers from 0 to 9,007,199,254,740,991. Leave unknown metrics blank.");
    }
    result[key] = value;
  }
  return Object.keys(result).length ? result : null;
}
