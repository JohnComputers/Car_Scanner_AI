// AutoScan domain types.
// These mirror prisma/schema.prisma exactly and are the single source of truth
// for the application, the seed generator, and the Prisma-backed data source.

export type Role = "viewer" | "operator" | "manager" | "administrator";

export type Drivetrain = "FWD" | "RWD" | "AWD" | "4WD";

export type FuelType =
  | "Gasoline"
  | "Diesel"
  | "Hybrid"
  | "Plug-in Hybrid"
  | "Electric";

export type VehicleCategory =
  | "Economy"
  | "Sedan"
  | "SUV"
  | "Truck"
  | "Sports"
  | "Luxury"
  | "Hypercar"
  | "EV"
  | "Classic"
  | "Van";

export type ScannerSource = "rover" | "mobile" | "kiosk" | "manual" | "api";

export type DamageType =
  | "Scratch"
  | "Dent"
  | "Crack"
  | "Paint Damage"
  | "Broken Light"
  | "Broken Mirror"
  | "Missing Part"
  | "Rust"
  | "Panel Misalignment"
  | "Unknown";

export type DamageSeverity = "minor" | "moderate" | "severe" | "critical";

export type DamageView = "front" | "rear" | "left" | "right" | "top";

export type ModType =
  | "Wheels"
  | "Suspension"
  | "Spoiler"
  | "Body Kit"
  | "Exhaust"
  | "Hood"
  | "Roof Accessories"
  | "Lighting"
  | "Tint"
  | "Engine Modification"
  | "Unknown";

export type ImageCategory =
  | "front"
  | "rear"
  | "left"
  | "right"
  | "front_left"
  | "front_right"
  | "rear_left"
  | "rear_right"
  | "detail"
  | "damage"
  | "modification";

export type RoverTaskType =
  | "scan_lot"
  | "return_to_base"
  | "recharge"
  | "survey"
  | "idle";

export type RoverTaskStatus = "queued" | "active" | "complete" | "failed";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface VehicleImage {
  id: string;
  vehicleId: string;
  scanId: string | null;
  category: ImageCategory;
  url: string | null;
  seed: string;
  isPrimary: boolean;
  width: number;
  height: number;
  capturedAt: string;
}

export interface Damage {
  id: string;
  scanId: string;
  vehicleId: string;
  type: DamageType;
  location: string;
  view: DamageView;
  posX: number; // 0..1 within the view
  posY: number; // 0..1 within the view
  severity: DamageSeverity;
  confidence: number; // 0..1
  description: string | null;
  imageReference: string | null;
  createdAt: string;
}

export interface Modification {
  id: string;
  scanId: string;
  vehicleId: string;
  type: ModType;
  confidence: number;
  description: string | null;
  imageRefs: string[];
  createdAt: string;
}

export interface Scan {
  id: string;
  vehicleId: string;
  scanTimestamp: string;
  scannerSource: ScannerSource;
  scannerVersion: string;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  confidenceScore: number;
  scanDuration: number; // seconds
  imageCount: number;
  notes: string | null;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  trim: string | null;
  generation: string | null;
  bodyStyle: string | null;
  horsepower: number | null;
  torque: number | null;
  engine: string | null;
  transmission: string | null;
  drivetrain: Drivetrain | null;
  fuelType: FuelType | null;
  weight: number | null;
  length: number | null;
  width: number | null;
  height: number | null;
  wheelbase: number | null;
  msrp: number | null;
  vin: string | null;
  rarityScore: number; // 1..100
  vehicleCategory: VehicleCategory | null;
  aiConfidence: number; // 0..1
  createdAt: string;
  updatedAt: string;
}

export interface RoverTask {
  id: string;
  type: RoverTaskType;
  status: RoverTaskStatus;
  site: string | null;
  payload: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

// --- Derived / view models --------------------------------------------------

export interface VehicleSummary extends Vehicle {
  scanCount: number;
  damageCount: number;
  modCount: number;
  primaryImage: VehicleImage | null;
  lastScanAt: string | null;
  lastLocation: string | null;
}

export interface DashboardStats {
  totalVehicles: number;
  totalScans: number;
  uniqueMakes: number;
  uniqueModels: number;
  damagedVehicles: number;
  modifiedVehicles: number;
  scannedToday: number;
  scannedThisWeek: number;
  avgConfidence: number;
  fleetValue: number; // sum of MSRP
}

export interface TimePoint {
  date: string; // ISO yyyy-mm-dd
  label: string;
  value: number;
}

export interface NameCount {
  name: string;
  value: number;
}

export interface VehicleFilters {
  q?: string;
  make?: string;
  model?: string;
  category?: string;
  drivetrain?: string;
  fuelType?: string;
  yearMin?: number;
  yearMax?: number;
  hpMin?: number;
  damage?: "any" | "damaged" | "clean";
  mods?: "any" | "modified" | "stock";
  rarityMin?: number;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}
