/**
 * AI + rover integration layer.
 *
 * In a server deployment these are POST/GET API routes (see the server build).
 * On the static GitHub Pages build there is no server, so the same stable
 * contracts are exposed here as client-callable functions returning realistic
 * mock payloads. Swap each body for a real model / device call when deploying
 * with a backend — the response shapes are what the UI consumes.
 */
import { getRoverTasks } from "./data";

const stamp = <T extends object>(o: T) => ({ ...o, mock: true, generatedAt: new Date().toISOString() });

export function identifyVehicle(input: { images?: unknown[] } = {}) {
  return stamp({
    model: "autoscan-vid-v3",
    requestImages: input.images?.length ?? 0,
    result: { make: "Porsche", model: "911", year: 2022, trim: "Carrera S", bodyStyle: "Coupe", vehicleCategory: "Sports", confidence: 0.967 },
    candidates: [
      { make: "Porsche", model: "911", year: 2022, confidence: 0.967 },
      { make: "Porsche", model: "718 Cayman", year: 2021, confidence: 0.041 },
      { make: "Jaguar", model: "F-Type", year: 2020, confidence: 0.018 },
    ],
    processingMs: 412,
  });
}

export function detectDamage(input: { vehicleId?: string } = {}) {
  return stamp({
    model: "autoscan-damage-v2",
    vehicleId: input.vehicleId ?? null,
    detections: [
      { type: "Scratch", severity: "minor", view: "left", location: "left_front_door", boundingBox: [0.34, 0.52, 0.12, 0.06], confidence: 0.91 },
      { type: "Dent", severity: "moderate", view: "rear", location: "rear_bumper", boundingBox: [0.45, 0.71, 0.16, 0.1], confidence: 0.84 },
    ],
    summary: { total: 2, maxSeverity: "moderate" },
    processingMs: 538,
  });
}

export function detectModifications(input: { vehicleId?: string } = {}) {
  return stamp({
    model: "autoscan-mods-v2",
    vehicleId: input.vehicleId ?? null,
    modifications: [
      { type: "Wheels", confidence: 0.94, description: "Aftermarket forged wheels, non-OEM offset" },
      { type: "Exhaust", confidence: 0.79, description: "Aftermarket cat-back exhaust system" },
    ],
    isStock: false,
    processingMs: 305,
  });
}

export function measureVehicle(input: { vehicleId?: string } = {}) {
  return stamp({
    model: "autoscan-measure-v1",
    vehicleId: input.vehicleId ?? null,
    measurements: { length: 177.9, width: 72.9, height: 51.1, wheelbase: 96.5, groundClearance: 4.3, unit: "in" },
    confidence: 0.88,
    method: "photogrammetric point-cloud",
    processingMs: 1184,
  });
}

export function runVehicleScan(input: { images?: unknown[] } = {}) {
  return stamp({
    pipeline: "autoscan-orchestrator-v3",
    scanId: `scan_live_${Date.now().toString(36)}`,
    receivedImages: input.images?.length ?? 0,
    stages: {
      identification: { make: "Tesla", model: "Model 3", year: 2023, confidence: 0.972 },
      damage: { total: 1, maxSeverity: "minor" },
      modifications: { total: 0, isStock: true },
      measurement: { length: 184.8, width: 72.8, confidence: 0.86 },
    },
    overallConfidence: 0.94,
    status: "complete",
    processingMs: 2470,
  });
}

export function roverStatus() {
  return stamp({
    rovers: [
      { id: "rover-01", state: "scanning", battery: 0.84, gnss: "RTK-FIX", site: "AutoNation Hialeah Lot", scansToday: 142, firmware: "rover-os 1.3.0-rc1" },
      { id: "rover-02", state: "charging", battery: 0.31, gnss: "RTK-FIX", site: "Base Station A", scansToday: 88, firmware: "rover-os 1.2.0" },
    ],
    fleet: { online: 2, scanning: 1, charging: 1 },
  });
}

export function roverLocation() {
  return stamp({ roverId: "rover-01", latitude: 25.8612, longitude: -80.2931, heading: 247, speed: 0.6, gnss: "RTK-FIX", accuracy: 0.02 });
}

export function roverTasks() {
  return stamp({ tasks: getRoverTasks() });
}
