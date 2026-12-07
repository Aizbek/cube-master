import React from 'react';
import { FACE, inverseMove } from '@/lib/cube';
import { useCubeStore } from '@/store/cubeStore';
import { t } from '@/i18n';
import { colorMapFor } from '@/lib/orientation';
import {
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Shape,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
let T = null;
function he() {
  try {
    if (typeof window > 'u') return;
    const a = window.AudioContext || window.webkitAudioContext;
    if (!a) return;
    (T || (T = new a()), T.state === 'suspended' && T.resume());
    const g = T.currentTime,
      y = T.createOscillator(),
      v = T.createGain();
    ((y.type = 'triangle'),
      y.frequency.setValueAtTime(220, g),
      y.frequency.exponentialRampToValueAtTime(95, g + 0.045),
      v.gain.setValueAtTime(0.14, g),
      v.gain.exponentialRampToValueAtTime(0.001, g + 0.05),
      y.connect(v),
      v.connect(T.destination),
      y.start(g),
      y.stop(g + 0.055));
  } catch {}
}
const we = {
    W: 16316660,
    Y: 16766474,
    G: 45895,
    B: 680949,
    O: 16738816,
    R: 15210027,
  },
  ye = [
    {
      face: 'U',
      normal: new Vector3(0, 1, 0),
    },
    {
      face: 'D',
      normal: new Vector3(0, -1, 0),
    },
    {
      face: 'F',
      normal: new Vector3(0, 0, 1),
    },
    {
      face: 'B',
      normal: new Vector3(0, 0, -1),
    },
    {
      face: 'R',
      normal: new Vector3(1, 0, 0),
    },
    {
      face: 'L',
      normal: new Vector3(-1, 0, 0),
    },
  ];
function ge(a, g, y) {
  const v = new Shape(),
    b = -a / 2,
    M = -g / 2;
  return (
    v.moveTo(b + y, M),
    v.lineTo(b + a - y, M),
    v.quadraticCurveTo(b + a, M, b + a, M + y),
    v.lineTo(b + a, M + g - y),
    v.quadraticCurveTo(b + a, M + g, b + a - y, M + g),
    v.lineTo(b + y, M + g),
    v.quadraticCurveTo(b, M + g, b, M + g - y),
    v.lineTo(b, M + y),
    v.quadraticCurveTo(b, M, b + y, M),
    v
  );
}
function ve(a) {
  return a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
}
function prefersReducedMotion() {
  return (
    useCubeStore.getState().reduceMotion ||
    (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

function CubeRenderer({
  cubeState: a,
  onMove: g,
  interactive: y = true,
  enableLayerDrag: v = true,
  highlightFace: b = null,
  // Academy lessons pass this to set their own orientation; elsewhere the bottom-colour setting applies.
  swapWhiteYellow: M,
}) {
  const bottomColor = useCubeStore((s) => s.bottomColor),
    colorMap =
      M === undefined ? colorMapFor(bottomColor) : M ? { W: 'Y', Y: 'W', R: 'O', O: 'R', G: 'G', B: 'B' } : null,
    colorMapRef = React.useRef(colorMap);
  colorMapRef.current = colorMap;
  const z = React.useRef(null),
    Z = React.useRef(null),
    F = React.useRef(null),
    q = React.useRef(null),
    D = React.useRef(null),
    S = React.useRef(null),
    H = React.useRef([]),
    I = React.useRef([]),
    j = React.useRef([]),
    C = React.useRef(false),
    X = React.useRef(null),
    k = React.useRef(null),
    V = React.useRef([]),
    O = React.useRef(false),
    L = React.useRef({
      active: false,
      startX: 0,
      startY: 0,
      sticker: null,
      cubiePos: null,
      normal: null,
    });
  React.useEffect(() => {
    if (!z.current) return;
    const e = z.current;
    e.innerHTML = '';
    const s = e.clientWidth || 400,
      c = e.clientHeight || 400,
      r = new Scene();
    ((r.background = null), (Z.current = r));
    const t = new PerspectiveCamera(30, s / c, 0.1, 100);
    (t.position.set(5.8, 6.3, 10.6), t.lookAt(0, 0, 0), (F.current = t));
    let n;
    try {
      n = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      try {
        n = new WebGLRenderer({
          antialias: false,
          alpha: true,
        });
      } catch {
        e.innerHTML =
          '<div style="height:100%;display:flex;align-items:center;justify-content:center;color:oklch(var(--c-neutral-400));font-size:13px;text-align:center;padding:16px;">' +
          t('3D WebGL grafikasi ushbu brauzerda yoqilmagan. Yuqoridagi 2D koʻrinish tugmasidan foydalaning.') +
          '</div>';
        return;
      }
    }
    (n.setSize(s, c),
      n.setPixelRatio(Math.min(window.devicePixelRatio, 2)),
      e.appendChild(n.domElement),
      (q.current = n));
    const o = new OrbitControls(t, n.domElement);
    ((o.enableDamping = true),
      (o.dampingFactor = 0.08),
      (o.enablePan = false),
      (o.rotateSpeed = 0.85),
      (o.minDistance = 8),
      (o.maxDistance = 24),
      (D.current = o));
    const x = new HemisphereLight(16777215, 9079446, 2.1);
    r.add(x);
    const d = new DirectionalLight(16777215, 1.6);
    (d.position.set(-3, 8, 5), r.add(d));
    const u = new DirectionalLight(16777215, 0.7);
    (u.position.set(6, 1, 3), r.add(u));
    const h = new Group();
    (r.add(h), (S.current = h), J(h, a), (k.current = a ? a.clone() : null));
    const l = () => {
      ((X.current = requestAnimationFrame(l)), o.update(), n.render(r, t));
    };
    l();
    const m = () => {
      if (!z.current || !q.current || !F.current) return;
      const w = z.current.clientWidth,
        R = z.current.clientHeight;
      ((t.aspect = w / R), t.updateProjectionMatrix(), n.setSize(w, R));
    };
    return (
      window.addEventListener('resize', m),
      () => {
        (window.removeEventListener('resize', m),
          cancelAnimationFrame(X.current),
          o.dispose(),
          n.domElement && n.domElement.parentNode && n.domElement.parentNode.removeChild(n.domElement),
          n.dispose());
      }
    );
  }, []);
  const B = React.useCallback(() => {
    if (C.current || V.current.length === 0) return;
    const e = V.current.shift();
    W(e.move, () => {
      ((k.current = e.targetState), G(e.targetState), B());
    });
  }, []);
  React.useEffect(() => {
    if (!S.current || !a) return;
    if (O.current) {
      ((O.current = false), (k.current = a.clone()), G(a));
      return;
    }
    const e = k.current;
    if (e && e.history && a.history) {
      const s = e.history,
        c = a.history;
      if (c.length === s.length + 1 && s.every((r, t) => r === c[t])) {
        const r = c[c.length - 1];
        ((k.current = a.clone()),
          V.current.push({
            move: r,
            targetState: a.clone(),
          }),
          B());
        return;
      }
      if (c.length === s.length - 1 && c.every((r, t) => r === s[t])) {
        const r = s[s.length - 1],
          t = inverseMove(r);
        ((k.current = a.clone()),
          V.current.push({
            move: t,
            targetState: a.clone(),
          }),
          B());
        return;
      }
    }
    ((V.current = []), (k.current = a.clone()), C.current || G(a));
  }, [a, B]);
  function J(e, s) {
    for (; e.children.length;) e.remove(e.children[0]);
    ((H.current = []), (I.current = []), (j.current = []));
    const c = new RoundedBoxGeometry(0.97, 0.97, 0.97, 3, 0.075),
      r = new MeshStandardMaterial({
        color: 1052690,
        roughness: 0.5,
        metalness: 0,
      }),
      t = ge(0.8, 0.8, 0.12),
      n = new ExtrudeGeometry(t, {
        depth: 0.008,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 2,
        curveSegments: 5,
      });
    n.center();
    for (let o = -1; o <= 1; o++)
      for (let x = -1; x <= 1; x++)
        for (let d = -1; d <= 1; d++) {
          const u = new Group();
          (u.position.set(o, x, d),
            (u.userData = {
              gridX: o,
              gridY: x,
              gridZ: d,
              stickers: [],
            }));
          const h = new Mesh(c, r);
          ((h.userData = {
            cubie: u,
          }),
            j.current.push(h),
            u.add(h),
            ye.forEach(({ face: l, normal: m }) => {
              const w = m.x,
                R = m.y,
                p = m.z;
              if (
                (w === 1 && o !== 1) ||
                (w === -1 && o !== -1) ||
                (R === 1 && x !== 1) ||
                (R === -1 && x !== -1) ||
                (p === 1 && d !== 1) ||
                (p === -1 && d !== -1)
              )
                return;
              const P = new MeshStandardMaterial({
                  color: 16777215,
                  roughness: 0.42,
                  metalness: 0,
                }),
                E = new Mesh(n, P),
                A = 0.495;
              (E.position.set(w * A, R * A, p * A),
                w === 1
                  ? (E.rotation.y = Math.PI / 2)
                  : w === -1
                    ? (E.rotation.y = -Math.PI / 2)
                    : R === 1
                      ? (E.rotation.x = -Math.PI / 2)
                      : R === -1
                        ? (E.rotation.x = Math.PI / 2)
                        : p === -1 && (E.rotation.y = Math.PI),
                (E.userData = {
                  face: l,
                  x: o,
                  y: x,
                  z: d,
                  normal: m.clone(),
                  cubie: u,
                  isSticker: true,
                }),
                I.current.push(E),
                u.userData.stickers.push(E),
                u.add(E));
            }),
            e.add(u),
            H.current.push(u));
        }
    G(s);
  }
  function G(e) {
    if (!e || !e.state) return;
    const s = colorMapRef.current;
    I.current.forEach((c) => {
      const { face: r, x: t, y: n, z: o } = c.userData,
        x = FACE[r];
      if (x === undefined) return;
      const d = $(r, t, n, o);
      if (d === -1) return;
      const u = e.state[x][d],
        h = (s && s[u]) || u,
        l = we[h] ?? 8947848;
      c.material.color.setHex(l);
    });
  }
  (React.useEffect(() => {
    !S.current || C.current || G(a);
  }, [M, bottomColor]),
    React.useEffect(() => {
      const e = b ? b[0] : null;
      I.current.forEach((s) => {
        const { cubie: c } = s.userData,
          r = Math.round(c.position.x),
          t = Math.round(c.position.y),
          n = Math.round(c.position.z);
        (e === 'R' && r === 1) ||
        (e === 'L' && r === -1) ||
        (e === 'U' && t === 1) ||
        (e === 'D' && t === -1) ||
        (e === 'F' && n === 1) ||
        (e === 'B' && n === -1)
          ? (s.material.emissive.setHex(16777215), (s.material.emissiveIntensity = 0.28))
          : (s.material.emissive.setHex(0), (s.material.emissiveIntensity = 0));
      });
    }, [b]));
  function $(e, s, c, r) {
    switch (e) {
      case 'U':
        return (r + 1) * 3 + (s + 1);
      case 'D':
        return (-r + 1) * 3 + (s + 1);
      case 'F':
        return (-c + 1) * 3 + (s + 1);
      case 'B':
        return (-c + 1) * 3 + (-s + 1);
      case 'R':
        return (-c + 1) * 3 + (-r + 1);
      case 'L':
        return (-c + 1) * 3 + (r + 1);
      default:
        return -1;
    }
  }
  const W = React.useCallback((e, s) => {
    if (C.current || !S.current) return;
    ((C.current = true), useCubeStore.getState().soundEnabled && he());
    const { axisVector: c, layerFilter: r, angle: t } = ee(e),
      n = new Group();
    S.current.add(n);
    const o = H.current.filter(r),
      x = o.map((l) => ({
        cubie: l,
        pos: l.position.clone(),
      }));
    o.forEach((l) => n.attach(l));
    // A quarter turn takes 200 ms; with reduced motion (the app setting or the OS) it is instant.
    const d = prefersReducedMotion() ? 1 : 200,
      u = performance.now(),
      h = (l) => {
        const m = l - u,
          w = Math.min(m / d, 1),
          R = ve(w);
        (n.quaternion.setFromAxisAngle(c, t * R),
          w < 1
            ? requestAnimationFrame(h)
            : (o.forEach((p) => {
                S.current.attach(p);
              }),
              x.forEach(({ cubie: p, pos: P }) => {
                (p.position.copy(P), p.quaternion.identity());
              }),
              S.current.remove(n),
              (C.current = false),
              D.current && (D.current.enabled = true),
              s && s()));
      };
    requestAnimationFrame(h);
  }, []);
  function ee(e) {
    const s = e.endsWith('2'),
      c = e.endsWith("'"),
      r = e[0],
      t = s ? Math.PI : Math.PI / 2,
      n = c ? -1 : 1;
    switch (r) {
      case 'R':
        return {
          axisVector: new Vector3(1, 0, 0),
          layerFilter: (o) => Math.round(o.position.x) === 1,
          angle: -t * n,
        };
      case 'L':
        return {
          axisVector: new Vector3(1, 0, 0),
          layerFilter: (o) => Math.round(o.position.x) === -1,
          angle: t * n,
        };
      case 'U':
        return {
          axisVector: new Vector3(0, 1, 0),
          layerFilter: (o) => Math.round(o.position.y) === 1,
          angle: -t * n,
        };
      case 'D':
        return {
          axisVector: new Vector3(0, 1, 0),
          layerFilter: (o) => Math.round(o.position.y) === -1,
          angle: t * n,
        };
      case 'F':
        return {
          axisVector: new Vector3(0, 0, 1),
          layerFilter: (o) => Math.round(o.position.z) === 1,
          angle: -t * n,
        };
      case 'B':
        return {
          axisVector: new Vector3(0, 0, 1),
          layerFilter: (o) => Math.round(o.position.z) === -1,
          angle: t * n,
        };
      default:
        return {
          axisVector: new Vector3(0, 1, 0),
          layerFilter: () => false,
          angle: 0,
        };
    }
  }
  React.useEffect(() => {
    if (!q.current) return;
    const e = q.current.domElement,
      s = (t) => {
        if (!y || C.current || !F.current) return;
        const n = e.getBoundingClientRect(),
          o = new Vector2(
            ((t.clientX - n.left) / n.width) * 2 - 1,
            -((t.clientY - n.top) / n.height) * 2 + 1,
          ),
          x = new Raycaster();
        x.setFromCamera(o, F.current);
        const d = [...I.current, ...j.current],
          u = x.intersectObjects(d);
        if (u.length > 0 && v) {
          (t.stopPropagation(), D.current && (D.current.enabled = false));
          const h = u[0];
          let l = null;
          if (h.object.userData.isSticker) l = h.object;
          else if (h.object.userData.cubie) {
            const m = h.object.userData.cubie;
            let w = -1 / 0;
            (m.userData.stickers.forEach((R) => {
              const p = R.userData.normal.dot(h.face.normal);
              p > w && ((w = p), (l = R));
            }),
              !l && m.userData.stickers.length > 0 && (l = m.userData.stickers[0]));
          }
          if (l) {
            const { cubie: m, normal: w } = l.userData;
            L.current = {
              active: true,
              startX: t.clientX,
              startY: t.clientY,
              sticker: l,
              cubiePos: new Vector3(
                Math.round(m.position.x),
                Math.round(m.position.y),
                Math.round(m.position.z),
              ),
              normal: w.clone(),
            };
          }
        } else ((L.current.active = false), D.current && (D.current.enabled = true));
      },
      c = (t) => {
        if (!L.current.active || C.current || !F.current) return;
        const n = t.clientX - L.current.startX,
          o = t.clientY - L.current.startY;
        if (Math.hypot(n, o) < 12) return;
        L.current.active = false;
        const d = L.current.normal,
          u = L.current.cubiePos,
          h = te(d),
          l = new Vector2(n, o).normalize();
        let m = null,
          w = -1 / 0;
        if (
          (h.forEach((R) => {
            const p = u.clone().add(d.clone().multiplyScalar(0.495)),
              P = p.clone().add(R.clone().multiplyScalar(0.5));
            (p.project(F.current), P.project(F.current));
            const A = new Vector2(P.x - p.x, -(P.y - p.y)).normalize().dot(l);
            A > w && ((w = A), (m = R));
          }),
          w >= 0.35 && m)
        ) {
          const R = new Vector3().crossVectors(d, m),
            p = ne(R, u);
          p &&
            W(p, () => {
              ((O.current = true), g && g(p));
            });
        }
      },
      r = () => {
        ((L.current.active = false), D.current && !C.current && (D.current.enabled = true));
      };
    return (
      e.addEventListener('pointerdown', s, {
        capture: true,
      }),
      window.addEventListener('pointermove', c),
      window.addEventListener('pointerup', r),
      window.addEventListener('pointercancel', r),
      () => {
        (e.removeEventListener('pointerdown', s, {
          capture: true,
        }),
          window.removeEventListener('pointermove', c),
          window.removeEventListener('pointerup', r),
          window.removeEventListener('pointercancel', r));
      }
    );
  }, [y, v, g, W]);
  function te(e) {
    return Math.abs(e.y) === 1
      ? [new Vector3(1, 0, 0), new Vector3(-1, 0, 0), new Vector3(0, 0, 1), new Vector3(0, 0, -1)]
      : Math.abs(e.x) === 1
        ? [new Vector3(0, 1, 0), new Vector3(0, -1, 0), new Vector3(0, 0, 1), new Vector3(0, 0, -1)]
        : [new Vector3(1, 0, 0), new Vector3(-1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, -1, 0)];
  }
  function ne(e, s) {
    const c = Math.round(e.x),
      r = Math.round(e.y),
      t = Math.round(e.z);
    if (Math.abs(c) === 1) {
      if (s.x === 1) return c < 0 ? 'R' : "R'";
      if (s.x === -1) return c > 0 ? 'L' : "L'";
    } else if (Math.abs(r) === 1) {
      if (s.y === 1) return r > 0 ? "U'" : 'U';
      if (s.y === -1) return r > 0 ? 'D' : "D'";
    } else if (Math.abs(t) === 1) {
      if (s.z === 1) return t < 0 ? 'F' : "F'";
      if (s.z === -1) return t > 0 ? 'B' : "B'";
    }
    return null;
  }
  return (
    <div
      ref={z}
      className="w-full h-full overflow-hidden relative cursor-grab active:cursor-grabbing select-none"
      style={{
        touchAction: 'none',
      }}
      role="img"
      aria-label={
        y
          ? t(
              '3D Rubik kubigi. Fonni sudrab aylantiring, qatlamni sudrab burang; klaviaturada R, L, U, D, F, B (Shift: teskari).',
            )
          : t('3D Rubik kubigi')
      }
    />
  );
}
export default CubeRenderer;
