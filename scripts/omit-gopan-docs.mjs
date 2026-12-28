import { rmSync } from "node:fs";
// Publish the inline flow preview only.
rmSync(new URL("../dist/images/v2/gopan/originais/wireflow.png", import.meta.url), { force: true });
