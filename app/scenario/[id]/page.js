import Link from "next/link";
import { getSql } from "../../../lib/database.js";

export default async function ScenarioPage({ params }) {
  const { id } = await params;
  let scenario = null;
  let error = "";
  try {
    const sql = getSql();
    const rows = await sql`SELECT id, name, workload, result, created_at FROM scenarios WHERE id = ${Number(id)} LIMIT 1`;
    scenario = rows[0] || null;
  } catch (e) { error = "Database is not configured or scenario could not be loaded."; }
  return <main className="shell rulesPage"><Link href="/">← Back to CloudWise</Link><p className="eyebrow">SHARED SCENARIO</p>
    <h1>{scenario?.name || "Scenario"}</h1>
    {error && <p>{error}</p>}
    {!scenario && !error && <p>Scenario not found.</p>}
    {scenario && <div className="panel"><p>Scenario ID: {scenario.id}</p><p>Users: {scenario.workload.users}</p><p>Peak traffic: {scenario.result.peakRequestsPerSecond} RPS</p><h2>Recommendation</h2><p>{scenario.result.recommendation.serviceModel} / {scenario.result.recommendation.deploymentModel}</p><h2>Cheapest listed option</h2><p>{scenario.result.comparison[0].model}: ₹{scenario.result.comparison[0].total}</p></div>}
  </main>;
}
