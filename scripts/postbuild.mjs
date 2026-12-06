// GitHub Pages: disable Jekyll so the _next folder is served.
import { writeFileSync, existsSync } from "node:fs";
if (existsSync("out")) {
  writeFileSync("out/.nojekyll", "");
  console.log("wrote out/.nojekyll");
}
