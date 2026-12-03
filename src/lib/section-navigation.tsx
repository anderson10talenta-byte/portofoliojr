import { useEffect, type AnchorHTMLAttributes } from "react";
import { useLocation } from "wouter";

const sections = new Set(["top", "work", "selected", "services", "about", "process", "contact"]);
export const SECTION_SCROLL_EVENT = "portfolio:scroll-section";

export function scrollToSection(section: string) {
  const target = document.getElementById(section);
  if (!target) return;
  const event = new CustomEvent(SECTION_SCROLL_EVENT, { detail: section, cancelable: true });
  window.dispatchEvent(event);
  if (!event.defaultPrevented) target.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

export function usePublicSectionRoute(ready: boolean) {
  const [location, navigate] = useLocation();
  useEffect(() => {
    const legacy = window.location.hash.slice(1);
    if (sections.has(legacy)) {
      navigate(legacy === "top" ? "/" : `/${legacy}`, { replace: true });
      return;
    }
    if (!ready) return;
    const section = location.replace(/^\/+|\/+$/g, "") || "top";
    if (!sections.has(section)) return;
    const frame = requestAnimationFrame(() => scrollToSection(section));
    return () => cancelAnimationFrame(frame);
  }, [location, navigate, ready]);
}

export function SectionLink({ href = "/", onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const [location, navigate] = useLocation();
  const section = href.replace(/^\/?#?/, "").replace(/\/$/, "") || "top";
  if (!sections.has(section)) return <a href={href} onClick={onClick} {...props} />;
  const route = section === "top" ? "/" : `/${section}`;
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return <a {...props} href={`${base}${route}`} onClick={(event) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || props.target === "_blank") return;
    event.preventDefault();
    if (location === route) scrollToSection(section);
    else navigate(route);
  }} />;
}
