import { NextResponse } from "next/server";
import { calculateWorkload } from "../../../lib/calculator.js";

export async function POST(request) {
  try {
    const body = await request.json();
    return NextResponse.json(calculateWorkload(body));
  } catch (error) {
    return NextResponse.json({ error: error.message || "Invalid request" }, { status: 400 });
  }
}
