const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mb = $('.menu'), nav = $('#nav');
mb.onclick = () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.textContent = o ? '閉じる' : 'メニュー'; };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { mb.click(); mb.focus(); } });
// ふたりの切り替え：押した人の色で画面ごと塗り替える
const sw = $('.sw');
if (sw) {
  const tabs = $$('[role=tab]', sw), pick = (t) => { tabs.forEach((x) => { const on = x === t, p = $('#' + x.getAttribute('aria-controls')); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; p.hidden = !on; p.classList.toggle('in', on); }); sw.dataset.now = t.id.slice(2); };
  tabs.forEach((t, i) => { t.onclick = () => pick(t); t.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); } }; });
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { $('.sw-p:not([hidden])', sw).classList.add('in'); o.disconnect(); } }), { threshold: .3 }).observe(sw);
}
// タレントがカーソル（スマホではスクロール）を目で追う

$$('[data-look]').forEach((el) => {
  const f = $$('img', el); let want = 3, now = 3, t;
  const step = () => { if (now === want) { t = 0; return; } f[now].classList.remove('on'); now += Math.sign(want - now); f[now].classList.add('on'); t = setTimeout(step, 45); };
  const to = (r) => { want = Math.max(0, Math.min(6, Math.round(r * 3 + 3))); if (!t) step(); };
  if (still) return;
  if (matchMedia('(hover:hover)').matches) el.parentElement.addEventListener('pointermove', (e) => { const b = el.getBoundingClientRect(); to((e.clientX - (b.left + b.width / 2)) / (innerWidth * .4)); });
  else addEventListener('scroll', () => { const b = el.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) to(-b.top / (innerHeight * .4) - .6); }, { passive: true });
});
// 給与の目安
const s = $('#sales');
if (s) { const d = () => { const v = +s.value, a = 28, c = Math.round(v * .03); $('#so').textContent = v + '万円'; $('#p1').textContent = '成果 ' + c + '万円'; $('#p2').textContent = '合計 ' + (a + c) + '万円'; $('.b0').style.width = a / 58 * 100 + '%'; $('.b1').style.width = c / 58 * 100 + '%'; $('.b1').textContent = c > 4 ? '成果' : ''; }; s.oninput = d; d(); }
// 問い合わせ
const fm = $('form');
if (fm) {
  const ab = new URLSearchParams(location.search).get('about') || '', tx = { rei: '白波レイさんへの依頼について', ito: '紅坂イトさんへの依頼について', tieup: 'タイアップの相談', job0: 'マネージャーに応募します。', job1: '企画営業に応募します。', job2: '動画編集に応募します。' }[ab];
  if (tx) { fm.body.value = tx + '\n'; if (ab.startsWith('job')) fm.kind.value = '採用への応募'; }
  const ms = { name: 'お名前を入力してください', mail: 'メールアドレスを「name@example.jp」の形で入力してください', body: '内容を入力してください' };
  const chk = (i) => { const ok = i.value.trim() && i.validity.valid; i.setAttribute('aria-invalid', !ok); let m = i.parentElement.querySelector('.er'); if (!ok && !m) { m = document.createElement('span'); m.className = 'er'; m.id = 'er-' + i.name; m.textContent = ms[i.name]; i.after(m); i.setAttribute('aria-describedby', m.id); } if (ok && m) m.remove(); return ok; };
  const need = $$('[required]', fm), cf = $('.cf'), ok = $('.ok');
  need.forEach((i) => i.addEventListener('input', () => i.getAttribute('aria-invalid') === 'true' && chk(i)));
  fm.onsubmit = (e) => { e.preventDefault(); const bad = need.filter((i) => !chk(i)); if (bad.length) return bad[0].focus(); const dl = $('dl', cf); dl.textContent = ''; for (const [l, v] of [['ご用件', fm.kind.value], ['お名前', fm.elements.name.value], ['会社名', fm.org.value || 'なし'], ['メールアドレス', fm.mail.value], ['内容', fm.body.value]]) { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = l; b.textContent = v; d.append(a, b); dl.append(d); } fm.hidden = true; cf.hidden = false; cf.focus(); };
  $('[data-back]').onclick = () => { cf.hidden = true; fm.hidden = false; need[0].focus(); };
  $('[data-send]').onclick = () => { cf.hidden = true; ok.hidden = false; ok.focus(); };
}

// 冒頭の絵：筆を置いた順番の地図（paint-*-o.webp）をたどって、絵を描き上げる
$$('.hero .col').forEach((col, n) => {
  const im = $('img', col), done = () => col.classList.add('done');
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 1372;
  const gl = !still && cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
  if (!gl) return done();
  const om = new Image(); om.src = im.getAttribute('src').replace('.webp', '-o.webp');
  Promise.all([im.decode(), om.decode()]).then(() => {
    const p = gl.createProgram(), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); };
    sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}');
    sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D b,o;uniform float t;void main(){float k=texture2D(o,v).r;float s=smoothstep(k-.004,k+.022,t);float w=s*(1.-smoothstep(k+.02,k+.11,t));vec3 c=texture2D(b,v).rgb;gl_FragColor=vec4(mix(vec3(.941,.922,.886),c*(1.-w*.16),s),1.);}');
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return done(); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    [im, om].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x); });
    gl.uniform1i(gl.getUniformLocation(p, 'b'), 0); gl.uniform1i(gl.getUniformLocation(p, 'o'), 1); const ut = gl.getUniformLocation(p, 't');
    let raf; const draw = (t) => { gl.uniform1f(ut, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const run = (from, ms, wait = 0) => { cancelAnimationFrame(raf); const s = performance.now() + wait; const f = (now) => { const k = Math.min(1, Math.max(0, (now - s) / ms)); draw(from + (1.12 - from) * k); if (k < 1) raf = requestAnimationFrame(f); else done(); }; raf = requestAnimationFrame(f); };
    draw(0); im.after(cv); run(0, n === 2 ? 2100 : 1500, n * 130);
    if (matchMedia('(hover:hover)').matches) col.addEventListener('pointerenter', () => { if (col.classList.contains('done')) run(.34, 800); });
  }).catch(done);
});
