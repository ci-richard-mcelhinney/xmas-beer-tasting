import Image from "next/image";
import type { Beer } from "@/lib/beers";

export function BeerImage({
  beer,
  className,
  size = 600,
  priority,
}: {
  beer: Beer;
  className?: string;
  size?: number;
  priority?: boolean;
}) {
  const src = beer.image ?? "/beers/beer-1.svg";
  return (
    <Image
      src={src}
      alt={beer.name}
      width={size}
      height={size}
      className={className}
      priority={priority}
      // SVG placeholders don't need resizing; real photos get optimised.
      unoptimized={src.endsWith(".svg")}
    />
  );
}
