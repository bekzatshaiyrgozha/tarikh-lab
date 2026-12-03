import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import * as THREE from "three";
import { ERA_COLORS } from "../lib/eras";
import { getThumb } from "../api/wikiApi";
import { useI18n } from "../i18n/I18n";

/*
 * 3D "time spiral" inside a Kazakh yurt (kerege walls, uyk poles, shañyraq on top).
 * React owns the panel and the buttons; three.js owns the canvas.
 * This file is loaded lazily (React.lazy), so three.js is downloaded only when the home page shows it.
 */

const ERAS = Object.keys(ERA_COLORS);
const BRIGHT = ["#c9774a", "#4f8fd6", "#9b7ad1", "#e0a43a", "#3fbf95", "#e45d77"]; // era colours, lighter for the night sky
const GOLD = 0xf3c66b;
const PORTRAITS = [1, 6, 8, 11, 19, 26, 47, 53, 55, 78, 94, 105]; // floating photos along the spiral
const FAMOUS = [1, 3, 5, 8, 9, 11, 19, 26, 27, 28, 29, 30, 42, 47, 49, 53, 54, 55, 62, 68, 75, 76, 77, 78, 87, 94, 95, 105, 115, 122, 128];
// piecewise time scale: more room where more people lived
const SEG = [[-600, 0], [400, 0.1], [1400, 0.3], [1700, 0.48], [1800, 0.62], [2030, 1]];
export const tOf = (y) => { for (let i = 1; i < SEG.length; i++) { const [a, ta] = SEG[i - 1], [b, tb] = SEG[i]; if (y <= b) return ta + ((Math.max(y, a) - a) / (b - a)) * (tb - ta); } return 1; };
const yearOf = (t) => { for (let i = 1; i < SEG.length; i++) { const [a, ta] = SEG[i - 1], [b, tb] = SEG[i]; if (t <= tb) return a + ((t - ta) / (tb - ta)) * (b - a); } return 2030; };
const TURNS = 2.4, H = 7.6, R = 2.3, LANE = 0.19;
const spot = (t, lane) => { const a = t * TURNS * Math.PI * 2, r = R + lane * LANE; return new THREE.Vector3(Math.cos(a) * r, t * H - H / 2, Math.sin(a) * r); };

function textSprite(text, color, size = 34) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 96;
  const x = c.getContext("2d"); x.font = `600 ${size}px JUZ40, "Golos Text Variable", sans-serif`; x.fillStyle = color; x.textAlign = "center"; x.fillText(text, 256, 62);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.scale.set(2.6, 0.49, 1); return s;
}

/** Builds the whole scene inside `el`. Returns controls, or null when WebGL is not available. */
function buildScene(el, people, labels, on) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { return null; }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(el.clientWidth, el.clientHeight); el.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a121c); scene.fog = new THREE.Fog(0x0a121c, 18, 40);
  const cam = new THREE.PerspectiveCamera(42, el.clientWidth / el.clientHeight, 0.1, 150);
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x1a2a40, 1.5));
  const sun = new THREE.DirectionalLight(0xffe2a8, 1.4); sun.position.set(4, 12, 8); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);

  // stars
  const sp = []; for (let i = 0; i < 900; i++) { const r = 30 + Math.random() * 25, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1); sp.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.65 })));

  // lives: lanes so that bars do not overlap
  const F = people.map((p) => ({ ...p, tb: tOf(p.from), te: tOf(p.to), era: Math.max(0, ERAS.indexOf(p.era)) })).sort((a, b) => a.tb - b.tb), ends = [];
  F.forEach((f) => { let l = ends.findIndex((e) => e < f.tb - 0.004); if (l < 0) { l = ends.length; ends.push(0); } ends[l] = f.te; f.lane = l; });

  // yurt: kerege lattice, uyk poles, shañyraq
  const KR = R + ends.length * LANE + 0.55, Y0 = -H / 2 - 0.5, Y1 = H / 2 + 0.35, YS = Y1 + 2.5, SR = 1.05;
  const lat = [];
  for (let k = 0; k < 44; k++) for (const s of [1, -1]) { const a0 = (k / 44) * Math.PI * 2; for (let i = 0; i < 16; i++) [i / 16, (i + 1) / 16].forEach((w) => { const a = a0 + s * w * 1.1; lat.push(new THREE.Vector3(Math.cos(a) * KR, Y0 + w * (Y1 - Y0), Math.sin(a) * KR)); }); }
  root.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lat), new THREE.LineBasicMaterial({ color: 0xb8862b, transparent: true, opacity: 0.16 })));
  [Y0, Y1].forEach((y) => { const t = new THREE.Mesh(new THREE.TorusGeometry(KR, 0.035, 6, 120), new THREE.MeshBasicMaterial({ color: 0xb8862b, transparent: true, opacity: 0.5 })); t.rotation.x = Math.PI / 2; t.position.y = y; root.add(t); });
  const uy = [];
  for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2, c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(Math.cos(a) * KR, Y1, Math.sin(a) * KR), new THREE.Vector3(Math.cos(a) * KR * 0.55, YS - 0.2, Math.sin(a) * KR * 0.55), new THREE.Vector3(Math.cos(a) * SR, YS, Math.sin(a) * SR)); const p = c.getPoints(14); for (let i = 0; i < 14; i++) uy.push(p[i], p[i + 1]); }
  root.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(uy), new THREE.LineBasicMaterial({ color: 0xd9a441, transparent: true, opacity: 0.42 })));
  const gold = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.55, roughness: 0.3, emissive: 0x6b4a0c, emissiveIntensity: 0.6 });
  const crown = new THREE.Group(); crown.position.y = YS; root.add(crown);
  const rimS = new THREE.Mesh(new THREE.TorusGeometry(SR, 0.08, 10, 72), gold); rimS.rotation.x = Math.PI / 2; crown.add(rimS);
  for (let k = 0; k < 3; k++) for (const off of [-0.17, 0.17]) {
    const a = (k * Math.PI) / 3, dx = Math.cos(a), dz = Math.sin(a), px = -dz * off, pz = dx * off, h = Math.sqrt(SR * SR - off * off);
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(dx * h + px, 0, dz * h + pz), new THREE.Vector3(px, 0.62, pz), new THREE.Vector3(-dx * h + px, 0, -dz * h + pz));
    crown.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.04, 6, false), gold));
  }
  const gc = document.createElement("canvas"); gc.width = gc.height = 128; const gx = gc.getContext("2d"), grd = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,214,130,.55)"); grd.addColorStop(1, "rgba(255,214,130,0)"); gx.fillStyle = grd; gx.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(gc); glowTex.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(5, 5, 1); glow.position.y = YS + 0.3; root.add(glow);
  const spine = []; for (let i = 0; i <= 300; i++) spine.push(spot(i / 300, -1.4));
  root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(spine), new THREE.LineBasicMaterial({ color: 0x2c3e55 })));

  // year ticks inside, era names outside
  labels.ticks.forEach(([y, text]) => { const s = textSprite(text, "rgba(255,255,255,.55)", 30); s.position.copy(spot(tOf(y), -3.6)); root.add(s); });
  labels.eras.forEach(([y, e, text]) => { const p = spot(tOf(y) + 0.015, 0); p.multiplyScalar((KR + 0.9) / Math.hypot(p.x, p.z)).setY(tOf(y) * H - H / 2 + 0.15); const s = textSprite(text, BRIGHT[e]); s.position.copy(p); root.add(s); });

  // the 140 lives
  const meshes = F.map((f) => {
    const pts = [], n = Math.max(4, Math.ceil((f.te - f.tb) * 240)); for (let i = 0; i <= n; i++) pts.push(spot(f.tb + ((f.te - f.tb) * i) / n, f.lane));
    const hl = on.highlight.includes(f.id), col = new THREE.Color(hl ? GOLD : BRIGHT[f.era]);
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, hl ? 0.09 : 0.058, 6, false);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: hl ? 0.9 : 0.5, roughness: 0.45, transparent: true }));
    m.userData = f; f.total = geo.index.count; f.step = 36; f.mid = spot((f.tb + f.te) / 2, f.lane); root.add(m); return m;
  });

  // year ring
  const ring = new THREE.Mesh(new THREE.RingGeometry(R - 1.6, KR - 0.1, 120), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.045, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; root.add(ring);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(KR - 0.1, 0.03, 6, 120), new THREE.MeshBasicMaterial({ color: GOLD })); rim.rotation.x = Math.PI / 2; root.add(rim);

  // portraits from Wikipedia (skipped quietly when offline)
  const sprites = [];
  let alive = true;
  F.filter((f) => PORTRAITS.includes(f.id)).forEach((f) => {
    getThumb(f.name).then((url) => {
      if (!url || !alive) return; const img = new Image(); img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!alive) return; const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d");
        x.save(); x.beginPath(); x.arc(80, 80, 70, 0, Math.PI * 2); x.clip(); const k = Math.max(140 / img.width, 140 / img.height); x.drawImage(img, 80 - (img.width * k) / 2, 10, img.width * k, img.height * k); x.restore();
        x.lineWidth = 8; x.strokeStyle = on.highlight.includes(f.id) ? "#f3c66b" : BRIGHT[f.era]; x.beginPath(); x.arc(80, 80, 72, 0, Math.PI * 2); x.stroke();
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true })); const out = f.mid.clone(); out.multiplyScalar((Math.hypot(out.x, out.z) + 0.75) / Math.hypot(out.x, out.z)); out.y += 0.12;
        s.position.copy(out); s.scale.set(0.9, 0.9, 1); s.userData = f; root.add(s); sprites.push(s);
      };
      img.src = url;
    }).catch(() => {});
  });

  // state
  const st = { rotY: 0.5, rotX: 0.22, dist: 19, tDist: 19, camY: 0, tgtY: 0, auto: !reduced, reveal: reduced ? 1 : 0, playing: false, year: on.startYear, focus: null, visible: true, raf: 0 };
  const fit = () => { const a = el.clientWidth / el.clientHeight, need = 11.5, vf = (42 * Math.PI) / 360, hf = Math.atan(Math.tan(vf) * a); return Math.max(need / 2 / Math.tan(vf), (KR * (a < 1 ? 1.6 : 2.1)) / 2 / Math.tan(hf)) + 2; };
  st.base = fit(); st.dist = st.tDist = st.base;

  function paint() {
    const y = st.year, t = tOf(y); ring.position.y = rim.position.y = t * H - H / 2;
    meshes.forEach((m) => { const f = m.userData, onNow = st.focus ? st.focus.includes(f.id) : f.from <= y && f.to >= y; m.material.opacity = onNow ? 1 : st.focus ? 0.1 : 0.3; m.material.emissiveIntensity = onNow ? (on.highlight.includes(f.id) ? 1.1 : 0.95) : 0.25; });
    sprites.forEach((s) => { const f = s.userData; s.material.opacity = st.focus ? (st.focus.includes(f.id) ? 1 : 0.15) : f.from <= y && f.to >= y ? 1 : 0.55; });
  }

  const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
  const hit = (e) => { const r = el.getBoundingClientRect(); mv.x = ((e.clientX - r.left) / r.width) * 2 - 1; mv.y = -((e.clientY - r.top) / r.height) * 2 + 1; ray.setFromCamera(mv, cam); return ray.intersectObjects([...sprites, ...meshes.filter((m) => m.material.opacity > 0.2)])[0]; };
  let drag = null;
  const down = (e) => { drag = { x: e.clientX, y: e.clientY, ry: st.rotY, rx: st.rotX, moved: false, touch: e.pointerType === "touch" }; el.style.cursor = "grabbing"; };
  const up = (e) => { if (drag && !drag.moved) { const h = hit(e); on.pick(h ? h.object.userData : null); } drag = null; el.style.cursor = "grab"; };
  const move = (e) => {
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true; st.rotY = drag.ry + dx * 0.008; if (!drag.touch) st.rotX = Math.max(-0.5, Math.min(1, drag.rx + dy * 0.005)); on.hover(null); return; }
    if (e.pointerType === "touch") return; const h = hit(e), r = el.getBoundingClientRect(); on.hover(h ? { f: h.object.userData, x: e.clientX - r.left, y: e.clientY - r.top } : null);
  };
  const leave = () => { on.hover(null); drag = null; };
  el.addEventListener("pointerdown", down); el.addEventListener("pointerup", up); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave); el.addEventListener("pointercancel", leave);
  const ro = new ResizeObserver(() => { cam.aspect = el.clientWidth / el.clientHeight; cam.updateProjectionMatrix(); renderer.setSize(el.clientWidth, el.clientHeight); st.base = fit(); if (!st.focus && !st.playing) st.tDist = st.base; }); ro.observe(el);
  const io = new IntersectionObserver(([en]) => { st.visible = en.isIntersecting; }); io.observe(el);

  let frame = 0;
  function loop() {
    st.raf = requestAnimationFrame(loop);
    if (!st.visible || document.hidden) return;
    if (st.reveal < 1) { st.reveal = Math.min(1, st.reveal + 0.007); meshes.forEach((m) => { const f = m.userData, fr = Math.max(0, Math.min(1, (st.reveal - f.tb) / Math.max(0.02, f.te - f.tb))); m.visible = fr > 0; m.geometry.setDrawRange(0, Math.floor((fr * f.total) / f.step) * f.step); }); }
    if (st.playing) { const t = Math.min(1, tOf(st.year) + 0.0011); st.year = yearOf(t); st.tgtY = t * H - H / 2; paint(); if (++frame % 3 === 0) on.onYear(Math.round(st.year)); if (t >= 1) { st.playing = false; on.onYear(Math.round(st.year)); on.ended(); } }
    if (st.auto && !drag) st.rotY += st.focus ? 0.0008 : 0.0022;
    root.rotation.y = st.rotY; crown.rotation.y += 0.004;
    st.dist += (st.tDist - st.dist) * 0.05; st.camY += (st.tgtY - st.camY) * 0.05;
    scene.fog.near = st.dist - 4; scene.fog.far = st.dist + 24; // fog follows the camera, so a far camera (phones) still sees the spiral
    cam.position.set(0, st.camY + Math.sin(st.rotX) * st.dist + 0.6, Math.cos(st.rotX) * st.dist); cam.lookAt(0, st.camY, 0);
    renderer.render(scene, cam);
  }
  paint(); loop();

  return {
    setYear(y) { st.year = y; st.focus = null; st.tgtY = tOf(y) * H - H / 2; st.tDist = st.base * 0.8; paint(); },
    setFocus(ids, y) { st.focus = ids; st.year = y; paint(); },
    meet(ids) { st.playing = false; st.focus = ids; st.year = 1855; st.tgtY = tOf(1850) * H - H / 2; st.tDist = st.base * 0.56; st.rotY = -tOf(1850) * TURNS * Math.PI * 2 + Math.PI / 2; st.rotX = 0.08; st.auto = false; paint(); },
    reset() { st.playing = false; st.focus = null; st.tgtY = 0; st.tDist = st.base; st.rotX = 0.22; paint(); },
    play(v, restart = false) { st.playing = v; if (v) { st.focus = null; if (restart || st.year >= 2015) st.year = -550; st.tDist = st.base * 0.8; } },
    spin(v) { st.auto = v; },
    dispose() {
      alive = false; cancelAnimationFrame(st.raf); ro.disconnect(); io.disconnect();
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointerup", up); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); el.removeEventListener("pointercancel", leave);
      scene.traverse((o) => { o.geometry?.dispose(); const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach((m) => { m.map?.dispose(); m.dispose(); }); });
      renderer.dispose(); renderer.domElement.remove();
    },
  };
}

export default function TimeSpiral3D({ items, highlight = [], fallback = null }) {
  const { t, name, lang } = useI18n();
  const stage = useRef(null), ctl = useRef(null);
  const paused = useRef(false); // paused in the middle: "play" continues; otherwise it starts from 550 BC
  const [failed, setFailed] = useState(false), [year, setYear] = useState(1850), [playing, setPlaying] = useState(false), [spin, setSpin] = useState(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [focus, setFocus] = useState(null), [picked, setPicked] = useState(null), [tip, setTip] = useState(null);
  const yl = (y) => (y < 0 ? t(`б.з.д. ${-y}`) : String(y));
  const byId = useMemo(() => Object.fromEntries(items.map((f) => [f.id, f])), [items]);

  // (re)build the scene when the data or the language changes
  useEffect(() => {
    const el = stage.current; if (!el) return undefined;
    const labels = {
      ticks: [500, 1000, 1500, 1800, 1900, 2000].map((y) => [y, String(y)]),
      eras: [[-530, 0], [492, 1], [1015, 2], [1413, 3], [1742, 4], [1858, 5]].map(([y, e]) => [y, e, t(ERAS[e])]),
    };
    let c = null, cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      c = buildScene(el, items, labels, { highlight, startYear: 1850, hover: setTip, pick: (f) => { setPicked(f); setFocus(f ? [f.id] : null); if (f) { const y = Math.round((f.from + f.to) / 2); setYear(y); c?.setFocus([f.id], y); } }, onYear: setYear, ended: () => setPlaying(false) });
      if (!c) setFailed(true); else { ctl.current = c; c.spin(spin); }
    });
    return () => { cancelled = true; c?.dispose(); ctl.current = null; };
  }, [items, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  if (failed) return fallback;

  const alive = items.filter((f) => f.from <= year && f.to >= year);
  const top = [...alive.filter((f) => FAMOUS.includes(f.id)), ...alive.filter((f) => !FAMOUS.includes(f.id))].slice(0, 6);
  const color = (f) => (highlight.includes(f.id) ? "#f3c66b" : BRIGHT[Math.max(0, ERAS.indexOf(f.era))]);
  const togglePlay = () => { const v = !playing; setPlaying(v); setFocus(null); setPicked(null); ctl.current?.play(v, v && !paused.current); paused.current = !v; };
  const slide = (e) => { const y = Number(e.target.value); paused.current = false; setPlaying(false); setFocus(null); setPicked(null); setYear(y); ctl.current?.play(false); ctl.current?.setYear(y); };
  const meet = () => { setPlaying(false); setPicked(null); setFocus(highlight); setYear(1855); setSpin(false); ctl.current?.meet(highlight); };
  const reset = () => { setPlaying(false); setPicked(null); setFocus(null); ctl.current?.reset(); };
  const toggleSpin = () => { const v = !spin; setSpin(v); ctl.current?.spin(v); };

  return (
    <div className="s3">
      <div className="s3-stage" ref={stage} role="img" aria-label={t("140 тұлғаның өмірі киіз үй ішіндегі уақыт спиралінде. Сызықты басса, адамның карточкасы ашылады.")}>
        {tip && <div className="s3-tip" style={{ left: tip.x, top: tip.y }}><b>{name(tip.f.name)}</b><span>{yl(tip.f.from)} – {yl(tip.f.to)}</span></div>}
        <div className="s3-panel" aria-live="polite">
          <div className="s3-year">{yl(year)}</div>
          {focus ? focus.map((id) => byId[id] && <div key={id} className="s3-name"><i style={{ background: color(byId[id]) }} />{name(byId[id].name)}<small>{yl(byId[id].from)}–{yl(byId[id].to)}</small></div>) : <>
            <div className="s3-count">{alive.length ? t("осы жылы {n} адам тірі", { n: alive.length }) : t("бұл жылы каталогта ешкім жоқ")}</div>
            {top.map((f) => <div key={f.id} className="s3-name"><i style={{ background: color(f) }} />{name(f.name)}</div>)}
            {alive.length > 6 && <div className="s3-more">{t("және тағы {n}…", { n: alive.length - 6 })}</div>}
          </>}
          {focus && focus.length === 2 && byId[focus[0]] && byId[focus[1]] && <div className="s3-count">{t("{n} жыл бірге", { n: Math.max(0, Math.min(byId[focus[0]].to, byId[focus[1]].to) - Math.max(byId[focus[0]].from, byId[focus[1]].from)) })}</div>}
        </div>
        {picked && <div className="s3-card">
          <button type="button" className="s3-x" aria-label={t("Жабу")} onClick={reset}>✕</button>
          <span className="s3-era" style={{ color: color(picked) }}>{t(picked.era)}</span>
          <strong>{name(picked.name)}</strong>
          <span className="s3-years">{yl(picked.from)} – {yl(picked.to)} · {t("{n} жыл", { n: picked.to - picked.from })}</span>
          <Link to={`/figures/${picked.id}`} className="btn small gold">{t("Бетін ашу")} →</Link>
        </div>}
      </div>
      <div className="s3-controls">
        <button type="button" className="btn gold s3-play" onClick={togglePlay}>{playing ? `❚❚ ${t("Тоқтату")}` : `▶ ${t("Уақытты жүргізу")}`}</button>
        <input type="range" min="-550" max="2020" step="1" value={year} onChange={slide} aria-label={t("Жыл")} />
      </div>
      <div className="s3-buttons">
        <button type="button" className="btn glass small" onClick={meet}>{t("Абай мен Шоқан")}</button>
        <button type="button" className="btn glass small" onClick={reset}>{t("Бәрін көрсету")}</button>
        <button type="button" className="btn glass small" onClick={toggleSpin}>{spin ? t("Айналуды тоқтату") : t("Айналдыру")}</button>
        <span className="s3-hint">{t("Тартып айналдырыңыз · сызықты басыңыз")}</span>
      </div>
    </div>
  );
}
