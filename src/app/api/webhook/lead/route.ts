import { NextResponse } from "next/server";
import { processLeadWebhook } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const result = await processLeadWebhook(payload);

    return NextResponse.json(result.body, { status: result.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Request body must be valid JSON.",
        integrations: [],
        errors: ["Invalid JSON body."],
      },
      { status: 400 },
    );
  }
}
