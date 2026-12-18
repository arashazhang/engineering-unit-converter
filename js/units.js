/*
 * Engineering Unit Converter: unit data and conversion engine.
 * Author: Arash Azhang (https://arashazhang.com)
 * Licence: MIT
 *
 * Every unit is defined by how it converts to the SI base unit of its category:
 *   base = value * factor + offset
 * Offset is zero for every unit except absolute temperatures.
 * Exact definitions are used where they exist (1 in = 25.4 mm, 1 lb = 0.45359237 kg,
 * standard gravity = 9.80665 m/s^2, 1 BTU(IT) = 1055.05585262 J).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.EUC = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Exact or internationally defined constants
  const IN = 0.0254; // m
  const FT = 0.3048; // m
  const LB = 0.45359237; // kg
  const G0 = 9.80665; // m/s^2
  const LBF = LB * G0; // 4.4482216152605 N
  const PSI = LBF / (IN * IN); // 6894.757293168 Pa
  const BTU = 1055.05585262; // J (International Table)
  const CAL = 4.184; // J (thermochemical)
  const HP = 550 * FT * LBF; // 745.69987158 W (mechanical horsepower)
  const LBF_S2_PER_IN = LBF / IN; // mass unit of the in-lbf-s system, 175.1268 kg
  const DEGF = 5 / 9; // size of one Fahrenheit degree in kelvin

  const u = (id, label, factor, offset) => ({ id, label, factor, offset: offset || 0 });

  const categories = [
    // ===== Mechanical =====
    {
      id: 'length', def: ['mm', 'in'], name: 'Length', group: 'Mechanical', base: 'm',
      units: [
        u('m', 'metre (m)', 1), u('mm', 'millimetre (mm)', 1e-3), u('um', 'micrometre (µm)', 1e-6),
        u('nm', 'nanometre (nm)', 1e-9), u('cm', 'centimetre (cm)', 1e-2), u('km', 'kilometre (km)', 1e3),
        u('in', 'inch (in)', IN), u('thou', 'thou / mil (0.001 in)', IN / 1000), u('ft', 'foot (ft)', FT),
        u('yd', 'yard (yd)', 0.9144), u('mi', 'mile (mi)', 1609.344)
      ],
      note: '1 in = 25.4 mm exactly. "mil" means 0.001 in in US drawings, not a millimetre.'
    },
    {
      id: 'area', name: 'Area', group: 'Mechanical', base: 'm²',
      units: [
        u('m2', 'm²', 1), u('cm2', 'cm²', 1e-4), u('mm2', 'mm²', 1e-6),
        u('in2', 'in²', IN * IN), u('ft2', 'ft²', FT * FT)
      ],
      note: 'Area scales with length squared: 1 m² = 10⁶ mm², not 10³.'
    },
    {
      id: 'volume', name: 'Volume', group: 'Mechanical', base: 'm³',
      units: [
        u('m3', 'm³', 1), u('L', 'litre (L)', 1e-3), u('mL', 'millilitre (mL)', 1e-6), u('cm3', 'cm³', 1e-6),
        u('mm3', 'mm³', 1e-9), u('in3', 'in³', IN ** 3), u('ft3', 'ft³', FT ** 3),
        u('galUS', 'US gallon', 3.785411784e-3), u('galUK', 'UK (imperial) gallon', 4.54609e-3)
      ],
      note: 'US and imperial gallons differ by about 20 percent.'
    },
    {
      id: 'mass', def: ['kg', 'lb'], name: 'Mass', group: 'Mechanical', base: 'kg',
      units: [
        u('kg', 'kilogram (kg)', 1), u('g', 'gram (g)', 1e-3), u('mg', 'milligram (mg)', 1e-6),
        u('t', 'tonne (t)', 1000), u('lb', 'pound mass (lb)', LB), u('oz', 'ounce (oz)', LB / 16),
        u('slug', 'slug', LBF / FT), u('ton', 'short ton (US)', 2000 * LB), u('lbfs2in', 'lbf·s²/in (in-lbf-s mass)', LBF_S2_PER_IN)
      ],
      note: 'Pound mass (lb) and pound force (lbf) are different quantities. In the in-lbf-s FEA system the mass unit is lbf·s²/in, about 175 kg.'
    },
    {
      id: 'density', def: ['kgm3', 'gcm3'], name: 'Density', group: 'Mechanical', base: 'kg/m³',
      units: [
        u('kgm3', 'kg/m³', 1), u('gcm3', 'g/cm³', 1000), u('kgmm3', 'kg/mm³', 1e9),
        u('tmm3', 't/mm³ (FEA mm-t-s)', 1e12), u('lbin3', 'lb/in³', LB / IN ** 3),
        u('lbft3', 'lb/ft³', LB / FT ** 3), u('lbfs2in4', 'lbf·s²/in⁴ (FEA in-lbf-s)', LBF_S2_PER_IN / IN ** 3)
      ],
      note: 'Steel is about 7850 kg/m³ = 7.85 g/cm³ = 7.85e-9 t/mm³. A wrong density unit in FEA gives wrong mass, natural frequencies and thermal transients without any error message.'
    },
    {
      id: 'force', def: ['kN', 'lbf'], name: 'Force', group: 'Mechanical', base: 'N',
      units: [
        u('N', 'newton (N)', 1), u('kN', 'kilonewton (kN)', 1e3), u('MN', 'meganewton (MN)', 1e6),
        u('mN', 'millinewton (mN)', 1e-3), u('kgf', 'kilogram force (kgf)', G0), u('tf', 'tonne force (tf)', 1000 * G0),
        u('lbf', 'pound force (lbf)', LBF), u('kip', 'kip (1000 lbf)', 1000 * LBF), u('dyn', 'dyne', 1e-5)
      ],
      note: '1 kgf = 9.80665 N. Machine ratings in "tonnes" usually mean tonne force.'
    },
    {
      id: 'stress', def: ['MPa', 'ksi'], name: 'Pressure and stress', group: 'Mechanical', base: 'Pa',
      units: [
        u('Pa', 'pascal (Pa)', 1), u('kPa', 'kPa', 1e3), u('MPa', 'MPa', 1e6), u('GPa', 'GPa', 1e9),
        u('Nmm2', 'N/mm²', 1e6), u('bar', 'bar', 1e5), u('mbar', 'mbar', 100), u('atm', 'standard atmosphere (atm)', 101325),
        u('psi', 'psi (lbf/in²)', PSI), u('ksi', 'ksi', 1000 * PSI), u('Msi', 'Msi', 1e6 * PSI),
        u('kgfcm2', 'kgf/cm²', G0 * 1e4), u('kgfmm2', 'kgf/mm²', G0 * 1e6), u('torr', 'torr', 101325 / 760),
        u('mmHg', 'mmHg', 133.322387415)
      ],
      note: '1 MPa = 1 N/mm². 1 ksi = 6.895 MPa. State whether a pressure is gauge or absolute.'
    },
    {
      id: 'torque', def: ['Nm', 'lbfft'], name: 'Torque and moment', group: 'Mechanical', base: 'N·m',
      units: [
        u('Nm', 'N·m', 1), u('Nmm', 'N·mm', 1e-3), u('kNm', 'kN·m', 1e3), u('kgfm', 'kgf·m', G0),
        u('lbfft', 'lbf·ft', LBF * FT), u('lbfin', 'lbf·in', LBF * IN), u('ozfin', 'ozf·in', LBF * IN / 16)
      ],
      note: 'Torque and energy share the unit N·m but are different quantities. Do not express torque in joules.'
    },
    {
      id: 'energy', def: ['J', 'ftlbf'], name: 'Energy and work', group: 'Mechanical', base: 'J',
      units: [
        u('J', 'joule (J)', 1), u('mJ', 'millijoule (mJ)', 1e-3), u('kJ', 'kJ', 1e3), u('MJ', 'MJ', 1e6),
        u('Wh', 'watt hour (Wh)', 3600), u('kWh', 'kWh', 3.6e6), u('cal', 'calorie (thermochemical)', CAL),
        u('kcal', 'kilocalorie', 1000 * CAL), u('BTU', 'BTU (IT)', BTU), u('ftlbf', 'ft·lbf', FT * LBF), u('inlbf', 'in·lbf', IN * LBF)
      ],
      note: 'Charpy impact energy is reported in J; US data often uses ft·lbf (1 ft·lbf = 1.356 J).'
    },
    {
      id: 'power', def: ['kW', 'hp'], name: 'Power', group: 'Mechanical', base: 'W',
      units: [
        u('W', 'watt (W)', 1), u('mW', 'mW', 1e-3), u('kW', 'kW', 1e3), u('MW', 'MW', 1e6),
        u('hp', 'horsepower (mechanical)', HP), u('PS', 'metric horsepower (PS)', 75 * G0),
        u('BTUh', 'BTU/h', BTU / 3600), u('ftlbfs', 'ft·lbf/s', FT * LBF)
      ],
      note: 'Mechanical hp (745.7 W) and metric PS (735.5 W) differ by about 1.4 percent.'
    },
    {
      id: 'velocity', def: ['mms', 'inmin'], name: 'Velocity', group: 'Mechanical', base: 'm/s',
      units: [
        u('ms', 'm/s', 1), u('mms', 'mm/s', 1e-3), u('mmmin', 'mm/min', 1e-3 / 60), u('mmin', 'm/min', 1 / 60),
        u('kmh', 'km/h', 1 / 3.6), u('ins', 'in/s', IN), u('inmin', 'in/min (ipm)', IN / 60),
        u('ftmin', 'ft/min (sfm)', FT / 60), u('fts', 'ft/s', FT), u('mph', 'mile/h', 0.44704)
      ],
      note: 'Cutting speed is often in m/min or surface feet per minute (sfm).'
    },
    {
      id: 'angvel', name: 'Rotational speed', group: 'Mechanical', base: 'rad/s',
      units: [
        u('rads', 'rad/s', 1), u('rpm', 'rev/min (rpm)', 2 * Math.PI / 60), u('rps', 'rev/s', 2 * Math.PI),
        u('degs', 'degree/s', Math.PI / 180)
      ],
      note: 'Power = torque × angular speed only when the speed is in rad/s: P [W] = T [N·m] × n [rpm] × 2π/60.'
    },
    {
      id: 'accel', name: 'Acceleration', group: 'Mechanical', base: 'm/s²',
      units: [
        u('ms2', 'm/s²', 1), u('mms2', 'mm/s²', 1e-3), u('g', 'standard gravity (g)', G0),
        u('fts2', 'ft/s²', FT), u('ins2', 'in/s²', IN)
      ],
      note: 'In an mm-t-s FEA model gravity is 9810 mm/s².'
    },
    {
      id: 'angle', name: 'Angle', group: 'Mechanical', base: 'rad',
      units: [
        u('rad', 'radian', 1), u('deg', 'degree (°)', Math.PI / 180), u('arcmin', 'arcminute', Math.PI / 10800),
        u('arcsec', 'arcsecond', Math.PI / 648000), u('grad', 'gradian', Math.PI / 200), u('rev', 'revolution', 2 * Math.PI),
        u('mrad', 'milliradian', 1e-3)
      ],
      note: 'Spreadsheet and most code trigonometric functions expect radians.'
    },
    {
      id: 'frequency', name: 'Frequency', group: 'Mechanical', base: 'Hz',
      units: [
        u('Hz', 'hertz (Hz)', 1), u('kHz', 'kHz', 1e3), u('MHz', 'MHz', 1e6),
        u('cpm', 'cycles/min (cpm)', 1 / 60), u('cph', 'cycles/hour', 1 / 3600), u('rads', 'rad/s (angular frequency ω)', 1 / (2 * Math.PI))
      ],
      note: 'ω [rad/s] = 2π f [Hz]. Modal results can be reported in either.'
    },
    {
      id: 'strain', name: 'Strain', group: 'Mechanical', base: 'm/m',
      units: [
        u('mm', 'm/m (mm/mm, in/in)', 1), u('pct', 'percent (%)', 1e-2), u('ue', 'microstrain (µε)', 1e-6),
        u('mmm', 'mm/m', 1e-3)
      ],
      note: 'Steel at yield (355 MPa, E = 210 GPa) is about 1690 µε, or 0.17 %.'
    },
    {
      id: 'stiffness', name: 'Stiffness (spring rate)', group: 'Mechanical', base: 'N/m',
      units: [
        u('Nm', 'N/m', 1), u('Nmm', 'N/mm', 1e3), u('kNmm', 'kN/mm', 1e6), u('kNm', 'kN/m', 1e3),
        u('lbfin', 'lbf/in', LBF / IN), u('lbfft', 'lbf/ft', LBF / FT)
      ],
      note: '1 N/mm = 1 kN/m.'
    },
    {
      id: 'inertia', name: 'Second moment of area', group: 'Mechanical', base: 'm⁴',
      units: [u('m4', 'm⁴', 1), u('cm4', 'cm⁴', 1e-8), u('mm4', 'mm⁴', 1e-12), u('in4', 'in⁴', IN ** 4)],
      note: 'Scales with length to the fourth power: 1 cm⁴ = 10⁴ mm⁴. Steel section tables often use cm⁴.'
    },
    {
      id: 'modulus', name: 'Section modulus', group: 'Mechanical', base: 'm³',
      units: [u('m3', 'm³', 1), u('cm3', 'cm³', 1e-6), u('mm3', 'mm³', 1e-9), u('in3', 'in³', IN ** 3)],
      note: 'Bending stress σ = M / Z. With M in N·mm and Z in mm³ the result is in MPa.'
    },
    {
      id: 'toughness', def: ['MPam', 'ksiin'], name: 'Fracture toughness and stress intensity', group: 'Mechanical', base: 'Pa·√m',
      units: [
        u('MPam', 'MPa·√m', 1e6), u('kPam', 'kPa·√m', 1e3), u('Nmm15', 'N/mm^1.5 (MPa·√mm)', 1e6 * Math.sqrt(1e-3)),
        u('ksiin', 'ksi·√in', 1000 * PSI * Math.sqrt(IN)), u('psiin', 'psi·√in', PSI * Math.sqrt(IN))
      ],
      note: '1 ksi·√in = 1.0988 MPa·√m. 1 MPa·√m = 31.62 N/mm^1.5. Paris law constants C change with the K unit, so convert C together with K.'
    },
    {
      id: 'viscdyn', name: 'Dynamic viscosity', group: 'Mechanical', base: 'Pa·s',
      units: [u('Pas', 'Pa·s', 1), u('mPas', 'mPa·s', 1e-3), u('P', 'poise (P)', 0.1), u('cP', 'centipoise (cP)', 1e-3), u('lbfsft2', 'lbf·s/ft²', LBF / FT ** 2)],
      note: '1 cP = 1 mPa·s. Water at 20 °C is about 1 mPa·s.'
    },
    {
      id: 'visckin', name: 'Kinematic viscosity', group: 'Mechanical', base: 'm²/s',
      units: [u('m2s', 'm²/s', 1), u('mm2s', 'mm²/s', 1e-6), u('cSt', 'centistokes (cSt)', 1e-6), u('St', 'stokes (St)', 1e-4)],
      note: '1 cSt = 1 mm²/s. Kinematic viscosity = dynamic viscosity / density.'
    },

    // ===== Thermal =====
    {
      id: 'temperature', def: ['C', 'F'], name: 'Temperature (absolute reading)', group: 'Thermal', base: 'K',
      units: [
        u('K', 'kelvin (K)', 1), u('C', 'degree Celsius (°C)', 1, 273.15),
        u('F', 'degree Fahrenheit (°F)', DEGF, 459.67 * DEGF), u('R', 'degree Rankine (°R)', DEGF)
      ],
      note: 'Use this for a temperature reading. For a temperature change, use "Temperature difference": a 10 °C rise is 18 °F, not 50 °F.'
    },
    {
      id: 'tempdiff', def: ['C', 'F'], name: 'Temperature difference (ΔT)', group: 'Thermal', base: 'K',
      units: [u('K', 'kelvin (K)', 1), u('C', '°C difference', 1), u('F', '°F difference', DEGF), u('R', '°R difference', DEGF)],
      note: 'A difference of 1 K equals a difference of 1 °C. Thermal strain α·ΔT uses this, not absolute temperature.'
    },
    {
      id: 'conductivity', name: 'Thermal conductivity', group: 'Thermal', base: 'W/(m·K)',
      units: [
        u('WmK', 'W/(m·K)', 1), u('WmmK', 'W/(mm·K)', 1e3), u('mWmmK', 'mW/(mm·K) (FEA mm-t-s)', 1),
        u('WcmK', 'W/(cm·K)', 100), u('BTUhftF', 'BTU/(h·ft·°F)', BTU / 3600 / FT / DEGF), u('calscmC', 'cal/(s·cm·°C)', CAL * 100)
      ],
      note: 'Typical values: copper about 390, carbon steel about 50, stainless steel about 15, Ti-6Al-4V about 7 W/(m·K).'
    },
    {
      id: 'specheat', name: 'Specific heat capacity', group: 'Thermal', base: 'J/(kg·K)',
      units: [
        u('JkgK', 'J/(kg·K)', 1), u('kJkgK', 'kJ/(kg·K)', 1e3), u('JgK', 'J/(g·K)', 1e3),
        u('mJtK', 'mJ/(t·K) (FEA mm-t-s)', 1e-6), u('BTUlbF', 'BTU/(lb·°F)', BTU / LB / DEGF), u('calgC', 'cal/(g·°C)', CAL * 1000)
      ],
      note: 'In an mm-t-s FEA model, steel at 460 J/(kg·K) becomes 4.6e8 mJ/(t·K). This is the most common thermal FEA unit error.'
    },
    {
      id: 'htc', name: 'Heat transfer (film) coefficient', group: 'Thermal', base: 'W/(m²·K)',
      units: [
        u('Wm2K', 'W/(m²·K)', 1), u('mWmm2K', 'mW/(mm²·K) (FEA mm-t-s)', 1e3), u('Wmm2K', 'W/(mm²·K)', 1e6),
        u('Wcm2K', 'W/(cm²·K)', 1e4), u('BTUhft2F', 'BTU/(h·ft²·°F)', BTU / 3600 / FT ** 2 / DEGF)
      ],
      note: 'Free convection in air is roughly 5 to 25 W/(m²·K), which is 0.005 to 0.025 mW/(mm²·K) in an mm-t-s model.'
    },
    {
      id: 'expansion', name: 'Coefficient of thermal expansion', group: 'Thermal', base: '1/K',
      units: [
        u('perK', '1/K (= 1/°C)', 1), u('umK', 'µm/(m·K) = ppm/K = 10⁻⁶/K', 1e-6), u('perF', '1/°F', 1 / DEGF),
        u('uinF', 'µin/(in·°F) = 10⁻⁶/°F', 1e-6 / DEGF)
      ],
      note: 'Typical values: carbon steel about 12, austenitic stainless about 16, aluminium about 23, Invar 36 about 1.3 µm/(m·K). Check whether a datasheet gives a mean or instantaneous value.'
    },
    {
      id: 'diffusivity', name: 'Thermal diffusivity', group: 'Thermal', base: 'm²/s',
      units: [u('m2s', 'm²/s', 1), u('mm2s', 'mm²/s', 1e-6), u('cm2s', 'cm²/s', 1e-4), u('ft2h', 'ft²/h', FT ** 2 / 3600)],
      note: 'α = k / (ρ·cp). Steel is about 12 to 14 mm²/s at room temperature.'
    },
    {
      id: 'coolrate', name: 'Heating and cooling rate', group: 'Thermal', base: 'K/s',
      units: [u('Ks', 'K/s (= °C/s)', 1), u('Kmin', 'K/min (= °C/min)', 1 / 60), u('Kh', 'K/h', 1 / 3600), u('Fs', '°F/s', DEGF), u('Fmin', '°F/min', DEGF / 60)],
      note: 'For steels, the t8/5 cooling time (800 to 500 °C) controls the microstructure.'
    },

    // ===== Additive manufacturing and welding =====
    {
      id: 'linenergy', def: ['Jmm', 'kJin'], name: 'Linear energy / heat input', group: 'Additive manufacturing', base: 'J/m',
      units: [
        u('Jmm', 'J/mm', 1e3), u('kJmm', 'kJ/mm', 1e6), u('Jm', 'J/m', 1), u('kJm', 'kJ/m', 1e3),
        u('Jin', 'J/in', 1 / IN), u('kJin', 'kJ/in', 1e3 / IN), u('Jcm', 'J/cm', 100)
      ],
      note: 'Arc heat input Q = η·U·I / v (BS EN 1011-1). Linear energy of a laser is P / v. Say which one you report.'
    },
    {
      id: 'arealenergy', name: 'Areal energy density', group: 'Additive manufacturing', base: 'J/m²',
      units: [u('Jmm2', 'J/mm²', 1e6), u('Jcm2', 'J/cm²', 1e4), u('Jm2', 'J/m²', 1), u('kJm2', 'kJ/m²', 1e3)],
      note: 'Areal energy density in LPBF is P / (v·h).'
    },
    {
      id: 'volenergy', name: 'Volumetric energy density', group: 'Additive manufacturing', base: 'J/m³',
      units: [u('Jmm3', 'J/mm³', 1e9), u('Jcm3', 'J/cm³', 1e6), u('Jm3', 'J/m³', 1), u('GJm3', 'GJ/m³ (= J/mm³)', 1e9), u('Jin3', 'J/in³', 1 / IN ** 3)],
      note: 'VED = P / (v·h·t). A useful screening number, but parts with the same VED can have different porosity.'
    },
    {
      id: 'irradiance', name: 'Power density, heat flux and irradiance', group: 'Additive manufacturing', base: 'W/m²',
      units: [
        u('Wm2', 'W/m²', 1), u('kWm2', 'kW/m²', 1e3), u('MWm2', 'MW/m²', 1e6), u('Wmm2', 'W/mm²', 1e6),
        u('mWmm2', 'mW/mm² (FEA mm-t-s)', 1e3), u('Wcm2', 'W/cm²', 1e4), u('kWcm2', 'kW/cm²', 1e7), u('BTUhft2', 'BTU/(h·ft²)', BTU / 3600 / FT ** 2)
      ],
      note: 'Laser irradiance is often quoted in W/cm². Keyhole conduction typically starts around 10⁶ W/cm², depending on material and spot.'
    },
    {
      id: 'procspeed', def: ['mmin', 'mms'], name: 'Scan, travel and wire feed speed', group: 'Additive manufacturing', base: 'm/s',
      units: [
        u('mms', 'mm/s', 1e-3), u('mmin', 'm/min', 1 / 60), u('mmmin', 'mm/min', 1e-3 / 60), u('cmmin', 'cm/min', 1e-2 / 60),
        u('ms', 'm/s', 1), u('inmin', 'in/min (ipm)', IN / 60), u('ins', 'in/s', IN)
      ],
      note: 'WAAM wire feed speed is usually set in m/min and travel speed in mm/s or mm/min. LPBF scan speed is in mm/s.'
    },
    {
      id: 'deprate', name: 'Deposition rate (mass)', group: 'Additive manufacturing', base: 'kg/s',
      units: [u('kgh', 'kg/h', 1 / 3600), u('gmin', 'g/min', 1e-3 / 60), u('gs', 'g/s', 1e-3), u('kgs', 'kg/s', 1), u('lbh', 'lb/h', LB / 3600), u('lbmin', 'lb/min', LB / 60)],
      note: 'Typical WAAM rates are 1 to 4 kg/h for steel; LPBF is usually below 0.1 kg/h.'
    },
    {
      id: 'buildrate', name: 'Build rate (volume)', group: 'Additive manufacturing', base: 'm³/s',
      units: [u('cm3h', 'cm³/h', 1e-6 / 3600), u('mm3s', 'mm³/s', 1e-9), u('cm3min', 'cm³/min', 1e-6 / 60), u('Lh', 'L/h', 1e-3 / 3600), u('in3h', 'in³/h', IN ** 3 / 3600), u('m3s', 'm³/s', 1)],
      note: 'Convert to mass rate with density: steel at 7.85 g/cm³ means 100 cm³/h = 0.785 kg/h.'
    },
    {
      id: 'gasflow', def: ['Lmin', 'cfh'], name: 'Gas flow rate', group: 'Additive manufacturing', base: 'm³/s',
      units: [u('Lmin', 'L/min', 1e-3 / 60), u('m3h', 'm³/h', 1 / 3600), u('cfh', 'ft³/h (CFH)', FT ** 3 / 3600), u('cfm', 'ft³/min (CFM)', FT ** 3 / 60), u('Ls', 'L/s', 1e-3), u('m3s', 'm³/s', 1)],
      note: 'Shielding gas flowmeters are often calibrated for argon at standard conditions; 15 L/min is about 32 CFH.'
    },
    {
      id: 'layer', name: 'Layer thickness and particle size', group: 'Additive manufacturing', base: 'm',
      units: [u('um', 'micrometre (µm)', 1e-6), u('mm', 'millimetre (mm)', 1e-3), u('thou', 'thou / mil', IN / 1000), u('in', 'inch', IN), u('nm', 'nanometre', 1e-9)],
      note: 'LPBF layers are usually 20 to 60 µm; WAAM layers are about 1 to 2 mm. Mesh sizes are sieve standards, not linear units.'
    }
  ];

  const byId = {};
  categories.forEach((c) => { byId[c.id] = c; });

  function findUnit(cat, unitId) {
    const unit = cat.units.find((x) => x.id === unitId);
    if (!unit) throw new Error('Unknown unit "' + unitId + '" in category "' + cat.id + '"');
    return unit;
  }

  /** Convert a value between two units of one category. */
  function convert(categoryId, value, fromId, toId) {
    const cat = byId[categoryId];
    if (!cat) throw new Error('Unknown category "' + categoryId + '"');
    const from = findUnit(cat, fromId);
    const to = findUnit(cat, toId);
    const base = value * from.factor + from.offset;
    return (base - to.offset) / to.factor;
  }

  /** Convert a value to every unit of its category. */
  function convertAll(categoryId, value, fromId) {
    const cat = byId[categoryId];
    return cat.units.map((t) => ({ unit: t, value: convert(categoryId, value, fromId, t.id) }));
  }

  // ===== Consistent unit systems for FEA =====
  // A system is defined by how many of its length, mass and time units make one SI unit.
  // A quantity with SI dimensions L^a M^b T^c converts by Lf^a * Mf^b * Tf^c.
  // Temperature is kelvin (or °C for differences) in every system.
  const feaSystems = [
    { id: 'si', name: 'SI (m, kg, s)', L: 1, M: 1, T: 1 },
    { id: 'mmts', name: 'mm, t, s (N, MPa, mJ)', L: 1e3, M: 1e-3, T: 1 },
    { id: 'mmkgms', name: 'mm, kg, ms (kN, GPa, J)', L: 1e3, M: 1, T: 1e3 },
    { id: 'inlbfs', name: 'in, lbf·s²/in, s (lbf, psi)', L: 1 / IN, M: 1 / LBF_S2_PER_IN, T: 1 }
  ];

  const feaQuantities = [
    { id: 'length', name: 'Length', d: [1, 0, 0], labels: { si: 'm', mmts: 'mm', mmkgms: 'mm', inlbfs: 'in' } },
    { id: 'mass', name: 'Mass', d: [0, 1, 0], labels: { si: 'kg', mmts: 't (tonne)', mmkgms: 'kg', inlbfs: 'lbf·s²/in' } },
    { id: 'time', name: 'Time', d: [0, 0, 1], labels: { si: 's', mmts: 's', mmkgms: 'ms', inlbfs: 's' } },
    { id: 'density', name: 'Density', d: [-3, 1, 0], labels: { si: 'kg/m³', mmts: 't/mm³', mmkgms: 'kg/mm³', inlbfs: 'lbf·s²/in⁴' } },
    { id: 'force', name: 'Force', d: [1, 1, -2], labels: { si: 'N', mmts: 'N', mmkgms: 'kN', inlbfs: 'lbf' } },
    { id: 'stress', name: 'Stress, pressure, Young\'s modulus', d: [-1, 1, -2], labels: { si: 'Pa', mmts: 'MPa', mmkgms: 'GPa', inlbfs: 'psi' } },
    { id: 'energy', name: 'Energy', d: [2, 1, -2], labels: { si: 'J', mmts: 'mJ', mmkgms: 'J', inlbfs: 'in·lbf' } },
    { id: 'power', name: 'Power, heat rate', d: [2, 1, -3], labels: { si: 'W', mmts: 'mW', mmkgms: 'kW', inlbfs: 'in·lbf/s' } },
    { id: 'accel', name: 'Acceleration (gravity)', d: [1, 0, -2], labels: { si: 'm/s²', mmts: 'mm/s²', mmkgms: 'mm/ms²', inlbfs: 'in/s²' } },
    { id: 'velocity', name: 'Velocity', d: [1, 0, -1], labels: { si: 'm/s', mmts: 'mm/s', mmkgms: 'mm/ms', inlbfs: 'in/s' } },
    { id: 'conductivity', name: 'Thermal conductivity', d: [1, 1, -3], labels: { si: 'W/(m·K)', mmts: 'mW/(mm·K)', mmkgms: 'kW/(mm·K)', inlbfs: 'lbf/(s·K)' } },
    { id: 'specheat', name: 'Specific heat, latent heat (per K or not)', d: [2, 0, -2], labels: { si: 'J/(kg·K)', mmts: 'mJ/(t·K)', mmkgms: 'mm²/(ms²·K)', inlbfs: 'in²/(s²·K)' } },
    { id: 'htc', name: 'Film coefficient', d: [0, 1, -3], labels: { si: 'W/(m²·K)', mmts: 'mW/(mm²·K)', mmkgms: 'kW/(mm²·K)', inlbfs: 'lbf/(in·s·K)' } },
    { id: 'flux', name: 'Surface heat flux', d: [0, 1, -3], labels: { si: 'W/m²', mmts: 'mW/mm²', mmkgms: 'kW/mm²', inlbfs: 'lbf/(in·s)' } },
    { id: 'bodyflux', name: 'Body heat flux (volumetric)', d: [-1, 1, -3], labels: { si: 'W/m³', mmts: 'mW/mm³', mmkgms: 'kW/mm³', inlbfs: 'lbf/(in²·s)' } },
    { id: 'viscosity', name: 'Dynamic viscosity', d: [-1, 1, -1], labels: { si: 'Pa·s', mmts: 'MPa·s', mmkgms: 'GPa·ms', inlbfs: 'psi·s' } },
    { id: 'sigma', name: 'Stefan-Boltzmann constant', d: [0, 1, -3], labels: { si: 'W/(m²·K⁴)', mmts: 'mW/(mm²·K⁴)', mmkgms: 'kW/(mm²·K⁴)', inlbfs: 'lbf/(in·s·K⁴)' } },
    { id: 'expansion', name: 'Thermal expansion coefficient', d: [0, 0, 0], labels: { si: '1/K', mmts: '1/K', mmkgms: '1/K', inlbfs: '1/K' } }
  ];

  function feaFactor(quantityId, systemId) {
    const q = feaQuantities.find((x) => x.id === quantityId);
    const s = feaSystems.find((x) => x.id === systemId);
    if (!q || !s) throw new Error('Unknown FEA quantity or system');
    return Math.pow(s.L, q.d[0]) * Math.pow(s.M, q.d[1]) * Math.pow(s.T, q.d[2]);
  }

  /** Convert an SI value of a quantity into a consistent FEA unit system. */
  function toFea(quantityId, siValue, systemId) {
    return siValue * feaFactor(quantityId, systemId);
  }

  // ===== Number formatting =====
  function format(value, sig) {
    sig = sig || 6;
    if (!isFinite(value)) return 'n/a';
    if (value === 0) return '0';
    const abs = Math.abs(value);
    if (abs >= 1e-4 && abs < 1e9) {
      const digits = Math.max(0, sig - 1 - Math.floor(Math.log10(abs)));
      let s = value.toFixed(Math.min(digits, 12));
      if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
      return s;
    }
    const exp = value.toExponential(sig - 1);
    const parts = exp.split('e');
    let mant = parts[0];
    if (mant.indexOf('.') >= 0) mant = mant.replace(/0+$/, '').replace(/\.$/, '');
    return mant + 'e' + parts[1].replace('+', '');
  }

  return {
    constants: { IN, FT, LB, G0, LBF, PSI, BTU, CAL, HP, LBF_S2_PER_IN },
    categories, byId, convert, convertAll,
    feaSystems, feaQuantities, feaFactor, toFea,
    format
  };
});
