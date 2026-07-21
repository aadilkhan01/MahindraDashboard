import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import fs from "fs/promises";
import path from "path";
import { getLatestLiveCycleDoc } from "@/lib/mongodb";
import { outputsDir } from "@/lib/paths";
import { parseDomain } from "@/lib/domains";
import { normalizeScoredRow } from "@/lib/normalize";

export async function GET(req: NextRequest) {
  const domain = parseDomain(req.nextUrl.searchParams.get("domain"));

  try {
    const doc = await getLatestLiveCycleDoc(domain);
    if (doc?.scored_sample) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = doc.scored_sample.map((r: any) => normalizeScoredRow(r, domain));
      return NextResponse.json({ source: "live", data });
    }
  } catch {
    // fall through to static snapshot
  }

  try {
    const raw = await fs.readFile(path.join(outputsDir(domain), "scored_sample.json"), "utf-8");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = JSON.parse(raw).map((r: any) => normalizeScoredRow(r, domain));
    return NextResponse.json({ source: "fallback", data });
  } catch (err) {
    return NextResponse.json({ source: "error", error: String(err) }, { status: 500 });
  }
}
