import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import { promisify } from "util";
import { PYTHON_BIN, scoreScript } from "@/lib/paths";
import { parseDomain } from "@/lib/domains";
import { normalizePredictResult } from "@/lib/normalize";

const execFileAsync = promisify(execFile);

// Interactive explorer: calls the trained model directly via score.py's
// --point mode for a live prediction. Uses execFile (argv array, no shell)
// rather than exec/a template string, so the JSON body can't be
// interpreted as shell syntax regardless of its content.
export async function POST(req: NextRequest) {
  const domain = parseDomain(req.nextUrl.searchParams.get("domain"));
  const body = await req.json();

  try {
    const { stdout } = await execFileAsync(
      PYTHON_BIN,
      [scoreScript(domain), "--point", JSON.stringify(body)],
      { timeout: 15_000 }
    );
    const result = JSON.parse(stdout.trim());
    return NextResponse.json({ source: "live", data: normalizePredictResult(result, domain) });
  } catch (err) {
    return NextResponse.json({ source: "error", error: String(err) }, { status: 500 });
  }
}
