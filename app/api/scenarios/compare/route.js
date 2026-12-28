import { NextResponse } from "next/server";
import { getSql } from "../../../../lib/database.js";

export async function GET(request) {
  try {
    const ids = new URL(request.url).searchParams.get("ids")?.split(",").map(Number);
    if (!ids || ids.length !== 2 || ids.some((id) => !Number.isInteger(id) || id < 1)) {
      return NextResponse.json({ error: "Provide exactly two valid scenario IDs." }, { status: 400 });
    }
    const sql = getSql();
    const rows = await sql`SELECT id, name, workload, result FROM scenarios WHERE id IN (${ids[0]}, ${ids[1]})`;
    if (rows.length !== 2) return NextResponse.json({ error: "Both scenarios must exist." }, { status: 404 });
    return NextResponse.json({ scenarios: rows });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
