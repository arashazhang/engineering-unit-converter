/*
 * Tests for the Engineering Unit Converter.
 * Reference values are exact definitions or published conversion factors
 * (NIST SP 811, BS EN 1011-1). Run with: node --test
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/units.js');
const C = require('../js/calculators.js');
const R = require('../js/review.js');

function close(actual, expected, rel = 1e-9, msg) {
  const tol = Math.abs(expected) * rel + 1e-12;
  assert.ok(Math.abs(actual - expected) <= tol, (msg || '') + ` expected ${expected}, got ${actual}`);
}

test('data integrity: unique ids, positive factors, every category round-trips', () => {
  const catIds = new Set();
  for (const c of E.categories) {
    assert.ok(!catIds.has(c.id), 'duplicate category ' + c.id);
    catIds.add(c.id);
    const ids = new Set();
    for (const u of c.units) {
      assert.ok(!ids.has(u.id), `duplicate unit ${u.id} in ${c.id}`);
      ids.add(u.id);
      assert.ok(u.factor > 0 && isFinite(u.factor), `bad factor ${c.id}/${u.id}`);
      for (const t of c.units) {
        const there = E.convert(c.id, 123.456, u.id, t.id);
        const back = E.convert(c.id, there, t.id, u.id);
        close(back, 123.456, 1e-12, `${c.id} ${u.id}->${t.id}->${u.id}`);
      }
    }
  }
});

test('length, area, volume (exact definitions)', () => {
  close(E.convert('length', 1, 'in', 'mm'), 25.4);
  close(E.convert('length', 1, 'ft', 'm'), 0.3048);
  close(E.convert('length', 1, 'thou', 'um'), 25.4);
  close(E.convert('area', 1, 'in2', 'mm2'), 645.16);
  close(E.convert('volume', 1, 'galUS', 'L'), 3.785411784);
  close(E.convert('volume', 1, 'in3', 'cm3'), 16.387064);
});

test('mass and force', () => {
  close(E.convert('mass', 1, 'lb', 'kg'), 0.45359237);
  close(E.convert('force', 1, 'lbf', 'N'), 4.4482216152605);
  close(E.convert('force', 1, 'kgf', 'N'), 9.80665);
  close(E.convert('force', 1, 'kip', 'kN'), 4.4482216152605);
  close(E.convert('mass', 1, 'lbfs2in', 'kg'), 175.126835246, 1e-9);
});

test('pressure and stress', () => {
  close(E.convert('stress', 1, 'psi', 'Pa'), 6894.757293168, 1e-12);
  close(E.convert('stress', 1, 'ksi', 'MPa'), 6.894757293168, 1e-12);
  close(E.convert('stress', 1, 'MPa', 'Nmm2'), 1);
  close(E.convert('stress', 1, 'atm', 'bar'), 1.01325);
  close(E.convert('stress', 1, 'kgfmm2', 'MPa'), 9.80665);
  close(E.convert('stress', 760, 'torr', 'Pa'), 101325);
  close(E.convert('stress', 30, 'Msi', 'GPa'), 206.8427, 1e-6);
});

test('temperature: absolute and difference', () => {
  close(E.convert('temperature', 0, 'C', 'K'), 273.15);
  close(E.convert('temperature', 100, 'C', 'F'), 212);
  close(E.convert('temperature', -40, 'F', 'C'), -40);
  close(E.convert('temperature', 491.67, 'R', 'C'), 0, 1e-9);
  close(E.convert('temperature', 1538, 'C', 'F'), 2800.4);
  close(E.convert('tempdiff', 10, 'C', 'F'), 18);
  close(E.convert('tempdiff', 18, 'F', 'K'), 10);
});

test('energy, power, torque', () => {
  close(E.convert('energy', 1, 'BTU', 'J'), 1055.05585262);
  close(E.convert('energy', 1, 'ftlbf', 'J'), 1.3558179483314, 1e-12);
  close(E.convert('energy', 1, 'kWh', 'MJ'), 3.6);
  close(E.convert('power', 1, 'hp', 'W'), 745.69987158227, 1e-12);
  close(E.convert('power', 1, 'PS', 'W'), 735.49875);
  close(E.convert('torque', 1, 'lbfft', 'Nm'), 1.3558179483314, 1e-12);
  close(E.convert('torque', 1, 'lbfin', 'Nm'), 0.1129848290276, 1e-12);
});

test('motion', () => {
  close(E.convert('angvel', 60, 'rpm', 'rads'), 2 * Math.PI);
  close(E.convert('velocity', 1, 'mph', 'kmh'), 1.609344);
  close(E.convert('velocity', 100, 'inmin', 'mms'), 42.3333333333, 1e-10);
  close(E.convert('accel', 1, 'g', 'ms2'), 9.80665);
  close(E.convert('angle', 180, 'deg', 'rad'), Math.PI);
  close(E.convert('frequency', 2 * Math.PI, 'rads', 'Hz'), 1);
});

test('structural properties', () => {
  close(E.convert('toughness', 1, 'ksiin', 'MPam'), 1.098843, 1e-6);
  close(E.convert('toughness', 1, 'MPam', 'Nmm15'), 31.6227766, 1e-8);
  close(E.convert('inertia', 1, 'in4', 'mm4'), 416231.4256, 1e-9);
  close(E.convert('inertia', 1, 'cm4', 'mm4'), 1e4);
  close(E.convert('stiffness', 1, 'lbfin', 'Nmm'), 0.175126835, 1e-8);
  close(E.convert('strain', 1690, 'ue', 'pct'), 0.169);
  close(E.convert('density', 1, 'lbin3', 'gcm3'), 27.6799047, 1e-8);
  close(E.convert('density', 7850, 'kgm3', 'tmm3'), 7.85e-9);
});

test('thermal properties', () => {
  close(E.convert('conductivity', 1, 'BTUhftF', 'WmK'), 1.730734666, 1e-8);
  close(E.convert('specheat', 1, 'BTUlbF', 'JkgK'), 4186.8, 1e-9);
  close(E.convert('specheat', 460, 'JkgK', 'mJtK'), 4.6e8);
  close(E.convert('htc', 1, 'BTUhft2F', 'Wm2K'), 5.678263337, 1e-8);
  close(E.convert('htc', 10, 'Wm2K', 'mWmm2K'), 0.01);
  close(E.convert('expansion', 1e-6, 'perF', 'perK'), 1.8e-6);
  close(E.convert('conductivity', 50, 'WmK', 'mWmmK'), 50);
});

test('additive manufacturing units', () => {
  close(E.convert('linenergy', 1, 'kJmm', 'Jmm'), 1000);
  close(E.convert('linenergy', 1, 'kJin', 'Jmm'), 39.37007874, 1e-9);
  close(E.convert('volenergy', 1, 'Jmm3', 'Jcm3'), 1000);
  close(E.convert('irradiance', 1, 'MWm2', 'Wmm2'), 1);
  close(E.convert('irradiance', 1, 'Wmm2', 'Wcm2'), 100);
  close(E.convert('procspeed', 6, 'mmin', 'mms'), 100);
  close(E.convert('gasflow', 15, 'Lmin', 'cfh'), 31.7832, 1e-5);
  close(E.convert('deprate', 1, 'kgh', 'gmin'), 16.6666666667, 1e-10);
  close(E.convert('buildrate', 3.6, 'cm3h', 'mm3s'), 1);
});

test('FEA consistent unit systems', () => {
  close(E.toFea('density', 7850, 'mmts'), 7.85e-9);
  close(E.toFea('stress', 210e9, 'mmts'), 210000);
  close(E.toFea('stress', 210e9, 'mmkgms'), 210);
  close(E.toFea('specheat', 460, 'mmts'), 4.6e8);
  close(E.toFea('conductivity', 50, 'mmts'), 50);
  close(E.toFea('htc', 10, 'mmts'), 0.01);
  close(E.toFea('accel', 9.80665, 'mmts'), 9806.65);
  close(E.toFea('energy', 1, 'mmts'), 1000);
  close(E.toFea('force', 1000, 'mmkgms'), 1);
  close(E.toFea('density', 7850, 'mmkgms'), 7.85e-6);
  close(E.toFea('stress', 6894.757293168, 'inlbfs'), 1, 1e-12);
  close(E.toFea('force', 4.4482216152605, 'inlbfs'), 1, 1e-12);
  close(E.toFea('density', 7850, 'inlbfs'), 7.345e-4, 1e-3);
  close(E.toFea('expansion', 12e-6, 'inlbfs'), 12e-6);
});

test('calculators', () => {
  const l = C.laserEnergy({ P: 200, v: 1000, h: 100, t: 30 });
  close(l.volumetric, 66.6666666667, 1e-10);
  close(l.areal, 2);
  close(l.linear, 0.2);
  close(l.buildRate, 10.8);

  const a = C.arcHeatInput({ U: 20, I: 200, v: 5, eta: 0.8 });
  close(a.heatInput, 640);
  close(a.heatInputKJmm, 0.64);
  close(a.arcPower, 4000);

  const w = C.wireDeposition({ d: 1.2, wfs: 8, rho: 7850, eff: 100, ts: 10 });
  close(w.kgh, 4.261508, 1e-6);
  close(w.wfsToTs, 13.3333333, 1e-8);
  close(w.beadArea, 15.0796447, 1e-8);

  const b = C.buildTime({ volume: 2000, rate: 400, overhead: 100 });
  close(b.totalHours, 10);

  const s = C.thermalStress({ alpha: 12, dT: 100, E: 210, sy: 355 });
  close(s.stress, 252);
  close(s.microstrain, 1200);

  close(C.axialStress({ F: 50000, A: 400, sy: 355 }).reserve, 2.84);
  close(C.shaftPower({ T: 50, n: 1500 }).powerKW, 7.853981634, 1e-9);

  assert.throws(() => C.laserEnergy({ P: 200, v: 0, h: 100, t: 30 }), /Scan speed/);
});

test('number formatting', () => {
  assert.equal(E.format(25.4), '25.4');
  assert.equal(E.format(0), '0');
  assert.equal(E.format(7.85e-9), '7.85e-9');
  assert.equal(E.format(2.1e11), '2.1e11');
  assert.equal(E.format(1 / 3), '0.333333');
  assert.equal(E.format(NaN), 'n/a');
});

test('review checklist has content', () => {
  assert.ok(R.length >= 5);
  for (const sec of R) for (const it of sec.items) assert.ok(it.t && it.w);
});

test('default unit pairs exist in their categories', () => {
  for (const c of E.categories) if (c.def) for (const id of c.def) assert.ok(c.units.some((u) => u.id === id), `${c.id} default ${id}`);
});
