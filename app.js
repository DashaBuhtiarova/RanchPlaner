const STORAGE_KEY = 'slime_rancher_planner_v2';

const createDefaultPlot = () => ({
  building: 'none',
  upgrades: [],
  slime1: 'pink',
  slime2: 'none',
  slimeCount: 4,
  crop: 'carrot',
  chicken: 'henhen'
});

const ZONE_CONFIG = {
  main: { plotsCount: 8, decorSlotsCount: 4, label: 'Главное ранчо' },
  grotto: { plotsCount: 6, decorSlotsCount: 3, label: 'Грот' }
};

const createZoneState = (zoneKey) => {
  const cfg = ZONE_CONFIG[zoneKey];
  return {
    plots: Array.from({ length: cfg.plotsCount }, createDefaultPlot),
    decors: Array.from({ length: cfg.decorSlotsCount }, () => 'none')
  };
};

const defaultState = () => ({
  currentZone: 'main',
  selected: null, // { zone: 'main', type: 'plot', index: 0 }
  zones: {
    main: createZoneState('main'),
    grotto: createZoneState('grotto')
  }
});

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        zones: {
          main: { ...base.zones.main, ...(parsed.zones?.main || {}) },
          grotto: { ...base.zones.grotto, ...(parsed.zones?.grotto || {}) }
        }
      };
    }
  } catch (e) {
    console.warn('Не удалось прочитать localStorage', e);
  }
  return defaultState();
}

let state = loadState();

function getZoneState(zoneKey = state.currentZone) {
  return state.zones[zoneKey] || state.zones.main;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Не удалось сохранить в localStorage', e);
  }
}

// --- Отрисовка карты ---
function renderMap() {
  const board = document.getElementById('ranch-board');
  const activeZone = state.currentZone;
  const cfg = ZONE_CONFIG[activeZone];
  const zoneData = getZoneState(activeZone);

  if (board) {
    board.dataset.zone = activeZone;
  }

  document.querySelectorAll('.tab[data-zone]').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.zone === activeZone);
  });

  const plotCards = document.querySelectorAll('.plot-card');
  plotCards.forEach((card, idx) => {
    if (idx >= cfg.plotsCount) {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');

    const plot = zoneData.plots[idx];
    const b = RANCH_DATA.buildings[plot.building];
    const isSelected =
      state.selected?.zone === activeZone &&
      state.selected?.type === 'plot' &&
      state.selected?.index === idx;

    card.classList.toggle('empty', plot.building === 'none');
    card.classList.toggle('built', plot.building !== 'none');
    card.classList.toggle('selected', isSelected);

    let subText = 'Нажми, чтобы построить';
    if (plot.building === 'corral') {
      const s1 = RANCH_DATA.slimes.find(s => s.id === plot.slime1);
      const s2 = RANCH_DATA.slimes.find(s => s.id === plot.slime2);
      const label = s2 && s2.id !== 'none' ? `${s1.name} + ${s2.name} (Ларго)` : s1.name;
      subText = `${label} × ${plot.slimeCount}`;
    } else if (plot.building === 'garden') {
      const crop = RANCH_DATA.crops.find(c => c.id === plot.crop);
      subText = crop ? `${crop.icon || '🌱'} ${crop.name}` : b.name;
    } else if (plot.building === 'coop') {
      const chicken = RANCH_DATA.chickens.find(c => c.id === plot.chicken);
      subText = chicken ? `${chicken.icon} ${chicken.name}` : b.name;
    } else if (plot.building !== 'none') {
      subText = 'Построено';
    }

    card.innerHTML = `
      <span class="plot-number">#${idx + 1}</span>
      <div class="plot-icon">${b.icon}</div>
      <div class="plot-title">${b.name}</div>
      <div class="plot-sub">${subText}</div>
    `;
  });

  const decorBtns = document.querySelectorAll('.decor-slot');
  decorBtns.forEach((btn, idx) => {
    if (idx >= cfg.decorSlotsCount) {
      btn.classList.add('hidden');
      return;
    }
    btn.classList.remove('hidden');

    const decorId = zoneData.decors[idx];
    const decor = RANCH_DATA.decors.find(d => d.id === decorId) || RANCH_DATA.decors[0];
    const isSelected =
      state.selected?.zone === activeZone &&
      state.selected?.type === 'decor' &&
      state.selected?.index === idx;

    btn.classList.toggle('selected', isSelected);
    btn.textContent = decor.id === 'none' ? `+ Декор ${idx + 1}` : `${decor.icon} ${decor.name}`;
  });
}

// --- Отрисовка правого инспектора ---
// --- Отрисовка правого инспектора ---
function renderInspector() {
  const emptyBox = document.getElementById('inspector-empty');
  const formBox = document.getElementById('inspector-form');
  const titleEl = document.getElementById('inspector-title');
  const bodyEl = document.getElementById('inspector-body');

  if (!state.selected) {
    emptyBox.classList.remove('hidden');
    formBox.classList.add('hidden');
    return;
  }

  emptyBox.classList.add('hidden');
  formBox.classList.remove('hidden');

  const targetZone = state.selected.zone || state.currentZone;
  const zoneData = getZoneState(targetZone);
  const zoneLabel = ZONE_CONFIG[targetZone]?.label || 'Ранчо';

  if (state.selected.type === 'plot') {
    const idx = state.selected.index;
    const plot = zoneData.plots[idx];
    titleEl.textContent = `${zoneLabel} · Участок #${idx + 1}`;

    const buildingOptions = Object.values(RANCH_DATA.buildings)
      .map(b => `<option value="${b.id}" ${plot.building === b.id ? 'selected' : ''}>${b.icon} ${b.name} (${b.cost} NB)</option>`)
      .join('');

    let extraHtml = '';

    if (plot.building === 'corral') {
      const slimeOptions1 = RANCH_DATA.slimes
        .map(s => `<option value="${s.id}" ${plot.slime1 === s.id ? 'selected' : ''}>${s.icon} ${s.name}</option>`)
        .join('');

      const slimeOptions2 = `<option value="none">— Без пары (обычные) —</option>` + RANCH_DATA.slimes
        .filter(s => s.id !== plot.slime1)
        .map(s => `<option value="${s.id}" ${plot.slime2 === s.id ? 'selected' : ''}>${s.icon} ${s.name}</option>`)
        .join('');

      const upgradesHtml = RANCH_DATA.corralUpgrades
        .map(u => {
          const checked = plot.upgrades.includes(u.id) ? 'checked' : '';
          return `
            <label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;font-size:0.9rem;cursor:pointer;">
              <span><input type="checkbox" class="upg-checkbox" value="${u.id}" ${checked}> ${u.name}</span>
              <strong>+${u.cost} NB</strong>
            </label>
          `;
        })
        .join('');

      extraHtml = `
        <div style="margin-top:14px;">
          <label style="display:block;font-weight:800;margin-bottom:6px;">Первый вид слаймов:</label>
          <select id="slime1-select" style="width:100%;padding:8px;border-radius:10px;border:2px solid #dce8ef;font-family:inherit;">
            ${slimeOptions1}
          </select>
        </div>

        <div style="margin-top:12px;">
          <label style="display:block;font-weight:800;margin-bottom:6px;">Второй вид (для Ларго):</label>
          <select id="slime2-select" style="width:100%;padding:8px;border-radius:10px;border:2px solid #dce8ef;font-family:inherit;">
            ${slimeOptions2}
          </select>
        </div>

        <div style="margin-top:14px;">
          <label style="display:block;font-weight:800;margin-bottom:4px;">Количество: <span id="slime-count-val">${plot.slimeCount}</span></label>
          <input type="range" id="slime-count-range" min="1" max="12" value="${plot.slimeCount}" style="width:100%;">
        </div>

        <div style="margin-top:14px;padding-top:12px;border-top:2px dashed #dce8ef;">
          <div style="font-weight:800;margin-bottom:6px;">Улучшения загона:</div>
          ${upgradesHtml}
        </div>
      `;
    } else if (plot.building === 'garden') {
      const cropOptions = RANCH_DATA.crops
        .map(c => `<option value="${c.id}" ${plot.crop === c.id ? 'selected' : ''}>${c.icon || '🌱'} ${c.name} (+${c.foodOutput} еды)</option>`)
        .join('');

      const gardenUpgHtml = RANCH_DATA.gardenUpgrades.map(u => {
        const checked = plot.upgrades.includes(u.id) ? 'checked' : '';
        return `
          <label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;font-size:0.9rem;cursor:pointer;">
            <span><input type="checkbox" class="upg-checkbox" value="${u.id}" ${checked}> ${u.name}</span>
            <strong>+${u.cost} NB</strong>
          </label>
        `;
      }).join('');

      extraHtml = `
        <div style="margin-top:14px;">
          <label style="display:block;font-weight:800;margin-bottom:6px;">Культура на грядке:</label>
          <select id="crop-select" style="width:100%;padding:8px;border-radius:10px;border:2px solid #dce8ef;font-family:inherit;">
            ${cropOptions}
          </select>
        </div>
        <div style="margin-top:14px;padding-top:12px;border-top:2px dashed #dce8ef;">${gardenUpgHtml}</div>
      `;
    } else if (plot.building === 'coop') {
      const chickenOptions = RANCH_DATA.chickens
        .map(c => `<option value="${c.id}" ${plot.chicken === c.id ? 'selected' : ''}>${c.icon} ${c.name} (+${c.foodOutput} еды)</option>`)
        .join('');

      const coopUpgHtml = RANCH_DATA.coopUpgrades.map(u => {
        const checked = plot.upgrades.includes(u.id) ? 'checked' : '';
        return `
          <label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;font-size:0.9rem;cursor:pointer;">
            <span><input type="checkbox" class="upg-checkbox" value="${u.id}" ${checked}> ${u.name}</span>
            <strong>+${u.cost} NB</strong>
          </label>
        `;
      }).join('');

      extraHtml = `
        <div style="margin-top:14px;">
          <label style="display:block;font-weight:800;margin-bottom:6px;">Разводим в курятнике:</label>
          <select id="chicken-select" style="width:100%;padding:8px;border-radius:10px;border:2px solid #dce8ef;font-family:inherit;">
            ${chickenOptions}
          </select>
        </div>
        <div style="margin-top:14px;padding-top:12px;border-top:2px dashed #dce8ef;">
          <div style="font-weight:800;margin-bottom:6px;">Улучшения курятника:</div>
          ${coopUpgHtml}
        </div>
      `;
    }

    bodyEl.innerHTML = `
      <div style="margin-top:12px;">
        <label style="display:block;font-weight:800;margin-bottom:6px;">Тип постройки:</label>
        <select id="building-select" style="width:100%;padding:8px;border-radius:10px;border:2px solid #dce8ef;font-family:inherit;">
          ${buildingOptions}
        </select>
      </div>
      ${extraHtml}
      <div style="margin-top:18px;padding-top:14px;border-top:2px dashed #dce8ef;">
        <button type="button" id="reset-plot-btn" class="btn btn-secondary" style="width:100%;background:#ffe4e6;color:#be123c;box-shadow:0 4px 0 #fda4af;">
          🗑️ Сбросить участок
        </button>
      </div>
    `;

    document.getElementById('building-select').addEventListener('change', (e) => {
      plot.building = e.target.value;
      plot.upgrades = [];
      updateAll();
    });

    document.getElementById('slime1-select')?.addEventListener('change', (e) => {
      plot.slime1 = e.target.value;
      if (plot.slime2 === plot.slime1) plot.slime2 = 'none';
      updateAll();
    });

    document.getElementById('slime2-select')?.addEventListener('change', (e) => {
      plot.slime2 = e.target.value;
      updateAll();
    });

    document.getElementById('slime-count-range')?.addEventListener('input', (e) => {
      plot.slimeCount = Number(e.target.value);
      document.getElementById('slime-count-val').textContent = plot.slimeCount;
      updateAll();
    });

    bodyEl.querySelectorAll('.upg-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        plot.upgrades = Array.from(bodyEl.querySelectorAll('.upg-checkbox:checked')).map(el => el.value);
        updateAll();
      });
    });

    document.getElementById('crop-select')?.addEventListener('change', (e) => {
      plot.crop = e.target.value;
      updateAll();
    });

    document.getElementById('chicken-select')?.addEventListener('change', (e) => {
      plot.chicken = e.target.value;
      updateAll();
    });

    document.getElementById('reset-plot-btn')?.addEventListener('click', () => {
      zoneData.plots[idx] = createDefaultPlot();
      updateAll();
    });

  } else if (state.selected.type === 'decor') {
    const idx = state.selected.index;
    const currentDecor = zoneData.decors[idx];
    titleEl.textContent = `${zoneLabel} · Декор #${idx + 1}`;

    const itemsHtml = RANCH_DATA.decors.map(d => {
      const active = currentDecor === d.id ? 'style="border-color:#ff6b9d;background:#fff0f5;"' : '';
      return `
        <button type="button" class="decor-choice-btn" data-decor="${d.id}" ${active}
          style="width:100%;text-align:left;padding:10px 12px;margin-top:8px;border-radius:12px;border:2px solid #dce8ef;background:#fff;cursor:pointer;font-family:inherit;display:flex;justify-content:space-between;align-items:center;">
          <span><strong>${d.icon} ${d.name}</strong></span>
          <span style="font-size:0.85rem;color:#6c757d;">${d.cost} NB · 🧪${d.science}</span>
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `<p style="font-size:0.9rem;color:#6c757d;margin-top:6px;">Выбери украшение для этой точки:</p>${itemsHtml}`;

    bodyEl.querySelectorAll('.decor-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        zoneData.decors[idx] = btn.dataset.decor;
        updateAll();
      });
    });
  }
}

// --- Подсчет ресурсов и баланса еды ---
function calculateStats() {
  let totalCost = 0;
  let totalSlimes = 0;
  let totalDecor = 0;
  let totalScience = 0;
  let foodNeed = 0;
  let foodSupply = 0;

  Object.values(state.zones).forEach(zoneData => {
    zoneData.plots.forEach(plot => {
      const b = RANCH_DATA.buildings[plot.building];
      totalCost += b.cost;

      const allUpg = [
        ...RANCH_DATA.corralUpgrades,
        ...RANCH_DATA.gardenUpgrades,
        ...RANCH_DATA.coopUpgrades
      ];
      plot.upgrades.forEach(upgId => {
        const u = allUpg.find(item => item.id === upgId);
        if (u) totalCost += u.cost;
      });

      if (plot.building === 'corral') {
        totalSlimes += plot.slimeCount;
        const s1 = RANCH_DATA.slimes.find(s => s.id === plot.slime1);
        const isLargo = plot.slime2 && plot.slime2 !== 'none';
        const multiplier = isLargo ? 1.5 : 1;
        foodNeed += plot.slimeCount * (s1 ? s1.foodNeed : 1) * multiplier;
      } else if (plot.building === 'garden') {
        const crop = RANCH_DATA.crops.find(c => c.id === plot.crop);
        if (crop) {
          const bonus = plot.upgrades.includes('soil') ? 1.5 : 1;
          foodSupply += crop.foodOutput * bonus;
        }
      } else if (plot.building === 'coop') {
        const chicken = RANCH_DATA.chickens.find(c => c.id === plot.chicken);
        if (chicken) {
          let coopBonus = 1;
          if (plot.upgrades.includes('springGrass')) coopBonus += 0.25;
          if (plot.upgrades.includes('vitamizer')) coopBonus += 0.25;
          if (plot.upgrades.includes('coopDeluxe')) coopBonus += 0.5;
          foodSupply += chicken.foodOutput * coopBonus;
        }
      }
    });

    zoneData.decors.forEach(decorId => {
      const d = RANCH_DATA.decors.find(item => item.id === decorId);
      if (d && d.id !== 'none') {
        totalCost += d.cost;
        totalDecor += 1;
        totalScience += d.science;
      }
    });
  });

  return { totalCost, totalSlimes, totalDecor, totalScience, foodNeed, foodSupply };
}

function renderStats() {
  const stats = calculateStats();
  document.getElementById('total-newbucks').textContent = Math.round(stats.totalCost);
  document.getElementById('total-slimes').textContent = stats.totalSlimes;
  document.getElementById('total-decor').textContent = stats.totalDecor;

  const warningEl = document.getElementById('food-warning');
  if (stats.totalSlimes === 0) {
    warningEl.className = 'food-status ok';
    warningEl.textContent = '✅ Слаймов пока нет — еда не требуется';
  } else if (stats.foodSupply >= stats.foodNeed) {
    warningEl.className = 'food-status ok';
    warningEl.textContent = `✅ Еды хватает (${Math.round(stats.foodSupply)} / ${Math.round(stats.foodNeed)})`;
  } else {
    warningEl.className = 'food-status warn';
    warningEl.textContent = `⚠️ Не хватает еды! Нужно ~${Math.ceil(stats.foodNeed)}, есть ~${Math.floor(stats.foodSupply)}`;
  }
}
function updateAll() {
  saveState();
  renderPresets();
  renderMap();
  renderInspector();
  renderStats();
}

// --- Привязка событий интерфейса ---
document.querySelectorAll('.plot-card').forEach((card, idx) => {
  card.addEventListener('click', () => {
    state.selected = { type: 'plot', index: idx };
    updateAll();
  });
});

document.querySelectorAll('.decor-slot').forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    state.selected = { type: 'decor', index: idx };
    updateAll();
  });
});

document.getElementById('btn-reset').addEventListener('click', () => {
  state = defaultState();
  updateAll();
});

const modal = document.getElementById('summary-modal');
document.getElementById('btn-summary').addEventListener('click', () => {
  const stats = calculateStats();
  const content = document.getElementById('summary-content');
  content.innerHTML = `
    <p style="margin-bottom:10px;">💰 <strong>Всего ньюбаксов:</strong> ${Math.round(stats.totalCost)} NB</p>
    <p style="margin-bottom:10px;">🫧 <strong>Всего слаймов:</strong> ${stats.totalSlimes}</p>
    <p style="margin-bottom:10px;">✨ <strong>Установлено декора:</strong> ${stats.totalDecor} (ресурсов Слаймонауки: ~${stats.totalScience})</p>
    <p>🥕 <strong>Баланс еды:</strong> производится ~${Math.round(stats.foodSupply)}, требуется ~${Math.round(stats.foodNeed)}</p>
  `;
  modal.classList.remove('hidden');
});

document.getElementById('close-modal').addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.add('hidden');
});

const THEME_KEY = 'slime_rancher_theme_v1';

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
  } catch (e) {
    console.warn('Не удалось прочитать тему из localStorage', e);
  }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

let currentTheme = getInitialTheme();

function applyTheme(theme) {
  currentTheme = theme;
  if (theme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
  } else {
    document.body.removeAttribute('data-theme');
  }

  const themeBtn = document.getElementById('btn-theme');
  if (themeBtn) {
    themeBtn.textContent = theme === 'dark' ? '☀️ День' : '🌙 Ночь';
  }

  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {
    console.warn('Не удалось сохранить тему в localStorage', e);
  }
}

document.getElementById('btn-theme')?.addEventListener('click', () => {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

// Вызови рядом с первым updateAll():
applyTheme(currentTheme);

document.querySelectorAll('.decor-slot').forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    state.selected = { zone: state.currentZone, type: 'decor', index: idx };
    updateAll();
  });
});

document.querySelectorAll('.tab[data-zone]').forEach(tab => {
  tab.addEventListener('click', () => {
    if (tab.disabled) return;
    state.currentZone = tab.dataset.zone;
    state.selected = null;
    updateAll();
  });
});

document.getElementById('btn-reset')?.addEventListener('click', () => {
  state.zones[state.currentZone] = createZoneState(state.currentZone);
  state.selected = null;
  updateAll();
});
let presetsOpen = false;
let presetIndex = 0;

function cyclePreset(delta) {
  const list = RANCH_DATA.presets || [];
  if (!list.length) return;
  presetIndex = (presetIndex + delta + list.length) % list.length;
  renderPresets();
}

function applyPreset(preset) {
  if (!preset) return;

  const fresh = defaultState();
  Object.entries(preset.zones || {}).forEach(([zoneKey, zoneCfg]) => {
    if (!fresh.zones[zoneKey]) return;

    Object.entries(zoneCfg.plots || {}).forEach(([idxStr, plotPatch]) => {
      const idx = Number(idxStr);
      if (fresh.zones[zoneKey].plots[idx]) {
        fresh.zones[zoneKey].plots[idx] = {
          ...createDefaultPlot(),
          ...plotPatch
        };
      }
    });

    Object.entries(zoneCfg.decors || {}).forEach(([idxStr, decorId]) => {
      const idx = Number(idxStr);
      if (idx in fresh.zones[zoneKey].decors) {
        fresh.zones[zoneKey].decors[idx] = decorId;
      }
    });
  });

  const firstZone = Object.keys(preset.zones || {})[0];
  if (firstZone && fresh.zones[firstZone]) {
    fresh.currentZone = firstZone;
  }

  state = fresh;
  updateAll();
}

function renderPresets() {
  const bar = document.getElementById('presets-bar');
  const toggleBtn = document.getElementById('btn-toggle-presets');
  const collapse = document.getElementById('presets-collapse');
  const hint = document.getElementById('presets-hint');
  const stage = document.getElementById('presets-stage');
  const dotsEl = document.getElementById('preset-dots');

  if (!bar || !collapse || !stage) return;

  bar.classList.toggle('open', presetsOpen);
  collapse.classList.toggle('hidden', !presetsOpen);
  if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(presetsOpen));
  if (hint) hint.textContent = presetsOpen ? 'Нажми, чтобы скрыть' : 'Нажми, чтобы раскрыть';

  if (!presetsOpen) return;

  const list = RANCH_DATA.presets || [];
  if (!list.length) {
    stage.innerHTML = `<div class="preset-card"><div class="preset-desc">Пресеты пока не добавлены.</div></div>`;
    if (dotsEl) dotsEl.innerHTML = '';
    return;
  }

  presetIndex = ((presetIndex % list.length) + list.length) % list.length;
  const current = list[presetIndex];

  stage.innerHTML = `
    <div class="preset-card" data-preset-id="${current.id}">
      <div class="preset-card-top">
        <span class="preset-badge">${current.badge || 'Пресет'}</span>
        <span class="preset-counter">${presetIndex + 1} / ${list.length}</span>
      </div>
      <div class="preset-name">${current.title}</div>
      <div class="preset-desc">${current.desc || ''}</div>
      <button type="button" class="btn btn-primary preset-apply-btn" id="btn-apply-preset">
        Применить пресет ✨
      </button>
    </div>
  `;

  document.getElementById('btn-apply-preset')?.addEventListener('click', () => {
    applyPreset(current);
  });

  if (dotsEl) {
    dotsEl.innerHTML = list.map((p, i) => `
      <button type="button"
        class="preset-dot ${i === presetIndex ? 'active' : ''}"
        data-dot-index="${i}"
        aria-label="Пресет ${i + 1}: ${p.title}">
      </button>
    `).join('');

    dotsEl.querySelectorAll('.preset-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        presetIndex = Number(dot.dataset.dotIndex);
        renderPresets();
      });
    });
  }
}

document.getElementById('btn-toggle-presets')?.addEventListener('click', () => {
  presetsOpen = !presetsOpen;
  renderPresets();
});

document.getElementById('preset-prev')?.addEventListener('click', () => cyclePreset(-1));
document.getElementById('preset-next')?.addEventListener('click', () => cyclePreset(1));

// Первый запуск
updateAll();
