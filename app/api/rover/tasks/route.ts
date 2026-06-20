import { getRoverTasks } from "@/lib/data";
import { ok } from "../../_lib";

// GET → the rover task queue.
export async function GET() {
  return ok({ tasks: getRoverTasks() });
}
