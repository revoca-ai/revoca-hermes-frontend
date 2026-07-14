import { NextResponse } from "next/server";

/**
 * The observability suite is demo/concept code with seeded sample data.
 * It stays in the repo but is unreachable unless explicitly enabled
 * (set ENABLE_OBSERVABILITY=1) — we don't want sample runs discovered
 * in production and read as real telemetry.
 */
export const OBS_ENABLED = process.env.ENABLE_OBSERVABILITY === "1";

/** 404 for the obs API routes when the suite is disabled. */
export function obsDisabled() {
  return NextResponse.json({ error: "not found" }, { status: 404 });
}
