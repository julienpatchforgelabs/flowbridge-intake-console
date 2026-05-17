import { NextResponse } from "next/server";
import { getSettings, updateSettings } from "@/lib/store";
import type { IntegrationSettings } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getSettings());
}

export async function POST(request: Request) {
  const payload = (await request.json()) as IntegrationSettings;
  return NextResponse.json(updateSettings(payload));
}
