import { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Pause, Play } from "lucide-react";

function LightField({ phase }: { phase: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#080a0a]" aria-hidden="true">
      <div style={{
        position: "absolute", inset: "-35%", opacity: 0.8,
        background: "radial-gradient(ellipse at 72% 40%, #9b763e 0%, transparent 38%), radial-gradient(ellipse at 35% 65%, #315b58 0%, transparent 42%)",
        transform: `translate(${Math.sin(phase) * 5}%, ${Math.cos(phase) * 3}%) rotate(${Math.sin(phase) * 8}deg)`,
      }} />
      <div style={{
        position: "absolute", inset: "-40%",
        background: "repeating-linear-gradient(120deg, transparent 0%, transparent 13%, rgba(6,12,11,.74) 17%, transparent 23%)",
        transform: `translateX(${Math.sin(phase) * 3}%) rotate(${Math.cos(phase) * 4}deg)`,
      }} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#080a0a]/90 via-[#080a0a]/35 to-[#080a0a]/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#080a0a] via-transparent to-[#080a0a]/35" />
    </div>
  );
}

export function HeroComposition() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <AbsoluteFill><LightField phase={(frame / durationInFrames) * Math.PI * 2} /></AbsoluteFill>;
}

export default function HeroMotion() {
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const container = useRef<HTMLDivElement>(null);
  const player = useRef<PlayerRef>(null);
  const [size, setSize] = useState({ width: 1440, height: 900 });
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    const resize = new ResizeObserver(([entry]) => setSize({
      width: Math.max(1, Math.round(entry.contentRect.width)),
      height: Math.max(1, Math.round(entry.contentRect.height)),
    }));
    observer.observe(element);
    resize.observe(element);
    const update = () => setPageVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (visible && pageVisible && !paused && !reducedMotion) player.current?.play();
    else player.current?.pause();
  }, [visible, pageVisible, paused, reducedMotion]);

  return (
    <>
      <div ref={container} className="pointer-events-none absolute inset-0" aria-hidden="true">
        {reducedMotion || !visible || !pageVisible ? <LightField phase={0} /> : (
          <Player ref={player} component={HeroComposition} compositionWidth={size.width}
            compositionHeight={size.height} durationInFrames={720} fps={30}
            autoPlay={!paused} loop controls={false} clickToPlay={false} doubleClickToFullscreen={false}
            spaceKeyToPlayOrPause={false} style={{ width: "100%", height: "100%" }} />
        )}
      </div>
      {!reducedMotion && (
        <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play background motion" : "Pause background motion"}
          className="absolute bottom-4 right-5 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-[#080a0a]/60 text-white/70 hover:text-white">
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      )}
    </>
  );
}
