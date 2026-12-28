import { NextResponse } from "next/server";
import { getSql } from "../../../lib/database.js";

export async function GET() {
  try {
    const sql = getSql();
    const rows = await sql`SELECT id, name, created_at FROM scenarios ORDER BY created_at DESC LIMIT 50`;
    return NextResponse.json({ scenarios: rows });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body.name || !body.workload || !body.result) {
      return NextResponse.json({ error: "name, workload and result are required" }, { status: 400 });
    }
    const sql = getSql();
    const rows = await sql`
      INSERT INTO scenarios (name, workload, result)
      VALUES (${body.name}, ${JSON.stringify(body.workload)}::jsonb, ${JSON.stringify(body.result)}::jsonb)
      RETURNING id, name, created_at
    `;
    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
