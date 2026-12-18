/*
 * Engineering Unit Converter: user interface.
 * Author: Arash Azhang (https://arashazhang.com)
 * Licence: MIT
 */
(function () {
  'use strict';

  const VERSION = '1.0.0';
  const E = window.EUC;
  const C = window.EUCCalc;
  const R = window.EUCReview;
  const $ = (sel) => document.querySelector(sel);
  const fmt = (v, s) => E.format(v, s);

  // ===== Helpers =====
  function parseNum(str) {
    if (typeof str !== 'string') return NaN;
    const s = str.trim().replace(/\s/g, '').replace(/,/g, '.').replace(/×10\^?/g, 'e');
    if (s === '') return NaN;
    return Number(s);
  }

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 1600);
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast('Copied ' + text));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('Copied ' + text); } catch (e) { toast('Copy not available'); }
      document.body.removeChild(ta);
    }
  }

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach((k) => {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach((c) => n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return n;
  }

  const store = {
    get(k, d) { try { const v = localStorage.getItem('euc.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('euc.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  // ===== Tabs =====
  function showTab(id) {
    document.querySelectorAll('.tab').forEach((b) => {
      const on = b.dataset.tab === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + id));
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  }
  document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
  document.querySelectorAll('[data-tab-link]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); showTab(a.dataset.tabLink); }));

  // ===== Converter =====
  let current = E.byId[store.get('cat', 'stress')] ? store.get('cat', 'stress') : 'stress';
  const groupOrder = ['Mechanical', 'Thermal', 'Additive manufacturing'];

  function renderCategoryList(filter) {
    const q = (filter || '').trim().toLowerCase();
    const host = $('#catGroups');
    host.innerHTML = '';
    groupOrder.forEach((g) => {
      const cats = E.categories.filter((c) => c.group === g).filter((c) => {
        if (!q) return true;
        if (c.name.toLowerCase().includes(q)) return true;
        return c.units.some((x) => x.label.toLowerCase().includes(q) || x.id.toLowerCase() === q);
      });
      if (!cats.length) return;
      host.appendChild(el('h4', { text: g }));
      const ul = el('ul');
      cats.forEach((c) => {
        const li = el('li');
        const b = el('button', { class: 'cat-btn' + (c.id === current ? ' active' : ''), text: c.name });
        b.addEventListener('click', () => { selectCategory(c.id); });
        li.appendChild(b);
        ul.appendChild(li);
      });
      host.appendChild(ul);
    });
    if (!host.children.length) host.appendChild(el('p', { class: 'muted small', text: 'No match. Try a unit symbol such as psi or W/mm².' }));
  }

  function fillSelect(sel, units, selected) {
    sel.innerHTML = '';
    units.forEach((x) => {
      const o = el('option', { value: x.id, text: x.label });
      if (x.id === selected) o.selected = true;
      sel.appendChild(o);
    });
  }

  function selectCategory(id) {
    current = id;
    store.set('cat', id);
    const cat = E.byId[id];
    const saved = store.get('pair.' + id, null);
    const def = cat.def || [cat.units[0].id, (cat.units[1] || cat.units[0]).id];
    const from = saved && cat.units.some((x) => x.id === saved[0]) ? saved[0] : def[0];
    const to = saved && cat.units.some((x) => x.id === saved[1]) ? saved[1] : def[1];
    $('#catTitle').textContent = cat.name;
    $('#catNote').textContent = cat.note || '';
    fillSelect($('#convFrom'), cat.units, from);
    fillSelect($('#convTo'), cat.units, to);
    renderCategoryList($('#catSearch').value);
    updateConversion();
  }

  function updateConversion() {
    const cat = E.byId[current];
    const v = parseNum($('#convValue').value);
    const from = $('#convFrom').value;
    const to = $('#convTo').value;
    store.set('pair.' + current, [from, to]);
    const res = $('#convResult');
    const tbody = $('#convTable');
    tbody.innerHTML = '';
    if (isNaN(v)) {
      res.textContent = 'Enter a number';
      res.dataset.full = '';
      $('#convValue').classList.add('invalid');
      return;
    }
    $('#convValue').classList.remove('invalid');
    const fromU = cat.units.find((x) => x.id === from);
    const toU = cat.units.find((x) => x.id === to);
    const out = E.convert(current, v, from, to);
    res.textContent = fmt(v) + ' ' + shortLabel(fromU) + ' = ' + fmt(out) + ' ' + shortLabel(toU);
    res.dataset.full = String(out);
    E.convertAll(current, v, from).forEach((r) => {
      const tr = el('tr', { class: r.unit.id === to ? 'hl' : '' });
      tr.appendChild(el('td', { text: r.unit.label }));
      tr.appendChild(el('td', { class: 'num', text: fmt(r.value) }));
      const td = el('td');
      const b = el('button', { class: 'btn btn-small btn-ghost', text: 'Copy', 'aria-label': 'Copy value in ' + r.unit.label });
      b.addEventListener('click', () => copy(String(r.value)));
      td.appendChild(b);
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
  }

  function shortLabel(unit) {
    const m = unit.label.match(/\(([^)]+)\)\s*$/);
    if (m && !/FEA|=|IT|US|thermo/i.test(m[1])) return m[1];
    return unit.label.replace(/\s*\(.*\)\s*$/, '');
  }

  $('#convValue').addEventListener('input', updateConversion);
  $('#convFrom').addEventListener('change', updateConversion);
  $('#convTo').addEventListener('change', updateConversion);
  $('#swapBtn').addEventListener('click', () => {
    const f = $('#convFrom').value; $('#convFrom').value = $('#convTo').value; $('#convTo').value = f; updateConversion();
  });
  $('#copyResult').addEventListener('click', () => { const v = $('#convResult').dataset.full; if (v) copy(v); });
  $('#catSearch').addEventListener('input', (e) => {
    renderCategoryList(e.target.value);
    const q = e.target.value.trim().toLowerCase();
    if (!q) return;
    // Jump straight to a category if a unit matches exactly
    const hit = E.categories.find((c) => c.units.some((x) => x.id.toLowerCase() === q));
    if (hit && hit.id !== current) selectCategory(hit.id);
  });

  // ===== Calculators =====
  let mat = C.materials.find((m) => m.id === store.get('mat', 's355')) || C.materials[0];

  function fillMaterials() {
    const sel = $('#matSelect');
    C.materials.forEach((m) => {
      const o = el('option', { value: m.id, text: m.name });
      if (m.id === mat.id) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => {
      mat = C.materials.find((m) => m.id === sel.value);
      store.set('mat', mat.id);
      document.querySelectorAll('[data-mat]').forEach((inp) => { inp.value = mat[inp.dataset.mat]; });
      document.querySelectorAll('.calc-card').forEach((card) => card._run && card._run());
    });

    const t = $('#matTable');
    const head = el('tr', {}, ['Material', 'ρ (kg/m³)', 'E (GPa)', 'α (µm/(m·K))', 'k (W/(m·K))', 'cp (J/(kg·K))', 'σy typical (MPa)'].map((h) => el('th', { text: h })));
    t.appendChild(el('thead', {}, [head]));
    const tb = el('tbody');
    C.materials.forEach((m) => {
      tb.appendChild(el('tr', {}, [m.name, m.rho, m.E, m.alpha, m.k, m.cp, m.sy].map((v, i) => el('td', { class: i ? 'num' : '', text: String(v) }))));
    });
    t.appendChild(tb);
  }

  /*
   * Calculator definitions. fields: [key, label, unit, default, matKey?, optional?]
   * run(inputs) returns rows of [label, value, unit] or throws an Error with a readable message.
   */
  const calcs = [
    {
      title: 'LPBF energy density',
      formula: 'E_V = P / (v · h · t)',
      notes: 'Theoretical melt rate excludes recoating, skywriting and jump time. Compare parameter sets for the same alloy and machine only.',
      fields: [['P', 'Laser power P', 'W', 200], ['v', 'Scan speed v', 'mm/s', 1000], ['h', 'Hatch spacing h', 'µm', 100], ['t', 'Layer thickness t', 'µm', 30]],
      run: (x) => {
        const r = C.laserEnergy(x);
        return [['Volumetric energy density', r.volumetric, 'J/mm³'], ['Areal energy density', r.areal, 'J/mm²'], ['Linear energy', r.linear, 'J/mm'], ['Theoretical melt rate, one laser', r.buildRate, 'cm³/h']];
      }
    },
    {
      title: 'Arc heat input (WAAM, welding)',
      formula: 'Q = k · U · I / v   (BS EN 1011-1)',
      notes: 'For pulsed, CMT and other waveform-controlled processes, use the average instantaneous power from the power source instead of U × I.',
      fields: [['U', 'Arc voltage U', 'V', 18], ['I', 'Current I', 'A', 150], ['v', 'Travel speed v', 'mm/s', 8]],
      select: { key: 'eta', label: 'Process (thermal efficiency k)', options: () => C.arcEfficiency.map((a) => [a.eta, a.name + ', k = ' + a.eta]), def: 0.8 },
      run: (x) => {
        const r = C.arcHeatInput(x);
        return [['Heat input Q', r.heatInputKJmm, 'kJ/mm'], ['Heat input Q', r.heatInput, 'J/mm'], ['Arc energy (no efficiency)', r.arcEnergy, 'J/mm'], ['Arc power U·I', r.arcPower, 'W']];
      }
    },
    {
      title: 'Wire deposition rate (WAAM, wire DED)',
      formula: 'ṁ = ρ · (π d² / 4) · WFS · η_dep',
      notes: 'Bead cross-section assumes all deposited wire forms the bead. Leave travel speed empty to skip it.',
      fields: [['d', 'Wire diameter d', 'mm', 1.2], ['wfs', 'Wire feed speed WFS', 'm/min', 8], ['rho', 'Density ρ', 'kg/m³', 7850, 'rho'], ['eff', 'Deposition efficiency', '%', 100], ['ts', 'Travel speed (optional)', 'mm/s', 10, null, true]],
      run: (x) => {
        const r = C.wireDeposition(x);
        const rows = [['Deposition rate', r.kgh, 'kg/h'], ['Deposition rate', r.gmin, 'g/min'], ['Volume rate', r.cm3h, 'cm³/h'], ['Wire cross-section', r.wireArea, 'mm²']];
        if (r.beadArea !== undefined) { rows.push(['WFS / TS ratio', r.wfsToTs, '']); rows.push(['Deposited bead area', r.beadArea, 'mm²']); }
        return rows;
      }
    },
    {
      title: 'Build time estimate',
      formula: 't = V / rate · (1 + overhead)',
      notes: 'Overhead covers interpass dwell, cooling, path changes and recoating. For WAAM it is often 50 to 200 %.',
      fields: [['volume', 'Deposited volume V', 'cm³', 2000], ['rate', 'Build rate', 'cm³/h', 400], ['overhead', 'Overhead', '%', 100]],
      run: (x) => {
        const r = C.buildTime(x);
        return [['Arc-on or laser-on time', r.arcOnHours, 'h'], ['Total build time', r.totalHours, 'h'], ['Total build time', r.totalDays, 'days']];
      }
    },
    {
      title: 'Thermal strain and restrained stress',
      formula: 'ε = α · ΔT,   σ = E · α · ΔT',
      notes: 'Fully restrained, uniaxial, elastic and with constant properties. An upper-bound sense check for residual and thermal stress; the material yields well before σ/σy reaches 1 at temperature.',
      fields: [['alpha', 'Expansion coefficient α', 'µm/(m·K)', 12, 'alpha'], ['dT', 'Temperature change ΔT', 'K', 100], ['E', 'Young\'s modulus E', 'GPa', 210, 'E'], ['sy', 'Yield strength σy (optional)', 'MPa', 355, 'sy', true]],
      run: (x) => {
        const r = C.thermalStress(x);
        const rows = [['Thermal strain', r.microstrain, 'µε'], ['Thermal strain', r.strain * 100, '%'], ['Restrained stress', r.stress, 'MPa']];
        if (r.ratio !== undefined) rows.push(['Stress / yield', r.ratio, '']);
        return rows;
      }
    },
    {
      title: 'Axial stress and reserve factor',
      formula: 'σ = F / A,   RF = σy / σ',
      notes: 'Net-section, uniform stress. Add stress concentration and the safety factors your standard requires.',
      fields: [['F', 'Force F', 'N', 50000], ['A', 'Area A', 'mm²', 400], ['sy', 'Yield strength σy (optional)', 'MPa', 355, 'sy', true]],
      run: (x) => {
        const r = C.axialStress(x);
        const rows = [['Stress', r.stress, 'MPa'], ['Stress', r.stress / 6.894757293168361, 'ksi']];
        if (r.reserve !== undefined) rows.push(['Reserve factor on yield', r.reserve, '']);
        return rows;
      }
    },
    {
      title: 'Shaft power from torque and speed',
      formula: 'P = T · ω,   ω = 2π n / 60',
      notes: 'Check motor, gearbox and spindle ratings in consistent units.',
      fields: [['T', 'Torque T', 'N·m', 50], ['n', 'Speed n', 'rpm', 1500]],
      run: (x) => {
        const r = C.shaftPower(x);
        return [['Power', r.powerKW, 'kW'], ['Power', r.powerKW / 0.74569987158227, 'hp'], ['Angular speed ω', r.omega, 'rad/s']];
      }
    }
  ];

  function renderCalcs() {
    const host = $('#calcCards');
    const saved = store.get('calc', {});
    calcs.forEach((c, ci) => {
      const card = el('div', { class: 'calc-card' });
      card.appendChild(el('h3', { text: c.title }));
      card.appendChild(el('code', { class: 'formula', text: c.formula }));
      const form = el('div', { class: 'calc-fields' });
      const inputs = {};
      c.fields.forEach(([key, label, unit, def, matKey, optional]) => {
        const id = 'c' + ci + '_' + key;
        let val = matKey && mat[matKey] !== undefined ? mat[matKey] : def;
        if (!matKey && saved[id] !== undefined) val = saved[id];
        const inp = el('input', { id, type: 'text', inputmode: 'decimal', value: String(val), autocomplete: 'off' });
        if (matKey) inp.dataset.mat = matKey;
        inputs[key] = { inp, optional };
        const lab = el('label', { for: id }, [label]);
        const row = el('div', { class: 'field' }, [lab, el('div', { class: 'with-unit' }, [inp, el('span', { class: 'unit', text: unit })])]);
        form.appendChild(row);
      });
      let selectEl = null;
      if (c.select) {
        const id = 'c' + ci + '_' + c.select.key;
        selectEl = el('select', { id });
        c.select.options().forEach(([v, t]) => {
          const o = el('option', { value: String(v), text: t });
          if (Number(v) === c.select.def) o.selected = true;
          selectEl.appendChild(o);
        });
        if (saved[id] !== undefined) selectEl.value = saved[id];
        form.appendChild(el('div', { class: 'field field-wide' }, [el('label', { for: id }, [c.select.label]), selectEl]));
      }
      card.appendChild(form);
      const out = el('table', { class: 'calc-out' });
      card.appendChild(out);
      const err = el('p', { class: 'error' });
      card.appendChild(err);
      card.appendChild(el('p', { class: 'muted small', text: c.notes }));

      const run = () => {
        const x = {};
        const s = store.get('calc', {});
        Object.keys(inputs).forEach((k) => {
          const { inp, optional } = inputs[k];
          const raw = inp.value;
          if (!inp.dataset.mat) s[inp.id] = raw;
          const n = parseNum(raw);
          x[k] = optional && raw.trim() === '' ? undefined : n;
          inp.classList.toggle('invalid', !(optional && raw.trim() === '') && isNaN(n));
        });
        if (selectEl) { x[c.select.key] = Number(selectEl.value); s[selectEl.id] = selectEl.value; }
        store.set('calc', s);
        out.innerHTML = '';
        err.textContent = '';
        try {
          c.run(x).forEach(([label, value, unit]) => {
            const tr = el('tr');
            tr.appendChild(el('td', { text: label }));
            tr.appendChild(el('td', { class: 'num', text: fmt(value, 4) }));
            tr.appendChild(el('td', { class: 'unit', text: unit }));
            tr.addEventListener('click', () => copy(String(value)));
            tr.title = 'Click to copy';
            out.appendChild(tr);
          });
        } catch (e) {
          err.textContent = e.message;
        }
      };
      card._run = run;
      form.addEventListener('input', run);
      form.addEventListener('change', run);
      run();
      host.appendChild(card);
    });
  }

  // ===== FEA unit systems =====
  const siLabels = { length: 'm', mass: 'kg', time: 's', density: 'kg/m³', force: 'N', stress: 'Pa', energy: 'J', power: 'W', accel: 'm/s²', velocity: 'm/s', conductivity: 'W/(m·K)', specheat: 'J/(kg·K)', htc: 'W/(m²·K)', flux: 'W/m²', bodyflux: 'W/m³', viscosity: 'Pa·s', sigma: 'W/(m²·K⁴)', expansion: '1/K' };
  const feaDefaults = { length: 1, mass: 1, time: 1, density: 7850, force: 1000, stress: 210e9, energy: 1, power: 1000, accel: 9.80665, velocity: 1, conductivity: 50, specheat: 460, htc: 10, flux: 1e6, bodyflux: 1e9, viscosity: 1e-3, sigma: 5.670374419e-8, expansion: 12e-6 };

  function renderFea() {
    const sel = $('#feaQty');
    E.feaQuantities.forEach((q) => sel.appendChild(el('option', { value: q.id, text: q.name })));
    sel.value = store.get('feaQty', 'density');
    $('#feaValue').value = String(store.get('feaVal.' + sel.value, feaDefaults[sel.value]));
    const update = () => {
      const qid = sel.value;
      const q = E.feaQuantities.find((x) => x.id === qid);
      store.set('feaQty', qid);
      $('#feaSiUnit').textContent = siLabels[qid];
      const v = parseNum($('#feaValue').value);
      const tb = $('#feaTable');
      tb.innerHTML = '';
      if (isNaN(v)) { $('#feaValue').classList.add('invalid'); return; }
      $('#feaValue').classList.remove('invalid');
      store.set('feaVal.' + qid, $('#feaValue').value);
      E.feaSystems.forEach((s) => {
        const f = E.feaFactor(qid, s.id);
        const val = v * f;
        const tr = el('tr');
        [s.name, fmt(val), q.labels[s.id], fmt(f)].forEach((t, i) => tr.appendChild(el('td', { class: i === 1 || i === 3 ? 'num' : '', text: t })));
        const td = el('td');
        const b = el('button', { class: 'btn btn-small btn-ghost', text: 'Copy' });
        b.addEventListener('click', () => copy(String(val)));
        td.appendChild(b); tr.appendChild(td);
        tb.appendChild(tr);
      });
    };
    sel.addEventListener('change', () => { $('#feaValue').value = String(store.get('feaVal.' + sel.value, feaDefaults[sel.value])); update(); });
    $('#feaValue').addEventListener('input', update);
    update();

    // Steel reference table
    const rows = [['density', 7850], ['stress', 210e9], ['accel', 9.80665], ['conductivity', 50], ['specheat', 460], ['htc', 10], ['expansion', 12e-6]];
    const names = { density: 'Density', stress: 'Young\'s modulus', accel: 'Gravity', conductivity: 'Conductivity', specheat: 'Specific heat', htc: 'Film coefficient (10 W/(m²·K))', expansion: 'Expansion coefficient' };
    const t = $('#feaSteel');
    t.appendChild(el('thead', {}, [el('tr', {}, [el('th', { text: 'Steel property' })].concat(E.feaSystems.map((s) => el('th', { text: s.name }))))]));
    const tb = el('tbody');
    rows.forEach(([qid, v]) => {
      const q = E.feaQuantities.find((x) => x.id === qid);
      const tr = el('tr', {}, [el('td', { text: names[qid] })]);
      E.feaSystems.forEach((s) => tr.appendChild(el('td', { class: 'num', text: fmt(E.toFea(qid, v, s.id), 4) + ' ' + q.labels[s.id] })));
      tb.appendChild(tr);
    });
    t.appendChild(tb);
  }

  // ===== Review checklist =====
  function renderReview() {
    renderReviewBody();
    $('#resetChecks').addEventListener('click', () => {
      store.set('ticks', {});
      $('#reviewList').innerHTML = '';
      renderReviewBody();
    });
    $('#printChecks').addEventListener('click', () => { showTab('review'); window.print(); });
  }
  function renderReviewBody() {
    const host = $('#reviewList');
    const ticks = store.get('ticks', {});
    R.forEach((sec) => {
      const box = el('div', { class: 'review-sec' });
      const done = sec.items.filter((_, i) => ticks[sec.id + i]).length;
      const head = el('h3', {}, [sec.title + ' ', el('span', { class: 'count', text: done + '/' + sec.items.length })]);
      box.appendChild(head);
      const ul = el('ul', { class: 'checklist' });
      sec.items.forEach((it, i) => {
        const key = sec.id + i;
        const cb = el('input', { type: 'checkbox', id: 'rv_' + key });
        cb.checked = !!ticks[key];
        cb.addEventListener('change', () => {
          const t = store.get('ticks', {});
          if (cb.checked) t[key] = true; else delete t[key];
          store.set('ticks', t);
          head.querySelector('.count').textContent = sec.items.filter((_, j) => t[sec.id + j]).length + '/' + sec.items.length;
        });
        ul.appendChild(el('li', {}, [cb, el('label', { for: 'rv_' + key }, [el('strong', { text: it.t }), el('span', { text: it.w })])]));
      });
      box.appendChild(ul);
      host.appendChild(box);
    });
  }

  // ===== Install (PWA) =====
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    $('#installBtn').hidden = false;
  });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    $('#installBtn').hidden = true;
  });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* offline support unavailable */ }); });
  }

  // ===== Start =====
  $('#appVersion').textContent = VERSION;
  $('#countCats').textContent = String(E.categories.length);
  $('#countUnits').textContent = String(E.categories.reduce((n, c) => n + c.units.length, 0));
  renderCategoryList('');
  selectCategory(current);
  fillMaterials();
  renderCalcs();
  renderFea();
  renderReview();
  const start = (location.hash || '').replace('#', '');
  if (['convert', 'calc', 'fea', 'review', 'about'].includes(start)) showTab(start);
})();
