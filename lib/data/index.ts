// Public data API. The application imports everything data-related from here,
// so swapping the demo store for the Prisma source (production) is a one-file
// change. See README → "Switching to Postgres / Supabase".
export * from "./store";
export type { Dataset } from "./generate";
