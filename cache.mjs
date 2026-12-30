import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const path = "dist/sw.js";
const assets = readdirSync("dist/assets").map((file) => "/assets/" + file);
writeFileSync(
  path,
  readFileSync(path, "utf8").replace(
    "const bundles = []",
    "const bundles = " + JSON.stringify(assets),
  ),
);
