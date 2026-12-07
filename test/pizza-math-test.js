const assert = require("assert");
const PM = require("../assets/pizza-math.js");

function test(name, fn) {
  fn();
  console.log("PASS", name);
}

test("STG 24h dough math computes balanced flour, water, salt, and 3:1 fresh/dry yeast", () => {
  const d = PM.calculateDough(PM.PRESETS[0]);
  assert.strictEqual(d.totalWeight, 1040);
  assert.ok(Math.abs(d.flour + d.water + Math.round(d.salt) - d.totalWeight) <= 3);
  assert.ok(d.freshYeastG > 0.6 && d.freshYeastG < 2.2, "got " + d.freshYeastG);
  assert.ok(Math.abs(d.freshYeastG / 3 - d.dryYeastG) <= 0.02);
});

test("Contemporanea 48h uses less yeast than 8h same-day dough", () => {
  const fast = PM.calculateDough(PM.PRESETS[2]);
  const long = PM.calculateDough(PM.PRESETS[1]);
  assert.ok(long.freshYeastPct < fast.freshYeastPct);
  assert.strictEqual(long.blend.f1Pct, 85);
  assert.strictEqual(long.blend.f2Pct, 15);
  assert.strictEqual(long.blend.f1G + long.blend.f2G, long.flour);
  assert.strictEqual(long.blend.avgW, Math.round((320 * 85 + 280 * 15) / 100));
});

test("Biga and Poolish preferment split sums back to total flour and water", () => {
  const biga = PM.calculateDough(PM.PRESETS[3]);
  assert.ok(biga.preferment);
  assert.strictEqual(biga.preferment.flour + biga.preferment.closeFlour, biga.flour);
  assert.strictEqual(biga.preferment.water + biga.preferment.closeWater, biga.water);

  const poolish = PM.calculateDough(PM.PRESETS[4]);
  assert.ok(poolish.preferment);
  assert.strictEqual(poolish.preferment.flour + poolish.preferment.closeFlour, poolish.flour);
  assert.strictEqual(poolish.preferment.water + poolish.preferment.closeWater, poolish.water);
});

test("Water temperature for planetary mixer calculates cold water and ice when hot", () => {
  const mild = PM.calculateWaterTemp({ targetC: 24, ambientC: 21, flourC: 21, mixer: true, waterG: 500 });
  assert.strictEqual(mild.waterC, 21);
  assert.strictEqual(mild.iceG, 0);

  const summer = PM.calculateWaterTemp({ targetC: 24, ambientC: 30, flourC: 29, mixer: true, waterG: 500 });
  assert.strictEqual(summer.waterC, 4);
  assert.ok(summer.iceG >= 50 && summer.iceG <= 225, "got ice " + summer.iceG);
});

test("Timeline builds chronological backward schedule ending at bake time", () => {
  const d = PM.calculateDough(PM.PRESETS[0]);
  const bakeAt = Date.parse("2026-12-12T20:30:00+01:00");
  const steps = PM.buildTimeline(d, bakeAt, 45);
  assert.strictEqual(steps[steps.length - 1].id, "bake");
  assert.strictEqual(steps[steps.length - 1].atMs, bakeAt);
  for (let i = 1; i < steps.length; i++) {
    assert.ok(steps[i].atMs >= steps[i - 1].atMs, "Timeline must be chronological");
  }
});

test("Shopping list aggregates ingredients across multiple pizza flavors", () => {
  const res = PM.calculateShoppingList({ margherita: 2, diavola: 1 });
  assert.strictEqual(res.totalPizzas, 3);
  const tom = res.items.find(x => x.name.includes("San Marzano"));
  assert.strictEqual(tom.qty, 240);
  const fdl = res.items.find(x => x.name.includes("Fior di latte"));
  assert.strictEqual(fdl.qty, 265);
});

test("Share Card PNG data normalizer formats stars, filename, and specs", () => {
  const c = PM.preparePizzaShareCardData({
    title: "Contemporanea 48h",
    dateIso: "2026-12-07",
    hydration: 70,
    totalHours: 48,
    rating: 5
  });
  assert.strictEqual(c.fileName, "pizza-2026-12-07.png");
  assert.strictEqual(c.stars, "★★★★★");
});
