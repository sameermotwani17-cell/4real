"use client";
// Interactive 3D model of the 4real chip: rotate, explode the layers, snap it onto a phone, export GLB/STL.
import { useEffect, useRef, useState } from "react";
import { WORDMARK } from "./brand-paths";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildChip, buildPhone, CARD, COLORS, makeMaterials, RING, type Layer } from "./build";

const EXPLODE_GAP = 12; // mm between layers when exploded
const PHONE_RING_X = 20; // where the magnet ring sits on the phone's back (below the centre, clear of the camera)
const PHONE_TOP = 8.0; // phone back surface height

function frontTexture(): THREE.Texture {
  // Canvas covers the card face 1:1 (85.6 × 54 mm at 12 px/mm).
  const k = 12, w = Math.round(CARD.length * k), h = Math.round(CARD.width * k);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#14161F"; g.fillRect(0, 0, w, h);
  // subtle ceramic grain
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
  const px = (x: number) => (x + CARD.length / 2) * k, pz = (z: number) => (z + CARD.width / 2) * k;
  // brand marks drawn from their SVG paths (sharp at any size), never mirrored
  const mark = (d: string[], vw: number, vh: number, x: number, z: number, hMm: number, color: string) => {
    const s = (hMm * k) / vh;
    g.save(); g.translate(px(x) - (vw * s) / 2, pz(z) - (vh * s) / 2); g.scale(s, s); g.fillStyle = color;
    for (const p of d) g.fill(new Path2D(p), "evenodd");
    g.restore();
  };
  // joined wordmark (reverse version for dark surfaces), along the bottom edge
  const wmH = 5.2, wmW = (WORDMARK.w / WORDMARK.h) * wmH;
  mark(WORDMARK.d, WORDMARK.w, WORDMARK.h, -38 + wmW / 2, 22, wmH, "#F6F2EA");
  g.textAlign = "left"; g.textBaseline = "middle";
  g.fillStyle = "rgba(246,242,234,0.55)"; g.font = `500 ${1.9 * k}px "Helvetica Neue", Arial, sans-serif`;
  g.fillText("TRUST THAT MOVES WITH YOU", px(-38), pz(-22.5));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(1 / CARD.length, -1 / CARD.width); t.offset.set(0.5, 0.5);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8;
  return t;
}

function backTexture(): THREE.Texture {
  const k = 12, w = Math.round(CARD.length * k), h = Math.round(CARD.width * k);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#14161F"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
  const px = (x: number) => (x + CARD.length / 2) * k, pz = (z: number) => (z + CARD.width / 2) * k;
  // the ring is drawn where the magnets are: "line this up with your phone"
  g.strokeStyle = "rgba(246,242,234,0.22)"; g.lineWidth = 0.35 * k;
  g.beginPath(); g.arc(px(RING.cx), pz(RING.cz), RING.outer * k, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(px(RING.cx), pz(RING.cz), RING.inner * k, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "rgba(246,242,234,0.5)"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `500 ${1.8 * k}px "Helvetica Neue", Arial, sans-serif`;
  // this face is seen from below, so text is drawn mirrored to read the right way round
  const say = (text: string, x: number, z: number) => { g.save(); g.translate(px(x), pz(z)); g.scale(1, -1); g.fillText(text, 0, 0); g.restore(); };
  say("PHONE SIDE", RING.cx, RING.cz);
  say("4real chip · concept prototype · not an identity document", -14, -23.5);
  say("NFC ISO/IEC 14443 · FeliCa · ISO/IEC 7816 · no battery", -14, -20.5);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(1 / CARD.length, -1 / CARD.width); t.offset.set(0.5, 0.5);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8;
  return t;
}

function brushedTexture(): THREE.Texture {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c4c8ce"; g.fillRect(0, 0, 256, 64);
  for (let y = 0; y < 64; y++) { g.fillStyle = `rgba(${Math.random() > 0.5 ? "255,255,255" : "40,40,48"},${Math.random() * 0.18})`; g.fillRect(0, y, 256, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.25, 0.05); t.rotation = Math.PI / 2;
  return t;
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export default function ChipViewer() {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ explode: (on: boolean) => void; snap: () => void; view: (v: "front" | "back" | "side") => void; highlight: (id: string | null) => void; exportGlb: () => void; exportStl: () => void } | null>(null);
  const [exploded, setExploded] = useState(false);
  const [onPhone, setOnPhone] = useState(false);
  const [layers, setLayers] = useState<Pick<Layer, "id" | "name" | "detail">[]>([]);
  const [hover, setHover] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    const labels = new CSS2DRenderer(); labels.setSize(el.clientWidth, el.clientHeight);
    Object.assign(labels.domElement.style, { position: "absolute", inset: "0", pointerEvents: "none" });
    el.appendChild(labels.domElement);

    const scene = new THREE.Scene(); scene.background = new THREE.Color(COLORS.paper);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // metals (magnets, pads, titanium) need something to reflect
    scene.environmentIntensity = 0.6;
    const camera = new THREE.PerspectiveCamera(32, el.clientWidth / el.clientHeight, 1, 2000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.minDistance = 60; controls.maxDistance = 600;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c6, 1.4));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-60, 140, 90); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120 }); key.shadow.camera.updateProjectionMatrix();
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xfff0e6, 0.9); rim.position.set(90, 40, -120); scene.add(rim);
    const under = new THREE.DirectionalLight(0xffffff, 2.4); under.position.set(-40, -150, 80); scene.add(under); // so the back reads when you turn the chip over
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.ShadowMaterial({ opacity: 0.12 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; ground.receiveShadow = true; scene.add(ground);

    const mats = makeMaterials({ front: frontTexture(), back: backTexture(), brushed: brushedTexture() });
    const chip = new THREE.Group(); chip.name = "4real-chip";
    const L = buildChip(mats);
    L.forEach((l) => chip.add(l.group));
    scene.add(chip);
    setLayers(L.map(({ id, name, detail }) => ({ id, name, detail })));

    // labels for the exploded view
    const tags = L.map((l, i) => {
      const d = document.createElement("div");
      d.textContent = `${i + 1} · ${l.name}`;
      Object.assign(d.style, { font: "600 12px system-ui, sans-serif", color: "#14161F", background: "#F6F2EA", border: "1px solid #14161F", borderRadius: "999px", padding: "2px 8px", opacity: "0", transition: "opacity .3s", whiteSpace: "nowrap" });
      const o = new CSS2DObject(d); o.position.set(-CARD.length / 2 - 6, 0.3, CARD.width / 2); l.group.add(o);
      return d;
    });

    const phone = buildPhone(); phone.visible = false; scene.add(phone);
    const phoneRing = new THREE.Mesh(new THREE.RingGeometry(RING.inner, RING.outer, 64), new THREE.MeshBasicMaterial({ color: 0x4a4e58, transparent: true, opacity: 0.6 }));
    phoneRing.rotation.x = -Math.PI / 2; phoneRing.position.set(PHONE_RING_X, PHONE_TOP + 0.02, 0); phone.add(phoneRing);
    const pulse = new THREE.Mesh(new THREE.RingGeometry(6.5, 7.5, 64), new THREE.MeshBasicMaterial({ color: COLORS.vermilion, transparent: true, opacity: 0, depthWrite: false }));
    pulse.rotation.x = -Math.PI / 2; scene.add(pulse);

    // state driven by the buttons
    let explodeT = 0, explodeTarget = 0;
    let snap: { t0: number } | null = null;
    let camAnim: { from: THREE.Vector3; to: THREE.Vector3; tFrom: THREE.Vector3; target: THREE.Vector3; t0: number } | null = null;
    let pulseT0 = -1;

    const setCam = (to: THREE.Vector3, target = new THREE.Vector3(0, 1, 0)) => { camAnim = { from: camera.position.clone(), to, tFrom: controls.target.clone(), target, t0: performance.now() }; };
    camera.position.set(-95, 110, 140); controls.target.set(0, 1, 0);

    api.current = {
      explode: (on) => { explodeTarget = on ? 1 : 0; tags.forEach((t) => (t.style.opacity = on ? "1" : "0")); if (on) { phone.visible = false; chip.position.set(0, 0, 0); chip.rotation.set(0, 0, 0); setCam(new THREE.Vector3(-170, 62, 175), new THREE.Vector3(0, 22, 0)); } },
      snap: () => { explodeTarget = 0; tags.forEach((t) => (t.style.opacity = "0")); phone.visible = true; snap = { t0: performance.now() }; setCam(new THREE.Vector3(-40, 230, 170), new THREE.Vector3(0, 8, 0)); },
      view: (v) => {
        if (v === "front") setCam(new THREE.Vector3(-95, 110, 140));
        if (v === "back") { explodeTarget = 0; tags.forEach((t) => (t.style.opacity = "0")); phone.visible = false; chip.position.set(0, 0, 0); chip.rotation.set(0, 0, 0); setCam(new THREE.Vector3(-70, -150, 130)); }
        if (v === "side") setCam(new THREE.Vector3(0, 12, 120));
      },
      highlight: (id) => {
        L.forEach((l) => l.group.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          if (!o.userData.mat) o.userData.mat = mesh.material;
          const base = o.userData.mat as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[];
          const each = (f: (b: THREE.MeshStandardMaterial) => THREE.Material) => (Array.isArray(base) ? base.map(f) : f(base));
          if (id === null) { mesh.material = base; return; }
          mesh.material = l.id === id
            ? each((b) => { const hm = b.clone(); hm.emissive = new THREE.Color(COLORS.vermilion); hm.emissiveIntensity = 0.35; return hm; })
            : each((b) => { const dm = b.clone(); dm.transparent = true; dm.opacity = 0.12; dm.depthWrite = false; return dm; });
        }));
      },
      exportGlb: () => {
        new GLTFExporter().parse(chip, (out) => download(new Blob([out as ArrayBuffer], { type: "model/gltf-binary" }), "4real-chip.glb"), (e) => console.error(e), { binary: true });
      },
      exportStl: () => {
        const prop = new THREE.Group();
        // printable prop: back plate + front shell, assembled, as one solid outline
        L.filter((l) => l.id === "back" || l.id === "front").forEach((l) => prop.add(l.group.clone()));
        prop.updateMatrixWorld(true);
        const data = new STLExporter().parse(prop, { binary: true }) as DataView;
        download(new Blob([data.buffer as ArrayBuffer], { type: "model/stl" }), "4real-chip-prop.stl");
      },
    };
    function download(b: Blob, name: string) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

    const onResize = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); labels.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(onResize); ro.observe(el);

    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      explodeT += (explodeTarget - explodeT) * 0.12;
      L.forEach((l, i) => (l.group.position.y = l.y + explodeT * i * EXPLODE_GAP));
      if (snap) {
        const t = Math.min((now - snap.t0) / 700, 1), e = ease(t);
        const restX = PHONE_RING_X - RING.cx;
        chip.position.set(restX - 30 * (1 - e), PHONE_TOP + 40 * (1 - e), 18 * (1 - e));
        chip.rotation.set(0, 0.35 * (1 - e), 0.25 * (1 - e));
        if (t >= 1) { snap = null; pulseT0 = now; setVerified(true); setTimeout(() => setVerified(false), 2200); }
      }
      if (pulseT0 > 0) {
        const t = (now - pulseT0) / 900;
        const top = chip.position.y + CARD.thickness + 0.1;
        pulse.position.set(chip.position.x + RING.cx, top, RING.cz);
        pulse.scale.setScalar(1 + t * 3.2);
        (pulse.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 * (1 - t));
        if (t >= 1) pulseT0 = -1;
      }
      if (camAnim) {
        const t = Math.min((now - camAnim.t0) / 900, 1), e = ease(t);
        camera.position.lerpVectors(camAnim.from, camAnim.to, e);
        controls.target.lerpVectors(camAnim.tFrom, camAnim.target, e);
        if (t >= 1) camAnim = null;
      }
      controls.update();
      renderer.render(scene, camera); labels.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);
    (window as unknown as { __chip?: unknown }).__chip = { scene, layers: L }; // for screenshots and checks

    return () => { cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); pmrem.dispose(); renderer.dispose(); el.innerHTML = ""; };
  }, []);

  useEffect(() => { api.current?.highlight(hover); }, [hover]);

  return (
    <div className="chip-layout">
      <div style={{ position: "relative", height: "min(72vh, 640px)", minHeight: 420, borderRadius: 12, overflow: "hidden", border: "1px solid var(--line)" }}>
        <div ref={host} style={{ position: "absolute", inset: 0 }} aria-label="3D model of the 4real chip. Drag to rotate, scroll to zoom." role="img" />
        {verified && (
          <div style={{ position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)", background: "#14161F", color: "#F6F2EA", padding: "8px 16px", borderRadius: 999, fontWeight: 600, display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ width: 18, height: 18, borderRadius: 999, border: "2px solid #E8412C", display: "inline-grid", placeItems: "center", fontSize: 11, color: "#E8412C" }}>✓</span>
            Snapped · powered by the phone, ready to sign
          </div>
        )}
        <div className="row" style={{ position: "absolute", bottom: 12, left: 12 }}>
          <span className="pill">Drag to rotate · scroll to zoom</span>
          <span className="pill">85.6 × 54.0 × 2.2 mm · no battery</span>
        </div>
      </div>
      <aside className="stack">
        <div className="panel stack">
          <div className="row">
            <button className="primary" onClick={() => { setOnPhone(true); setExploded(false); api.current?.snap(); }}>Snap to phone</button>
            <button aria-pressed={exploded} onClick={() => { const v = !exploded; setExploded(v); setOnPhone(false); api.current?.explode(v); }}>{exploded ? "Assemble" : "Explode layers"}</button>
          </div>
          <div className="row">
            <button onClick={() => api.current?.view("front")}>Front</button>
            <button onClick={() => { setOnPhone(false); setExploded(false); api.current?.view("back"); }}>Back</button>
            <button onClick={() => api.current?.view("side")}>Edge</button>
          </div>
          {onPhone && <p className="small muted" style={{ margin: 0 }}>The magnet ring centres the chip; the orientation magnet keeps the contact end pointing up, towards the phone&apos;s NFC antenna.</p>}
        </div>
        <div className="panel stack">
          <h3 style={{ margin: 0 }}>Layers (phone side first)</h3>
          <ol style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 8 }}>
            {layers.map((l) => (
              <li key={l.id} onMouseEnter={() => setHover(l.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(l.id)} onBlur={() => setHover(null)} tabIndex={0} style={{ cursor: "default" }}>
                <b>{l.name}</b><div className="small muted">{l.detail}</div>
              </li>
            ))}
          </ol>
        </div>
        <div className="panel row">
          <button onClick={() => api.current?.exportGlb()}>Download 3D model (.glb)</button>
          <button onClick={() => api.current?.exportStl()}>3D-print prop (.stl)</button>
        </div>
      </aside>
    </div>
  );
}
