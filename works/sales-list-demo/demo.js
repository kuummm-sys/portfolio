/* 営業先リストの自動作成デモ（架空のデータ）。外部ライブラリなし。 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 架空のデータ ---------- */
  const AREAS = [
    { id: 'sapporo', label: '札幌市中央区', towns: ['南3条西', '北1条西', '大通西', '円山', '宮の森', '桑園', '南8条西', '北4条東'] },
    { id: 'osaka', label: '大阪市中央区', towns: ['心斎橋筋', '南船場', '北浜', '谷町', '島之内', '上本町', '東心斎橋', '本町'] },
    { id: 'fukuoka', label: '福岡市博多区', towns: ['博多駅前', '中洲', '祇園町', '住吉', '美野島', '千代', '吉塚', '東比恵'] },
  ];
  const INDS = [
    { id: 'hair', label: '美容室', who: '美容室を探す方', pats: ['hair {r}', 'salon {r}', 'atelier {r}'], words: ['Lumo', 'Sora', 'Nagi', 'Rin', 'Hana', 'Coco', 'Mio', 'Fika', 'Tsumugi', 'Yuu'] },
    { id: 'seitai', label: '整体院', who: '整体院を探す方', pats: ['{w}整体院', '整体院{w}', '{w}ボディケア'], words: ['ひだまり', 'くすのき', 'やすらぎ', 'あおば', 'みどり', 'ことぶき', 'はるか', 'ゆるり'] },
    { id: 'food', label: '飲食店', who: 'お店を探す方', pats: ['食堂{w}', '{w}亭', 'café {r}', '{w}屋'], words: ['こめつぶ', 'あさひ', 'つばめ', 'いろは', 'まるや', 'ひので', 'よつば'] },
    { id: 'build', label: '工務店', who: '家づくりを考えている方', pats: ['{s}工務店', '{s}建工', '{s}ホーム'], words: [] },
    { id: 'school', label: '教室・塾', who: '習いごとを探す保護者', pats: ['{w}ピアノ教室', '{w}学習塾', '{w}英語教室', '{w}書道教室'], words: ['あかね', 'そら', 'こだま', 'ひかり', 'つくし', 'みなみ'] },
    { id: 'shigyo', label: '士業', who: '相談先を探す方', pats: ['{s}行政書士事務所', '{s}税理士事務所', '{s}社労士事務所'], words: [] },
  ];
  const ROMA = ['Lumo', 'Sora', 'Nagi', 'Rin', 'Hana', 'Coco', 'Mio', 'Fika', 'Yuu', 'Oto', 'Kura', 'Tomo'];
  const SURN = ['森下', '青木', '北斗', '大和', '松浦', '三浦', '高橋', '桜井', '佐藤', '中村', '小林', '加藤'];
  const SLUG = { hair: 'hair', seitai: 'seitai', food: 'shokudo', build: 'koumuten', school: 'kyoshitsu', shigyo: 'office' };

  function rng(seedStr) {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  function makeBiz(area, ind) {
    const r = rng(area.id + ':' + ind.id);
    const n = 6 + Math.floor(r() * 4);
    const used = new Set(), usedUrl = new Set();
    const out = [];
    for (let i = 0; i < n; i++) {
      let name, tries = 0;
      do {
        const p = pick(r, ind.pats);
        name = p.replace('{w}', pick(r, ind.words.length ? ind.words : SURN)).replace('{r}', pick(r, ROMA)).replace('{s}', pick(r, SURN));
      } while (used.has(name) && ++tries < 20);
      if (used.has(name)) continue;
      used.add(name);
      const town = pick(r, area.towns);
      const chome = 1 + Math.floor(r() * 9);
      const b = { id: area.id + '-' + ind.id + '-' + i, name, ind: ind.label, who: ind.who, addr: area.label + town + chome + '丁目', x: 40 + r() * 520, y: 40 + r() * 300 };
      b.site = r() < 0.8;
      if (b.site) {
        const en = name.match(/[A-Za-z]{3,}/g); const base = SLUG[ind.id] + '-' + (en ? en[en.length - 1] : ROMA[Math.floor(r() * ROMA.length)]).toLowerCase(); let url = base, k = 2;
        while (usedUrl.has(url)) url = base + k++;
        usedUrl.add(url); b.url = url + '.example';
        b.ssl = r() < 0.86;
        b.mobile = r() < 0.72;
        b.desc = r() < 0.62;
        b.og = r() < 0.45;
        b.h1 = r() < 0.8 ? 1 : (r() < 0.5 ? 0 : 3);
        b.imgs = 3 + Math.floor(r() * 12);
        b.noalt = r() < 0.55 ? 0 : 1 + Math.floor(r() * Math.min(6, b.imgs));
        b.year = r() < 0.55 ? 2025 + Math.floor(r() * 2) : 2016 + Math.floor(r() * 8);
        b.speed = Math.round(b.mobile ? 45 + r() * 50 : 22 + r() * 40);
        b.tel = r() < 0.6;
        grade(b);
      } else {
        b.score = null; b.g = 'none';
      }
      note(b);
      out.push(b);
    }
    return out;
  }

  // 気になる点：重いものから順に
  function issues(b) {
    const list = [];
    if (!b.ssl) list.push({ k: 'ssl', w: 25, t: 'SSL なし（「保護されていない通信」と出る）' });
    if (!b.mobile) list.push({ k: 'mobile', w: 25, t: 'スマホ表示の設定なし' });
    if (b.year <= 2023) list.push({ k: 'year', w: 10, t: '更新が ' + b.year + ' 年で止まって見える' });
    if (b.speed < 50) list.push({ k: 'speed', w: 10, t: 'スマホの表示が遅い（' + b.speed + '点）' });
    if (!b.desc) list.push({ k: 'desc', w: 10, t: '検索結果の説明文がない' });
    if (!b.og) list.push({ k: 'og', w: 5, t: 'SNS で送ったときの画像がない' });
    if (b.h1 !== 1) list.push({ k: 'h1', w: 5, t: '大見出し（h1）が ' + b.h1 + ' 個' });
    if (b.noalt) list.push({ k: 'alt', w: 5, t: '説明のない画像が ' + b.noalt + ' 枚' });
    return list;
  }
  function grade(b) {
    b.iss = issues(b);
    b.score = Math.max(0, 100 - b.iss.reduce((s, i) => s + i.w, 0));
    b.g = b.score >= 90 ? 'A' : b.score >= 60 ? 'B' : 'C';
  }
  function note(b) {
    if (b.g === 'none') { b.top = 'ホームページが見つからない'; b.ai = b.name + '様は、検索してもホームページが見つかりませんでした。地図の情報だけでは伝わりにくいメニューや料金を1ページにまとめると、初めての方が来店を決めやすくなります。'; return; }
    const t = b.iss[0];
    b.top = t ? t.t + (b.iss.length > 1 ? '（ほか ' + (b.iss.length - 1) + ' 件）' : '') : '大きな問題なし';
    const M = {
      ssl: b.name + '様のサイトは、ブラウザに「保護されていない通信」と表示される状態です。お問い合わせの前に離れてしまう方が出やすいため、SSL の設定をおすすめします。',
      mobile: 'スマホで開くと、パソコン向けの画面が縮んで表示され、文字が小さく読みにくい状態です。' + b.who + 'の多くはスマホで探すため、スマホ向けに整えると問い合わせにつながりやすくなります。',
      year: 'サイトの更新が ' + b.year + ' 年ごろで止まって見えます。料金や営業時間が今も正しいことが伝わるよう、最新の情報に整えるご提案ができます。',
      speed: 'スマホでの表示の点数が ' + b.speed + ' 点と低めで、開くまでに時間がかかります。画像を軽くするだけでも改善できる見込みです。',
      desc: '検索結果に出る説明文が設定されておらず、' + b.who + 'に内容が伝わりにくい状態です。説明文を整えると、検索結果での見え方がよくなります。',
      og: 'LINE や SNS でページを送ったときに画像が出ない設定です。紹介されたときの見え方を整えられます。',
      h1: '大きな問題はありませんが、見出しの設定を整えると、検索に伝わる情報が増えます。',
      alt: '大きな問題はありませんが、画像に説明を付けると、検索や読み上げに伝わる情報が増えます。',
    };
    b.ai = t ? M[t.k] : '大きな問題は見つかりませんでした。今回の営業の対象からは外してよさそうです。';
  }

  /* ---------- 状態 ---------- */
  const state = { area: AREAS[0], inds: new Set(['hair', 'seitai', 'food']), rows: [], filter: 'all', sort: 'score', memo: {}, running: false };
  try { state.memo = JSON.parse(localStorage.getItem('sl-memo') || '{}'); } catch (e) { /* 保存できない環境 */ }
  const saveMemo = () => { try { localStorage.setItem('sl-memo', JSON.stringify(state.memo)); } catch (e) { /* 無視 */ } };

  /* ---------- 条件の部品 ---------- */
  const areaSeg = $('#areaSeg'), indChips = $('#indChips'), goBtn = $('#goBtn'), hint = $('#condHint');
  AREAS.forEach((a, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = a.label; b.dataset.id = a.id;
    b.setAttribute('aria-checked', i === 0 ? 'true' : 'false'); b.tabIndex = i === 0 ? 0 : -1;
    areaSeg.append(b);
  });
  areaSeg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setArea(b.dataset.id, true); });
  areaSeg.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const i = AREAS.indexOf(state.area), d = (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 1;
    setArea(AREAS[(i + d + AREAS.length) % AREAS.length].id, true);
    $('[aria-checked="true"]', areaSeg).focus();
  });
  function setArea(id, redraw) {
    if (state.running) return;
    state.area = AREAS.find(a => a.id === id);
    $$('button', areaSeg).forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    if (redraw) drawMap();
    syncGo();
  }
  INDS.forEach(ind => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = ind.label; b.dataset.id = ind.id;
    b.setAttribute('aria-pressed', state.inds.has(ind.id));
    indChips.append(b);
  });
  indChips.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || state.running) return;
    const id = b.dataset.id;
    state.inds.has(id) ? state.inds.delete(id) : state.inds.add(id);
    b.setAttribute('aria-pressed', state.inds.has(id));
    syncGo();
  });
  function syncGo() {
    const ok = state.inds.size > 0;
    goBtn.disabled = !ok || state.running;
    hint.textContent = ok ? state.area.label + '・' + state.inds.size + '業種で集めます' : '業種を1つ以上選んでください';
  }

  /* ---------- 地図 ---------- */
  const map = $('#map');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function drawMap() {
    map.innerHTML = '';
    const r = rng('map:' + state.area.id);
    map.append(el('rect', { x: 0, y: 0, width: 600, height: 380, rx: 18, class: 'm-bg' }));
    const g = el('g', { class: 'm-blocks' });
    for (let x = 18; x < 590; x += 58) for (let y = 18; y < 370; y += 52) {
      if (r() < 0.16) continue;
      g.append(el('rect', { x: x + r() * 6, y: y + r() * 6, width: 38 + r() * 10, height: 32 + r() * 8, rx: 4 }));
    }
    map.append(g);
    const ry = 90 + r() * 200;
    map.append(el('path', { class: 'm-river', d: `M-10 ${ry} C 160 ${ry - 70}, 300 ${ry + 90}, 610 ${ry - 20 + r() * 60}` }));
    const rd = el('g', { class: 'm-roads' });
    rd.append(el('path', { d: `M0 ${120 + r() * 40} H600`, class: 'wide' }));
    rd.append(el('path', { d: `M${200 + r() * 80} 0 V380`, class: 'wide' }));
    rd.append(el('path', { d: `M0 ${280 + r() * 40} C 200 ${260 + r() * 40}, 400 ${300 + r() * 30}, 600 ${270 + r() * 40}` }));
    rd.append(el('path', { d: `M${420 + r() * 80} 0 C ${430 + r() * 40} 140, ${400 + r() * 40} 260, ${440 + r() * 60} 380` }));
    map.append(rd);
    const lab = el('text', { x: 22, y: 360, class: 'm-label' }); lab.textContent = state.area.label + '（架空の地図）';
    map.append(lab);
    map.append(el('g', { id: 'pins' }));
  }
  function addPin(b) {
    const pins = $('#pins', map);
    const p = el('g', { class: 'sl-pin g-' + b.g, transform: `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`, 'data-id': b.id, tabindex: '-1' });
    const inner = el('g', { class: 'sl-pin-in' });
    inner.append(el('circle', { r: 12, class: 'halo' }));
    inner.append(el('circle', { r: 6.5, class: 'dot' }));
    const t = el('title', {}); t.textContent = b.name;
    p.append(t, inner);
    pins.append(p);
    p.addEventListener('click', () => openDrawer(b.id));
  }
  function repaintPin(b) {
    const p = $(`.sl-pin[data-id="${b.id}"]`, map); if (!p) return;
    p.setAttribute('class', 'sl-pin g-' + b.g + ' graded');
  }

  /* ---------- 実行 ---------- */
  const steps = $('#steps'), sum = $('#sum'), sheet = $('#sheet'), tbody = $('#rows');
  function setStep(k, n, done) {
    const li = $(`[data-k="${k}"]`, steps);
    li.classList.add('on'); if (done) li.classList.add('done');
    $('em', li).textContent = n + '件';
  }
  function counts() {
    const c = { all: state.rows.length, none: 0, A: 0, B: 0, C: 0 };
    state.rows.forEach(b => { if (b.shown >= 2) c[b.g]++; });
    $$('[data-n]', sum).forEach(e => { e.textContent = c[e.dataset.n]; });
  }
  $('#cond').addEventListener('submit', async e => {
    e.preventDefault();
    if (state.running || !state.inds.size) return;
    closeDrawer();
    state.running = true; syncGo(); goBtn.textContent = '集めています…';
    document.body.classList.add('sl-running');
    drawMap();
    $$('li', steps).forEach(li => { li.classList.remove('on', 'done'); $('em', li).textContent = '0件'; });
    state.rows = [];
    INDS.filter(i => state.inds.has(i.id)).forEach(ind => { state.rows.push(...makeBiz(state.area, ind)); });
    // 並びを地図の上でばらけさせる
    const r = rng('order:' + state.area.id + [...state.inds].join());
    state.rows.sort(() => r() - 0.5);
    state.rows.forEach(b => { b.shown = 0; });
    sheet.hidden = false;
    state.filter = 'all'; $$('button', $('#tabs')).forEach(t => t.setAttribute('aria-pressed', t.dataset.f === 'all'));
    tbody.innerHTML = ''; counts();

    for (let i = 0; i < state.rows.length; i++) {
      const b = state.rows[i]; b.shown = 1; addPin(b); appendRow(b, true); setStep('collect', i + 1); counts();
      await wait(70);
    }
    setStep('collect', state.rows.length, true);
    for (let i = 0; i < state.rows.length; i++) {
      const b = state.rows[i]; b.shown = 2; repaintPin(b); updateRow(b); setStep('check', i + 1); counts();
      await wait(55);
    }
    setStep('check', state.rows.length, true);
    for (let i = 0; i < state.rows.length; i++) {
      const b = state.rows[i]; b.shown = 3; updateRow(b); setStep('note', i + 1);
      await wait(35);
    }
    setStep('note', state.rows.length, true);
    state.running = false; goBtn.textContent = 'もう一度集める'; syncGo();
    document.body.classList.remove('sl-running');
    render();
  });

  /* ---------- 表 ---------- */
  const GL = { A: 'A', B: 'B', C: 'C', none: 'なし' };
  function rowHTML(b) {
    const g = b.shown >= 2 ? `<span class="gr g-${b.g}">${GL[b.g]}</span>${b.score != null ? `<small>${b.score}点</small>` : ''}` : '<span class="gr wait">…</span>';
    const top = b.shown >= 3 ? esc(b.top) : '<span class="sk"></span>';
    const memo = state.memo[b.id] || '';
    return `<th scope="row"><b>${esc(b.name)}</b><small>${b.site ? esc(b.url) : 'サイトなし'}</small></th>`
      + `<td data-l="業種">${esc(b.ind)}</td><td data-l="所在地">${esc(b.addr)}</td><td data-l="判定" class="c-g">${g}</td><td data-l="気になる点" class="c-top">${top}</td>`
      + `<td data-l="営業メモ" class="c-memo"><select aria-label="${esc(b.name)}の営業メモ" data-id="${b.id}"><option value=""${memo === '' ? ' selected' : ''}>未対応</option><option value="sent"${memo === 'sent' ? ' selected' : ''}>送付済み</option><option value="skip"${memo === 'skip' ? ' selected' : ''}>見送り</option></select></td>`;
  }
  function appendRow(b, anim) {
    const tr = document.createElement('tr');
    tr.dataset.id = b.id; tr.tabIndex = 0;
    if (anim && !reduce) tr.classList.add('enter');
    tr.innerHTML = rowHTML(b);
    tbody.append(tr);
  }
  function updateRow(b) {
    const tr = $(`tr[data-id="${b.id}"]`, tbody); if (!tr) return;
    tr.innerHTML = rowHTML(b);
    if (!reduce) { tr.classList.remove('flash'); void tr.offsetWidth; tr.classList.add('flash'); }
  }
  const pass = b => state.filter === 'all' || (state.filter === 'hot' ? (b.g === 'none' || b.g === 'C' || b.g === 'B') : b.g === state.filter);
  function sorted() {
    const a = state.rows.slice();
    if (state.running) return a;
    if (state.sort === 'score') a.sort((x, y) => (x.score ?? -1) - (y.score ?? -1));
    if (state.sort === 'name') a.sort((x, y) => x.name.localeCompare(y.name, 'ja'));
    if (state.sort === 'ind') a.sort((x, y) => x.ind.localeCompare(y.ind, 'ja') || (x.score ?? -1) - (y.score ?? -1));
    return a;
  }
  function render() {
    tbody.innerHTML = '';
    const list = sorted().filter(pass);
    list.forEach(b => appendRow(b, false));
    if (!list.length && state.rows.length) tbody.innerHTML = '<tr class="empty"><td colspan="6">この絞り込みに当てはまる事業者はありません。</td></tr>';
    $$('.sl-pin', map).forEach(p => { const b = state.rows.find(x => x.id === p.dataset.id); p.classList.toggle('dim', !!b && !pass(b)); });
  }
  $('#tabs').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || state.running) return;
    state.filter = t.dataset.f;
    $$('button', $('#tabs')).forEach(x => x.setAttribute('aria-pressed', x === t));
    render();
  });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; if (!state.running) render(); });
  tbody.addEventListener('change', e => {
    const s = e.target.closest('select'); if (!s) return;
    state.memo[s.dataset.id] = s.value; saveMemo();
  });
  tbody.addEventListener('click', e => {
    if (e.target.closest('select')) return;
    const tr = e.target.closest('tr[data-id]'); if (tr) openDrawer(tr.dataset.id);
  });
  tbody.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.target.closest('select')) return;
    const tr = e.target.closest('tr[data-id]'); if (tr) openDrawer(tr.dataset.id);
  });
  tbody.addEventListener('mouseover', e => {
    const tr = e.target.closest('tr[data-id]');
    $$('.sl-pin.hl', map).forEach(p => p.classList.remove('hl'));
    if (tr) { const p = $(`.sl-pin[data-id="${tr.dataset.id}"]`, map); if (p) p.classList.add('hl'); }
  });
  tbody.addEventListener('mouseleave', () => $$('.sl-pin.hl', map).forEach(p => p.classList.remove('hl')));

  /* ---------- CSV ---------- */
  $('#csvBtn').addEventListener('click', () => {
    const head = ['事業者', '業種', '所在地', 'URL', '判定', '点数', 'SSL', 'スマホ対応', '説明文', 'SNS画像', 'スマホの速さ', '更新の年', '気になる点', '営業文に使える一言', '営業メモ'];
    const yn = v => v === undefined ? '' : (v ? '○' : '×');
    const memoL = { '': '未対応', sent: '送付済み', skip: '見送り' };
    const lines = [head].concat(sorted().filter(pass).map(b => [b.name, b.ind, b.addr, b.url || '', GL[b.g], b.score ?? '', yn(b.ssl), yn(b.mobile), yn(b.desc), yn(b.og), b.speed ?? '', b.year ?? '', b.top, b.ai, memoL[state.memo[b.id] || '']]));
    const csv = '﻿' + lines.map(l => l.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = '営業先リスト_' + state.area.label + '_見本.csv';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  /* ---------- 詳細 ---------- */
  const drawer = $('#drawer'), scrim = $('#scrim');
  let lastFocus = null, current = null;
  function openDrawer(id) {
    const b = state.rows.find(x => x.id === id); if (!b || b.shown < 3) return;
    current = b; lastFocus = document.activeElement;
    $('#dInd').textContent = b.ind;
    $('#dTitle').textContent = b.name;
    $('#dMeta').textContent = b.addr + (b.site ? '　' + b.url : '　ホームページなし');
    $('#dScore').innerHTML = b.g === 'none'
      ? '<span class="gr g-none">なし</span><p>ホームページが見つかりませんでした。</p>'
      : `<span class="gr g-${b.g}">${b.g}</span><p><b>${b.score}</b> 点 / 100</p>`;
    const C = b.site ? [
      ['SSL（https）', b.ssl], ['スマホ表示の設定', b.mobile], ['検索結果の説明文', b.desc], ['SNS 用の画像', b.og],
      ['大見出し（h1）が1つ', b.h1 === 1], ['画像の説明', !b.noalt, b.noalt ? b.noalt + ' 枚なし' : ''],
      ['更新の年', b.year > 2023, b.year + ' 年'], ['スマホでの表示の速さ', b.speed >= 50, b.speed + ' 点'], ['電話のタップ', b.tel, b.tel ? '' : '番号が文字だけ'],
    ] : [];
    $('#dChecks').innerHTML = C.map(([t, ok, v], i) => `<li class="${ok ? 'ok' : 'ng'}" style="--i:${i}"><i aria-hidden="true">${ok ? '○' : '×'}</i><span>${t}</span>${v ? `<small>${v}</small>` : ''}<span class="sr-only">${ok ? '問題なし' : '要改善'}</span></li>`).join('');
    $('#dAi').textContent = b.ai;
    $('#dCopy').textContent = 'この文をコピー';
    drawer.setAttribute('aria-hidden', 'false'); drawer.classList.add('open');
    scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on'));
    document.documentElement.classList.add('sl-lock');
    setTimeout(() => $('.sl-drawer-in', drawer).focus(), reduce ? 0 : 60);
    $$('.sl-pin.sel', map).forEach(p => p.classList.remove('sel'));
    const p = $(`.sl-pin[data-id="${b.id}"]`, map); if (p) p.classList.add('sel');
  }
  function closeDrawer() {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('on'); setTimeout(() => { scrim.hidden = true; }, reduce ? 0 : 250);
    document.documentElement.classList.remove('sl-lock');
    $$('.sl-pin.sel', map).forEach(p => p.classList.remove('sel'));
    const back = lastFocus && lastFocus.isConnected ? lastFocus : (current && $(`tr[data-id="${current.id}"]`, tbody));
    if (back) back.focus();
  }
  $('#dClose').addEventListener('click', closeDrawer);
  scrim.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => {
    if (!drawer.classList.contains('open')) return;
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'Tab') {
      const f = $$('button, [href], select, [tabindex="-1"].sl-drawer-in', drawer).filter(x => !x.disabled);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#dCopy').addEventListener('click', async () => {
    if (!current) return;
    try { await navigator.clipboard.writeText(current.ai); $('#dCopy').textContent = 'コピーしました'; }
    catch (e) { $('#dCopy').textContent = 'コピーできませんでした'; }
  });

  /* ---------- この場で本物の診断 ---------- */
  const liveOut = $('#liveOut'), liveBtn = $('#liveBtn');
  liveBtn.addEventListener('click', async () => {
    const path = $('#liveSel').value;
    liveBtn.disabled = true; liveBtn.textContent = '診断しています…';
    liveOut.innerHTML = '<p class="sl-live-empty">ページを読み込んでいます…</p>';
    try {
      const t0 = performance.now();
      const res = await fetch(path, { cache: 'no-store' });
      if (!res.ok) throw new Error('status ' + res.status);
      const text = await res.text();
      const ms = Math.round(performance.now() - t0);
      const doc = new DOMParser().parseFromString(text, 'text/html');
      const meta = n => (doc.querySelector(`meta[name="${n}"],meta[property="${n}"]`) || {}).content || '';
      const imgs = [...doc.querySelectorAll('img')];
      const noalt = imgs.filter(i => !(i.getAttribute('alt') || '').trim()).length;
      const h1 = doc.querySelectorAll('h1').length;
      const years = (text.match(/(?:©|&copy;|Copyright)[^0-9]{0,20}((?:19|20)\d\d)/g) || []).map(s => +s.slice(-4));
      const title = (doc.querySelector('title') || {}).textContent || '';
      const desc = meta('description');
      const checks = [
        ['SSL（https）', location.protocol === 'https:', location.protocol === 'https:' ? 'https で配信' : 'この画面は https ではありません'],
        ['スマホ表示の設定', /width=device-width/.test(meta('viewport')), ''],
        ['タイトル', !!title.trim(), title.trim() ? title.trim().length + ' 字' : ''],
        ['検索結果の説明文', !!desc, desc ? desc.length + ' 字' : ''],
        ['SNS 用の画像', !!meta('og:image'), ''],
        ['大見出し（h1）が1つ', h1 === 1, h1 + ' 個'],
        ['画像の説明', noalt === 0, noalt + ' / ' + imgs.length + ' 枚なし'],
        ['ページの重さ', text.length < 1.5e6, Math.round(new Blob([text]).size / 1024) + ' KB'],
        ['読み込みにかかった時間', ms < 1500, ms + ' ミリ秒'],
      ];
      if (years.length) checks.push(['©の年', Math.max(...years) > 2023, Math.max(...years) + ' 年']);
      const ng = checks.filter(c => !c[1]).length;
      const score = Math.max(0, 100 - ng * 12);
      const g = score >= 90 ? 'A' : score >= 60 ? 'B' : 'C';
      liveOut.innerHTML = `<div class="sl-live-head"><span class="gr g-${g}">${g}</span><p><b>${score}</b> 点<small>${esc(path)} を今読み込んだ結果</small></p></div>`
        + `<ul class="sl-checks">${checks.map(([t, ok, v], i) => `<li class="${ok ? 'ok' : 'ng'}" style="--i:${i}"><i aria-hidden="true">${ok ? '○' : '×'}</i><span>${t}</span>${v ? `<small>${esc(v)}</small>` : ''}<span class="sr-only">${ok ? '問題なし' : '要改善'}</span></li>`).join('')}</ul>`;
    } catch (err) {
      liveOut.innerHTML = '<p class="sl-live-empty">ページを読み込めませんでした。この診断は arpeda.jp の上で動きます（ファイルを直接開いた場合は動きません）。</p>';
    }
    liveBtn.disabled = false; liveBtn.textContent = '診断する';
  });

  drawMap(); syncGo();
  if (location.hash === '#run') $('#cond').requestSubmit();
})();
