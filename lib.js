// Amer Karim Combustion Analysis - burning a fuel: the oxygen it needs and the CO2 and water it gives (no DOM)
(function (root) {
  'use strict';
  var M = { C: 12, H: 1, O: 16 };
  var CO2_M = 44, H2O_M = 18, O2_M = 32;

  function counts(formula) {
    var text = String(formula || '').replace(/\s+/g, '').toUpperCase();
    if (!text) throw new Error('اكتب صيغة الوقود');
    var out = {}, i = 0;
    while (i < text.length) {
      var sym = text[i];
      if (!M[sym]) throw new Error('الأداة دي للهيدروكربونات والكحولات: C و H و O بس، ولقيت ' + sym);
      i++;
      var start = i;
      while (i < text.length && /[0-9]/.test(text[i])) i++;
      var n = start === i ? 1 : Number(text.slice(start, i));
      if (!(n > 0)) throw new Error('العدد في الصيغة لازم يكون أكبر من صفر');
      out[sym] = (out[sym] || 0) + n;
    }
    if (!out.C) throw new Error('الوقود لازم يحتوي كربون');
    return out;
  }

  function molarMass(formula) {
    var c = counts(formula);
    return Object.keys(c).reduce(function (s, k) { return s + M[k] * c[k]; }, 0);
  }

  // CxHyOz + (x + y/4 - z/2) O2 -> x CO2 + (y/2) H2O
  function stoichiometry(formula) {
    var c = counts(formula);
    var x = c.C, y = c.H || 0, z = c.O || 0;
    var o2 = x + y / 4 - z / 2;
    if (!(o2 > 0)) throw new Error('الصيغة دي مش محتاجة أكسجين للاحتراق');
    return { C: x, H: y, O: z, o2: o2, co2: x, water: y / 2, molarMass: molarMass(formula) };
  }

  // For a mass of fuel: what the burn needs and what it gives, in moles and in grams
  function burn(formula, massG) {
    var s = stoichiometry(formula);
    var n = Number(massG);
    if (!isFinite(n) || n <= 0) throw new Error('كتلة الوقود لازم تكون أكبر من صفر');
    var molesFuel = n / s.molarMass;
    return {
      molesFuel: molesFuel,
      oxygenMoles: molesFuel * s.o2,
      oxygenMass: molesFuel * s.o2 * O2_M,
      co2Moles: molesFuel * s.co2,
      co2Mass: molesFuel * s.co2 * CO2_M,
      waterMoles: molesFuel * s.water,
      waterMass: molesFuel * s.water * H2O_M,
      // the mass check the exam asks for: fuel plus oxygen equals the products
      massIn: n + molesFuel * s.o2 * O2_M,
      massOut: molesFuel * s.co2 * CO2_M + molesFuel * s.water * H2O_M
    };
  }

  // The volume of oxygen and of air the burn needs at STP, with air taken as 21 % oxygen
  function airNeeded(formula, massG) {
    var b = burn(formula, massG);
    var oxygenLitres = b.oxygenMoles * 22.414;
    return { oxygenLitres: oxygenLitres, airLitres: oxygenLitres / 0.21 };
  }

  // Which fuel gives more heat per gram, from the two heats of combustion the course gives
  function compareFuels(list) {
    if (!Array.isArray(list) || !list.length) throw new Error('لازم تدخل وقود واحد على الأقل');
    return list.map(function (f) {
      var mm = molarMass(f.formula);
      var perGram = Number(f.heatPerMole) / mm;
      if (!isFinite(perGram)) throw new Error('حرارة الاحتراق مش رقم');
      return { formula: String(f.formula).toUpperCase(), molarMass: mm, heatPerGram: perGram };
    }).sort(function (a, b) { return b.heatPerGram - a.heatPerGram; });
  }

  var api = {
    M: M,
    counts: counts,
    molarMass: molarMass,
    stoichiometry: stoichiometry,
    burn: burn,
    airNeeded: airNeeded,
    compareFuels: compareFuels
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Combustion = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);