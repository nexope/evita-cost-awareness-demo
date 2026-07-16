import { readFile, readdir } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const required = [
  "index.html",
  "LICENSE",
  "CONTENT_LICENSE.md",
  "README.md",
  "SECURITY.md",
  "CITATION.cff",
  "BACKGROUND_AND_NON_OVERLAP.md",
  "GENAI_PROVENANCE.md",
  ".github/workflows/ci.yml",
  "docs/index.md",
  "docs/episodes/time-to-solution.md",
  "docs/episodes/total-cost-of-ownership.md",
  "docs/instructor-guide.md",
  "docs/learner-reference.md",
  "docs/assessment.md"
];
const forbiddenPatterns = [
  /BEGIN (?:RSA |OPENSSH |EC |DSA )?PRIVATE KEY/i,
  /(?:api|access|secret)[_-]?key\s*[:=]\s*["'][^"']{8,}/i,
  /password\s*[:=]\s*["'][^"']+/i,
  /nexopesrl@gmail\.com/i,
  new RegExp(["02219", "370679"].join("")),
  /Via Muzi\s+4/i
];

async function filesWithin(directory) {
  const output = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) output.push(...(await filesWithin(fullPath)));
    else output.push(fullPath);
  }
  return output;
}

const failures = [];
for (const relative of required) {
  try {
    await readFile(join(root, relative));
  } catch {
    failures.push(`Missing required file: ${relative}`);
  }
}

const textExtensions = new Set([".css", ".html", ".js", ".json", ".md", ".yml", ".yaml", ".cff", ""]);
for (const file of await filesWithin(root)) {
  if (!textExtensions.has(extname(file).toLowerCase())) continue;
  const content = await readFile(file, "utf8");
  for (const pattern of forbiddenPatterns) {
    if (pattern.test(content)) failures.push(`Possible sensitive content in ${file.slice(root.length + 1)}: ${pattern}`);
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Verification passed: ${required.length} required files and privacy patterns checked.`);
}
