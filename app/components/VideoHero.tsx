"use client";

import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const source = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_204221_5339e40b-e73d-4ab0-9c65-79c18c66fd50.mp4";

export default function VideoHero() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const clip = video.current!;
    const update = () => {
      const visible = clip.getBoundingClientRect().bottom > 0 && !document.hidden;
      if (paused || !enabled || !visible) clip.pause();
      else if (!failed) void clip.play().catch(() => setPlaying(false));
    };
    const observer = new IntersectionObserver(update);
    observer.observe(clip);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [enabled, failed, paused]);

  return (
    <section id="aquarium" aria-labelledby="hero-title" className="relative -mt-[72px] h-screen w-full overflow-hidden bg-black font-geist text-white">
      <video ref={video} className="absolute inset-0 h-full w-full object-cover object-[70%_center]"
        aria-hidden="true" poster="/reef-poster.webp" src={enabled && !failed ? source : undefined}
        autoPlay muted loop playsInline onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => setFailed(true)} />
      <div className="hero-shade absolute inset-0" />
      <div className="hero-copy relative z-10 mt-20 flex h-[calc(100vh-80px)] flex-col justify-between gap-5 px-6 pb-10 pt-12 sm:pb-12 sm:pt-16 md:px-12 md:pb-16 md:pt-20 lg:px-16">
        <div className="max-w-3xl">
          <p className="mb-4 animate-[fadeSlideUp_0.8s_ease_0.2s_both] text-xs text-white/90 sm:mb-6 sm:text-sm">Aquarium store · Bangladesh</p>
          <h1 id="hero-title" className="animate-[fadeSlideUp_0.8s_ease_0.4s_both] text-3xl font-medium tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl !leading-[1.1]">Bring your<br />aquarium<br />to life.</h1>
        </div>
        <div>
          <p className="mb-5 max-w-sm animate-[fadeSlideUp_0.8s_ease_0.7s_both] text-sm !leading-relaxed text-white/60 sm:mb-6 sm:max-w-lg sm:text-base md:text-lg">Find live fish, aquatic plants, food and supplies for your aquarium at NK Aqua.</p>
          <div className="animate-[fadeSlideUp_0.8s_ease_0.9s_both]">
            <Link href="/shop" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-black transition-transform hover:scale-105 sm:px-6 sm:py-3">Explore Shop <ArrowRight size={16} /></Link>
          </div>
        </div>
      </div>
      {!failed && <button className="absolute bottom-10 right-6 z-10 grid size-11 place-items-center rounded-full border border-white/40 bg-black/35 hover:bg-black/60 sm:bottom-12 md:bottom-16 md:right-12 lg:right-16"
        aria-label={playing ? "Pause background video" : "Play background video"}
        onClick={() => {
          if (playing) { video.current?.pause(); setPaused(true); }
          else {
            setPaused(false);
            if (!enabled) setEnabled(true);
            else void video.current?.play().catch(() => setPlaying(false));
          }
        }}>
        {playing ? <Pause size={16} /> : <Play size={16} />}
      </button>}
    </section>
  );
}
