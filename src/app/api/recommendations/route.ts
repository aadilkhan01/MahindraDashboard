import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import fs from "fs/promises";
import path from "path";
import { getModelSummaryDoc } from "@/lib/mongodb";
import { outputsDir } from "@/lib/paths";
import { parseDomain } from "@/lib/domains";

export async function GET(req: NextRequest) {
  const domain = parseDomain(req.nextUrl.searchParams.get("domain"));

  try {
    const doc = await getModelSummaryDoc(domain);
    if (doc?.recommendations) {
      return NextResponse.json({ source: "live", data: doc.recommendations });
    }
  } catch {
    // fall through to static snapshot
  }

  try {
    const raw = await fs.readFile(path.join(outputsDir(domain), "recommendations.json"), "utf-8");
    return NextResponse.json({ source: "fallback", data: JSON.parse(raw) });
  } catch (err) {
    return NextResponse.json({ source: "error", error: String(err) }, { status: 500 });
  }
}
