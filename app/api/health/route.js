import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    roll_no: "ENTER_YOUR_ROLL_NUMBER",
    problem: 2,
    commit: process.env.GIT_COMMIT_SHA || "local-development"
  });
}
