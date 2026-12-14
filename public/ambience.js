// 계절별 배경 소리 (파일 없이 브라우저에서 직접 만들어요)
// 봄: 산들바람 + 꽃잎 사락사락 + 가끔 새소리 / 여름: 빗소리 / 가을: 풀벌레 / 겨울: 눈 오는 밤 바람 + 작은 종소리
(function () {
  let ctx = null, master = null, noise = null, cur = null, season = 'winter', on = false;
  try { on = localStorage.getItem('wr-sound') === 'on'; } catch (e) {}
  const VOL = 0.55;

  function setup() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noise = buf;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function noiseSrc() { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.loopStart = Math.random(); s.start(); return s; }
  function filt(type, f, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; }
  function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function chain(...n) { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; }
  function lfo(param, rate, depth) { const o = ctx.createOscillator(), g = gain(depth); o.frequency.value = rate; o.connect(g).connect(param); o.start(); return o; }
  // 짧은 소리 하나 (잡음 톡 / 사인 핑)
  function blip(out, t, { f = 3000, q = 4, dur = 0.05, v = 0.1, tone = false, f2 = 0 }) {
    let src;
    if (tone) { src = ctx.createOscillator(); src.type = 'sine'; src.frequency.setValueAtTime(f, t); if (f2) src.frequency.exponentialRampToValueAtTime(f2, t + dur); }
    else { src = ctx.createBufferSource(); src.buffer = noise; }
    const b = tone ? null : filt('bandpass', f, q), g = gain(0);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.01, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    (b ? chain(src, b, g) : chain(src, g)).connect(out);
    src.start(t, tone ? 0 : Math.random() * 1.5); src.stop(t + dur + 0.05);
  }

  const MAKERS = {
    summer(out) { // 빗소리
      const st = [];
      st.push(chain(noiseSrc(), filt('highpass', 500), filt('lowpass', 5200), gain(0.22)));
      st.push(chain(noiseSrc(), filt('lowpass', 260), gain(0.12)));
      st.forEach(n => n.connect(out));
      const tick = () => { const t = ctx.currentTime; for (let i = 0; i < 6; i++) blip(out, t + rnd(0, 0.2), { f: rnd(1800, 6500), q: rnd(3, 9), dur: rnd(0.015, 0.05), v: rnd(0.03, 0.12) }); };
      return { nodes: st, every: [tick, 200, 200] };
    },
    winter(out) { // 눈 오는 밤 바람 + 작은 종
      const w = chain(noiseSrc(), filt('bandpass', 420, 0.7), gain(0.09));
      const o = lfo(w.gain, 0.08, 0.06);
      w.connect(out);
      const bell = () => { const t = ctx.currentTime, f = [1318, 1568, 1760, 2093, 2349][Math.floor(rnd(0, 5))]; blip(out, t, { tone: true, f, dur: 2.4, v: 0.025 }); blip(out, t, { tone: true, f: f * 2.01, dur: 1.2, v: 0.008 }); };
      return { nodes: [w, o], every: [bell, 2500, 6000] };
    },
    spring(out) { // 산들바람 + 꽃잎 사락 + 새
      const w = chain(noiseSrc(), filt('bandpass', 1100, 0.6), gain(0.035));
      const o = lfo(w.gain, 0.15, 0.025);
      w.connect(out);
      const petal = () => { const t = ctx.currentTime; for (let i = 0; i < 3; i++) blip(out, t + i * rnd(0.04, 0.09), { f: rnd(3500, 7000), q: 1.5, dur: rnd(0.12, 0.25), v: rnd(0.015, 0.035) }); };
      const bird = () => { const t = ctx.currentTime, n = Math.floor(rnd(2, 5)), base = rnd(2600, 3600); for (let i = 0; i < n; i++) blip(out, t + i * 0.13, { tone: true, f: base, f2: base * rnd(1.2, 1.5), dur: 0.09, v: 0.03 }); };
      return { nodes: [w, o], every: [petal, 700, 1800], every2: [bird, 4000, 9000] };
    },
    autumn(out) { // 풀벌레 (귀뚜라미 두 마리)
      const amb = chain(noiseSrc(), filt('lowpass', 900), gain(0.02)); amb.connect(out);
      const cricket = f => () => { const t = ctx.currentTime; for (let i = 0; i < 3; i++) blip(out, t + i * 0.045, { tone: true, f: f + rnd(-30, 30), dur: 0.028, v: 0.045 }); };
      return { nodes: [amb], every: [cricket(4400), 420, 640], every2: [cricket(3900), 550, 900] };
    }
  };

  function loop([fn, a, b], st) { const go = () => { if (st.dead) return; fn(); st.timers.push(setTimeout(go, rnd(a, b))); }; st.timers.push(setTimeout(go, rnd(0, a))); }
  function start(name) {
    if (!ctx || !MAKERS[name]) return;
    const out = gain(0); out.connect(master);
    const m = MAKERS[name](out), st = { out, nodes: m.nodes, timers: [], dead: false };
    if (m.every) loop(m.every, st);
    if (m.every2) loop(m.every2, st);
    out.gain.setTargetAtTime(1, ctx.currentTime, 0.6);
    return st;
  }
  function stop(st) {
    if (!st) return;
    st.dead = true; st.timers.forEach(clearTimeout);
    st.out.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
    setTimeout(() => { st.nodes.forEach(n => { try { n.disconnect(); if (n.stop) n.stop(); } catch (e) {} }); st.out.disconnect(); }, 2000);
  }
  function apply() {
    if (!on) { if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.3); stop(cur); cur = null; return; }
    setup(); if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    master.gain.setTargetAtTime(VOL, ctx.currentTime, 0.5);
    if (!cur || cur.name !== season) { stop(cur); cur = start(season); if (cur) cur.name = season; }
  }
  function paintBtn() {
    const b = document.getElementById('sndBtn'); if (!b) return;
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? '🔊' : '🔇';
    b.setAttribute('aria-label', on ? '계절 소리 끄기' : '계절 소리 켜기');
  }
  window.Ambience = {
    season(name) { season = name; if (on && ctx) apply(); },
    toggle() { on = !on; try { localStorage.setItem('wr-sound', on ? 'on' : 'off'); } catch (e) {} paintBtn(); apply(); }
  };
  // 켜 둔 상태로 다시 왔으면, 브라우저 규칙상 첫 터치/클릭 때 소리를 시작해요
  const firstTouch = () => { if (on) apply(); removeEventListener('pointerdown', firstTouch); removeEventListener('keydown', firstTouch); };
  addEventListener('pointerdown', firstTouch); addEventListener('keydown', firstTouch);
  document.addEventListener('visibilitychange', () => { if (ctx && on) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
  document.addEventListener('DOMContentLoaded', paintBtn); paintBtn();
})();
