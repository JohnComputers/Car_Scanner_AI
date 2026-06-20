// Deterministic dataset generator.
// Produces the full AutoScan corpus (vehicles, scans, damage, mods, images,
// rover telemetry) from a fixed seed, so every process — and the Prisma seed
// script — yields an identical, fully-populated dataset with stable IDs.

import { ANGLE_CATEGORIES, DAMAGE_ZONES, MOD_TYPES } from "../constants";
import { DEMO_USERS } from "../users";
import type {
  Damage,
  DamageSeverity,
  DamageType,
  Drivetrain,
  FuelType,
  ImageCategory,
  Modification,
  ModType,
  RoverTask,
  Scan,
  ScannerSource,
  User,
  Vehicle,
  VehicleCategory,
  VehicleImage,
} from "../types";

// ---- seeded RNG (mulberry32) ----------------------------------------------
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class RNG {
  private r: () => number;
  constructor(seed: number) {
    this.r = mulberry32(seed);
  }
  next() {
    return this.r();
  }
  int(min: number, max: number) {
    return Math.floor(this.r() * (max - min + 1)) + min;
  }
  float(min: number, max: number, dp = 1) {
    const v = this.r() * (max - min) + min;
    const p = Math.pow(10, dp);
    return Math.round(v * p) / p;
  }
  bool(p = 0.5) {
    return this.r() < p;
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.r() * arr.length)];
  }
  weighted<T>(items: readonly [T, number][]): T {
    const total = items.reduce((s, [, w]) => s + w, 0);
    let t = this.r() * total;
    for (const [v, w] of items) {
      t -= w;
      if (t <= 0) return v;
    }
    return items[items.length - 1][0];
  }
  skew(max: number, k = 1.8) {
    return Math.pow(this.r(), k) * max;
  }
}

// ---- vehicle catalog -------------------------------------------------------
interface ModelTemplate {
  make: string;
  model: string;
  category: VehicleCategory;
  body: string;
  yrFrom: number;
  yrTo: number;
  drive: Drivetrain[];
  fuel: FuelType[];
  hp: [number, number];
  msrp: [number, number];
  baseRarity: number;
  weight: number;
  trims: string[];
  engine: string;
  freq: number;
}

const C: ModelTemplate[] = [
  { make: "Toyota", model: "Camry", category: "Sedan", body: "Sedan", yrFrom: 2012, yrTo: 2025, drive: ["FWD", "AWD"], fuel: ["Gasoline", "Hybrid"], hp: [178, 301], msrp: [26000, 36000], baseRarity: 12, weight: 3340, trims: ["LE", "SE", "XLE", "XSE", "TRD"], engine: "2.5L I4", freq: 10 },
  { make: "Toyota", model: "Corolla", category: "Economy", body: "Sedan", yrFrom: 2014, yrTo: 2025, drive: ["FWD"], fuel: ["Gasoline", "Hybrid"], hp: [139, 169], msrp: [22000, 28000], baseRarity: 10, weight: 3050, trims: ["L", "LE", "SE", "XSE"], engine: "2.0L I4", freq: 9 },
  { make: "Toyota", model: "RAV4", category: "SUV", body: "Crossover", yrFrom: 2014, yrTo: 2025, drive: ["FWD", "AWD"], fuel: ["Gasoline", "Hybrid"], hp: [203, 302], msrp: [28000, 47000], baseRarity: 14, weight: 3490, trims: ["LE", "XLE", "Adventure", "Limited", "Prime"], engine: "2.5L I4", freq: 9 },
  { make: "Toyota", model: "Supra", category: "Sports", body: "Coupe", yrFrom: 2020, yrTo: 2025, drive: ["RWD"], fuel: ["Gasoline"], hp: [255, 382], msrp: [45000, 68000], baseRarity: 52, weight: 3400, trims: ["2.0", "3.0", "3.0 Premium", "A91"], engine: "3.0L I6 Turbo", freq: 3 },
  { make: "Honda", model: "Civic", category: "Economy", body: "Sedan", yrFrom: 2013, yrTo: 2025, drive: ["FWD"], fuel: ["Gasoline"], hp: [158, 315], msrp: [24000, 45000], baseRarity: 16, weight: 2950, trims: ["LX", "Sport", "EX", "Touring", "Si", "Type R"], engine: "1.5L I4 Turbo", freq: 9 },
  { make: "Honda", model: "Accord", category: "Sedan", body: "Sedan", yrFrom: 2013, yrTo: 2025, drive: ["FWD"], fuel: ["Gasoline", "Hybrid"], hp: [192, 252], msrp: [27000, 39000], baseRarity: 13, weight: 3300, trims: ["LX", "Sport", "EX-L", "Touring"], engine: "1.5L I4 Turbo", freq: 7 },
  { make: "Honda", model: "CR-V", category: "SUV", body: "Crossover", yrFrom: 2014, yrTo: 2025, drive: ["FWD", "AWD"], fuel: ["Gasoline", "Hybrid"], hp: [184, 204], msrp: [29000, 40000], baseRarity: 13, weight: 3450, trims: ["LX", "EX", "EX-L", "Sport Touring"], engine: "1.5L I4 Turbo", freq: 7 },
  { make: "Ford", model: "Mustang", category: "Sports", body: "Coupe", yrFrom: 2012, yrTo: 2025, drive: ["RWD"], fuel: ["Gasoline"], hp: [300, 760], msrp: [31000, 80000], baseRarity: 38, weight: 3700, trims: ["EcoBoost", "GT", "Mach 1", "Shelby GT500", "Dark Horse"], engine: "5.0L V8", freq: 6 },
  { make: "Ford", model: "F-150", category: "Truck", body: "Pickup", yrFrom: 2012, yrTo: 2025, drive: ["RWD", "4WD"], fuel: ["Gasoline", "Hybrid"], hp: [290, 450], msrp: [36000, 78000], baseRarity: 18, weight: 4700, trims: ["XL", "XLT", "Lariat", "King Ranch", "Raptor", "Platinum"], engine: "3.5L V6 EcoBoost", freq: 8 },
  { make: "Ford", model: "Bronco", category: "SUV", body: "SUV", yrFrom: 2021, yrTo: 2025, drive: ["4WD"], fuel: ["Gasoline"], hp: [300, 418], msrp: [38000, 70000], baseRarity: 34, weight: 4500, trims: ["Big Bend", "Black Diamond", "Badlands", "Wildtrak", "Raptor"], engine: "2.7L V6 EcoBoost", freq: 4 },
  { make: "Chevrolet", model: "Corvette", category: "Sports", body: "Coupe", yrFrom: 2014, yrTo: 2025, drive: ["RWD", "AWD"], fuel: ["Gasoline", "Hybrid"], hp: [455, 670], msrp: [65000, 135000], baseRarity: 58, weight: 3650, trims: ["Stingray", "Z51", "Z06", "E-Ray"], engine: "6.2L V8", freq: 4 },
  { make: "Chevrolet", model: "Silverado", category: "Truck", body: "Pickup", yrFrom: 2014, yrTo: 2025, drive: ["RWD", "4WD"], fuel: ["Gasoline", "Diesel"], hp: [310, 420], msrp: [37000, 72000], baseRarity: 16, weight: 4900, trims: ["WT", "LT", "RST", "LTZ", "High Country", "ZR2"], engine: "5.3L V8", freq: 7 },
  { make: "Chevrolet", model: "Camaro", category: "Sports", body: "Coupe", yrFrom: 2012, yrTo: 2024, drive: ["RWD"], fuel: ["Gasoline"], hp: [275, 650], msrp: [30000, 75000], baseRarity: 40, weight: 3700, trims: ["LS", "LT", "SS", "ZL1"], engine: "6.2L V8", freq: 4 },
  { make: "BMW", model: "3 Series", category: "Luxury", body: "Sedan", yrFrom: 2012, yrTo: 2025, drive: ["RWD", "AWD"], fuel: ["Gasoline", "Plug-in Hybrid"], hp: [180, 503], msrp: [44000, 84000], baseRarity: 30, weight: 3600, trims: ["330i", "M340i", "M3", "M3 Competition"], engine: "3.0L I6 Turbo", freq: 6 },
  { make: "BMW", model: "M4", category: "Sports", body: "Coupe", yrFrom: 2015, yrTo: 2025, drive: ["RWD", "AWD"], fuel: ["Gasoline"], hp: [425, 543], msrp: [76000, 96000], baseRarity: 56, weight: 3800, trims: ["Competition", "CS", "xDrive"], engine: "3.0L I6 Twin-Turbo", freq: 3 },
  { make: "BMW", model: "X5", category: "Luxury", body: "Crossover", yrFrom: 2013, yrTo: 2025, drive: ["AWD"], fuel: ["Gasoline", "Plug-in Hybrid"], hp: [335, 617], msrp: [65000, 120000], baseRarity: 34, weight: 4800, trims: ["sDrive40i", "xDrive40i", "M50i", "X5 M"], engine: "3.0L I6 Turbo", freq: 5 },
  { make: "Mercedes-Benz", model: "C-Class", category: "Luxury", body: "Sedan", yrFrom: 2012, yrTo: 2025, drive: ["RWD", "AWD"], fuel: ["Gasoline"], hp: [255, 503], msrp: [46000, 90000], baseRarity: 32, weight: 3700, trims: ["C300", "AMG C43", "AMG C63"], engine: "2.0L I4 Turbo", freq: 5 },
  { make: "Mercedes-Benz", model: "G-Class", category: "Luxury", body: "SUV", yrFrom: 2013, yrTo: 2025, drive: ["4WD"], fuel: ["Gasoline"], hp: [416, 577], msrp: [140000, 180000], baseRarity: 72, weight: 5500, trims: ["G550", "AMG G63"], engine: "4.0L V8 Biturbo", freq: 2 },
  { make: "Audi", model: "A4", category: "Luxury", body: "Sedan", yrFrom: 2012, yrTo: 2025, drive: ["FWD", "AWD"], fuel: ["Gasoline"], hp: [188, 349], msrp: [42000, 62000], baseRarity: 28, weight: 3600, trims: ["Premium", "Premium Plus", "Prestige", "S4"], engine: "2.0L I4 Turbo", freq: 5 },
  { make: "Audi", model: "RS6 Avant", category: "Sports", body: "Wagon", yrFrom: 2021, yrTo: 2025, drive: ["AWD"], fuel: ["Gasoline"], hp: [591, 621], msrp: [120000, 145000], baseRarity: 74, weight: 4900, trims: ["Avant", "Performance"], engine: "4.0L V8 Biturbo", freq: 2 },
  { make: "Porsche", model: "911", category: "Sports", body: "Coupe", yrFrom: 2012, yrTo: 2025, drive: ["RWD", "AWD"], fuel: ["Gasoline"], hp: [379, 640], msrp: [110000, 240000], baseRarity: 70, weight: 3400, trims: ["Carrera", "Carrera S", "Turbo", "Turbo S", "GT3"], engine: "3.0L Flat-6 Turbo", freq: 4 },
  { make: "Porsche", model: "Cayenne", category: "Luxury", body: "Crossover", yrFrom: 2013, yrTo: 2025, drive: ["AWD"], fuel: ["Gasoline", "Plug-in Hybrid"], hp: [335, 631], msrp: [75000, 145000], baseRarity: 44, weight: 4700, trims: ["Base", "S", "GTS", "Turbo GT"], engine: "3.0L V6 Turbo", freq: 4 },
  { make: "Tesla", model: "Model 3", category: "EV", body: "Sedan", yrFrom: 2018, yrTo: 2025, drive: ["RWD", "AWD"], fuel: ["Electric"], hp: [283, 510], msrp: [39000, 56000], baseRarity: 22, weight: 3650, trims: ["RWD", "Long Range", "Performance"], engine: "Dual-motor electric", freq: 8 },
  { make: "Tesla", model: "Model Y", category: "EV", body: "Crossover", yrFrom: 2020, yrTo: 2025, drive: ["RWD", "AWD"], fuel: ["Electric"], hp: [295, 456], msrp: [44000, 58000], baseRarity: 22, weight: 4100, trims: ["RWD", "Long Range", "Performance"], engine: "Dual-motor electric", freq: 8 },
  { make: "Tesla", model: "Model S Plaid", category: "EV", body: "Sedan", yrFrom: 2021, yrTo: 2025, drive: ["AWD"], fuel: ["Electric"], hp: [1020, 1020], msrp: [90000, 110000], baseRarity: 64, weight: 4800, trims: ["Plaid"], engine: "Tri-motor electric", freq: 2 },
  { make: "Nissan", model: "Altima", category: "Sedan", body: "Sedan", yrFrom: 2013, yrTo: 2025, drive: ["FWD", "AWD"], fuel: ["Gasoline"], hp: [188, 248], msrp: [26000, 36000], baseRarity: 12, weight: 3300, trims: ["S", "SV", "SR", "SL"], engine: "2.5L I4", freq: 6 },
  { make: "Nissan", model: "GT-R", category: "Sports", body: "Coupe", yrFrom: 2012, yrTo: 2024, drive: ["AWD"], fuel: ["Gasoline"], hp: [545, 600], msrp: [115000, 215000], baseRarity: 78, weight: 3900, trims: ["Premium", "T-spec", "NISMO"], engine: "3.8L V6 Twin-Turbo", freq: 2 },
  { make: "Subaru", model: "WRX", category: "Sports", body: "Sedan", yrFrom: 2015, yrTo: 2025, drive: ["AWD"], fuel: ["Gasoline"], hp: [268, 271], msrp: [31000, 42000], baseRarity: 36, weight: 3300, trims: ["Base", "Premium", "Limited", "GT"], engine: "2.4L Flat-4 Turbo", freq: 4 },
  { make: "Subaru", model: "Outback", category: "SUV", body: "Wagon", yrFrom: 2013, yrTo: 2025, drive: ["AWD"], fuel: ["Gasoline"], hp: [182, 260], msrp: [29000, 43000], baseRarity: 14, weight: 3700, trims: ["Base", "Premium", "Limited", "Wilderness"], engine: "2.5L Flat-4", freq: 5 },
  { make: "Mazda", model: "MX-5 Miata", category: "Sports", body: "Convertible", yrFrom: 2016, yrTo: 2025, drive: ["RWD"], fuel: ["Gasoline"], hp: [155, 181], msrp: [29000, 38000], baseRarity: 40, weight: 2350, trims: ["Sport", "Club", "Grand Touring", "RF"], engine: "2.0L I4", freq: 3 },
  { make: "Mazda", model: "CX-5", category: "SUV", body: "Crossover", yrFrom: 2013, yrTo: 2025, drive: ["FWD", "AWD"], fuel: ["Gasoline"], hp: [187, 256], msrp: [28000, 41000], baseRarity: 13, weight: 3550, trims: ["S", "Preferred", "Premium", "Turbo Signature"], engine: "2.5L I4", freq: 5 },
  { make: "Jeep", model: "Wrangler", category: "SUV", body: "SUV", yrFrom: 2012, yrTo: 2025, drive: ["4WD"], fuel: ["Gasoline", "Plug-in Hybrid"], hp: [270, 470], msrp: [33000, 90000], baseRarity: 24, weight: 4200, trims: ["Sport", "Sahara", "Rubicon", "4xe", "392"], engine: "3.6L V6", freq: 6 },
  { make: "Ram", model: "1500", category: "Truck", body: "Pickup", yrFrom: 2013, yrTo: 2025, drive: ["RWD", "4WD"], fuel: ["Gasoline", "Diesel"], hp: [305, 702], msrp: [38000, 100000], baseRarity: 20, weight: 5000, trims: ["Tradesman", "Big Horn", "Laramie", "Limited", "TRX"], engine: "5.7L V8 HEMI", freq: 7 },
  { make: "GMC", model: "Sierra", category: "Truck", body: "Pickup", yrFrom: 2014, yrTo: 2025, drive: ["RWD", "4WD"], fuel: ["Gasoline", "Diesel"], hp: [310, 420], msrp: [40000, 85000], baseRarity: 18, weight: 5000, trims: ["Pro", "SLE", "SLT", "AT4", "Denali"], engine: "5.3L V8", freq: 5 },
  { make: "Dodge", model: "Charger", category: "Sports", body: "Sedan", yrFrom: 2012, yrTo: 2023, drive: ["RWD", "AWD"], fuel: ["Gasoline"], hp: [292, 797], msrp: [33000, 90000], baseRarity: 42, weight: 4300, trims: ["SXT", "R/T", "Scat Pack", "Hellcat"], engine: "6.4L V8 HEMI", freq: 5 },
  { make: "Lexus", model: "RX", category: "Luxury", body: "Crossover", yrFrom: 2013, yrTo: 2025, drive: ["FWD", "AWD"], fuel: ["Gasoline", "Hybrid"], hp: [275, 367], msrp: [48000, 70000], baseRarity: 26, weight: 4400, trims: ["350", "350h", "500h F Sport"], engine: "2.4L I4 Turbo", freq: 5 },
  { make: "Hyundai", model: "Elantra", category: "Economy", body: "Sedan", yrFrom: 2013, yrTo: 2025, drive: ["FWD"], fuel: ["Gasoline", "Hybrid"], hp: [147, 276], msrp: [22000, 35000], baseRarity: 12, weight: 3000, trims: ["SE", "SEL", "Limited", "N Line", "N"], engine: "2.0L I4", freq: 6 },
  { make: "Kia", model: "Telluride", category: "SUV", body: "SUV", yrFrom: 2020, yrTo: 2025, drive: ["FWD", "AWD"], fuel: ["Gasoline"], hp: [291, 291], msrp: [37000, 54000], baseRarity: 26, weight: 4500, trims: ["LX", "S", "EX", "SX", "X-Pro"], engine: "3.8L V6", freq: 4 },
  { make: "Volkswagen", model: "Golf GTI", category: "Sports", body: "Hatchback", yrFrom: 2015, yrTo: 2025, drive: ["FWD"], fuel: ["Gasoline"], hp: [210, 315], msrp: [32000, 46000], baseRarity: 34, weight: 3150, trims: ["S", "SE", "Autobahn", "R"], engine: "2.0L I4 Turbo", freq: 4 },
  { make: "Rivian", model: "R1T", category: "EV", body: "Pickup", yrFrom: 2022, yrTo: 2025, drive: ["AWD"], fuel: ["Electric"], hp: [533, 835], msrp: [70000, 95000], baseRarity: 48, weight: 7000, trims: ["Dual-Motor", "Quad-Motor", "Performance"], engine: "Quad-motor electric", freq: 3 },
  { make: "Lucid", model: "Air", category: "EV", body: "Sedan", yrFrom: 2022, yrTo: 2025, drive: ["AWD"], fuel: ["Electric"], hp: [480, 1234], msrp: [78000, 250000], baseRarity: 62, weight: 5200, trims: ["Pure", "Touring", "Grand Touring", "Sapphire"], engine: "Dual-motor electric", freq: 2 },
  { make: "Ferrari", model: "488 GTB", category: "Hypercar", body: "Coupe", yrFrom: 2016, yrTo: 2020, drive: ["RWD"], fuel: ["Gasoline"], hp: [661, 661], msrp: [260000, 320000], baseRarity: 92, weight: 3250, trims: ["GTB", "Pista"], engine: "3.9L V8 Twin-Turbo", freq: 1 },
  { make: "Lamborghini", model: "Huracan", category: "Hypercar", body: "Coupe", yrFrom: 2015, yrTo: 2024, drive: ["RWD", "AWD"], fuel: ["Gasoline"], hp: [602, 631], msrp: [250000, 330000], baseRarity: 93, weight: 3400, trims: ["EVO", "STO", "Tecnica"], engine: "5.2L V10", freq: 1 },
  { make: "McLaren", model: "720S", category: "Hypercar", body: "Coupe", yrFrom: 2018, yrTo: 2023, drive: ["RWD"], fuel: ["Gasoline"], hp: [710, 710], msrp: [300000, 340000], baseRarity: 94, weight: 3150, trims: ["Coupe", "Spider"], engine: "4.0L V8 Twin-Turbo", freq: 1 },
  { make: "Cadillac", model: "Escalade", category: "Luxury", body: "SUV", yrFrom: 2015, yrTo: 2025, drive: ["RWD", "4WD"], fuel: ["Gasoline", "Diesel"], hp: [277, 682], msrp: [82000, 155000], baseRarity: 36, weight: 5800, trims: ["Luxury", "Premium", "Sport", "V-Series"], engine: "6.2L V8", freq: 4 },
  { make: "Porsche", model: "356", category: "Classic", body: "Coupe", yrFrom: 1955, yrTo: 1965, drive: ["RWD"], fuel: ["Gasoline"], hp: [60, 95], msrp: [120000, 320000], baseRarity: 96, weight: 1900, trims: ["1600", "Super", "Carrera"], engine: "1.6L Flat-4", freq: 1 },
  { make: "Ford", model: "Mustang Boss 302", category: "Classic", body: "Coupe", yrFrom: 1965, yrTo: 1973, drive: ["RWD"], fuel: ["Gasoline"], hp: [200, 375], msrp: [45000, 160000], baseRarity: 80, weight: 3100, trims: ["Coupe", "Fastback", "Boss 302", "Mach 1"], engine: "5.0L V8", freq: 2 },
  { make: "Chevrolet", model: "Bel Air", category: "Classic", body: "Coupe", yrFrom: 1955, yrTo: 1957, drive: ["RWD"], fuel: ["Gasoline"], hp: [162, 283], msrp: [55000, 130000], baseRarity: 84, weight: 3400, trims: ["150", "210", "Nomad"], engine: "4.6L V8", freq: 1 },
];

const VIN_CHARS = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789";
function genVin(rng: RNG): string {
  let s = "";
  for (let i = 0; i < 17; i++) s += VIN_CHARS[rng.int(0, VIN_CHARS.length - 1)];
  return s;
}

const SITES: { name: string; lat: number; lng: number; w: number }[] = [
  { name: "AutoNation Hialeah Lot", lat: 25.86, lng: -80.29, w: 10 },
  { name: "Brickell Garage Level 3", lat: 25.766, lng: -80.193, w: 8 },
  { name: "Doral Auction Yard", lat: 25.819, lng: -80.355, w: 9 },
  { name: "Miami Beach Convention Event", lat: 25.795, lng: -80.134, w: 5 },
  { name: "Coral Gables Dealership Row", lat: 25.721, lng: -80.268, w: 7 },
  { name: "Wynwood Cars & Coffee", lat: 25.804, lng: -80.199, w: 4 },
  { name: "Kendall Storage Facility", lat: 25.679, lng: -80.317, w: 6 },
  { name: "Fort Lauderdale Port Staging", lat: 26.122, lng: -80.143, w: 5 },
  { name: "Orlando Mega Auction", lat: 28.538, lng: -81.379, w: 4 },
  { name: "Tampa Bay Storage Lot", lat: 27.95, lng: -82.457, w: 3 },
  { name: "Atlanta Dealer Park", lat: 33.749, lng: -84.388, w: 3 },
  { name: "Charlotte Speed Park Show", lat: 35.227, lng: -80.843, w: 2 },
];

const SCANNER_SOURCE_W: [ScannerSource, number][] = [
  ["rover", 70],
  ["mobile", 14],
  ["kiosk", 6],
  ["manual", 6],
  ["api", 4],
];

function severityFor(rng: RNG): DamageSeverity {
  return rng.weighted<DamageSeverity>([
    ["minor", 50],
    ["moderate", 30],
    ["severe", 14],
    ["critical", 6],
  ]);
}

function damageDescription(type: DamageType, zoneLabel: string): string {
  const map: Partial<Record<DamageType, string>> = {
    Scratch: `Linear scratch along ${zoneLabel.toLowerCase()}, clear-coat affected`,
    Dent: `Impact dent on ${zoneLabel.toLowerCase()}, no paint breach`,
    Crack: `Stress crack detected at ${zoneLabel.toLowerCase()}`,
    "Paint Damage": `Paint chipping / fade on ${zoneLabel.toLowerCase()}`,
    "Broken Light": `${zoneLabel} housing cracked, lens compromised`,
    "Broken Mirror": `${zoneLabel} glass shattered`,
    "Missing Part": `${zoneLabel} component absent`,
    Rust: `Oxidation spreading across ${zoneLabel.toLowerCase()}`,
    "Panel Misalignment": `${zoneLabel} gap tolerance out of spec`,
    Unknown: `Unclassified anomaly near ${zoneLabel.toLowerCase()}`,
  };
  return map[type] ?? `Anomaly on ${zoneLabel.toLowerCase()}`;
}

const MOD_DESC: Record<ModType, string> = {
  Wheels: "Aftermarket forged wheels, non-OEM offset",
  Suspension: "Lowered coilover suspension detected",
  Spoiler: "Rear wing / spoiler added",
  "Body Kit": "Full aero body kit installed",
  Exhaust: "Aftermarket cat-back exhaust system",
  Hood: "Vented / carbon-fiber hood",
  "Roof Accessories": "Roof rack / cargo accessory mounted",
  Lighting: "Aftermarket LED / HID lighting",
  Tint: "Window tint applied beyond factory spec",
  "Engine Modification": "Forced-induction / ECU tune signature detected",
  Unknown: "Unclassified modification",
};

const DAMAGE_TYPE_FOR_ZONE: Record<string, DamageType[]> = {
  light: ["Broken Light", "Crack", "Scratch"],
  mirror: ["Broken Mirror", "Scratch", "Missing Part"],
  glass: ["Crack", "Scratch"],
  wheel: ["Scratch", "Missing Part", "Panel Misalignment"],
  panel: ["Scratch", "Dent", "Paint Damage", "Rust", "Panel Misalignment"],
};
function zoneDamagePool(key: string): DamageType[] {
  if (key.includes("light")) return DAMAGE_TYPE_FOR_ZONE.light;
  if (key.includes("mirror")) return DAMAGE_TYPE_FOR_ZONE.mirror;
  if (key.includes("window") || key.includes("windshield")) return DAMAGE_TYPE_FOR_ZONE.glass;
  if (key.includes("wheel")) return DAMAGE_TYPE_FOR_ZONE.wheel;
  return DAMAGE_TYPE_FOR_ZONE.panel;
}

export interface Dataset {
  users: User[];
  vehicles: Vehicle[];
  scans: Scan[];
  damages: Damage[];
  modifications: Modification[];
  images: VehicleImage[];
  roverTasks: RoverTask[];
}

export const SEED = 0x4175_746f;
export const VEHICLE_COUNT = 500;
export const SCAN_COUNT = 5000;

export function generateDataset(seed = SEED): Dataset {
  const rng = new RNG(seed);
  const now = Date.now();
  const DAY = 86_400_000;
  const pad = (n: number, w: number) => String(n).padStart(w, "0");

  // ---- vehicles ----
  const vehicles: Vehicle[] = [];
  const tmplFreq: [ModelTemplate, number][] = C.map((t) => [t, t.freq]);
  for (let i = 0; i < VEHICLE_COUNT; i++) {
    const t = rng.weighted(tmplFreq);
    const year = rng.int(t.yrFrom, t.yrTo);
    const fuelType = rng.pick(t.fuel);
    const hp = rng.int(t.hp[0], t.hp[1]);
    const length = rng.float(150, 230, 1);
    const ageBoost = year < 1990 ? 18 : year < 2005 ? 8 : 0;
    const perfBoost = hp > 700 ? 14 : hp > 500 ? 9 : hp > 350 ? 4 : 0;
    const rarity = Math.max(1, Math.min(100, Math.round(t.baseRarity + ageBoost + perfBoost + rng.float(-6, 8, 1))));
    vehicles.push({
      id: `veh_${pad(i + 1, 4)}`,
      make: t.make,
      model: t.model,
      year,
      trim: rng.pick(t.trims),
      generation: `Gen ${Math.max(1, Math.ceil((year - t.yrFrom + 1) / 4))}`,
      bodyStyle: t.body,
      horsepower: hp,
      torque: Math.round(hp * rng.float(0.85, 1.25, 2)),
      engine: t.engine,
      transmission: fuelType === "Electric" ? "Single-speed" : rng.pick(["8-speed automatic", "10-speed automatic", "6-speed manual", "7-speed DCT", "CVT"]),
      drivetrain: rng.pick(t.drive),
      fuelType,
      weight: Math.round(t.weight * rng.float(0.96, 1.05, 3)),
      length,
      width: rng.float(68, 82, 1),
      height: rng.float(50, 78, 1),
      wheelbase: rng.float(length * 0.58, length * 0.64, 1),
      msrp: Math.round(rng.int(t.msrp[0], t.msrp[1]) / 100) * 100,
      vin: rng.bool(0.72) ? genVin(rng) : null,
      rarityScore: rarity,
      vehicleCategory: t.category,
      aiConfidence: rng.float(0.78, 0.995, 3),
      createdAt: new Date(now).toISOString(),
      updatedAt: new Date(now).toISOString(),
    });
  }

  const vWeight = vehicles.map(() => Math.pow(rng.next(), 2.2) * 9 + 0.4);
  const totalW = vWeight.reduce((a, b) => a + b, 0);

  // ---- scans ----
  const scans: Scan[] = [];
  const vScanList: Record<string, Scan[]> = {};
  for (let i = 0; i < SCAN_COUNT; i++) {
    let t = rng.next() * totalW;
    let vi = 0;
    for (; vi < vehicles.length; vi++) {
      t -= vWeight[vi];
      if (t <= 0) break;
    }
    if (vi >= vehicles.length) vi = vehicles.length - 1;
    const veh = vehicles[vi];
    const site = rng.weighted(SITES.map((s) => [s, s.w] as [typeof s, number]));
    const ts = now - rng.skew(150, 1.9) * DAY - rng.int(0, DAY);
    const source = rng.weighted(SCANNER_SOURCE_W);
    const scan: Scan = {
      id: `scan_${pad(i + 1, 5)}`,
      vehicleId: veh.id,
      scanTimestamp: new Date(ts).toISOString(),
      scannerSource: source,
      scannerVersion: source === "rover" ? rng.pick(["rover-os 1.2.0", "rover-os 1.1.4", "rover-os 1.3.0-rc1"]) : rng.pick(["mobile 3.4", "kiosk 2.1", "manual", "api 1.0"]),
      location: site.name,
      latitude: +(site.lat + rng.float(-0.01, 0.01, 4)).toFixed(4),
      longitude: +(site.lng + rng.float(-0.01, 0.01, 4)).toFixed(4),
      confidenceScore: rng.float(0.74, 0.998, 3),
      scanDuration: rng.float(6, 48, 1),
      imageCount: rng.int(6, 16),
      notes: rng.bool(0.12) ? rng.pick(["Low-light capture", "Partial occlusion (adjacent vehicle)", "Re-scan after repositioning", "Wet surface — reflections", "High-confidence match"]) : null,
    };
    scans.push(scan);
    (vScanList[veh.id] ??= []).push(scan);
  }

  for (const v of vehicles) {
    const list = vScanList[v.id];
    if (list?.length) {
      const sorted = [...list].sort((a, b) => a.scanTimestamp.localeCompare(b.scanTimestamp));
      v.createdAt = sorted[0].scanTimestamp;
      v.updatedAt = sorted[sorted.length - 1].scanTimestamp;
      v.aiConfidence = sorted[sorted.length - 1].confidenceScore;
    }
  }

  // ---- damages ----
  const damages: Damage[] = [];
  const vDamages: Record<string, Damage[]> = {};
  let dCounter = 0;
  for (const v of vehicles) {
    const list = vScanList[v.id] ?? [];
    if (!list.length) continue;
    const age = new Date().getFullYear() - v.year;
    const baseP = v.vehicleCategory === "Classic" ? 0.7 : v.vehicleCategory === "Hypercar" ? 0.18 : 0.42;
    if (!rng.bool(Math.min(0.85, baseP + age * 0.012))) continue;
    const count = rng.weighted<number>([[1, 40], [2, 30], [3, 18], [4, 8], [5, 4]]);
    const sorted = [...list].sort((a, b) => a.scanTimestamp.localeCompare(b.scanTimestamp));
    for (let k = 0; k < count; k++) {
      const scan = sorted[rng.int(Math.floor(sorted.length / 2), sorted.length - 1)] ?? sorted[sorted.length - 1];
      const zone = rng.pick(DAMAGE_ZONES);
      const type = rng.pick(zoneDamagePool(zone.key));
      const sev = severityFor(rng);
      const dmg: Damage = {
        id: `dmg_${pad(++dCounter, 5)}`,
        scanId: scan.id,
        vehicleId: v.id,
        type,
        location: zone.key,
        view: zone.view,
        posX: Math.max(0.06, Math.min(0.94, zone.x + rng.float(-0.05, 0.05, 3))),
        posY: Math.max(0.06, Math.min(0.94, zone.y + rng.float(-0.05, 0.05, 3))),
        severity: sev,
        confidence: rng.float(0.6, 0.99, 3),
        description: damageDescription(type, zone.label),
        imageReference: null,
        createdAt: scan.scanTimestamp,
      };
      damages.push(dmg);
      (vDamages[v.id] ??= []).push(dmg);
    }
  }

  // ---- modifications ----
  const modifications: Modification[] = [];
  const vMods: Record<string, Modification[]> = {};
  let mCounter = 0;
  for (const v of vehicles) {
    const list = vScanList[v.id] ?? [];
    if (!list.length) continue;
    const cat = v.vehicleCategory;
    const baseP = cat === "Sports" || cat === "Hypercar" ? 0.55 : cat === "Truck" || cat === "SUV" ? 0.4 : cat === "EV" ? 0.3 : cat === "Classic" ? 0.5 : 0.25;
    if (!rng.bool(baseP)) continue;
    const count = rng.weighted<number>([[1, 46], [2, 32], [3, 16], [4, 6]]);
    const used = new Set<ModType>();
    const sorted = [...list].sort((a, b) => a.scanTimestamp.localeCompare(b.scanTimestamp));
    for (let k = 0; k < count; k++) {
      let type = rng.pick(MOD_TYPES);
      let guard = 0;
      while (used.has(type) && guard++ < 6) type = rng.pick(MOD_TYPES);
      used.add(type);
      const scan = sorted[rng.int(0, sorted.length - 1)];
      const mod: Modification = {
        id: `mod_${pad(++mCounter, 5)}`,
        scanId: scan.id,
        vehicleId: v.id,
        type,
        confidence: rng.float(0.62, 0.98, 3),
        description: MOD_DESC[type],
        imageRefs: [],
        createdAt: scan.scanTimestamp,
      };
      modifications.push(mod);
      (vMods[v.id] ??= []).push(mod);
    }
  }

  // ---- images ----
  const images: VehicleImage[] = [];
  let imgCounter = 0;
  const mkImg = (
    v: Vehicle,
    category: ImageCategory,
    scanId: string | null,
    isPrimary = false
  ): VehicleImage => {
    const id = `img_${pad(++imgCounter, 6)}`;
    const img: VehicleImage = {
      id,
      vehicleId: v.id,
      scanId,
      category,
      url: null,
      seed: `${v.id}-${category}-${imgCounter}`,
      isPrimary,
      width: 1600,
      height: 1066,
      capturedAt: v.updatedAt,
    };
    images.push(img);
    return img;
  };

  for (const v of vehicles) {
    const lastScan = (vScanList[v.id] ?? []).slice(-1)[0]?.id ?? null;
    ANGLE_CATEGORIES.forEach((cat, idx) => mkImg(v, cat, lastScan, idx === 0));
    const detailCount = rng.int(0, 3);
    for (let i = 0; i < detailCount; i++) mkImg(v, "detail", lastScan);
    for (const d of vDamages[v.id] ?? []) {
      const img = mkImg(v, "damage", d.scanId);
      d.imageReference = img.id;
    }
    for (const m of vMods[v.id] ?? []) {
      const n = rng.int(1, 2);
      const refs: string[] = [];
      for (let i = 0; i < n; i++) refs.push(mkImg(v, "modification", m.scanId).id);
      m.imageRefs = refs;
    }
  }

  // ---- rover tasks ----
  const roverTasks: RoverTask[] = [
    { id: "task_1", type: "scan_lot", status: "active", site: "AutoNation Hialeah Lot", payload: { rows: 14, completed: 9 }, createdAt: new Date(now - 2 * 3600_000).toISOString(), updatedAt: new Date(now - 120_000).toISOString() },
    { id: "task_2", type: "survey", status: "queued", site: "Doral Auction Yard", payload: { estimatedVehicles: 220 }, createdAt: new Date(now - 30 * 60_000).toISOString(), updatedAt: new Date(now - 30 * 60_000).toISOString() },
    { id: "task_3", type: "recharge", status: "queued", site: "Base Station A", payload: { targetBattery: 1.0 }, createdAt: new Date(now - 10 * 60_000).toISOString(), updatedAt: new Date(now - 10 * 60_000).toISOString() },
    { id: "task_4", type: "scan_lot", status: "complete", site: "Coral Gables Dealership Row", payload: { rows: 8, completed: 8 }, createdAt: new Date(now - 26 * 3600_000).toISOString(), updatedAt: new Date(now - 22 * 3600_000).toISOString() },
    { id: "task_5", type: "scan_lot", status: "complete", site: "Kendall Storage Facility", payload: { rows: 20, completed: 20 }, createdAt: new Date(now - 50 * 3600_000).toISOString(), updatedAt: new Date(now - 47 * 3600_000).toISOString() },
    { id: "task_6", type: "return_to_base", status: "failed", site: "Fort Lauderdale Port Staging", payload: { reason: "obstacle_timeout" }, createdAt: new Date(now - 72 * 3600_000).toISOString(), updatedAt: new Date(now - 71 * 3600_000).toISOString() },
  ];

  return { users: DEMO_USERS, vehicles, scans, damages, modifications, images, roverTasks };
}
