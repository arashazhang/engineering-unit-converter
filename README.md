# Engineering Unit Converter

**Free, offline unit converter and quick-check calculators for mechanical engineering, FEA and additive manufacturing.**

[![Tests](https://github.com/arashazhang/engineering-unit-converter/actions/workflows/ci.yml/badge.svg)](https://github.com/arashazhang/engineering-unit-converter/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

**Open the app:** https://arashazhang.github.io/engineering-unit-converter/

![Engineering Unit Converter showing a stress conversion from MPa to ksi](docs/screenshot.jpg)

Built by [Arash Azhang](https://arashazhang.com), mechanical and manufacturing engineer specialising in wire arc additive manufacturing (WAAM), finite element analysis (FEA) and residual stress.

## Why this exists

Unit errors are among the most common and costly mistakes in engineering calculations and simulation. Typical examples:

- a specific heat entered as 460 instead of 4.6e8 in an mm-t-s Abaqus model;
- a fracture toughness in ksi·√in read as MPa·√m;
- an arc heat input reported without the process thermal efficiency;
- a 10 °C temperature rise converted as if it were a temperature reading.

This tool puts the conversions, the AM and welding formulas and the checks that catch those errors in one place. It runs in the browser, needs no account, sends no data anywhere and works offline.

## Features

### 1. Converter: 39 quantities, 247 units

| Group | Quantities |
|---|---|
| Mechanical | Length, area, volume, mass, density, force, pressure and stress, torque, energy, power, velocity, rotational speed, acceleration, angle, frequency, strain, stiffness, second moment of area, section modulus, fracture toughness and stress intensity, dynamic and kinematic viscosity |
| Thermal | Temperature (absolute), temperature difference, thermal conductivity, specific heat, film coefficient, thermal expansion, thermal diffusivity, heating and cooling rate |
| Additive manufacturing and welding | Linear energy and heat input, areal and volumetric energy density, power density and irradiance, scan, travel and wire feed speed, deposition rate, build rate, gas flow rate, layer thickness and particle size |

Each quantity carries a short engineering note, for example typical values or the trap to avoid. Search works on unit symbols, so typing `ksi`, `cfh` or `J/mm` jumps to the right quantity.

### 2. AM and welding calculators

| Calculator | Formula |
|---|---|
| LPBF energy density | E<sub>V</sub> = P / (v · h · t), plus areal and linear energy and theoretical melt rate |
| Arc heat input | Q = k · U · I / v with BS EN 1011-1 thermal efficiency factors |
| Wire deposition rate (WAAM, wire DED) | ṁ = ρ · (π d² / 4) · WFS · η, plus WFS/TS ratio and bead area |
| Build time | t = V / rate · (1 + overhead) |
| Thermal strain and restrained stress | ε = α · ΔT, σ = E · α · ΔT |
| Axial stress and reserve factor | σ = F / A, RF = σ<sub>y</sub> / σ |
| Shaft power | P = T · 2πn / 60 |

A material selector fills density, modulus, expansion and yield strength with indicative values for S355, 316L, Ti-6Al-4V, alloy 718, AlSi10Mg, Invar 36 and copper.

### 3. FEA consistent unit systems

Converts any SI input to the SI, mm-t-s, mm-kg-ms and in-lbf-s systems. The factors are derived from the dimensions of each quantity (length, mass and time exponents) rather than typed in, so they cannot drift. A reference table shows steel properties in every system.

### 4. Review checklist

36 essential points to check before signing off a calculation, an FEA model or an AM parameter set, in five sections: units, FEA inputs, AM parameters, strength and fatigue, and sense checks. Tick items as you work and print the list. Also available as [docs/REVIEW-CHECKLIST.md](docs/REVIEW-CHECKLIST.md).

## Download and use

Choose whichever suits you. All three work offline once loaded.

1. **Install as an app (recommended).** Open the [web app](https://arashazhang.github.io/engineering-unit-converter/) in Chrome or Edge on Windows, macOS, Linux or Android and click **Install app** (or the install icon in the address bar). On iPhone or iPad, open it in Safari, tap Share, then **Add to Home Screen**. It then opens in its own window and works without internet.
2. **Single file.** Download [engineering-unit-converter.html](https://arashazhang.github.io/engineering-unit-converter/engineering-unit-converter.html) (right-click, Save link as) and double-click it. Everything is inside that one file.
3. **Full source.** Click **Code → Download ZIP** on this page, or clone the repository, and open `index.html`.

## Accuracy and testing

- Exact definitions are used wherever they exist: 1 in = 25.4 mm, 1 lb = 0.45359237 kg, standard gravity 9.80665 m/s², 1 BTU (IT) = 1055.05585262 J.
- Every unit of every quantity is round-trip tested against every other unit.
- Key factors are tested against published values (NIST SP 811 and the standards named in the app).
- Tests run automatically on every change through GitHub Actions.

```bash
npm test                         # run the test suite (Node 18 or later, no dependencies)
node tools/build-single-file.js  # build dist/engineering-unit-converter.html
npm start                        # serve locally at http://localhost:8080
```

## Project structure

```
index.html                 App shell
css/style.css              Styles (light and dark themes)
js/units.js                Unit data, conversion engine, FEA unit systems
js/calculators.js          AM, welding and structural calculators
js/review.js               Review checklist content
js/app.js                  User interface
sw.js, manifest.webmanifest  Offline support and installation
tests/units.test.js        Automated tests
tools/build-single-file.js Builds the one-file edition
```

## Limitations

- Calculators are for quick checks and education. They do not replace a qualified welding procedure, a validated simulation or the governing design standard.
- Material properties are indicative room-temperature values. AM properties depend on process, build direction and heat treatment: use certified data for design.
- Hardness scales are not included because conversions between them are empirical (ASTM E140) rather than unit conversions.

## Contributing

Found a wrong factor or want a unit added? Please [open an issue](https://github.com/arashazhang/engineering-unit-converter/issues) with the unit, the expected value and its source.

## About the author

**Arash Azhang** is a mechanical and manufacturing engineer with more than 12 years of experience across aerospace, biomedical devices and advanced manufacturing. He holds an MSc in Metal Additive Manufacturing from Cranfield University (Distinction and Course Director's Prize), with a thesis on thermo-mechanical FEA of Invar-copper bi-material WAAM within the EU MULTI-FUN project. His work centres on predicting, measuring and controlling the residual stress and distortion that limit metal AM parts in service.

- Website: [arashazhang.com](https://arashazhang.com)
- LinkedIn: [arash-azhang](https://www.linkedin.com/in/arash-azhang)
- More tools: [my-engineering-tools](https://github.com/arashazhang/my-engineering-tools) (BS 7910 fracture and fatigue assessment)

## Licence

MIT. See [LICENSE](LICENSE).
