# Amer Karim - Combustion Analysis

Burning a fuel, as a working page: the balanced equation that falls out of the fuel formula, the oxygen
it needs, the carbon dioxide and water it gives in moles and in grams, the mass balance that has to close,
the air the burn needs at STP, and which of two fuels gives more heat per gram.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The balanced equation** for `CxHyOz + (x + y/4 - z/2) O2 -> x CO2 + (y/2) H2O`, printed with the
  coefficients filled in. Ethanol brings its own oxygen, so it needs less air than ethane, and the tool
  shows that rather than hiding it.
- **A burn of a known mass**: moles and grams of oxygen, carbon dioxide and water, with the mass going in
  shown next to the mass coming out so the balance is visible.
- **Air at STP**: the oxygen volume at 22.414 L a mole, and the air that carries it at 21 % oxygen.
- **Two fuels compared** by the heat they give per gram, from their heat per mole and their molar mass.
- Refusals: a formula with an element the tool does not handle, a fuel with no carbon, a fuel that needs no
  oxygen and a zero mass all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the formula reader, the stoichiometry and every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/combustion.test.mjs` - the suite.

## License

MIT, Amer Karim.