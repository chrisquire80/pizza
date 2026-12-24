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
  assert.ok(d.freshYeastG > 1.2 && d.freshYeastG < 3.5, "got " + d.freshYeastG);
  assert.ok(Math.abs(d.freshYeastG / 3 - d.lsiYeastG) <= 0.02);
  assert.ok(Math.abs(d.freshYeastG * 0.4 - d.lsaYeastG) <= 0.02);
});

test("PizzApp reference calibration (3x350g, 80%, 2.6% salt, 9h @ 20.5C -> 575g/460g/15g/0.93g LSA)", () => {
  const d = PM.calculateDough({
    balls: 3, ballWeight: 350, hydration: 80, saltPct: 2.6, oilPct: 0,
    taHours: 9, tcHours: 0, ambientC: 20.5
  });
  assert.strictEqual(d.totalWeight, 1050);
  assert.strictEqual(d.flour, 575);
  assert.strictEqual(d.water, 460);
  assert.strictEqual(d.salt, 15);
  assert.ok(Math.abs(d.lsaYeastG - 0.93) <= 0.05, "expected ~0.93g LSA, got " + d.lsaYeastG);
  const w = PM.getDoughWarnings({ hydration: 80, saltPct: 2.6, ambientC: 20.5 }, "napoletana");
  assert.ok(w.hydration);
  assert.strictEqual(PM.calculateTegliaWeight(40, 30, 0.65), 780);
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

test("Planetary mixer steps include speed, timing, LSA activation, and oil step when present", () => {
  const d = PM.calculateDough({ balls: 4, ballWeight: 270, hydration: 72, saltPct: 2.7, oilPct: 2, taHours: 8, tcHours: 24, ambientC: 21 });
  const wt = PM.calculateWaterTemp({ waterG: d.water, mixer: true, ambientC: 21, flourC: 21 });
  const steps = PM.buildMixerSteps(d, wt, true, "lsa");
  assert.ok(steps.length === 5, "expected 5 steps (LSA + 3 core + oil), got " + steps.length);
  assert.ok(steps[0].phase.includes("LSA"));
  assert.ok(steps[1].speed.includes("Vel. 1"));
  assert.ok(steps[2].speed.includes("Vel. 2"));
  assert.ok(steps[4].phase.includes("Olio"));
});

test("Flour catalog fit check warns when hydration or hours exceed flour capacity", () => {
  const d = PM.calculateDough({ balls: 4, ballWeight: 270, hydration: 74, saltPct: 2.7, taHours: 8, tcHours: 40, ambientC: 21 });
  const warnBlue = PM.checkFlourFit("caputo_pizzeria", d);
  assert.ok(warnBlue && warnBlue.includes("74%"));
  const warnSuper = PM.checkFlourFit("caputo_nuvola_super", d);
  assert.strictEqual(warnSuper, null);
});

test("Dough rescue calculator rebalances excess water, flour, or salt accurately", () => {
  const d = PM.calculateDough({ balls: 4, ballWeight: 260, hydration: 65, saltPct: 2.8, taHours: 6, tcHours: 18, ambientC: 21 });
  const rW = PM.calculateDoughRescue(d, "water", 65);
  assert.strictEqual(rW.addFlour, 100);
  assert.strictEqual(rW.addSalt, 2.8);
  const rF = PM.calculateDoughRescue(d, "flour", 100);
  assert.strictEqual(rF.addWater, 65);
  assert.strictEqual(rF.addSalt, 2.8);
  const rS = PM.calculateDoughRescue(d, "salt", 2.8);
  assert.strictEqual(rS.addFlour, 100);
  assert.strictEqual(rS.addWater, 65);
});


test("Gluten-free flours (Fioreglut & Royalfibra) validate hydration range and hours", () => {
  const fiore = PM.FLOUR_CATALOG.find(x => x.id === "caputo_fioreglut");
  const royal = PM.FLOUR_CATALOG.find(x => x.id === "royalfibra_gf");
  assert.ok(fiore && fiore.glutenFree && fiore.recHydro === 80);
  assert.ok(royal && royal.glutenFree && royal.recHydro === 78);

  const lowHydro = PM.calculateDough({ balls: 4, ballWeight: 260, hydration: 65, saltPct: 2.5, oilPct: 3, taHours: 4, tcHours: 12, ambientC: 21 });
  const warnLow = PM.checkFlourFit("caputo_fioreglut", lowHydro);
  assert.ok(warnLow && warnLow.includes("troppo bassa"));

  const idealGf = PM.calculateDough({ balls: 4, ballWeight: 260, hydration: 80, saltPct: 2.5, oilPct: 3, taHours: 4, tcHours: 16, ambientC: 21 });
  assert.strictEqual(PM.checkFlourFit("caputo_fioreglut", idealGf), null);
  assert.strictEqual(PM.checkFlourFit("royalfibra_gf", idealGf), null);
});

test("Recipe share link encodes and decodes Napoletana GF and Teglia parameters accurately", () => {
  const st1 = {
    style: "napoletana",
    flour1Id: "caputo_fioreglut",
    yeastMode: "lsa",
    recipe: { balls: 3, ballWeight: 260, hydration: 82, saltPct: 2.5, oilPct: 3, taHours: 4, tcHours: 16, ambientC: 21.5, prefType: "direct", prefPct: 0, flour1Pct: 100, flour1W: 240 }
  };
  const q1 = PM.encodeRecipeParams(st1);
  assert.ok(q1.startsWith("?r=1&"));
  const d1 = PM.decodeRecipeParams(q1);
  assert.strictEqual(d1.found, true);
  assert.strictEqual(d1.patch.flour1Id, "caputo_fioreglut");
  assert.strictEqual(d1.patch.yeastMode, "lsa");
  assert.strictEqual(d1.patch.recipe.hydration, 82);
  assert.strictEqual(d1.patch.recipe.oilPct, 3);
  assert.strictEqual(d1.patch.recipe.balls, 3);

  const st2 = {
    style: "teglia",
    tegliaW: 40,
    tegliaD: 30,
    tegliaDensity: 0.65,
    flour1Id: "royalfibra_gf",
    yeastMode: "lbf",
    recipe: { balls: 2, ballWeight: 780, hydration: 78, saltPct: 2.6, oilPct: 2.5, taHours: 5, tcHours: 18, ambientC: 20, prefType: "direct", prefPct: 0, flour1Pct: 100, flour1W: 240 }
  };
  const d2 = PM.decodeRecipeParams(PM.encodeRecipeParams(st2));
  assert.strictEqual(d2.found, true);
  assert.strictEqual(d2.patch.style, "teglia");
  assert.strictEqual(d2.patch.tegliaW, 40);
  assert.strictEqual(d2.patch.recipe.ballWeight, 780);
  assert.strictEqual(PM.decodeRecipeParams("?foo=bar").found, false);
});


test("Pala weight, pizza nutrition (GF vs wheat + toppings), and dough A vs B comparison", () => {
  assert.strictEqual(PM.calculatePalaWeight(35, 22, 0.55), 425);

  const dGf = PM.calculateDough(PM.PRESETS.find(x => x.id === "gf24"));
  const nGf = PM.calculatePizzaNutrition(dGf, "caputo_fioreglut", "margherita");
  assert.ok(nGf.perPizza.kcal > 750 && nGf.perPizza.kcal < 1100, "got " + nGf.perPizza.kcal);
  assert.ok(nGf.perPizza.protein < 30, "GF margherita protein should be lower than wheat");

  const dStg = PM.calculateDough(PM.PRESETS[0]);
  const nStg = PM.calculatePizzaNutrition(dStg, "caputo_pizzeria", "margherita");
  assert.ok(nStg.perPizza.protein > nGf.perPizza.protein);

  // Il preset riscalato allo stesso totale non deve mostrare delta di dosi:
  // stesso totale e stessa idratazione => farina e acqua quasi identiche.
  const dCurrent = PM.calculateDough({ balls: 4, ballWeight: 263, hydration: 80, saltPct: 2.8, oilPct: 3, taHours: 8, tcHours: 16 });
  const dScaled = PM.scalePresetToDough(PM.PRESETS.find(x => x.id === "gf24"), dCurrent);
  assert.strictEqual(dScaled.totalWeight, dCurrent.totalWeight);
  assert.ok(Math.abs(dScaled.flour - dCurrent.flour) <= 2, "flour delta " + (dScaled.flour - dCurrent.flour));
  assert.ok(Math.abs(dScaled.water - dCurrent.water) <= 2, "water delta " + (dScaled.water - dCurrent.water));

  const tlGf = PM.buildTimeline(dGf, Date.now() + 20 * 3600 * 1000, 45, { flourId: "caputo_fioreglut", bakeTempC: 430, bakeSec: 95 });
  assert.ok(!tlGf.some(x => /Pieghe/.test(x.title)), "GF timeline must not have folds");
  assert.ok(tlGf.some(x => /idratazione/.test(x.title)), "GF timeline needs hydration rest");
  assert.ok(tlGf.some(x => /carta forno/.test(x.detail)), "GF bake step mentions parchment");
  const tlWheat = PM.buildTimeline(dStg, Date.now() + 24 * 3600 * 1000, 45, { flourId: "caputo_pizzeria" });
  assert.ok(tlWheat.some(x => /Pieghe/.test(x.title)), "wheat timeline keeps folds");

  const cmp = PM.compareDoughs(dGf, dStg);
  assert.strictEqual(cmp.hydration, 17); // 80 - 63
  assert.strictEqual(cmp.totalHours, -4); // 20 - 24
});

test("Topping nutrition scales proportionally with ballWeight (Pala 425g vs Tonda 260g)", () => {
  const dTonda = PM.calculateDough({ balls: 4, ballWeight: 260, hydration: 65, saltPct: 2.8, oilPct: 0, taHours: 6, tcHours: 18, ambientC: 21 });
  const dPala = PM.calculateDough({ balls: 2, ballWeight: 425, hydration: 65, saltPct: 2.8, oilPct: 0, taHours: 6, tcHours: 18, ambientC: 21 });
  const nTonda = PM.calculatePizzaNutrition(dTonda, "caputo_pizzeria", "margherita");
  const nPala = PM.calculatePizzaNutrition(dPala, "caputo_pizzeria", "margherita");
  assert.strictEqual(nTonda.toppingScale, 1);
  assert.ok(nPala.toppingScale > 1.6 && nPala.toppingScale < 1.66);
  assert.ok((nPala.perPizza.kcal - nPala.doughOnly.kcal) > (nTonda.perPizza.kcal - nTonda.doughOnly.kcal));
});


test("Diary global search filters entries by title, flour, hydration, or notes", () => {
  const entries = [
    { title: "Sabato Fioreglut", flourLabel: "Caputo Fioreglut", hydration: 80, note: "ottima crosta" },
    { title: "STG Classica", flourLabel: "Caputo Pizzeria", hydration: 63, note: "forno 450" }
  ];
  assert.strictEqual(PM.filterDiaryEntries(entries, "fioreglut").length, 1);
  assert.strictEqual(PM.filterDiaryEntries(entries, "63%").length, 1);
  assert.strictEqual(PM.filterDiaryEntries(entries, "crosta").length, 1);
  assert.strictEqual(PM.filterDiaryEntries(entries, "").length, 2);
});

test("Android custom blend snapshot overrides stale recipient flour fields", () => {
  const legacy = PM.decodeRecipeParams("?r=1&st=napoletana&fl=custom&fp=70&fw=300&fn=Farina%20A&f2n=Farina%20B&f2w=350");
  const prior = {flour1Name:"Vecchia",flour1W:220,flour2Name:"Vecchia 2",flour2W:220};
  const applied = Object.assign({}, prior, legacy.patch.recipe);
  assert.deepStrictEqual([applied.flour1Name,applied.flour1W,applied.flour2Name,applied.flour2W],["Farina A",300,"Farina B",350]);
  const old = PM.decodeRecipeParams("?r=1&fl=custom&fp=70&fw=300");
  assert.strictEqual(old.patch.recipe.flour2W,260);
  assert.strictEqual(old.patch.recipe.flour2Name,"Tipo 1");
  assert.strictEqual(old.legacyDefaults,true);
});
test("Pala v2 links preserve shape and blend, reject missing geometry", () => {
  const q = "?r=2&st=pala&b=2&bw=795&h=78&sa=2.8&o=2&ta=8&tc=16&ac=21&pt=direct&pp=0&fl=custom&fp=70&fw=300&ym=lbf&fn=Farina%20A&f2n=Farina%20B&f2w=350&pl=42&pw=30&pn=0.63";
  const d = PM.decodeRecipeParams(q);
  assert.strictEqual(d.found,true);
  assert.strictEqual(d.patch.style,"pala");
  assert.deepStrictEqual([d.patch.palaL,d.patch.palaW,d.patch.palaDensity,d.patch.recipe.ballWeight],[42,30,.63,795]);
  assert.deepStrictEqual([d.patch.recipe.flour1Name,d.patch.recipe.flour2Name,d.patch.recipe.flour2W],["Farina A","Farina B",350]);
  assert.strictEqual(PM.encodeRecipeParams(d.patch),q);
  assert.strictEqual(d.legacyDefaults,false);
  assert.strictEqual(PM.decodeRecipeParams(q.replace("r=2","r=1")).found,false);
  assert.strictEqual(PM.decodeRecipeParams(q.replace("&pn=0.63","")).found,false);
  assert.strictEqual(PM.decodeRecipeParams(q.replace("f2w=350","f2w=bad")).found,false);
});

test("A blend with default second flour still requires v2", () => {
  const q = PM.encodeRecipeParams({style:"napoletana",flour1Id:"caputo_pizzeria",recipe:{flour1Pct:75,flour1W:280}});
  assert.ok(q.startsWith("?r=2&"));
  const actual = PM.decodeRecipeParams(q);
  assert.strictEqual(actual.found,true);
  assert.strictEqual(actual.patch.recipe.flour2Name,"Tipo 1");
  assert.strictEqual(actual.patch.recipe.flour2W,260);
});

test("v2 rejects truncated and invalid core recipe fields", () => {
  const q = PM.encodeRecipeParams({style:"pala",palaL:42,palaW:30,palaDensity:.63,flour1Id:"custom",recipe:{flour1Name:"Farina A"}});
  assert.ok(PM.decodeRecipeParams(q).found);
  for (const pair of q.slice(1).split("&")) {
    const key = pair.split("=")[0];
    if (key === "r") continue;
    const truncated = "?" + q.slice(1).split("&").filter(x=>!x.startsWith(key+"=")).join("&");
    assert.strictEqual(PM.decodeRecipeParams(truncated).found,false,"missing "+key);
  }
  assert.strictEqual(PM.decodeRecipeParams(q.replace("h=65","h=not-a-number")).found,false);
  assert.strictEqual(PM.decodeRecipeParams(q.replace("bw=795","bw=999")).found,false);
});
