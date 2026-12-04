/* global console */
// Copies the one stylesheet into dist after tsc, so consumers import "@znode/components/styles.css".
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const from = resolve(root, "src/styles.css");
const to = resolve(root, "dist/styles.css");
mkdirSync(dirname(to), { recursive: true });
copyFileSync(from, to);
console.log("Copied styles.css to dist/");
