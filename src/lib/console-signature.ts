// Maker's signature printed in the browser console (DevTools). Plain inline script, no dependencies.
import { AUTHOR } from "./site";

const NAME_ART = [
  "  ___       _ _        _   ",
  " / __| __ _(_) |____ _| |_ ",
  " \\__ \\/ _` | | / / _` |  _|",
  " |___/\\__,_|_|_\\_\\__,_|\\__|",
].join("\n");

const SLOTH = [
  " _____________________________",
  "      \\\\  //                  ",
  "       \\\\//    .-\"\"\"-.         ",
  "        ||    / -   - \\    z  ",
  "        ||   | (o) (o) |  z   ",
  "        ||    \\   ^   /  z    ",
  "        ||   / '-...-' \\      ",
  "        ||__/ /|     |\\ \\__   ",
  "        \\____/ |_____| \\____/ ",
].join("\n");

export function consoleSignatureScript(siteName: string): string {
  const portfolio = AUTHOR.portfolio || AUTHOR.github;
  const lines: [string, string][] = [
    [NAME_ART, "color:#059669;font-weight:bold;font-family:monospace"],
    [`${siteName} — made by ${AUTHOR.name}`, "color:#0f172a;font-weight:bold"],
    [SLOTH, "color:#92400e;font-family:monospace"],
    ["I'm a sloth: slow to move, fast to shrink your PDFs. 🦥", "color:#475569;font-style:italic"],
    [`🌐 ${AUTHOR.portfolio ? "Portfolio" : "GitHub"}: ${portfolio}`, "color:#2563eb"],
    [`☕ Buy me a coffee: ${AUTHOR.coffee}`, "color:#b45309;font-weight:bold"],
  ];
  const body = lines.map(([t, css]) => `console.log(${JSON.stringify("%c" + t)},${JSON.stringify(css)});`).join("");
  return `try{if(!window.__sig){window.__sig=1;${body}}}catch(e){}`;
}
