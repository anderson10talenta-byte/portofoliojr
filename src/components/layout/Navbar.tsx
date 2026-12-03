import { SectionLink } from "@/lib/section-navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AdminLoginModal } from "@/components/admin/AdminLoginModal";

const links = [
  ["Work", "#work"], ["Services", "#services"], ["About", "#about"],
  ["Process", "#process"], ["Contact", "#contact"],
];

export function Navbar({ variant = "solid" }: { variant?: "solid" | "hero" }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const logoClicks = useRef(0);
  const logoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleLogoClick = useCallback(() => {
    logoClicks.current += 1;
    if (logoTimer.current) clearTimeout(logoTimer.current);
    logoTimer.current = setTimeout(() => { logoClicks.current = 0; }, 900);
    if (logoClicks.current >= 3) { logoClicks.current = 0; setAdminOpen(true); }
  }, []);

  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 32);
    const desktop = window.matchMedia("(min-width: 1024px)");
    const resize = () => { if (desktop.matches) setOpen(false); };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    desktop.addEventListener("change", resize);
    return () => {
      window.removeEventListener("scroll", scroll);
      desktop.removeEventListener("change", resize);
      if (logoTimer.current) clearTimeout(logoTimer.current);
    };
  }, []);

  const transparent = variant === "hero" && !scrolled;

  return (
    <>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <header className={`site-navigation fixed inset-x-0 top-0 z-50 border-b px-6 py-4 transition-colors duration-300 sm:px-10 lg:px-12 ${transparent ? "border-transparent bg-transparent" : "border-white/10 bg-[#080a0a]/95"}`}>
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6">
            <button onClick={handleLogoClick} className="min-h-11 shrink-0 font-display text-lg font-semibold tracking-wide text-white md:text-xl">RICHARD JUAN</button>
            <nav aria-label="Main navigation" className="hidden items-center gap-1 rounded-full border border-white/20 bg-[#080a0a]/50 p-1 lg:flex">
              {links.map(([label, href]) => <SectionLink key={href} href={href} className="inline-flex min-h-11 items-center rounded-full px-4 text-xs text-white/80 transition-colors hover:bg-white/10 hover:text-white">{label}</SectionLink>)}
              <SectionLink href="#contact" className="ml-1 inline-flex min-h-11 items-center gap-3 rounded-full bg-[#f5f0e8] px-5 text-xs font-medium text-[#101212] transition-colors hover:bg-[#e8d4b0]">Start a Project<ArrowUpRight className="h-4 w-4" aria-hidden="true" /></SectionLink>
            </nav>
            <Dialog.Trigger asChild>
              <button aria-label="Open menu" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white lg:hidden"><Menu className="h-5 w-5" /></button>
            </Dialog.Trigger>
          </div>
        </header>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/60" />
          <Dialog.Content data-lenis-prevent aria-describedby={undefined} className="portfolio-dialog fixed inset-x-3 top-3 z-[61] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-3xl border border-white/15 bg-[#0d1212] p-6 text-white sm:inset-x-6">
            <div className="flex items-center justify-between gap-4">
              <Dialog.Title className="font-display text-lg">Navigation</Dialog.Title>
              <Dialog.Close aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full border border-white/20"><X className="h-5 w-5" /></Dialog.Close>
            </div>
            <nav aria-label="Mobile navigation" className="mt-6 flex flex-col gap-2">
              {links.map(([label, href]) => <SectionLink key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-between border-b border-white/10 py-3 font-display text-2xl">{label}<ArrowUpRight className="h-4 w-4 text-white/50" /></SectionLink>)}
              <SectionLink href="#contact" onClick={() => setOpen(false)} className="mt-5 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#f5f0e8] px-6 text-sm font-medium text-[#101212]">Start a Project<ArrowUpRight className="h-4 w-4" /></SectionLink>
            </nav>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <AdminLoginModal open={adminOpen} onClose={() => setAdminOpen(false)} />
    </>
  );
}
