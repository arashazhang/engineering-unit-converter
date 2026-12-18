/*
 * Engineering Unit Converter: review checklist content.
 * Author: Arash Azhang (https://arashazhang.com)
 * Licence: MIT
 *
 * Practical points to check before an engineering evaluation is signed off.
 * Each item: t = the check, w = why it matters or how to check it.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.EUCReview = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  return [
    {
      id: 'units',
      title: '1. Units and dimensions',
      items: [
        { t: 'Every equation is dimensionally consistent.', w: 'Write the units next to each term. If both sides do not reduce to the same unit, the equation or an input is wrong.' },
        { t: 'MPa and N/mm² are used as equals; GPa is not mixed with MPa.', w: 'Young\'s modulus of steel is 210 GPa = 210 000 MPa. A modulus entered as 210 in an MPa model makes the part 1000 times too soft.' },
        { t: 'Pound mass (lb) is not confused with pound force (lbf), or kg with kgf.', w: '1 kgf = 9.80665 N. Old drawings and machine plates often give loads in kgf or "tonnes".' },
        { t: 'Absolute temperatures and temperature differences are converted differently.', w: 'A reading of 20 °C is 68 °F, but a rise of 20 °C is a rise of 36 °F. Thermal strain uses the difference.' },
        { t: 'Gauge and absolute pressures are stated.', w: 'bar(g) and bar(a) differ by about 1.013 bar. Vacuum chambers and gas cylinders are common places for this error.' },
        { t: 'Angles are in radians where the formula or software requires it.', w: 'Spreadsheet SIN() and COS() take radians. Rotational power needs rad/s, not rpm.' },
        { t: 'Fracture toughness units match the stress intensity units, and Paris law constants are converted with them.', w: '1 ksi·√in = 1.0988 MPa·√m. The Paris constant C depends on both the K unit and the crack length unit; converting K without C gives wrong lives.' },
        { t: 'Number of significant figures matches the input accuracy.', w: 'Reporting 6 figures from a toughness value known to ±15 % suggests precision that does not exist.' }
      ]
    },
    {
      id: 'fea',
      title: '2. FEA model inputs',
      items: [
        { t: 'One consistent unit system is used throughout the model.', w: 'In mm-t-s: density in t/mm³ (steel 7.85e-9), stress in MPa, energy in mJ, gravity 9810 mm/s².' },
        { t: 'Thermal properties are converted into the same system.', w: 'In mm-t-s: specific heat ×10⁶ (460 J/(kg·K) → 4.6e8), conductivity unchanged numerically (50 W/(m·K) → 50 mW/(mm·K)), film coefficient ×10⁻³.' },
        { t: 'Temperature-dependent properties cover the full temperature range of the analysis.', w: 'For welding and AM this means up to and beyond the melting point. Most solvers hold the last value constant beyond the table, which hides missing data.' },
        { t: 'Total model mass and reaction forces are checked against a hand calculation.', w: 'Compare solver mass with volume × density, and reaction forces with the applied loads. A mismatch exposes density, unit and boundary condition errors.' },
        { t: 'Mesh convergence is shown for the result you report.', w: 'Refine until the quantity of interest changes by less than a stated amount, for example 5 %. Peak stresses at sharp corners do not converge.' },
        { t: 'Boundary conditions represent the real support without over-constraint.', w: 'Fully fixed faces add artificial stiffness and stress concentrations. Check reactions for physically sensible values.' },
        { t: 'Heat source energy is checked against the input power.', w: 'Integrate the body heat flux of a Goldak or Gaussian source over its volume. It should equal η·U·I or the absorbed laser power.' },
        { t: 'Results are validated against measurement or a benchmark.', w: 'Thermocouple histories, distortion scans or residual stress measurements (contour, hole drilling, neutron or X-ray diffraction).' }
      ]
    },
    {
      id: 'am',
      title: '3. Additive manufacturing parameters',
      items: [
        { t: 'Energy density definition is stated with the value.', w: 'Linear (J/mm), areal (J/mm²) and volumetric (J/mm³) energy density are different quantities. VED is a screening parameter, not a quality guarantee.' },
        { t: 'Arc heat input includes the thermal efficiency of the process.', w: 'BS EN 1011-1 factors: 0.8 for MIG/MAG and CMT, 0.6 for TIG and plasma. For pulsed and CMT processes use instantaneous power (average of U·I), not average U × average I.' },
        { t: 'Wire feed speed and travel speed units are confirmed from the controller.', w: 'Robot controllers may use mm/s, the power source m/min. The WFS/TS ratio controls bead size.' },
        { t: 'Interpass temperature or dwell time is specified and recorded.', w: 'Heat accumulation changes bead geometry, microstructure and distortion as the build grows.' },
        { t: 'Shielding gas type and flow rate units are stated.', w: 'L/min and CFH are both common; 15 L/min is about 32 CFH. Trailing shields for titanium need oxygen monitoring.' },
        { t: 'Deposition rate and build time account for real arc-on time.', w: 'Dwell, cooling and path changes often double or triple the arc-on time.' },
        { t: 'Material properties used are for the AM condition, not wrought.', w: 'As-built properties depend on build direction and heat treatment. Anisotropy is common, particularly in fatigue.' },
        { t: 'Powder or wire batch, and its chemistry certificate, are traceable.', w: 'Oxygen and nitrogen pickup in reused powder and titanium wire changes ductility and toughness.' }
      ]
    },
    {
      id: 'struct',
      title: '4. Strength, fatigue and fracture checks',
      items: [
        { t: 'The governing standard and its edition are named.', w: 'For example BS 7910, BS EN 1993, ASME VIII. Formulas and factors change between editions.' },
        { t: 'Primary and secondary stresses are separated.', w: 'Residual and thermal stresses are secondary in BS 7910: they contribute to Kr but not to Lr.' },
        { t: 'Stress range, mean stress and R ratio are defined for fatigue.', w: 'Welded and AM details are often treated as having high tensile residual stress, so the full range is used.' },
        { t: 'Stress concentrations and surface condition are included.', w: 'As-built AM surfaces have roughness and notches that greatly reduce fatigue strength compared with machined surfaces.' },
        { t: 'Material data come from a traceable source at the right temperature.', w: 'Room-temperature values are not valid for elevated service or cryogenic conditions.' },
        { t: 'The reserve factor or safety factor and its basis are stated.', w: 'Say whether it is on load, stress or life, and which partial factors are included.' }
      ]
    },
    {
      id: 'sense',
      title: '5. Sense checks before sign-off',
      items: [
        { t: 'Order of magnitude is checked against a hand calculation or known case.', w: 'Steel at yield is about 0.17 % strain; WAAM steel deposition is about 1 to 4 kg/h; LPBF VED is often 40 to 120 J/mm³, depending on alloy.' },
        { t: 'Inputs, assumptions and their sources are listed.', w: 'A reviewer should be able to repeat the calculation from the report alone.' },
        { t: 'Sensitivity to the most uncertain input is checked.', w: 'Vary toughness, residual stress, efficiency or heat transfer coefficient within their likely range and report the effect.' },
        { t: 'Conversions are traceable.', w: 'Note the conversion factor used, for example "1 ksi = 6.895 MPa", so the reviewer can check it.' },
        { t: 'The result answers the question that was asked.', w: 'Report the value, the acceptance criterion and the margin in one sentence.' },
        { t: 'An independent reviewer has checked the work.', w: 'A second engineer catches the errors the author no longer sees.' }
      ]
    }
  ];
});
