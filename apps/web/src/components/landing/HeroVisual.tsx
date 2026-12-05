"use client";

import { t } from "@kvadratura/i18n";
import { cx } from "@kvadratura/ui";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import { useHeroAnimation } from "@/hooks/useHeroAnimation";
import { useInView } from "@/hooks/useInView";
import heroImage from "../../../public/images/landing/apartment-3d.webp";

const LandingShowcase = dynamic(
  () =>
    import("@kvadratura/editor/showcase").then(
      (module) => module.LandingShowcase,
    ),
  { ssr: false },
);

export function HeroVisual() {
  const frame = useRef<HTMLDivElement>(null);
  const animate = useHeroAnimation();
  const inView = useInView(frame);
  const [ready, setReady] = useState(false);

  return (
    <div
      ref={frame}
      className="relative aspect-[6/5] overflow-hidden rounded-lg bg-surface"
    >
      <Image
        src={heroImage}
        alt={t("hero.imageAlt")}
        priority
        sizes="(min-width: 1024px) 640px, 100vw"
        className={cx(
          "size-full object-contain transition-opacity duration-700",
          ready && "opacity-0",
        )}
      />
      {animate && (
        <div
          className={cx(
            "absolute inset-0 transition-opacity duration-700",
            ready ? "opacity-100" : "opacity-0",
          )}
        >
          <LandingShowcase active={inView} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
