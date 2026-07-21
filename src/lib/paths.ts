import path from "path";
import type { Domain } from "./domains";

// The dashboard lives at mahindra_btms/mahindra-btms-dashboard/. EV's
// pipeline_2 is its own parent's sibling; petrol/diesel are separate
// top-level projects two levels up (adityabirla-ml/mahindra_petrol,
// adityabirla-ml/mahindra_diesel) — see the repo layout decided for the
// multi-domain build.
function pipeline2Dir(domain: Domain): string {
  switch (domain) {
    case "petrol":
      return path.join(process.cwd(), "..", "..", "mahindra_petrol", "pipeline_2");
    case "diesel":
      return path.join(process.cwd(), "..", "..", "mahindra_diesel", "pipeline_2");
    case "ev":
    default:
      return path.join(process.cwd(), "..", "pipeline_2");
  }
}

export function outputsDir(domain: Domain): string {
  return path.join(pipeline2Dir(domain), "outputs");
}

export function scoreScript(domain: Domain): string {
  return path.join(pipeline2Dir(domain), "score.py");
}

export const PYTHON_BIN =
  process.env.PYTHON_BIN || "/opt/homebrew/Caskroom/miniconda/base/envs/kiln-env/bin/python";
