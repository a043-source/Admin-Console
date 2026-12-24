const fs = require("node:fs");
const path = require("node:path");

const cmakeFile = path.join(
  __dirname,
  "..",
  "node_modules",
  "expo-modules-core",
  "android",
  "cmake",
  "worklets.cmake",
);

if (!fs.existsSync(cmakeFile)) process.exit(0);

const marker = "use_expo_common(expo-modules-worklets)\n";
const targetDefinition = [
  "use_expo_common(expo-modules-worklets)",
  "",
  'target_compile_definitions(',
  "  expo-modules-worklets",
  '  PRIVATE "WORKLETS_STABLE_API_TARGET=\\"0.15.0\\""',
  ")",
  "",
].join("\n");

let source = fs.readFileSync(cmakeFile, "utf8");
if (source.includes("WORKLETS_STABLE_API_TARGET")) process.exit(0);
if (!source.includes(marker)) {
  throw new Error(`Could not patch Expo Worklets CMake configuration: ${cmakeFile}`);
}

source = source.replace(marker + "\n", targetDefinition);
fs.writeFileSync(cmakeFile, source);
