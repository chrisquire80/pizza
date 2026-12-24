(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PizzaMath = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var PRESETS = [
    {
      id: "stg24",
      name: "Napoletana STG 24h",
      sub: "63% idro · 260g · 6h TA + 18h frigo",
      balls: 4, ballWeight: 260, hydration: 63, saltPct: 2.8, oilPct: 0,
      taHours: 6, ambientC: 21, tcHours: 18, prefType: "direct", prefPct: 0,
      flour1Name: "Tipo 00 W280", flour1W: 280, flour1Pct: 100, flour2Name: "Tipo 1", flour2W: 260,
      preheatMin: 45, bakeTempC: 450, bakeSec: 80
    },
    {
      id: "contemp48",
      name: "Contemporanea 48h",
      sub: "70% idro · 270g · 8h TA + 40h frigo",
      balls: 4, ballWeight: 270, hydration: 70, saltPct: 2.7, oilPct: 0,
      taHours: 8, ambientC: 21, tcHours: 40, prefType: "direct", prefPct: 0,
      flour1Name: "Tipo 00 W320", flour1W: 320, flour1Pct: 85, flour2Name: "Tipo 1 W280", flour2W: 280,
      preheatMin: 45, bakeTempC: 450, bakeSec: 90
    },
    {
      id: "veloce8",
      name: "In giornata 8h",
      sub: "62% idro · 260g · 8h tutta a TA",
      balls: 4, ballWeight: 260, hydration: 62, saltPct: 2.8, oilPct: 0,
      taHours: 8, ambientC: 22, tcHours: 0, prefType: "direct", prefPct: 0,
      flour1Name: "Tipo 00 W240", flour1W: 240, flour1Pct: 100, flour2Name: "Tipo 1", flour2W: 260,
      preheatMin: 40, bakeTempC: 450, bakeSec: 75
    },
    {
      id: "biga48",
      name: "Contemporanea Biga 48h",
      sub: "72% idro · Biga 40% · cornicione alto",
      balls: 4, ballWeight: 275, hydration: 72, saltPct: 2.6, oilPct: 0,
      taHours: 6, ambientC: 21, tcHours: 42, prefType: "biga", prefPct: 40,
      flour1Name: "Tipo 00 W340", flour1W: 340, flour1Pct: 90, flour2Name: "Tipo 1 W280", flour2W: 280,
      preheatMin: 45, bakeTempC: 450, bakeSec: 90
    },
    {
      id: "poolish24",
      name: "Contemporanea Poolish 24h",
      sub: "70% idro · Poolish 40% · scioglievole",
      balls: 4, ballWeight: 270, hydration: 70, saltPct: 2.7, oilPct: 0,
      taHours: 6, ambientC: 21, tcHours: 18, prefType: "poolish", prefPct: 40,
      flour1Name: "Tipo 00 W300", flour1W: 300, flour1Pct: 100, flour2Name: "Tipo 1", flour2W: 260,
      preheatMin: 45, bakeTempC: 450, bakeSec: 85
    },
    {
      id: "gf24",
      name: "Senza Glutine (Fioreglut)",
      sub: "80% idro · 3% olio · 4h TA + 16h frigo",
      balls: 4, ballWeight: 260, hydration: 80, saltPct: 2.5, oilPct: 3,
      taHours: 4, ambientC: 21, tcHours: 16, prefType: "direct", prefPct: 0,
      flour1Id: "caputo_fioreglut", flour1Name: "Caputo Fioreglut (Senza Glutine)", flour1W: 240, flour1Pct: 100, flour2Name: "Royalfibra (Senza Glutine)", flour2W: 240,
      preheatMin: 45, bakeTempC: 430, bakeSec: 95
    }
  ];

  var TOPPING_PRESETS = [
    {
      id: "margherita", name: "Margherita", emoji: "🍅",
      items: [
        { name: "Pomodoro San Marzano", qty: 80, unit: "g" },
        { name: "Fior di latte", qty: 90, unit: "g" },
        { name: "Basilico fresco", qty: 4, unit: "foglie" },
        { name: "Olio EVO", qty: 10, unit: "g" }
      ]
    },
    {
      id: "diavola", name: "Diavola", emoji: "🌶️",
      items: [
        { name: "Pomodoro San Marzano", qty: 80, unit: "g" },
        { name: "Fior di latte", qty: 85, unit: "g" },
        { name: "Salame piccante", qty: 45, unit: "g" },
        { name: "Olio EVO", qty: 8, unit: "g" }
      ]
    },
    {
      id: "bufalina", name: "Bufalina", emoji: "🧀",
      items: [
        { name: "Pomodoro San Marzano", qty: 80, unit: "g" },
        { name: "Mozzarella di bufala", qty: 100, unit: "g" },
        { name: "Basilico fresco", qty: 5, unit: "foglie" },
        { name: "Olio EVO", qty: 10, unit: "g" }
      ]
    },
    {
      id: "marinara", name: "Marinara", emoji: "🧄",
      items: [
        { name: "Pomodoro San Marzano", qty: 95, unit: "g" },
        { name: "Aglio", qty: 1, unit: "spicchi" },
        { name: "Origano secco", qty: 2, unit: "g" },
        { name: "Olio EVO", qty: 12, unit: "g" }
      ]
    },
    {
      id: "mortadella", name: "Mortadella & Pistacchio", emoji: "💚",
      items: [
        { name: "Fior di latte", qty: 90, unit: "g" },
        { name: "Mortadella IGP", qty: 65, unit: "g" },
        { name: "Crema / granella pistacchio", qty: 25, unit: "g" },
        { name: "Burrata / stracciatella", qty: 45, unit: "g" }
      ]
    },
    {
      id: "salsiccia", name: "Salsiccia & Friarielli", emoji: "🥬",
      items: [
        { name: "Provola affumicata", qty: 90, unit: "g" },
        { name: "Salsiccia fresca", qty: 75, unit: "g" },
        { name: "Friarielli", qty: 70, unit: "g" },
        { name: "Olio EVO", qty: 8, unit: "g" }
      ]
    }
  ];

  function clamp(v, lo, hi) {
    var n = Number(v);
    if (!isFinite(n)) return lo;
    return Math.max(lo, Math.min(hi, n));
  }

  function round1(v) { return Math.round(v * 10) / 10; }
  function round2(v) { return Math.round(v * 100) / 100; }

  /**
   * Calcolo scientifico impasto Pizza Napoletana.
   * Restituisce grammi esatti di farina (eventualmente blend 2 farine), acqua, sale, olio,
   * lievito fresco e secco (conversione 3:1), e split Prefermento/Chiusura se Biga o Poolish.
   */
  function calculateDough(raw) {
    var p = raw || {};
    var balls = Math.round(clamp(p.balls != null ? p.balls : 4, 1, 30));
    var ballWeight = Math.round(clamp(p.ballWeight != null ? p.ballWeight : 265, 160, 1500));
    var hydration = clamp(p.hydration != null ? p.hydration : 65, 50, 95);
    var saltPct = clamp(p.saltPct != null ? p.saltPct : 2.8, 1.5, 4.0);
    var oilPct = clamp(p.oilPct != null ? p.oilPct : 0, 0, 8);
    var taHours = clamp(p.taHours != null ? p.taHours : 6, 1, 48);
    var tcHours = clamp(p.tcHours != null ? p.tcHours : 18, 0, 96);
    var ambientC = round1(clamp(p.ambientC != null ? p.ambientC : 21, 14, 34));
    var prefType = (p.prefType === "biga" || p.prefType === "poolish") ? p.prefType : "direct";
    var prefPct = prefType === "direct" ? 0 : clamp(p.prefPct != null ? p.prefPct : 40, 20, 100);

    var totalWeight = balls * ballWeight;
    var factor = 1 + (hydration / 100) + (saltPct / 100) + (oilPct / 100);
    var flour = Math.round(totalWeight / factor);
    var water = Math.round(flour * (hydration / 100));
    var salt = round1(flour * (saltPct / 100));
    var oil = round1(flour * (oilPct / 100));

    // Modello lievito calibrato su PizzApp (LBF fresco, LSA secco attivo = 40% LBF, LSI secco istantaneo = 33.3% LBF)
    var effHours = taHours + tcHours * 0.14;
    var tempFactor = Math.pow(1.14, 20 - ambientC);
    var freshYeastPct = clamp(0.39 * (10 / Math.max(2, effHours)) * tempFactor, 0.05, 2.5);
    var freshYeastG = round2(flour * (freshYeastPct / 100));
    var lsaYeastG = round2(freshYeastG * 0.40);
    var lsiYeastG = round2(freshYeastG / 3);
    var dryYeastG = lsiYeastG;

    // Blend farine (1 o 2 farine)
    var f1Pct = Math.round(clamp(p.flour1Pct != null ? p.flour1Pct : 100, 10, 100));
    var f2Pct = 100 - f1Pct;
    var f1G = Math.round(flour * (f1Pct / 100));
    var f2G = flour - f1G;
    var f1W = Math.round(clamp(p.flour1W != null ? p.flour1W : 280, 160, 420));
    var f2W = Math.round(clamp(p.flour2W != null ? p.flour2W : 260, 160, 420));
    var avgW = Math.round((f1W * f1Pct + f2W * f2Pct) / 100);

    // Prefermento (Biga 45% idro, Poolish 100% idro)
    var preferment = null;
    if (prefType !== "direct") {
      var pfFlour = Math.round(flour * (prefPct / 100));
      var pfHydro = prefType === "biga" ? 0.45 : 1.0;
      var pfWater = Math.min(water, Math.round(pfFlour * pfHydro));
      var pfFreshYeast = prefType === "biga" ? round2(pfFlour * 0.01) : round2(Math.max(0.5, freshYeastG));
      var closeFlour = flour - pfFlour;
      var closeWater = water - pfWater;
      var closeYeast = prefType === "biga" ? round2(Math.max(0, freshYeastG - pfFreshYeast * 0.25)) : 0;
      preferment = {
        type: prefType,
        pct: prefPct,
        flour: pfFlour,
        water: pfWater,
        freshYeastG: pfFreshYeast,
        dryYeastG: round2(pfFreshYeast / 3),
        closeFlour: closeFlour,
        closeWater: closeWater,
        closeFreshYeastG: closeYeast,
        closeDryYeastG: round2(closeYeast / 3)
      };
    }

    // Consiglio forza farina W in base alle ore totali
    var totalHours = taHours + tcHours;
    var recommendedW = totalHours >= 48 ? "300–340 W" : (totalHours >= 24 ? "270–310 W" : "230–270 W");

    return {
      balls: balls,
      ballWeight: ballWeight,
      totalWeight: totalWeight,
      hydration: hydration,
      saltPct: saltPct,
      oilPct: oilPct,
      taHours: taHours,
      tcHours: tcHours,
      totalHours: totalHours,
      ambientC: ambientC,
      flour: flour,
      water: water,
      salt: salt,
      oil: oil,
      freshYeastG: freshYeastG,
      lsaYeastG: lsaYeastG,
      lsiYeastG: lsiYeastG,
      dryYeastG: dryYeastG,
      freshYeastPct: round2(freshYeastPct),
      blend: {
        f1Name: String(p.flour1Name || "Tipo 00"),
        f1Pct: f1Pct,
        f1G: f1G,
        f1W: f1W,
        f2Name: String(p.flour2Name || "Tipo 1"),
        f2Pct: f2Pct,
        f2G: f2G,
        f2W: f2W,
        avgW: avgW
      },
      preferment: preferment,
      recommendedW: recommendedW
    };
  }

  /**
   * Calcolo temperatura acqua (regola della temperatura base per planetaria o a mano).
   * T_acqua = 3 * T_chiusura - T_ambiente - T_farina - Fattore_attrito
   */
  function calculateWaterTemp(raw) {
    var p = raw || {};
    var targetC = clamp(p.targetC != null ? p.targetC : 24, 20, 27);
    var ambientC = clamp(p.ambientC != null ? p.ambientC : 21, 12, 35);
    var flourC = clamp(p.flourC != null ? p.flourC : ambientC, 12, 35);
    var mixer = p.mixer !== false; // default planetaria
    var frictionC = p.frictionC != null ? clamp(p.frictionC, 0, 18) : (mixer ? 9 : 3);
    var waterG = clamp(p.waterG != null ? p.waterG : 450, 50, 10000);

    var waterC = round1(targetC * 3 - ambientC - flourC - frictionC);
    var iceG = 0;
    var advice = "";
    if (waterC <= 4) {
      iceG = Math.round(waterG * clamp((15 - waterC) / 95, 0.1, 0.45));
      advice = "Acqua molto fredda: usa " + iceG + " g di ghiaccio tritato + " + (waterG - iceG) + " g di acqua fredda di frigo.";
    } else if (waterC <= 10) {
      advice = "Usa acqua fredda direttamente dal frigorifero (4–8 °C).";
    } else if (waterC <= 18) {
      advice = "Acqua fresca di rubinetto (eventualmente 15 min in frigo).";
    } else if (waterC <= 26) {
      advice = "Acqua a temperatura ambiente.";
    } else {
      advice = "Acqua tiepida (non superare mai i 35 °C per non danneggiare il lievito).";
    }
    return {
      targetC: targetC,
      ambientC: ambientC,
      flourC: flourC,
      frictionC: frictionC,
      waterC: waterC,
      iceG: iceG,
      advice: advice
    };
  }

  /**
   * Genera la timeline a ritroso dall'orario desiderato di infornata.
   */
  function buildTimeline(dough, bakeAtMs, preheatMin, opts) {
    var o = opts || {};
    var flour = (typeof FLOUR_CATALOG !== "undefined" && FLOUR_CATALOG)
      ? FLOUR_CATALOG.find(function (x) { return x.id === o.flourId; }) : null;
    var isGf = !!(flour && flour.glutenFree);
    var bakeTempC = Math.round(clamp(o.bakeTempC != null ? o.bakeTempC : (isGf ? 430 : 450), 200, 550));
    var bakeSec = Math.round(clamp(o.bakeSec != null ? o.bakeSec : (isGf ? 95 : 80), 30, 900));
    var d = dough || calculateDough({});
    var bakeMs = Number(bakeAtMs) || (Date.now() + 24 * 3600 * 1000);
    var preMin = Math.round(clamp(preheatMin != null ? preheatMin : 45, 15, 90));
    var totalMs = (d.taHours + d.tcHours) * 3600 * 1000;
    var startMs = bakeMs - totalMs;
    var steps = [];

    if (d.preferment) {
      var prefLeadH = d.preferment.type === "biga" ? 16 : 12;
      steps.push({
        id: "preferment",
        atMs: startMs - prefLeadH * 3600 * 1000,
        title: "Prepara " + (d.preferment.type === "biga" ? "Biga" : "Poolish"),
        detail: d.preferment.flour + "g farina + " + d.preferment.water + "g acqua + " + d.preferment.freshYeastG + "g lievito fresco."
      });
    }

    steps.push({
      id: "mix",
      atMs: startMs,
      title: isGf ? "Mescola impasto senza glutine" : "Impasto in planetaria",
      detail: d.flour + "g farina" + (flour ? " " + flour.name : "") + ", " + d.water + "g acqua (" + d.hydration + "%), " + d.salt + "g sale, " + d.freshYeastG + "g LDB fresco (" + d.dryYeastG + "g secco)" + (d.oil > 0 ? ", " + d.oil + "g olio EVO" : "") + "." + (isGf ? " Mescola con spatola o planetaria a bassa velocita' finche' omogeneo: niente incordatura, l'impasto resta morbido e appiccicoso." : "")
    });

    steps.push({
      id: "folds",
      atMs: startMs + 20 * 60 * 1000,
      title: isGf ? "Riposo di idratazione" : "Pieghe di rinforzo",
      detail: isGf ? "Copri e lascia riposare 20 min: le farine senza glutine assorbono l'acqua lentamente. Niente pieghe, al massimo una spatolata per compattare." : "2–3 giri di pieghe ogni 20 min fino a panetto liscio e asciutto.",
      timerSec: 1200
    });

    if (d.tcHours > 0) {
      var toFridgeMs = startMs + Math.min(90, Math.max(45, d.taHours * 15)) * 60 * 1000;
      steps.push({
        id: "fridge",
        atMs: toFridgeMs,
        title: "Riposo in frigo (4 °C)",
        detail: "Metti la massa in contenitore chiuso ermeticamente per " + d.tcHours + " ore." + (isGf ? " Ungi leggermente il contenitore: l'impasto senza glutine tende ad attaccarsi." : "")
      });
      var apprettoH = Math.max(3, Math.min(6, d.taHours - 1));
      steps.push({
        id: "balling",
        atMs: bakeMs - apprettoH * 3600 * 1000,
        title: isGf ? "Estrai dal frigo & forma i panetti" : "Estrai dal frigo & Staglio",
        detail: isGf ? "Con mani unte o infarinate con farina senza glutine forma " + d.balls + " panetti da " + d.ballWeight + "g senza schiacciare troppo, poi appretto coperto a " + d.ambientC + " °C." : "Forma " + d.balls + " panetti da " + d.ballWeight + "g e lascia in appretto a " + d.ambientC + " °C."
      });
    } else {
      var splitH = Math.max(2, Math.round(d.taHours * 0.5));
      steps.push({
        id: "balling",
        atMs: bakeMs - splitH * 3600 * 1000,
        title: isGf ? "Forma i panetti" : "Staglio panetti",
        detail: isGf ? "Con mani unte o infarinate con farina senza glutine forma " + d.balls + " panetti da " + d.ballWeight + "g e lasciali coperti in appretto." : "Forma " + d.balls + " panetti da " + d.ballWeight + "g in cassetta di lievitazione."
      });
    }

    steps.push({
      id: "preheat",
      atMs: bakeMs - preMin * 60 * 1000,
      title: "Accendi forno alta temp",
      detail: "Porta il forno a ~" + bakeTempC + " °C (" + preMin + " min prima) e prepara i condimenti a temperatura ambiente."
    });

    steps.push({
      id: "bake",
      atMs: bakeMs,
      title: "Infornata!",
      detail: isGf ? "Stendi su carta forno o piano infarinato con farina senza glutine, condisci senza sovraccaricare e cuoci circa " + bakeSec + " secondi a ~" + bakeTempC + " °C finche' i bordi sono dorati." : "Stendi a mano, condisci e cuoci 60–90 secondi a ~" + bakeTempC + " °C.",
      timerSec: bakeSec
    });

    return steps;
  }

  /**
   * Calcola la lista spesa aggregata dai gusti scelti ({ margherita: 2, diavola: 1, ... }).
   */
  function calculateShoppingList(counts, customPresets) {
    var map = counts || {};
    var all = TOPPING_PRESETS.concat(Array.isArray(customPresets) ? customPresets : []);
    var totals = {};
    var order = [];
    var totalPizzas = 0;

    for (var i = 0; i < all.length; i++) {
      var pr = all[i];
      var n = Math.max(0, Math.round(Number(map[pr.id]) || 0));
      if (!n) continue;
      totalPizzas += n;
      var items = pr.items || [];
      for (var j = 0; j < items.length; j++) {
        var it = items[j];
        var key = it.name + "|" + it.unit;
        if (!totals[key]) {
          totals[key] = { name: it.name, unit: it.unit, qty: 0 };
          order.push(key);
        }
        totals[key].qty += (Number(it.qty) || 0) * n;
      }
    }

    var list = order.map(function (k) {
      var x = totals[k];
      return { name: x.name, unit: x.unit, qty: Math.round(x.qty) };
    });
    return { totalPizzas: totalPizzas, items: list };
  }

  function preparePizzaShareCardData(entry) {
    var e = entry || {};
    var rating = Math.max(0, Math.min(5, Math.round(Number(e.rating) || 0)));
    var stars = "";
    for (var i = 0; i < 5; i++) stars += i < rating ? "★" : "☆";
    var safeDate = String(e.dateIso || "").replace(/[^0-9-]/g, "") || "oggi";
    return {
      title: String(e.title || "Pizza Napoletana").slice(0, 34),
      dateLabel: String(e.dateLabel || safeDate).toUpperCase(),
      fileName: "pizza-" + safeDate + ".png",
      balls: Math.max(1, Number(e.balls) || 4),
      ballWeight: Math.max(160, Number(e.ballWeight) || 265),
      hydration: Number(e.hydration) || 65,
      totalHours: Number(e.totalHours) || 24,
      taHours: Number(e.taHours) || 6,
      tcHours: Number(e.tcHours) || 18,
      flour: Math.round(Number(e.flour) || 640),
      water: Math.round(Number(e.water) || 416),
      salt: round1(Number(e.salt) || 18),
      freshYeastG: round2(Number(e.freshYeastG) || 1),
      bakeTempC: Number(e.bakeTempC) || 450,
      flourLabel: String(e.flourLabel || "Tipo 00"),
      rating: rating,
      stars: stars,
      note: String(e.note || "").slice(0, 120),
      version: String(e.version || "v1.0.0")
    };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function renderPizzaShareCardDataUrl(entry, photoImg) {
    if (typeof document === "undefined") return null;
    var d = preparePizzaShareCardData(entry);
    var W = 1080, H = 1350;
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    if (!ctx) return null;

    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0b0807");
    bg.addColorStop(0.5, "#150e0b");
    bg.addColorStop(1, "#090706");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    var glow1 = ctx.createRadialGradient(W * 0.86, H * 0.1, 20, W * 0.86, H * 0.1, 520);
    glow1.addColorStop(0, "rgba(239, 68, 68, 0.22)");
    glow1.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    var glow2 = ctx.createRadialGradient(W * 0.14, H * 0.9, 20, W * 0.14, H * 0.9, 460);
    glow2.addColorStop(0, "rgba(245, 158, 11, 0.16)");
    glow2.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    roundRectPath(ctx, 28, 28, W - 56, H - 56, 40);
    ctx.strokeStyle = "rgba(255,255,255,0.09)";
    ctx.lineWidth = 2;
    ctx.stroke();

    var fontStack = "Outfit, 'Segoe UI', system-ui, -apple-system, sans-serif";

    // Header
    ctx.beginPath();
    ctx.arc(92, 106, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#ef4444";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(92, 106, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#faf7f2";
    ctx.fill();

    ctx.fillStyle = "#faf7f2";
    ctx.font = "800 34px " + fontStack;
    ctx.fillText("PIZZA", 124, 118);

    ctx.fillStyle = "rgba(250, 247, 242, 0.56)";
    ctx.font = "600 22px " + fontStack;
    ctx.fillText(d.dateLabel, 124, 150);

    // Hydration pill
    var pill = d.hydration + "% IDRO";
    ctx.font = "800 26px " + fontStack;
    var pw = Math.max(190, ctx.measureText(pill).width + 54);
    roundRectPath(ctx, W - 76 - pw, 82, pw, 56, 28);
    ctx.fillStyle = "#ef4444";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(pill, W - 76 - pw / 2, 119);
    ctx.textAlign = "left";

    var y = 196;
    if (photoImg && photoImg.width && photoImg.height) {
      var ph = 420, pwBox = W - 152;
      ctx.save();
      roundRectPath(ctx, 76, y, pwBox, ph, 28);
      ctx.clip();
      var scale = Math.max(pwBox / photoImg.width, ph / photoImg.height);
      var dw = photoImg.width * scale, dh = photoImg.height * scale;
      ctx.drawImage(photoImg, 76 + (pwBox - dw) / 2, y + (ph - dh) / 2, dw, dh);
      ctx.restore();
      roundRectPath(ctx, 76, y, pwBox, ph, 28);
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 2;
      ctx.stroke();
      y += ph + 36;
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 54px " + fontStack;
    ctx.fillText(d.title, 76, y + 44);
    if (d.rating > 0) {
      ctx.fillStyle = "#f59e0b";
      ctx.font = "800 38px " + fontStack;
      ctx.fillText(d.stars, 76, y + 94);
      y += 120;
    } else {
      y += 74;
    }

    var kpis = [
      { label: "MATURAZIONE", value: d.totalHours + "h", sub: d.taHours + "h TA · " + d.tcHours + "h frigo", accent: true },
      { label: "PANETTI", value: d.balls + " × " + d.ballWeight + "g", sub: d.flourLabel, accent: false },
      { label: "FORNO", value: d.bakeTempC + " °C", sub: "Alta temperatura", accent: false },
      { label: "LIEVITO FRESCO", value: d.freshYeastG + " g", sub: "Farina " + d.flour + "g · Acqua " + d.water + "g", accent: false }
    ];
    var gw = (W - 152 - 24) / 2, gh = 148;
    for (var k = 0; k < 4; k++) {
      var col = k % 2, row = Math.floor(k / 2);
      var cx = 76 + col * (gw + 24), cy = y + row * (gh + 20);
      roundRectPath(ctx, cx, cy, gw, gh, 26);
      ctx.fillStyle = "rgba(255,255,255,0.045)";
      ctx.fill();
      ctx.strokeStyle = kpis[k].accent ? "rgba(245,158,11,0.38)" : "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "rgba(250,247,242,0.58)";
      ctx.font = "700 20px " + fontStack;
      ctx.fillText(kpis[k].label, cx + 26, cy + 42);

      ctx.fillStyle = kpis[k].accent ? "#f59e0b" : "#ffffff";
      ctx.font = "800 44px " + fontStack;
      ctx.fillText(kpis[k].value, cx + 26, cy + 96);

      ctx.fillStyle = "rgba(250,247,242,0.62)";
      ctx.font = "600 20px " + fontStack;
      ctx.fillText(kpis[k].sub, cx + 26, cy + 128);
    }

    if (d.note) {
      var ny = y + 2 * gh + 44;
      if (ny < H - 150) {
        ctx.fillStyle = "rgba(250,247,242,0.78)";
        ctx.font = "600 24px " + fontStack;
        ctx.fillText("“" + d.note.slice(0, 68) + (d.note.length > 68 ? "…" : "") + "”", 76, ny + 26);
      }
    }

    // Footer
    ctx.strokeStyle = "rgba(255,255,255,0.09)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(76, H - 108);
    ctx.lineTo(W - 76, H - 108);
    ctx.stroke();

    ctx.fillStyle = "rgba(250,247,242,0.56)";
    ctx.font = "600 22px " + fontStack;
    ctx.fillText("Pizza · Napoletana STG & Contemporanea", 76, H - 64);
    ctx.textAlign = "right";
    ctx.fillStyle = "#f59e0b";
    ctx.font = "700 22px " + fontStack;
    ctx.fillText(d.version, W - 76, H - 64);
    ctx.textAlign = "left";

    return { dataUrl: canvas.toDataURL("image/png"), fileName: d.fileName };
  }

  function calculateTegliaWeight(widthCm, depthCm, density) {
    var w = clamp(widthCm != null ? widthCm : 40, 15, 70);
    var d = clamp(depthCm != null ? depthCm : 30, 15, 70);
    var dens = clamp(density != null ? density : 0.65, 0.45, 0.9);
    return Math.round((w * d * dens) / 5) * 5;
  }

  function calculatePalaWeight(lengthCm, widthCm, density) {
    var l = clamp(lengthCm != null ? lengthCm : 35, 20, 65);
    var w = clamp(widthCm != null ? widthCm : 22, 14, 40);
    var dens = clamp(density != null ? density : 0.55, 0.4, 0.8);
    return Math.round((l * w * dens) / 5) * 5;
  }

  var TOPPING_NUTRITION = {
    base: { label: "Solo base (senza condimento)", kcal: 0, carbs: 0, protein: 0, fat: 0 },
    margherita: { label: "Margherita", kcal: 335, carbs: 8, protein: 19, fat: 25 },
    diavola: { label: "Diavola", kcal: 485, carbs: 8, protein: 28, fat: 38 },
    bufalina: { label: "Bufalina", kcal: 395, carbs: 8, protein: 18, fat: 32 },
    marinara: { label: "Marinara", kcal: 135, carbs: 9, protein: 2, fat: 11 },
    mortadella: { label: "Mortadella & Pistacchio", kcal: 640, carbs: 10, protein: 32, fat: 52 },
    salsiccia: { label: "Salsiccia & Friarielli", kcal: 560, carbs: 9, protein: 31, fat: 44 }
  };

  function calculatePizzaNutrition(dough, flourId, toppingId) {
    var d = dough || calculateDough({});
    var fl = FLOUR_CATALOG.find(function (x) { return x.id === flourId; });
    var balls = Math.max(1, Number(d.balls) || 1);
    var flourPerBall = d.flour / balls;
    var oilPerBall = (Number(d.oil) || 0) / balls;
    var isGf = !!(fl && fl.glutenFree);
    // Per 100g flour
    var fKcal = isGf ? 348 : 352;
    var fCarb = isGf ? 81.5 : 72.5;
    var fProt = fl ? (Number(fl.protein) || (isGf ? 1.5 : 12.5)) : 12.5;
    var fFat = isGf ? 0.9 : 1.1;

    var dKcal = (flourPerBall * fKcal / 100) + (oilPerBall * 9);
    var dCarb = flourPerBall * fCarb / 100;
    var dProt = flourPerBall * fProt / 100;
    var dFat = (flourPerBall * fFat / 100) + oilPerBall;

    var top = TOPPING_NUTRITION[toppingId] || TOPPING_NUTRITION.margherita;
    var topScale = clamp((Number(d.ballWeight) || 260) / 260, 0.6, 3.2);
    return {
      toppingId: TOPPING_NUTRITION[toppingId] ? toppingId : "margherita",
      toppingLabel: top.label,
      toppingScale: round2(topScale),
      perPizza: {
        kcal: Math.round(dKcal + top.kcal * topScale),
        carbs: Math.round(dCarb + top.carbs * topScale),
        protein: Math.round(dProt + top.protein * topScale),
        fat: Math.round(dFat + top.fat * topScale)
      },
      doughOnly: {
        kcal: Math.round(dKcal),
        carbs: Math.round(dCarb),
        protein: Math.round(dProt),
        fat: Math.round(dFat)
      }
    };
  }

  // Riscala un preset allo stesso totale (panetti x peso) dell'impasto attuale,
  // cosi' il confronto A vs B mostra solo le differenze di ricetta, non di dosi.
  function scalePresetToDough(preset, dough) {
    var base = Object.assign({}, preset || {});
    var d = dough || calculateDough({});
    base.balls = d.balls;
    base.ballWeight = d.ballWeight;
    return calculateDough(base);
  }

  function compareDoughs(doughA, doughB) {
    var a = doughA || calculateDough({});
    var b = doughB || calculateDough({});
    var diff = function (va, vb, dec) {
      var d = (Number(va) || 0) - (Number(vb) || 0);
      var m = Math.pow(10, dec || 0);
      return Math.round(d * m) / m;
    };
    return {
      hydration: diff(a.hydration, b.hydration, 1),
      flour: diff(a.flour, b.flour, 0),
      water: diff(a.water, b.water, 0),
      salt: diff(a.salt, b.salt, 1),
      oil: diff(a.oil, b.oil, 1),
      freshYeastG: diff(a.freshYeastG, b.freshYeastG, 2),
      totalHours: diff(a.totalHours, b.totalHours, 1),
      ballWeight: diff(a.ballWeight, b.ballWeight, 0),
      totalWeight: diff(a.totalWeight, b.totalWeight, 0)
    };
  }

  function getDoughWarnings(raw, style) {
    var p = raw || {};
    var isTeglia = style === "teglia";
    var w = {};
    if (Number(p.hydration) >= (isTeglia ? 85 : 75)) {
      w.hydration = isTeglia
        ? "Idratazione molto alta (≥85%): usa farina forte (W330+) e acqua molto fredda."
        : "Idratazione molto alta (≥75%): gestione delicata in stesura, serve farina forte (W320+).";
    }
    if (Number(p.saltPct) >= 3.1) {
      w.saltPct = "Sale sopra il 3,1%: impasto molto saporito e lievitazione leggermente rallentata.";
    }
    if (Number(p.ambientC) >= 27) {
      w.ambientC = "Ambiente caldo (≥27 °C): riduci i tempi a TA o usa acqua di frigo/ghiaccio.";
    }
    return w;
  }


  /**
   * Passaggi guidati con velocita' e tempi per planetaria (o impasto a mano),
   * calibrati su idratazione, grammi reali, tipo di lievito e presenza di olio.
   */
  function buildMixerSteps(dough, waterTemp, isMixer, yeastMode) {
    var d = dough || calculateDough({});
    var wt = waterTemp || calculateWaterTemp({ waterG: d.water, mixer: isMixer });
    var ym = yeastMode === "dry" ? "lsi" : (yeastMode === "fresh" ? "lbf" : (yeastMode || "lbf"));
    var yG = ym === "lsa" ? d.lsaYeastG : (ym === "lsi" ? d.lsiYeastG : d.freshYeastG);
    var yLbl = ym.toUpperCase();
    var highHydro = d.hydration >= 70;
    var firstWater = Math.round(d.water * (highHydro ? 0.72 : 0.82));
    var remWater = Math.max(0, d.water - firstWater);
    var steps = [];

    if (!isMixer) {
      steps.push({
        phase: "1 · Idratazione",
        speed: "A mano · 3 min",
        timerSec: 180,
        detail: "Sciogli " + yG + "g di " + yLbl + " in " + d.water + "g d'acqua (" + wt.waterC + " °C), aggiungi la farina (" + d.flour + "g) e mescola fino a massa grezza."
      });
      steps.push({
        phase: "2 · Riposo autolisi",
        speed: "Riposo · 15 min",
        timerSec: 900,
        detail: "Copri la ciotola e lascia riposare 15 min: il glutine si forma da solo e l'impasto si lavora con metà fatica."
      });
      steps.push({
        phase: "3 · Sale e incordatura",
        speed: "Sul banco · 8 min",
        timerSec: 480,
        detail: "Aggiungi " + d.salt + "g di sale" + (d.oil > 0 ? (" e infine " + d.oil + "g di olio") : "") + ", impasta fino a panetto liscio (chiusura ~" + wt.targetC + " °C)."
      });
      return steps;
    }

    if (ym === "lsa") {
      steps.push({
        phase: "0 · Attivazione LSA",
        speed: "Riposo · 10 min",
        timerSec: 600,
        detail: "Sciogli " + yG + "g di lievito secco attivo (LSA) in ~40g d'acqua tiepida (prelevati dal totale) per 10 min finché fa schiuma."
      });
    }

    steps.push({
      phase: "1 · Idratazione iniziale",
      speed: "Vel. 1 · 3 min",
      timerSec: 180,
      detail: "Metti in ciotola " + d.flour + "g di farina, " + firstWater + "g di acqua (" + wt.waterC + " °C" + (wt.iceG > 0 ? (", incl. " + wt.iceG + "g ghiaccio") : "") + ") e " + yG + "g di " + yLbl + ". Avvia con gancio (o foglia) a Vel. 1 finché non resta farina sul fondo."
    });

    steps.push({
      phase: "2 · Incordatura" + (highHydro ? " + acqua a filo" : ""),
      speed: highHydro ? "Vel. 2 · 6–8 min" : "Vel. 2 · 5 min",
      timerSec: highHydro ? 420 : 300,
      detail: highHydro
        ? ("Passa al gancio a Vel. 2. Quando l'impasto si aggrappa al gancio, versa i restanti " + remWater + "g di acqua fredda poco alla volta, aspettando che ogni dose venga assorbita.")
        : ("Porta il gancio a Vel. 2 per 5 min finché la massa si incorda bene e inizia a staccarsi dalle pareti della ciotola.")
    });

    steps.push({
      phase: "3 · Sale e chiusura",
      speed: "Vel. 2→3 · 3–4 min",
      timerSec: 210,
      detail: "Aggiungi " + d.salt + "g di sale" + (!highHydro && remWater > 0 ? (" con gli ultimi " + remWater + "g di acqua") : "") + " a Vel. 2 (2 min), poi Vel. 3 (1–2 min) fino a massa liscia ed elastica. Chiudi intorno a " + wt.targetC + " °C (mai oltre 26 °C)."
    });

    if (d.oil > 0) {
      steps.push({
        phase: "4 · Olio EVO a filo",
        speed: "Vel. 2 · 2 min",
        timerSec: 120,
        detail: "Versa i " + d.oil + "g di olio EVO a filo a Vel. 2 finché è completamente assorbito e l'impasto torna lucido e compatto."
      });
    }

    return steps;
  }


  var FLOUR_CATALOG = [
    { id: "caputo_fioreglut", name: "Caputo Fioreglut (Senza Glutine)", type: "GF", w: 240, protein: 1.0, glutenFree: true, minHydro: 76, recHydro: 80, maxHydro: 88, maxHours: 24, oilRec: 3, notes: "Senza glutine: idratazione consigliata 78–85% + 3% olio EVO. Nessuna incordatura o pieghe classiche: mescola bene e lascia riposare." },
    { id: "royalfibra_gf", name: "Royalfibra (Senza Glutine)", type: "GF", w: 240, protein: 3.5, glutenFree: true, minHydro: 74, recHydro: 78, maxHydro: 86, maxHours: 24, oilRec: 2.5, notes: "Senza glutine ad alto contenuto di fibre: idratazione consigliata 75–82% + 2,5% olio EVO. Ottima tenuta sia tonda che in teglia." },
    { id: "caputo_pizzeria", name: "Caputo Pizzeria (Blu)", type: "00", w: 270, protein: 12.5, maxHydro: 68, maxHours: 36 },
    { id: "caputo_cuoco", name: "Caputo Cuoco (Rossa)", type: "00", w: 310, protein: 13.0, maxHydro: 72, maxHours: 72 },
    { id: "caputo_nuvola", name: "Caputo Nuvola", type: "0", w: 275, protein: 12.5, maxHydro: 72, maxHours: 36 },
    { id: "caputo_nuvola_super", name: "Caputo Nuvola Super", type: "0", w: 330, protein: 13.5, maxHydro: 78, maxHours: 72 },
    { id: "petra_5037", name: "Petra 5037 Napoletana", type: "00", w: 280, protein: 12.8, maxHydro: 68, maxHours: 36 },
    { id: "petra_3", name: "Petra 3", type: "1", w: 310, protein: 13.5, maxHydro: 75, maxHours: 72 },
    { id: "petra_0102", name: "Petra 0102 HP", type: "1", w: 320, protein: 14.0, maxHydro: 78, maxHours: 72 },
    { id: "dg_napoletana", name: "Dallagiovanna LaNapoletana", type: "00", w: 300, protein: 13.0, maxHydro: 70, maxHours: 48 },
    { id: "dg_uniqua_blu", name: "Dallagiovanna Uniqua Blu", type: "1", w: 300, protein: 13.2, maxHydro: 75, maxHours: 48 },
    { id: "casillo_w320", name: "Molino Casillo W320", type: "00", w: 320, protein: 13.2, maxHydro: 74, maxHours: 72 }
  ];

  function checkFlourFit(flourId, dough) {
    var f = FLOUR_CATALOG.find(function (x) { return x.id === flourId; });
    if (!f || !dough) return null;
    var issues = [];
    if (f.minHydro && dough.hydration < f.minHydro) {
      issues.push("Idratazione " + dough.hydration + "% troppo bassa per " + f.name + " (consigliata " + f.minHydro + "–" + f.maxHydro + "%).");
    }
    if (dough.hydration > f.maxHydro) {
      issues.push("Idratazione " + dough.hydration + "% oltre il limite consigliato per " + f.name + " (max ~" + f.maxHydro + "%).");
    }
    if (dough.totalHours > f.maxHours) {
      issues.push("Maturazione " + dough.totalHours + "h lunga per " + f.name + " (ideale fino a " + f.maxHours + "h).");
    }
    return issues.length ? issues.join(" ") : null;
  }

  function encodeRecipeParams(st) {
    var s = st || {};
    var r = s.recipe || {};
    var style = s.style === "teglia" || s.style === "pala" ? s.style : "napoletana";
    var custom = !s.flour1Id || !FLOUR_CATALOG.some(function (x) { return x.id === s.flour1Id; });
    var f2Name = r.flour2Name || "Tipo 1";
    var f2W = r.flour2W != null ? r.flour2W : 260;
    var extended = style === "pala" || custom || f2Name !== "Tipo 1" || f2W !== 260 || (r.flour1Pct != null && r.flour1Pct < 100);
    var effective = calculateDough(r);
    var weight = style === "pala" ? calculatePalaWeight(s.palaL || 35, s.palaW || 22, s.palaDensity || 0.55) :
      (style === "teglia" ? calculateTegliaWeight(s.tegliaW || 40, s.tegliaD || 30, s.tegliaDensity || 0.65) : effective.ballWeight);
    var params = [
      "r=" + (extended ? "2" : "1"),
      "st=" + encodeURIComponent(style),
      "b=" + encodeURIComponent(effective.balls),
      "bw=" + encodeURIComponent(weight),
      "h=" + encodeURIComponent(effective.hydration),
      "sa=" + encodeURIComponent(effective.saltPct),
      "o=" + encodeURIComponent(effective.oilPct),
      "ta=" + encodeURIComponent(effective.taHours),
      "tc=" + encodeURIComponent(effective.tcHours),
      "ac=" + encodeURIComponent(effective.ambientC),
      "pt=" + encodeURIComponent(effective.preferment ? effective.preferment.type : "direct"),
      "pp=" + encodeURIComponent(effective.preferment ? effective.preferment.pct : 0),
      "fl=" + encodeURIComponent(custom ? "custom" : s.flour1Id),
      "fp=" + encodeURIComponent(effective.blend.f1Pct),
      "fw=" + encodeURIComponent(effective.blend.f1W),
      "ym=" + encodeURIComponent(["lbf", "lsa", "lsi"].indexOf(s.yeastMode) >= 0 ? s.yeastMode : "lbf")
    ];
    if (custom) params.push("fn=" + encodeURIComponent(r.flour1Name || "Tipo 00"));
    if (extended) {
      params.push("f2n=" + encodeURIComponent(f2Name));
      params.push("f2w=" + encodeURIComponent(effective.blend.f2W));
    }
    if (style === "teglia") {
      params.push("tw=" + encodeURIComponent(s.tegliaW || 40));
      params.push("td=" + encodeURIComponent(s.tegliaD || 30));
      params.push("tn=" + encodeURIComponent(s.tegliaDensity || 0.65));
    }
    if (style === "pala") {
      params.push("pl=" + encodeURIComponent(s.palaL || 35));
      params.push("pw=" + encodeURIComponent(s.palaW || 22));
      params.push("pn=" + encodeURIComponent(s.palaDensity || 0.55));
    }
    return "?" + params.join("&");
  }

  function decodeRecipeParams(searchStr) {
    var q = String(searchStr || "").replace(/^\?/, "");
    if (!q) return { found: false, patch: null };
    var map = Object.create(null);
    var parts = q.split("&");
    try {
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].split("=");
        if (kv.length < 2) continue;
        var k = decodeURIComponent(kv[0].replace(/\+/g, " "));
        if (Object.prototype.hasOwnProperty.call(map, k)) return { found: false, patch: null };
        map[k] = decodeURIComponent(kv.slice(1).join("=").replace(/\+/g, " "));
      }
    } catch (e) { return { found: false, patch: null }; }
    var extended = map.r === "2";
    if (!extended && map.r !== "1") return { found: false, patch: null };
    if (!extended && map.st === "pala") return { found: false, patch: null };
    var num = function (k, fallback) {
      var v = map[k] == null || !map[k].trim() ? NaN : Number(map[k]);
      return isFinite(v) ? v : fallback;
    };
    var style = map.st === "teglia" || map.st === "pala" ? map.st : "napoletana";
    var flourId = map.fl || "custom";
    var flObj = FLOUR_CATALOG.find(function (x) { return x.id === flourId; });
    var validName = function (k) {
      var name = (map[k] || "").trim();
      return name && name.length <= 121 && !/[\x00-\x1f\x7f-\x9f]/.test(name) ? name : null;
    };
    var exactNumber = function (k, min, max, decimals) {
      if (!/^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/.test(map[k] || "")) return false;
      var v = num(k, NaN), factor = decimals === 2 ? 100 : (decimals === 1 ? 10 : 1);
      return isFinite(v) && v >= min && v <= max && (decimals === -1 || Math.abs(v * factor - Math.round(v * factor)) < 0.000001);
    };
    if (extended && (["napoletana", "teglia", "pala"].indexOf(map.st) < 0 ||
        (!flObj && (map.fl !== "custom" || !validName("fn"))) || !validName("f2n") ||
        !exactNumber("b", 1, 30) || !exactNumber("bw", 1, style === "napoletana" ? 1500 : 4000) ||
        (style === "napoletana" && num("bw", 0) < 160) || !exactNumber("h", 50, 95, -1) ||
        !exactNumber("sa", 1.5, 4, -1) || !exactNumber("o", 0, 8, -1) || !exactNumber("ta", 1, 48, -1) ||
        !exactNumber("tc", 0, 96, -1) || !exactNumber("ac", 14, 34, 1) ||
        ["direct", "biga", "poolish"].indexOf(map.pt) < 0 || !exactNumber("pp", map.pt === "direct" ? 0 : 20, map.pt === "direct" ? 0 : 100, -1) ||
        ["lbf", "lsa", "lsi"].indexOf(map.ym) < 0 || !exactNumber("fw", 160, 420) ||
        !exactNumber("f2w", 160, 420) || !exactNumber("fp", 10, 100))) return { found: false, patch: null };
    if (style === "pala" && (!exactNumber("pl", 22, 60) || !exactNumber("pw", 15, 38) ||
        !exactNumber("pn", 0.4, 0.8, 2))) return { found: false, patch: null };
    if (extended && style === "teglia" && (!exactNumber("tw", 18, 60) || !exactNumber("td", 18, 60) ||
        !exactNumber("tn", 0.45, 0.9, 2))) return { found: false, patch: null };
    var recipe = {
      balls: Math.round(clamp(num("b", 4), 1, 30)),
      ballWeight: Math.round(clamp(num("bw", 265), 160, 1500)),
      hydration: clamp(num("h", 65), 50, 95),
      saltPct: extended ? num("sa", 2.8) : round1(clamp(num("sa", 2.8), 1.5, 4.0)),
      oilPct: extended ? num("o", 0) : round1(clamp(num("o", 0), 0, 8)),
      taHours: clamp(num("ta", 6), 1, 48),
      tcHours: clamp(num("tc", 18), 0, 96),
      ambientC: round1(clamp(num("ac", 21), 14, 34)),
      prefType: (map.pt === "biga" || map.pt === "poolish") ? map.pt : "direct",
      prefPct: clamp(num("pp", 0), 0, 100),
      flour1Pct: Math.round(clamp(num("fp", 100), 10, 100)),
      flour1W: Math.round(clamp(num("fw", flObj ? flObj.w : 280), 160, 420)),
      flour1Name: flObj ? flObj.name : (validName("fn") || "Tipo 00"),
      flour2Name: validName("f2n") || "Tipo 1",
      flour2W: Math.round(clamp(num("f2w", 260), 160, 420))
    };
    var patch = {
      style: style,
      flour1Id: flourId,
      yeastMode: (map.ym === "lsa" || map.ym === "lsi") ? map.ym : "lbf",
      recipe: recipe
    };
    if (style === "teglia") {
      patch.tegliaW = Math.round(clamp(num("tw", 40), 18, 60));
      patch.tegliaD = Math.round(clamp(num("td", 30), 18, 60));
      patch.tegliaDensity = round2(clamp(num("tn", 0.65), 0.45, 0.9));
      patch.recipe.ballWeight = calculateTegliaWeight(patch.tegliaW, patch.tegliaD, patch.tegliaDensity);
    }
    if (style === "pala") {
      patch.palaL = Number(map.pl);
      patch.palaW = Number(map.pw);
      patch.palaDensity = Number(map.pn);
      patch.recipe.ballWeight = calculatePalaWeight(patch.palaL, patch.palaW, patch.palaDensity);
    }
    if (extended && num("bw", -1) !== patch.recipe.ballWeight) return { found: false, patch: null };
    var legacyDefaults = !extended && ((!flObj && !validName("fn")) ||
      (recipe.flour1Pct < 100 && (!validName("f2n") || !exactNumber("f2w", 160, 420))));
    return { found: true, patch: patch, legacyDefaults: legacyDefaults };
  }

  function filterDiaryEntries(entries, query) {
    var list = Array.isArray(entries) ? entries : [];
    var q = String(query || "").trim().toLowerCase();
    if (!q) return list;
    return list.filter(function (item) {
      if (!item) return false;
      var hay = [item.title, item.flourLabel, item.note, item.dateLabel, String(item.hydration || "") + "%"].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  /**
   * Salva-impasto al volo: se scappa acqua, farina o sale in eccesso,
   * calcola i grammi esatti degli altri ingredienti da aggiungere per tornare alle % originali.
   */
  function calculateDoughRescue(dough, overType, overGrams) {
    var d = dough || calculateDough({});
    var g = clamp(overGrams, 0, 2000);
    if (g <= 0) return { addFlour: 0, addWater: 0, addSalt: 0, newTotal: d.totalWeight, summary: "Inserisci i grammi in eccesso." };
    var h = d.hydration / 100;
    var s = d.saltPct / 100;
    var addFlour = 0, addWater = 0, addSalt = 0;
    if (overType === "water") {
      addFlour = Math.round(g / h);
      addSalt = round1(addFlour * s);
    } else if (overType === "flour") {
      addWater = Math.round(g * h);
      addSalt = round1(g * s);
    } else if (overType === "salt") {
      addFlour = Math.round(g / s);
      addWater = Math.round(addFlour * h);
    }
    var newTotal = Math.round(d.totalWeight + g + addFlour + addWater + addSalt);
    var parts = [];
    if (addFlour > 0) parts.push("+" + addFlour + " g farina");
    if (addWater > 0) parts.push("+" + addWater + " g acqua");
    if (addSalt > 0) parts.push("+" + addSalt + " g sale");
    return {
      addFlour: addFlour,
      addWater: addWater,
      addSalt: addSalt,
      newTotal: newTotal,
      summary: "Aggiungi " + parts.join(", ") + " → nuovo peso totale " + newTotal + " g."
    };
  }

  return {
    PRESETS: PRESETS,
    FLOUR_CATALOG: FLOUR_CATALOG,
    checkFlourFit: checkFlourFit,
    encodeRecipeParams: encodeRecipeParams,
    decodeRecipeParams: decodeRecipeParams,
    filterDiaryEntries: filterDiaryEntries,
    calculateDoughRescue: calculateDoughRescue,
    buildMixerSteps: buildMixerSteps,
    TOPPING_PRESETS: TOPPING_PRESETS,
    calculateDough: calculateDough,
    calculateTegliaWeight: calculateTegliaWeight,
    calculatePalaWeight: calculatePalaWeight,
    TOPPING_NUTRITION: TOPPING_NUTRITION,
    calculatePizzaNutrition: calculatePizzaNutrition,
    compareDoughs: compareDoughs,
    scalePresetToDough: scalePresetToDough,
    getDoughWarnings: getDoughWarnings,
    calculateWaterTemp: calculateWaterTemp,
    buildTimeline: buildTimeline,
    calculateShoppingList: calculateShoppingList,
    preparePizzaShareCardData: preparePizzaShareCardData,
    renderPizzaShareCardDataUrl: renderPizzaShareCardDataUrl
  };
}));
