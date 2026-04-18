const fs = require("fs");
const path = require("path");

const targetFile = path.join(
  __dirname,
  "..",
  "node_modules",
  "mongodb-connection-string-url",
  "lib",
  "index.js"
);

const brokenRequire = 'const whatwg_url_1 = require("whatwg-url");';
const nativeRequire = 'const whatwg_url_1 = require("node:url");';

try {
  if (!fs.existsSync(targetFile)) {
    console.warn("SafeHer patch: mongodb-connection-string-url not found, skipping patch.");
    process.exit(0);
  }

  const current = fs.readFileSync(targetFile, "utf8");
  if (current.includes(nativeRequire)) {
    process.exit(0);
  }

  if (!current.includes(brokenRequire)) {
    console.warn("SafeHer patch: expected mongodb-connection-string-url require line not found.");
    process.exit(0);
  }

  fs.writeFileSync(targetFile, current.replace(brokenRequire, nativeRequire), "utf8");
  console.log("SafeHer patch: mongodb-connection-string-url now uses node:url.");
} catch (error) {
  console.error("SafeHer patch failed:", error.message);
  process.exit(1);
}
