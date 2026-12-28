import { rmSync } from "node:fs";
// Keep source documentation out of the public build, including direct URLs.
for (const file of ["originais/wireflow.png", "originais/wireflow-preview.png", "jornada-4800.png"]) {
  rmSync(new URL("../dist/images/v2/gopan/" + file, import.meta.url), { force: true });
}
