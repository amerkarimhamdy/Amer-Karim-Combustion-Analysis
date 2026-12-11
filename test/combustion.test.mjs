import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const C = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("a formula is read into C, H and O", () => {
  assert.deepEqual(C.counts("CH4"), { C: 1, H: 4 });
  assert.deepEqual(C.counts("C2H6"), { C: 2, H: 6 });
  assert.deepEqual(C.counts("C2H5OH"), { C: 2, H: 6, O: 1 });
  assert.deepEqual(C.counts("c3h8"), { C: 3, H: 8 }, "lower case is fine");
  assert.throws(() => C.counts("C2H6S"), /C و H و O/);
  assert.throws(() => C.counts("H2"), /كربون/);
});

test("the molar masses of the fuels on the course", () => {
  close(C.molarMass("CH4"), 16, 1e-12, "methane");
  close(C.molarMass("C2H6"), 30, 1e-12, "ethane");
  close(C.molarMass("C3H8"), 44, 1e-12, "propane");
  close(C.molarMass("C2H5OH"), 46, 1e-12, "ethanol");
});

test("the balanced combustion equation falls out of the formula", () => {
  const methane = C.stoichiometry("CH4");
  close(methane.o2, 2, 1e-12, "one carbon needs one oxygen, four hydrogens need one more");
  close(methane.co2, 1, 1e-12, "one carbon dioxide");
  close(methane.water, 2, 1e-12, "two waters");
  const ethane = C.stoichiometry("C2H6");
  close(ethane.o2, 3.5, 1e-12, "ethane needs three and a half");
  close(C.stoichiometry("C3H8").o2, 5, 1e-12, "propane needs five");
  close(C.stoichiometry("C2H5OH").o2, 3, 1e-12, "ethanol brings its own oxygen, so it needs less");
});

test("burning a known mass gives the products in moles and grams", () => {
  const b = C.burn("CH4", 16);
  close(b.molesFuel, 1, 1e-12, "16 g of methane is one mole");
  close(b.oxygenMoles, 2, 1e-12, "two moles of oxygen");
  close(b.co2Mass, 44, 1e-12, "44 g of carbon dioxide");
  close(b.waterMass, 36, 1e-12, "36 g of water");
  close(b.massIn, b.massOut, 1e-9, "the mass going in equals the mass coming out");
  assert.throws(() => C.burn("CH4", 0), /أكبر من صفر/);
});

test("the mass balance holds for every fuel tested", () => {
  ["CH4", "C2H6", "C3H8", "C4H10", "C2H5OH"].forEach(function (f) {
    const b = C.burn(f, 100);
    close(b.massIn, b.massOut, 1e-9, `mass balance for ${f}`);
  });
});

test("the air a burn needs at STP, with air taken as 21 % oxygen", () => {
  const a = C.airNeeded("CH4", 16);
  close(a.oxygenLitres, 2 * 22.414, 1e-9, "two moles of oxygen at STP");
  close(a.airLitres, 2 * 22.414 / 0.21, 1e-9, "and the air that carries it");
});

test("fuels ranked by the heat they give per gram", () => {
  const ranked = C.compareFuels([
    { formula: "CH4", heatPerMole: 890 },
    { formula: "C3H8", heatPerMole: 2220 }
  ]);
  assert.equal(ranked[0].formula, "CH4", "methane gives more heat per gram than propane");
  close(ranked[0].heatPerGram, 890 / 16, 1e-9, "methane per gram");
  close(ranked[1].heatPerGram, 2220 / 44, 1e-9, "propane per gram");
  assert.throws(() => C.compareFuels([]), /وقود واحد/);
});