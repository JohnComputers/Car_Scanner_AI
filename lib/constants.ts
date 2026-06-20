import type {
  DamageSeverity,
  DamageType,
  DamageView,
  Drivetrain,
  FuelType,
  ImageCategory,
  ModType,
  Role,
  ScannerSource,
  VehicleCategory,
} from "./types";

// --- Controlled vocabularies (the String "enums" the DB stores) -------------
export const ROLES: Role[] = ["viewer", "operator", "manager", "administrator"];

export const DRIVETRAINS: Drivetrain[] = ["FWD", "RWD", "AWD", "4WD"];

export const FUEL_TYPES: FuelType[] = [
  "Gasoline",
  "Diesel",
  "Hybrid",
  "Plug-in Hybrid",
  "Electric",
];

export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  "Economy",
  "Sedan",
  "SUV",
  "Truck",
  "Sports",
  "Luxury",
  "Hypercar",
  "EV",
  "Classic",
  "Van",
];

export const SCANNER_SOURCES: ScannerSource[] = [
  "rover",
  "mobile",
  "kiosk",
  "manual",
  "api",
];

export const DAMAGE_TYPES: DamageType[] = [
  "Scratch",
  "Dent",
  "Crack",
  "Paint Damage",
  "Broken Light",
  "Broken Mirror",
  "Missing Part",
  "Rust",
  "Panel Misalignment",
  "Unknown",
];

export const DAMAGE_SEVERITIES: DamageSeverity[] = [
  "minor",
  "moderate",
  "severe",
  "critical",
];

export const MOD_TYPES: ModType[] = [
  "Wheels",
  "Suspension",
  "Spoiler",
  "Body Kit",
  "Exhaust",
  "Hood",
  "Roof Accessories",
  "Lighting",
  "Tint",
  "Engine Modification",
  "Unknown",
];

export const IMAGE_CATEGORIES: ImageCategory[] = [
  "front",
  "rear",
  "left",
  "right",
  "front_left",
  "front_right",
  "rear_left",
  "rear_right",
  "detail",
  "damage",
  "modification",
];

export const ANGLE_CATEGORIES: ImageCategory[] = [
  "front",
  "front_right",
  "right",
  "rear_right",
  "rear",
  "rear_left",
  "left",
  "front_left",
];

// --- Access control ---------------------------------------------------------
export const ROLE_RANK: Record<Role, number> = {
  viewer: 1,
  operator: 2,
  manager: 3,
  administrator: 4,
};

export const ROLE_LABEL: Record<Role, string> = {
  viewer: "Viewer",
  operator: "Operator",
  manager: "Manager",
  administrator: "Administrator",
};

export function hasRole(role: Role, min: Role): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[min];
}

// --- Semantic colors (mapped to CSS theme vars) -----------------------------
export const SEVERITY_COLOR: Record<DamageSeverity, string> = {
  minor: "var(--color-live)",
  moderate: "#ff8a3d",
  severe: "var(--color-damage)",
  critical: "#ff2d6f",
};

export const SEVERITY_WEIGHT: Record<DamageSeverity, number> = {
  minor: 1,
  moderate: 2,
  severe: 3,
  critical: 5,
};

export const CATEGORY_ACCENT: Record<VehicleCategory, string> = {
  Economy: "#8a97a7",
  Sedan: "#5aa9ff",
  SUV: "#43c59e",
  Truck: "#c8923a",
  Sports: "#ff6b4d",
  Luxury: "#c9a227",
  Hypercar: "#ff2d6f",
  EV: "#2fe1ff",
  Classic: "#b07a4a",
  Van: "#7c89c9",
};

export const FUEL_ACCENT: Record<FuelType, string> = {
  Gasoline: "#8a97a7",
  Diesel: "#c8923a",
  Hybrid: "#43c59e",
  "Plug-in Hybrid": "#2fc59e",
  Electric: "#2fe1ff",
};

// --- Navigation -------------------------------------------------------------
export interface NavItem {
  label: string;
  href: string;
  icon: string; // lucide-react icon name
  minRole: Role;
  badge?: "live";
}

export const NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard", minRole: "viewer" },
  { label: "Vehicles", href: "/vehicles", icon: "Car", minRole: "viewer" },
  { label: "Scans", href: "/scans", icon: "ScanLine", minRole: "viewer", badge: "live" },
  { label: "Damage Reports", href: "/damage", icon: "AlertTriangle", minRole: "viewer" },
  { label: "Modifications", href: "/modifications", icon: "Wrench", minRole: "viewer" },
  { label: "Analytics", href: "/analytics", icon: "BarChart3", minRole: "viewer" },
  { label: "Map View", href: "/map", icon: "Map", minRole: "viewer" },
  { label: "Settings", href: "/settings", icon: "Settings", minRole: "operator" },
  { label: "Admin", href: "/admin", icon: "ShieldCheck", minRole: "administrator" },
];

// --- Damage zones: anchor points per view on the blueprint (0..1 box) -------
export interface DamageZone {
  key: string;
  label: string;
  view: DamageView;
  x: number;
  y: number;
}

export const DAMAGE_ZONES: DamageZone[] = [
  // FRONT
  { key: "hood", label: "Hood", view: "front", x: 0.5, y: 0.34 },
  { key: "grille", label: "Grille", view: "front", x: 0.5, y: 0.6 },
  { key: "front_bumper", label: "Front bumper", view: "front", x: 0.5, y: 0.78 },
  { key: "windshield", label: "Windshield", view: "front", x: 0.5, y: 0.2 },
  { key: "headlight_l", label: "Left headlight", view: "front", x: 0.3, y: 0.58 },
  { key: "headlight_r", label: "Right headlight", view: "front", x: 0.7, y: 0.58 },
  // REAR
  { key: "trunk", label: "Trunk / tailgate", view: "rear", x: 0.5, y: 0.4 },
  { key: "rear_window", label: "Rear window", view: "rear", x: 0.5, y: 0.22 },
  { key: "rear_bumper", label: "Rear bumper", view: "rear", x: 0.5, y: 0.78 },
  { key: "taillight_l", label: "Left taillight", view: "rear", x: 0.3, y: 0.56 },
  { key: "taillight_r", label: "Right taillight", view: "rear", x: 0.7, y: 0.56 },
  { key: "exhaust", label: "Exhaust", view: "rear", x: 0.62, y: 0.9 },
  // LEFT
  { key: "front_fender_l", label: "Front fender (L)", view: "left", x: 0.8, y: 0.52 },
  { key: "front_door_l", label: "Front door (L)", view: "left", x: 0.56, y: 0.46 },
  { key: "rear_door_l", label: "Rear door (L)", view: "left", x: 0.38, y: 0.46 },
  { key: "rear_quarter_l", label: "Rear quarter (L)", view: "left", x: 0.18, y: 0.52 },
  { key: "mirror_l", label: "Mirror (L)", view: "left", x: 0.64, y: 0.34 },
  { key: "rocker_l", label: "Rocker panel (L)", view: "left", x: 0.48, y: 0.68 },
  { key: "wheel_fl", label: "Front wheel (L)", view: "left", x: 0.78, y: 0.78 },
  { key: "wheel_rl", label: "Rear wheel (L)", view: "left", x: 0.22, y: 0.78 },
  // RIGHT
  { key: "front_fender_r", label: "Front fender (R)", view: "right", x: 0.2, y: 0.52 },
  { key: "front_door_r", label: "Front door (R)", view: "right", x: 0.44, y: 0.46 },
  { key: "rear_door_r", label: "Rear door (R)", view: "right", x: 0.62, y: 0.46 },
  { key: "rear_quarter_r", label: "Rear quarter (R)", view: "right", x: 0.82, y: 0.52 },
  { key: "mirror_r", label: "Mirror (R)", view: "right", x: 0.36, y: 0.34 },
  { key: "rocker_r", label: "Rocker panel (R)", view: "right", x: 0.52, y: 0.68 },
  { key: "wheel_fr", label: "Front wheel (R)", view: "right", x: 0.22, y: 0.78 },
  { key: "wheel_rr", label: "Rear wheel (R)", view: "right", x: 0.78, y: 0.78 },
  // TOP
  { key: "roof", label: "Roof", view: "top", x: 0.5, y: 0.5 },
  { key: "hood_top", label: "Hood", view: "top", x: 0.5, y: 0.78 },
  { key: "trunk_top", label: "Trunk", view: "top", x: 0.5, y: 0.22 },
  { key: "sunroof", label: "Sunroof", view: "top", x: 0.5, y: 0.42 },
];

export const DAMAGE_VIEWS: DamageView[] = ["front", "rear", "left", "right", "top"];

export const VEHICLE_SORTS: { value: string; label: string }[] = [
  { value: "recent", label: "Recently scanned" },
  { value: "rarity", label: "Rarity ↓" },
  { value: "hp", label: "Horsepower ↓" },
  { value: "year_desc", label: "Year ↓" },
  { value: "year_asc", label: "Year ↑" },
  { value: "make", label: "Make A–Z" },
  { value: "scans", label: "Most scanned" },
];
