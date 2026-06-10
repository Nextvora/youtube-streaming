import { NextResponse } from "next/server";
import { ensureCoreSchema } from "@/lib/db/ensure-schema";

export async function GET() {
  try {
    await ensureCoreSchema();
    return NextResponse.json({
      success: true,
      message: "Database schema initialized",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to initialize database",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
