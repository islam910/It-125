(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'miniToolsGameCurrency';
  const USD = 80; 

  const CUR = [
    ['pd', 'Покедоллар'], ['crown', 'Крона'], ['floren', 'Флорен'], ['oren', 'Орен'],
    ['bead', 'Бусина'], ['kgs', 'Сом (KGS)'], ['usd', 'Доллар США']
  ];
  const nameOf = (key) => CUR.find(c => c[0] === key)[1];
  const state = { from: 'pd', to: 'kgs' };

  const read = (id) => {
    const v = parseFloat(String($(id).value).replace(',', '.'));
    return Number.isFinite(v) && v > 0 ? v : null;
  };
  const fmt = (x) => x.toLocaleString('ru-RU', { maximumFractionDigits: 4 });

  const rates = () => {
    const crown = read('gc-crown');
    return {
      pd: read('gc-pd'),
      crown,
      floren: read('gc-floren'),
      oren: read('gc-oren'),
      bead: read('gc-bead'),
      kgs: 1,
      usd: USD
    };
  };

  const load = () => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY)) || {};
      ['crown', 'floren', 'oren', 'pd', 'bead'].forEach(k => { if (typeof s[k] === 'string') $('gc-' + k).value = s[k]; });
    } catch {}
  };
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ crown: $('gc-crown').value, floren: $('gc-floren').value, oren: $('gc-oren').value, pd: $('gc-pd').value, bead: $('gc-bead').value }));
    } catch {}
  };

  const render = () => {
    const r = rates(), amount = parseFloat(String($('gc-amount').value).replace(',', '.'));
    const result = $('gc-result'), table = $('gc-table');
    table.innerHTML = '';
    if (!Number.isFinite(amount) || amount < 0) { result.textContent = 'Введите сумму.'; return; }
    const convert = (to) => (r[state.from] && r[to] ? amount * r[state.from] / r[to] : null);

    const main = convert(state.to);
    result.textContent = main === null
      ? 'Для этой пары задайте курс в разделе «Курсы и допущения».'
      : `${fmt(amount)} ${nameOf(state.from)} = ${fmt(main)} ${nameOf(state.to)}`;

    CUR.forEach(([key, label]) => {
      if (key === state.from) return;
      const value = convert(key), row = document.createElement('tr');
      const a = document.createElement('td'), b = document.createElement('td');
      a.textContent = label;
      b.textContent = value === null ? 'задайте курс' : fmt(value);
      row.append(a, b); table.append(row);
    });
  };

  const chips = (boxId, which) => {
    const box = $(boxId); box.innerHTML = '';
    CUR.forEach(([key, label]) => {
      const active = state[which] === key;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'button-light filter-btn' + (active ? ' active' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(active));
      btn.textContent = label;
      btn.addEventListener('click', () => { state[which] = key; chips(boxId, which); render(); });
      box.append(btn);
    });
  };

  $('gc-swap').addEventListener('click', () => {
    [state.from, state.to] = [state.to, state.from];
    chips('gc-from', 'from'); chips('gc-to', 'to'); render();
  });
  $('gc-amount').addEventListener('input', render);
  ['gc-crown', 'gc-floren', 'gc-oren', 'gc-pd', 'gc-bead'].forEach(id => $(id).addEventListener('input', () => { save(); render(); }));

  // По лору: 6 оренов = 1 крона, 100 оренов = 9 флоренов
  $('gc-lore').addEventListener('click', () => {
    const crown = read('gc-crown');
    if (!crown) return;
    $('gc-oren').value = String(Math.round(crown / 6 * 10000) / 10000);
    $('gc-floren').value = String(Math.round(crown * 100 / 54 * 10000) / 10000);
    save(); render();
  });

  load();
  chips('gc-from', 'from'); chips('gc-to', 'to'); render();
})();
