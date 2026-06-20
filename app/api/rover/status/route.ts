import { ok } from "../../_lib";

// GET → current rover fleet status.
export async function GET() {
  return ok({
    rovers: [
      { id: "rover-01", state: "scanning", battery: 0.84, gnss: "RTK-FIX", site: "AutoNation Hialeah Lot", scansToday: 142, firmware: "rover-os 1.3.0-rc1" },
      { id: "rover-02", state: "charging", battery: 0.31, gnss: "RTK-FIX", site: "Base Station A", scansToday: 88, firmware: "rover-os 1.2.0" },
    ],
    fleet: { online: 2, scanning: 1, charging: 1 },
  });
}
