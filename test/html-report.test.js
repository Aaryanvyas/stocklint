import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { formatHtml } from "../src/cli.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cli = (...args) => spawnSync("node", [join(root, "bin", "stocklint.js"), ...args], { encoding: "utf8" });

function badBatch() {
  const dir = mkdtempSync(join(tmpdir(), "stocklint-html-"));
  writeFileSync(join(dir, "sun.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="20"/></svg>');
  writeFileSync(join(dir, "metadata.csv"),
    'Filename,Title,Keywords,Category,Releases\nsun.svg,"a,b,c,d",,\n');
  return dir;
}

test("--format html writes a self-contained report and keeps the exit code", () => {
  const dir = badBatch();
  const out = cli("check", dir, "--platform", "adobe-stock", "--format", "html");

  assert.equal(out.status, 1, out.stdout + out.stderr);
  assert.match(out.stdout, /report\.html/);

  const html = readFileSync(join(dir, "report.html"), "utf8");
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /Adobe Stock/);
  assert.match(html, /keywords-empty/);
  assert.match(html, /error/i);
  // Self-contained: no external fetch, no script.
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /https?:\/\//);
});

test("formatHtml escapes the fields it prints", () => {
  const html = formatHtml({
    platformName: "Adobe <Stock>",
    platform: "adobe-stock",
    dir: "/tmp/<batch>",
    filesChecked: 1,
    rowsChecked: 1,
    summary: { errors: 1, warnings: 0, infos: 0 },
    findings: [{ severity: "error", file: "<b>sun</b>.svg", ruleId: "keywords-empty", message: "Add <more> & retry", fix: "Use <script>" }],
  });
  assert.doesNotMatch(html, /<b>sun<\/b>/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;b&gt;sun&lt;\/b&gt;/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /Adobe &lt;Stock&gt;/);
  assert.match(html, /Add &lt;more&gt; &amp; retry/);
});

test("--format html is rejected when the value is unknown", () => {
  const out = cli("check", join(root, "examples", "valid"), "--platform", "adobe-stock", "--format", "pdf");
  assert.notEqual(out.status, 0);
  assert.match(out.stderr + out.stdout, /--format must be/);
});

test("a second run does not report the report it wrote", () => {
  const dir = mkdtempSync(join(tmpdir(), "stocklint-twice-"));
  cpSync(join(root, "examples", "valid"), dir, { recursive: true });

  const first = cli("check", dir, "--platform", "adobe-stock", "--format", "html");
  assert.equal(first.status, 0, first.stdout + first.stderr);

  const second = cli("check", dir, "--platform", "adobe-stock", "--format", "html");
  assert.equal(second.status, 0, second.stdout + second.stderr);
  assert.doesNotMatch(second.stdout, /file-extra/);
  assert.doesNotMatch(second.stdout, /file-extension/);
});

test("--format html refuses to write through a symlink", () => {
  const dir = mkdtempSync(join(tmpdir(), "stocklint-link-"));
  cpSync(join(root, "examples", "valid"), dir, { recursive: true });
  const csv = join(dir, "metadata.csv");
  const before = readFileSync(csv, "utf8");
  symlinkSync("metadata.csv", join(dir, "report.html"));

  const out = cli("check", dir, "--platform", "adobe-stock", "--format", "html");
  assert.notEqual(out.status, 0);
  assert.match(out.stderr + out.stdout, /Refusing to write the report through the symlink/);
  assert.equal(readFileSync(csv, "utf8"), before, "the link target is untouched");
});
