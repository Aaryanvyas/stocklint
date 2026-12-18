import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { checkBatch } from "../src/core/check.js";

function batch(files) {
  const dir = mkdtempSync(join(tmpdir(), "stocklint-"));
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return dir;
}
const ruleIds = (result) => result.findings.map((f) => f.ruleId);

test("multi-word keywords count CVC vowel groups only in the final word", () => {
  for (const [keywords, expected] of [
    ["person hoping,person hopping,beach,ocean,orange sky", null],
    ["person hope,person hoping,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["wining,winning,beach,ocean,orange sky", null],
    ["twining,twinning,beach,ocean,orange sky", null],
    ["win,winning,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["untie,untied,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["ski,skied,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["taxi,taxied,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["untie,untying,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["study,studying,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["quit,quitting,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["equip,equipped,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["squat,squatting,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["tie,tied,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["age,aging,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["ice,icing,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["use,using,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["free,freed,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["agree,agreed,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["guarantee,guaranteed,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["thing,the,beach,ocean,orange sky", null],
    ["ten,tenses,beach,ocean,orange sky", null],
    ["tens,tenses,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["ear,earring,beach,ocean,orange sky", null],
    ["ears,earrings,beach,ocean,orange sky", null],
    ["star,starring,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["age,aged,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["use,used,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["ice,iced,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["dye,dyed,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["see,seed,beach,ocean,orange sky", null],
    ["fee,feed,beach,ocean,orange sky", null],
    ["hero,heroes,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["potato,potatoes,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["tomato,tomatoes,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["shoe,shoes,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["canoe,canoes,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["new,news,beach,ocean,orange sky", null],
    ["rose,roses,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["vase,vases,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["case,cases,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["tie,tying,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["die,dying,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["lie,lying,beach,ocean,orange sky", "keywords-stem-duplicate"],
    ["dye,dying,beach,ocean,orange sky", null],
    ["lye,lying,beach,ocean,orange sky", null],
    ["dyeing,dying,beach,ocean,orange sky", null],
  ]) {
    const dir = batch({
      "sun.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="5000" height="5000"><circle cx="2500" cy="2500" r="1000" fill="#f5a623"/></svg>',
      "metadata.csv": `Filename,Title,Keywords,Category,Releases\nsun.svg,Flat sun icon over the sea,"${keywords}",8,\n`,
    });
    const ids = ruleIds(checkBatch({ dir, platform: "adobe-stock" }));
    if (expected) {
      assert.ok(ids.includes(expected), `${keywords}: expected ${expected}, got ${ids.join(", ")}`);
    } else {
      assert.ok(!ids.includes("keywords-stem-duplicate"), `${keywords}: unexpected keywords-stem-duplicate`);
    }
  }
});
