"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./Reef.module.css";

export default function Reef() {
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reef = scene.current!;
    const hero = reef.parentElement!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let x = 0;
    let y = 0;
    function paint() {
      frame = 0;
      const rect = hero.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) return;
      const travel = Math.min(rect.height * 0.74, innerHeight * 0.55);
      const progress = Math.min(1, Math.max(0, (72 - rect.top) / travel));
      reef.style.setProperty("--dive", String(progress));
      reef.style.setProperty("--dx", x + "px");
      reef.style.setProperty("--dy", y + "px");
    }
    function schedule() {
      if (!frame && !reduced.matches) frame = requestAnimationFrame(paint);
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      x = ((event.clientX - rect.left) / rect.width - 0.5) * 24;
      y = ((event.clientY - rect.top) / rect.height - 0.5) * 16;
      schedule();
    }
    function reset() {
      x = y = 0;
      schedule();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
    }
    function sync() {
      stop();
      if (reduced.matches) {
        reef.style.removeProperty("--dive");
        reef.style.removeProperty("--dx");
        reef.style.removeProperty("--dy");
        return;
      }
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      hero.addEventListener("pointermove", move);
      hero.addEventListener("pointerleave", reset);
      reset();
    }
    sync();
    reduced.addEventListener("change", sync);
    return () => {
      stop();
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={scene} className={styles.scene} aria-hidden="true">
      <Image className={styles.reef} src="/fish-swimming.jpg" alt="" fill preload sizes="(min-width: 1280px) 900px, 90vw" quality={60} />
      <Image className={styles.distant} src="/blue-tang.webp" alt="" width={480} height={240} unoptimized loading="eager" />
      <Image className={styles.lead} src="/clownfish.webp" alt="" width={680} height={340} unoptimized loading="eager" />
      <Image className={styles.tang} src="/blue-tang.webp" alt="" width={480} height={240} unoptimized loading="eager" />
    </div>
  );
}
