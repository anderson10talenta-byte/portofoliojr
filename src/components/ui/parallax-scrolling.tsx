import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { SECTION_SCROLL_EVENT } from "@/lib/section-navigation";

interface ParallaxProps {
  children: ReactNode;
  className?: string;
}

export function ParallaxComponent({ children, className }: ParallaxProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add({
      desktop: "(min-width: 1024px) and (pointer: fine)",
      motion: "(prefers-reduced-motion: no-preference)",
    }, (context) => {
      if (!context.conditions?.motion) return;
      const desktop = context.conditions.desktop;

      element.querySelectorAll<HTMLElement>("[data-parallax-layers]").forEach((scene) => {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: scene, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        });
        scene.querySelectorAll<HTMLElement>("[data-parallax-layer]").forEach((layer) => {
          const distance = Number(layer.dataset.parallaxLayer);
          timeline.to(layer, { yPercent: distance * (desktop ? 1 : 0.35), ease: "none" }, 0);
        });
      });

      element.querySelectorAll<HTMLElement>("[data-parallax-image]").forEach((image) => {
        gsap.fromTo(image, { yPercent: -4 }, {
          yPercent: 4, ease: "none",
          scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      if (!desktop) return;
      const lenis = new Lenis({
        autoRaf: false,
        lerp: 0.12,
        anchors: false,
        syncTouch: false,
        prevent: (node) => Boolean(node.closest('[role="dialog"], [data-lenis-prevent]')),
      });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      const navigateSection = (event: Event) => {
        const target = document.getElementById((event as CustomEvent<string>).detail);
        if (!target) return;
        event.preventDefault();
        const offset = -(parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
        lenis.scrollTo(target, { offset });
      };
      window.addEventListener(SECTION_SCROLL_EVENT, navigateSection);

      // Radix locks the body for dialogs; stop the smooth scroller as well.
      const syncScrollLock = () => {
        if (document.body.hasAttribute("data-scroll-locked") || document.body.style.overflow === "hidden") lenis.stop();
        else lenis.start();
      };
      const observer = new MutationObserver(syncScrollLock);
      observer.observe(document.body, { attributes: true, attributeFilter: ["style", "data-scroll-locked"] });
      syncScrollLock();

      return () => {
        observer.disconnect();
        window.removeEventListener(SECTION_SCROLL_EVENT, navigateSection);
        gsap.ticker.remove(tick);
        lenis.off("scroll", ScrollTrigger.update);
        lenis.destroy();
      };
    }, element);

    return () => media.revert();
  }, []);

  return <div ref={root} className={className}>{children}</div>;
}
