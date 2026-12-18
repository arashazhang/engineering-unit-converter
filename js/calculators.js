/*
 * Engineering Unit Converter: quick-check calculators for additive manufacturing,
 * welding and structural sense checks.
 * Author: Arash Azhang (https://arashazhang.com)
 * Licence: MIT
 *
 * All functions are pure and use the input units named in their parameters.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.EUCCalc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /*
   * Indicative room-temperature properties for common AM and structural alloys.
   * Values are typical handbook figures for screening only. Properties of AM material
   * depend on process, build direction and heat treatment: use certified data for design.
   * rho [kg/m³], E [GPa], alpha [µm/(m·K)], k [W/(m·K)], cp [J/(kg·K)], sy [MPa] typical wrought/annealed or as-built range midpoint.
   */
  const materials = [
    { id: 's355', name: 'Structural steel (S355)', rho: 7850, E: 210, alpha: 12, k: 50, cp: 460, sy: 355 },
    { id: '316l', name: 'Stainless steel 316L', rho: 8000, E: 193, alpha: 16, k: 15, cp: 500, sy: 220 },
    { id: 'ti64', name: 'Titanium Ti-6Al-4V', rho: 4430, E: 114, alpha: 8.6, k: 6.7, cp: 526, sy: 880 },
    { id: 'in718', name: 'Nickel alloy 718', rho: 8190, E: 200, alpha: 13, k: 11.4, cp: 435, sy: 1030 },
    { id: 'alsi10mg', name: 'Aluminium AlSi10Mg', rho: 2670, E: 70, alpha: 21, k: 130, cp: 900, sy: 230 },
    { id: 'invar36', name: 'Invar 36 (Fe-36Ni)', rho: 8050, E: 141, alpha: 1.3, k: 10.5, cp: 515, sy: 280 },
    { id: 'cu', name: 'Copper (pure)', rho: 8960, E: 117, alpha: 16.5, k: 390, cp: 385, sy: 70 }
  ];

  /*
   * Arc thermal efficiency factors k from BS EN 1011-1 (also ISO/TR 17671-1).
   */
  const arcEfficiency = [
    { id: 'saw', name: 'Submerged arc (SAW, 121)', eta: 1.0 },
    { id: 'gmaw', name: 'MIG/MAG, CMT (GMAW, 131/135)', eta: 0.8 },
    { id: 'fcaw', name: 'Flux cored (FCAW, 136/138)', eta: 0.8 },
    { id: 'mma', name: 'Manual metal arc (MMA, 111)', eta: 0.8 },
    { id: 'gtaw', name: 'TIG (GTAW, 141)', eta: 0.6 },
    { id: 'paw', name: 'Plasma arc (PAW, 15)', eta: 0.6 }
  ];

  function positive(name, v) {
    if (!(typeof v === 'number' && isFinite(v) && v > 0)) {
      throw new Error(name + ' must be a positive number');
    }
  }

  /**
   * LPBF / laser energy densities.
   * P [W], v [mm/s], h hatch [µm], t layer [µm]
   */
  function laserEnergy({ P, v, h, t }) {
    positive('Laser power', P); positive('Scan speed', v); positive('Hatch spacing', h); positive('Layer thickness', t);
    const hmm = h / 1000;
    const tmm = t / 1000;
    return {
      linear: P / v, // J/mm
      areal: P / (v * hmm), // J/mm²
      volumetric: P / (v * hmm * tmm), // J/mm³
      buildRate: v * hmm * tmm * 3600 / 1000 // cm³/h of theoretical melt rate (one laser, no skywriting or recoating time)
    };
  }

  /**
   * Arc heat input per BS EN 1011-1: Q = k · U · I / v.
   * U [V], I [A], v travel speed [mm/s], eta thermal efficiency [-]
   */
  function arcHeatInput({ U, I, v, eta }) {
    positive('Voltage', U); positive('Current', I); positive('Travel speed', v); positive('Thermal efficiency', eta);
    const arcPower = U * I; // W
    const arcEnergy = arcPower / v; // J/mm
    return { arcPower, arcEnergy, heatInput: eta * arcEnergy, heatInputKJmm: eta * arcEnergy / 1000 };
  }

  /**
   * Wire deposition (WAAM, wire DED).
   * d wire diameter [mm], wfs [m/min], rho [kg/m³], eff deposition efficiency [%], ts travel speed [mm/s] (optional)
   */
  function wireDeposition({ d, wfs, rho, eff, ts }) {
    positive('Wire diameter', d); positive('Wire feed speed', wfs); positive('Density', rho); positive('Deposition efficiency', eff);
    const area = Math.PI * d * d / 4; // mm²
    const volRate = area * wfs * 1000 * (eff / 100); // mm³/min
    const cm3h = volRate * 60 / 1000;
    const kgh = cm3h * 1e-6 * rho; // cm³/h · m³/cm³ · kg/m³
    const out = { wireArea: area, cm3h, kgh, gmin: kgh * 1000 / 60 };
    if (ts !== undefined && ts !== null && ts !== '' && !isNaN(ts)) {
      positive('Travel speed', ts);
      const wfsMms = wfs * 1000 / 60;
      out.wfsToTs = wfsMms / ts;
      out.beadArea = area * (eff / 100) * wfsMms / ts; // mm² deposited cross-section
    }
    return out;
  }

  /**
   * Build time estimate.
   * volume [cm³], rate [cm³/h], overhead [%] for dwell, interpass cooling, recoating, tool paths
   */
  function buildTime({ volume, rate, overhead }) {
    positive('Part volume', volume); positive('Build rate', rate);
    if (!(overhead >= 0)) throw new Error('Overhead must be zero or more');
    const arcOn = volume / rate;
    const total = arcOn * (1 + overhead / 100);
    return { arcOnHours: arcOn, totalHours: total, totalDays: total / 24 };
  }

  /**
   * Thermal strain and fully restrained thermal stress (elastic, uniaxial).
   * alpha [µm/(m·K)], dT [K], E [GPa], sy [MPa] (optional)
   */
  function thermalStress({ alpha, dT, E, sy }) {
    positive('Expansion coefficient', alpha); positive('Young\'s modulus', E);
    if (!isFinite(dT)) throw new Error('Temperature change must be a number');
    const strain = alpha * 1e-6 * dT;
    const stress = E * 1000 * strain; // MPa
    const out = { strain, microstrain: strain * 1e6, stress };
    if (sy && sy > 0) out.ratio = Math.abs(stress) / sy;
    return out;
  }

  /**
   * Axial stress and reserve factor.
   * F [N], A [mm²], sy [MPa] (optional)
   */
  function axialStress({ F, A, sy }) {
    positive('Area', A);
    if (!isFinite(F)) throw new Error('Force must be a number');
    const stress = F / A; // MPa
    const out = { stress };
    if (sy && sy > 0) out.reserve = sy / Math.abs(stress);
    return out;
  }

  /**
   * Torque and power from rotational speed.
   * T [N·m], n [rpm]
   */
  function shaftPower({ T, n }) {
    if (!isFinite(T) || !isFinite(n)) throw new Error('Torque and speed must be numbers');
    const omega = n * 2 * Math.PI / 60;
    const P = T * omega;
    return { omega, powerW: P, powerKW: P / 1000 };
  }

  return { materials, arcEfficiency, laserEnergy, arcHeatInput, wireDeposition, buildTime, thermalStress, axialStress, shaftPower };
});
