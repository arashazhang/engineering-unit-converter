# Engineering review checklist

Essential points to review before you sign off a calculation, an FEA model or an AM build parameter set. The same list is in the app under **Review checklist**, where you can tick items and print it.

Author: Arash Azhang, mechanical and manufacturing engineer (WAAM, FEA, residual stress).

## 1. Units and dimensions

- [ ] **Every equation is dimensionally consistent.** Write the units next to each term. If both sides do not reduce to the same unit, the equation or an input is wrong.
- [ ] **MPa and N/mm² are used as equals; GPa is not mixed with MPa.** Young's modulus of steel is 210 GPa = 210 000 MPa. A modulus entered as 210 in an MPa model makes the part 1000 times too soft.
- [ ] **Pound mass (lb) is not confused with pound force (lbf), or kg with kgf.** 1 kgf = 9.80665 N. Old drawings and machine plates often give loads in kgf or "tonnes".
- [ ] **Absolute temperatures and temperature differences are converted differently.** A reading of 20 °C is 68 °F, but a rise of 20 °C is a rise of 36 °F. Thermal strain uses the difference.
- [ ] **Gauge and absolute pressures are stated.** bar(g) and bar(a) differ by about 1.013 bar. Vacuum chambers and gas cylinders are common places for this error.
- [ ] **Angles are in radians where the formula or software requires it.** Spreadsheet SIN() and COS() take radians. Rotational power needs rad/s, not rpm.
- [ ] **Fracture toughness units match the stress intensity units, and Paris law constants are converted with them.** 1 ksi·√in = 1.0988 MPa·√m. The Paris constant C depends on both the K unit and the crack length unit; converting K without C gives wrong lives.
- [ ] **Number of significant figures matches the input accuracy.** Reporting 6 figures from a toughness value known to ±15 % suggests precision that does not exist.

## 2. FEA model inputs

- [ ] **One consistent unit system is used throughout the model.** In mm-t-s: density in t/mm³ (steel 7.85e-9), stress in MPa, energy in mJ, gravity 9810 mm/s².
- [ ] **Thermal properties are converted into the same system.** In mm-t-s: specific heat ×10⁶ (460 J/(kg·K) → 4.6e8), conductivity unchanged numerically (50 W/(m·K) → 50 mW/(mm·K)), film coefficient ×10⁻³.
- [ ] **Temperature-dependent properties cover the full temperature range of the analysis.** For welding and AM this means up to and beyond the melting point. Most solvers hold the last value constant beyond the table, which hides missing data.
- [ ] **Total model mass and reaction forces are checked against a hand calculation.** Compare solver mass with volume × density, and reaction forces with the applied loads. A mismatch exposes density, unit and boundary condition errors.
- [ ] **Mesh convergence is shown for the result you report.** Refine until the quantity of interest changes by less than a stated amount, for example 5 %. Peak stresses at sharp corners do not converge.
- [ ] **Boundary conditions represent the real support without over-constraint.** Fully fixed faces add artificial stiffness and stress concentrations. Check reactions for physically sensible values.
- [ ] **Heat source energy is checked against the input power.** Integrate the body heat flux of a Goldak or Gaussian source over its volume. It should equal η·U·I or the absorbed laser power.
- [ ] **Results are validated against measurement or a benchmark.** Thermocouple histories, distortion scans or residual stress measurements (contour, hole drilling, neutron or X-ray diffraction).

## 3. Additive manufacturing parameters

- [ ] **Energy density definition is stated with the value.** Linear (J/mm), areal (J/mm²) and volumetric (J/mm³) energy density are different quantities. VED is a screening parameter, not a quality guarantee.
- [ ] **Arc heat input includes the thermal efficiency of the process.** BS EN 1011-1 factors: 0.8 for MIG/MAG and CMT, 0.6 for TIG and plasma. For pulsed and CMT processes use instantaneous power (average of U·I), not average U × average I.
- [ ] **Wire feed speed and travel speed units are confirmed from the controller.** Robot controllers may use mm/s, the power source m/min. The WFS/TS ratio controls bead size.
- [ ] **Interpass temperature or dwell time is specified and recorded.** Heat accumulation changes bead geometry, microstructure and distortion as the build grows.
- [ ] **Shielding gas type and flow rate units are stated.** L/min and CFH are both common; 15 L/min is about 32 CFH. Trailing shields for titanium need oxygen monitoring.
- [ ] **Deposition rate and build time account for real arc-on time.** Dwell, cooling and path changes often double or triple the arc-on time.
- [ ] **Material properties used are for the AM condition, not wrought.** As-built properties depend on build direction and heat treatment. Anisotropy is common, particularly in fatigue.
- [ ] **Powder or wire batch, and its chemistry certificate, are traceable.** Oxygen and nitrogen pickup in reused powder and titanium wire changes ductility and toughness.

## 4. Strength, fatigue and fracture checks

- [ ] **The governing standard and its edition are named.** For example BS 7910, BS EN 1993, ASME VIII. Formulas and factors change between editions.
- [ ] **Primary and secondary stresses are separated.** Residual and thermal stresses are secondary in BS 7910: they contribute to Kr but not to Lr.
- [ ] **Stress range, mean stress and R ratio are defined for fatigue.** Welded and AM details are often treated as having high tensile residual stress, so the full range is used.
- [ ] **Stress concentrations and surface condition are included.** As-built AM surfaces have roughness and notches that greatly reduce fatigue strength compared with machined surfaces.
- [ ] **Material data come from a traceable source at the right temperature.** Room-temperature values are not valid for elevated service or cryogenic conditions.
- [ ] **The reserve factor or safety factor and its basis are stated.** Say whether it is on load, stress or life, and which partial factors are included.

## 5. Sense checks before sign-off

- [ ] **Order of magnitude is checked against a hand calculation or known case.** Steel at yield is about 0.17 % strain; WAAM steel deposition is about 1 to 4 kg/h; LPBF VED is often 40 to 120 J/mm³, depending on alloy.
- [ ] **Inputs, assumptions and their sources are listed.** A reviewer should be able to repeat the calculation from the report alone.
- [ ] **Sensitivity to the most uncertain input is checked.** Vary toughness, residual stress, efficiency or heat transfer coefficient within their likely range and report the effect.
- [ ] **Conversions are traceable.** Note the conversion factor used, for example "1 ksi = 6.895 MPa", so the reviewer can check it.
- [ ] **The result answers the question that was asked.** Report the value, the acceptance criterion and the margin in one sentence.
- [ ] **An independent reviewer has checked the work.** A second engineer catches the errors the author no longer sees.
