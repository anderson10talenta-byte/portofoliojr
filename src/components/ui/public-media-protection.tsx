import { useEffect, type ComponentProps } from "react";
import { useLocation } from "wouter";

const mediaSelector = "img, video, [data-protected-media]";

// Browser deterrents only: public previews are not DRM or private originals.
export function PublicMediaProtection() {
  const [location] = useLocation();
  useEffect(() => {
    if (/^\/admin(?:\/|$)/.test(location)) return;
    const isMedia = (target: EventTarget | null) => target instanceof Element &&
      !target.closest('input, textarea, [contenteditable="true"]') && Boolean(target.closest(mediaSelector));
    const preventMediaAction = (event: Event) => { if (isMedia(event.target)) event.preventDefault(); };
    const preventMediaCopy = (event: ClipboardEvent) => {
      const selection = window.getSelection();
      if (isMedia(event.target) || (selection && !selection.isCollapsed &&
        [...document.querySelectorAll(mediaSelector)].some((node) => selection.containsNode(node, true)))) {
        event.preventDefault();
      }
    };
    document.addEventListener("contextmenu", preventMediaAction, true);
    document.addEventListener("dragstart", preventMediaAction, true);
    document.addEventListener("copy", preventMediaCopy, true);
    document.addEventListener("cut", preventMediaCopy, true);
    return () => {
      document.removeEventListener("contextmenu", preventMediaAction, true);
      document.removeEventListener("dragstart", preventMediaAction, true);
      document.removeEventListener("copy", preventMediaCopy, true);
      document.removeEventListener("cut", preventMediaCopy, true);
    };
  }, [location]);
  return null;
}

export function ProtectedVideo(props: ComponentProps<"video">) {
  return <video {...props} controls controlsList="nodownload noremoteplayback"
    disablePictureInPicture disableRemotePlayback playsInline draggable={false}
    onContextMenu={(event) => event.preventDefault()} data-protected-media />;
}
