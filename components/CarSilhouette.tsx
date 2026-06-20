// Procedural side-profile silhouettes. Three coarse shapes cover the catalog;
// they are tinted per vehicle and used inside the scan-plate placeholder.
import type { VehicleCategory } from "@/lib/types";

type Shape = "low" | "tall" | "truck";

export function shapeFor(category: VehicleCategory | null | undefined): Shape {
  switch (category) {
    case "Truck":
      return "truck";
    case "SUV":
    case "Van":
      return "tall";
    default:
      return "low";
  }
}

const BODY: Record<Shape, string> = {
  // viewBox 0 0 300 130, ground ~ y=96
  low: "M22,96 C22,80 28,72 44,69 C52,55 70,49 96,48 L150,47 C180,47 202,53 220,66 C236,69 252,73 266,79 C276,82 280,88 280,96 Z",
  tall: "M24,96 C24,80 28,71 42,68 C48,52 64,44 90,43 L160,42 C190,42 212,48 230,62 C246,66 260,70 270,77 C278,80 280,88 280,96 Z",
  truck: "M20,96 C20,82 24,74 38,71 C42,56 56,49 80,48 L120,47 L130,66 L284,66 L284,96 Z",
};

const GREENHOUSE: Record<Shape, string> = {
  low: "M74,49 C82,40 96,36 116,36 L148,36 C168,36 184,41 198,52 L186,55 L92,56 Z",
  tall: "M70,44 C78,35 92,31 112,31 L160,31 C182,31 198,37 212,50 L200,53 L86,54 Z",
  truck: "M60,49 C66,40 78,37 96,37 L116,37 L124,62 L70,62 Z",
};

export function CarSilhouette({
  category,
  fill,
  stroke,
  glass,
  className,
}: {
  category: VehicleCategory | null | undefined;
  fill: string;
  stroke: string;
  glass: string;
  className?: string;
}) {
  const s = shapeFor(category);
  return (
    <g className={className}>
      <path d={BODY[s]} fill={fill} stroke={stroke} strokeWidth={1.5} />
      <path d={GREENHOUSE[s]} fill={glass} opacity={0.9} />
      {/* wheels */}
      {[78, 224].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={96} r={22} fill="#05080b" />
          <circle cx={cx} cy={96} r={22} fill="none" stroke={stroke} strokeWidth={1.5} />
          <circle cx={cx} cy={96} r={9} fill="none" stroke={stroke} strokeWidth={1.5} opacity={0.7} />
        </g>
      ))}
    </g>
  );
}
