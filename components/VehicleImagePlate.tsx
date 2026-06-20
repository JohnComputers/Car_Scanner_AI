import { CATEGORY_ACCENT } from "@/lib/constants";
import type { ImageCategory, Vehicle, VehicleImage } from "@/lib/types";
import { CarSilhouette } from "./CarSilhouette";

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const ANGLE_LABEL: Partial<Record<ImageCategory, string>> = {
  front: "FRONT",
  rear: "REAR",
  left: "LEFT",
  right: "RIGHT",
  front_left: "FRONT-L",
  front_right: "FRONT-R",
  rear_left: "REAR-L",
  rear_right: "REAR-R",
  detail: "DETAIL",
  damage: "DAMAGE",
  modification: "MOD",
};

/**
 * Renders a deterministic, stylized "scan plate" for a vehicle. Real assets
 * (Supabase Storage) drop in via `image.url`; until then this is an honest,
 * branded placeholder — not a fabricated photo. Pure SVG, no network.
 */
export function VehicleImagePlate({
  vehicle,
  image,
  label,
  className,
  showCaption = true,
}: {
  vehicle: Pick<Vehicle, "id" | "make" | "model" | "year" | "vehicleCategory">;
  image?: VehicleImage | null;
  label?: string;
  className?: string;
  showCaption?: boolean;
}) {
  if (image?.url) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={image.url}
        alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
        loading="lazy"
        className={className}
        style={{ objectFit: "cover", width: "100%", height: "100%" }}
      />
    );
  }

  const accent = vehicle.vehicleCategory
    ? CATEGORY_ACCENT[vehicle.vehicleCategory]
    : "#2fe1ff";
  const seed = hash(image?.seed ?? vehicle.id);
  const hue = seed % 360;
  const uid = `vp_${seed.toString(36)}`;
  const cap = (label ?? (image ? ANGLE_LABEL[image.category] : "") ?? "").toUpperCase();
  const plateId = (image?.id ?? vehicle.id).slice(-6).toUpperCase();

  const bodyFill = `hsl(${hue} 22% 16%)`;
  const bodyStroke = accent;
  const glass = `hsl(${hue} 30% 28%)`;

  return (
    <svg
      viewBox="0 0 300 180"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
    >
      <defs>
        <linearGradient id={`${uid}_bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1118" />
          <stop offset="0.55" stopColor="#070b10" />
          <stop offset="1" stopColor="#04060a" />
        </linearGradient>
        <radialGradient id={`${uid}_glow`} cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor={accent} stopOpacity="0.18" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${uid}_grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="rgba(220,235,255,0.05)" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="300" height="180" fill={`url(#${uid}_bg)`} />
      <rect width="300" height="180" fill={`url(#${uid}_grid)`} />
      <rect width="300" height="180" fill={`url(#${uid}_glow)`} />

      {/* ground line */}
      <line x1="14" y1="142" x2="286" y2="142" stroke="rgba(220,235,255,0.10)" strokeWidth="1" />

      <g transform="translate(0,38)">
        <CarSilhouette
          category={vehicle.vehicleCategory}
          fill={bodyFill}
          stroke={bodyStroke}
          glass={glass}
        />
      </g>

      {/* HUD corner brackets */}
      <g stroke={accent} strokeWidth="1.4" fill="none" opacity="0.75">
        <path d="M10 22 V10 H22" />
        <path d="M278 10 H290 V22" />
        <path d="M10 158 V170 H22" />
        <path d="M290 158 V170 H278" />
      </g>

      {cap && (
        <text x="16" y="26" fill={accent} fontSize="9" letterSpacing="2.5" fontFamily="ui-monospace, monospace">
          {cap}
        </text>
      )}
      <text x="284" y="26" textAnchor="end" fill="rgba(220,235,255,0.45)" fontSize="8.5" letterSpacing="1.5" fontFamily="ui-monospace, monospace">
        {plateId}
      </text>

      {showCaption && (
        <text x="16" y="168" fill="rgba(231,237,244,0.85)" fontSize="10" fontFamily="ui-monospace, monospace" letterSpacing="0.5">
          {vehicle.year} {vehicle.make.toUpperCase()} {vehicle.model.toUpperCase()}
        </text>
      )}
    </svg>
  );
}
