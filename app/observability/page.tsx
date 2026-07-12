import { getRuns } from "@/lib/obs/store";
import Dashboard from "./_components/Dashboard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ObservabilityHome() {
  const runs = await getRuns();
  // Pass full runs (with spans) — the client does live filtering, aggregation,
  // alerting, and search over them without another round trip.
  return <Dashboard runs={runs} now={Date.now()} />;
}
