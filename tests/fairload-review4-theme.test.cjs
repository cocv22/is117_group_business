/* Static palette/accessibility contracts. Does not replace a real browser test. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (filename) => fs.readFileSync(path.join(root, filename), "utf8");
const css = read("dark-theme.css");
const variable = (name) => {
  const match = css.match(new RegExp("--" + name + ":\\s*(#[0-9a-fA-F]{6})\\s*;"));
  assert.ok(match, "Missing hex color token --" + name);
  return match[1];
};
const luminance = (hex) => {
  const bytes = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const linear = bytes.map(x => x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
};
const contrast = (a, b) => {
  const [bright, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (bright + .05) / (dark + .05);
};

test("all active FairLoad pages load the dark theme after other styles", () => {
  for (const filename of ["index.html", "research.html", "plan.html", "build.html", "improve.html", "version-a.html", "version-b.html"]) {
    const html = read(filename);
    const themeRef = html.lastIndexOf('href="dark-theme.css"');
    assert.ok(themeRef !== -1, filename + " must load the dark theme");
    assert.ok(themeRef > html.lastIndexOf('href="styles.css"'), filename + " theme must override shared styles");
    for (const special of ["version-a.css", "version-b.css"]) {
      if (html.includes('href="' + special + '"')) {
        assert.ok(themeRef > html.lastIndexOf('href="' + special + '"'), filename + " theme must load after " + special);
      }
    }
    assert.match(html, /<meta name="theme-color" content="#080d18">/, filename);
  }
});

test("the dark palette uses black/navy surfaces and legible high-contrast text", () => {
  assert.match(css, /color-scheme:\s*dark/);
  assert.equal(variable("bg").toLowerCase(), "#080d18");
  assert.ok(contrast(variable("ink"), variable("bg")) >= 7, "main text/background needs high contrast");
  assert.ok(contrast(variable("ink"), variable("theme-surface")) >= 7, "main text/card needs high contrast");
  assert.ok(contrast(variable("muted"), variable("theme-surface")) >= 4.5, "muted text/card must meet AA");
  assert.ok(contrast(variable("theme-link"), variable("theme-surface")) >= 4.5, "links/cards must meet AA");
  assert.ok(contrast(variable("ink"), variable("theme-input")) >= 7, "inputs must have readable text");
  assert.ok(contrast(variable("theme-focus"), variable("bg")) >= 4.5, "focus ring/background must be distinct");
});

test("theme explicitly styles input controls, statuses, focus and both preview variants", () => {
  assert.match(css, /\.board-member, \.task-card, \.board-form, \.board-status/);
  assert.match(css, /\.task-field input:not\(\[type=checkbox\]\):not\(\[type=range\]\)/);
  assert.match(css, /\.board-status\.error/);
  assert.match(css, /\.move-preview-member/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media \(max-width: 390px\)/);
  assert.match(read("version-a.css"), /@media\(max-width:390px\)/);
  assert.match(read("version-b.css"), /@media\(max-width: 600px\)/);
});

test("Improve page reports feedback honestly and separates it from the team's theme choice", () => {
  const html = read("improve.html");
  assert.match(html, /all is smooth like last time, relatively easy to access with minimal guidance/);
  assert.match(html, /earlier positive qualitative report was not sufficient evidence on its own/);
  assert.match(html, /subsequent complete reviewer retest \(student-reported\)/i);
  assert.match(html, /without hints/);
  assert.match(html, /saw the saved changes remain/);
  assert.match(html, /not requested by the reviewer/);
  assert.match(html, /issues\/18/);
  assert.match(html, /issues\/33/);
  assert.match(html, /pull\/25/);
});
