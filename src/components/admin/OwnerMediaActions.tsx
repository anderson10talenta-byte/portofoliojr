import { useState } from "react";
import { Copy, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface OwnerMediaActionsProps {
  id: number;
  title: string;
  galleryCount: number;
  hasThumbnail: boolean;
}

export function OwnerMediaActions({ id, title, galleryCount, hasThumbnail }: OwnerMediaActionsProps) {
  const [asset, setAsset] = useState("original");
  const [pending, setPending] = useState(false);
  const { toast } = useToast();
  const access = async (action: "copy" | "download") => {
    setPending(true);
    try {
      const [type, index] = asset.split(":");
      const params = new URLSearchParams({ asset: type });
      if (index !== undefined) params.set("index", index);
      const response = await fetch(`/api/admin/media/${id}/access?${params}`, { credentials: "include", cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(response.status === 401 ? "Please sign in again to access owner files." : data.error || "Unable to access this file.");
      if (action === "copy") {
        await navigator.clipboard.writeText(new URL(data.url, window.location.origin).href);
        toast({ title: "Media link copied" });
      } else {
        if (!data.downloadUrl) throw new Error("Download is available for files uploaded to Supabase. Use the source platform for external media.");
        const link = document.createElement("a");
        link.href = data.downloadUrl;
        link.rel = "noopener noreferrer";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch (error) {
      toast({ title: "File action failed", description: error instanceof Error ? error.message : "Please try again.", variant: "destructive" });
    } finally { setPending(false); }
  };
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1">
      {(hasThumbnail || galleryCount > 0) && (
        <select aria-label={`Choose file: ${title}`} value={asset} onChange={(event) => setAsset(event.target.value)}
          className="h-9 max-w-32 rounded-md border border-white/15 bg-background px-2 text-xs text-white" disabled={pending}>
          <option value="original">Original</option>
          {hasThumbnail && <option value="thumbnail">Thumbnail</option>}
          {Array.from({ length: galleryCount }, (_, index) => <option key={index} value={`gallery:${index}`}>Image {index + 1}</option>)}
        </select>
      )}
      <Button type="button" variant="ghost" size="icon" aria-label={`Copy link: ${title}`} title="Copy file link" disabled={pending} onClick={() => access("copy")}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
      </Button>
      <Button type="button" variant="ghost" size="icon" aria-label={`Download: ${title}`} title="Download original file" disabled={pending} onClick={() => access("download")}>
        <Download className="h-4 w-4" />
      </Button>
    </div>
  );
}
