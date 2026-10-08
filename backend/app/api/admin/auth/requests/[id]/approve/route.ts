import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { success: false, message: "This administrator access endpoint is no longer available." },
    { status: 410 }
  );
}
