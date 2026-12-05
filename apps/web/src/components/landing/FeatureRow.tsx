import { cx } from "@kvadratura/ui";
import Image, { type StaticImageData } from "next/image";

type FeatureRowProps = {
  title: string;
  text: string;
  image: StaticImageData;
  imageAlt: string;
  reversed?: boolean;
};

export function FeatureRow({
  title,
  text,
  image,
  imageAlt,
  reversed = false,
}: FeatureRowProps) {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
      <div
        className={cx(
          "overflow-hidden rounded-lg border border-line bg-surface",
          reversed && "lg:order-2",
        )}
      >
        <Image
          src={image}
          alt={imageAlt}
          sizes="(min-width: 1024px) 560px, 100vw"
          className="h-auto w-full"
        />
      </div>
      <div className="flex flex-col gap-4">
        <h3 className="text-2xl font-semibold tracking-tight text-balance">
          {title}
        </h3>
        <p className="max-w-lg text-lg text-ink-muted">{text}</p>
      </div>
    </div>
  );
}
