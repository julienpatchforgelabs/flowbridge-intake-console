import { NextResponse } from "next/server";
import { getLogs } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  if (status === "success" || status === "failure") {
    return NextResponse.json(getLogs(status));
  }

  return NextResponse.json(getLogs());
}
