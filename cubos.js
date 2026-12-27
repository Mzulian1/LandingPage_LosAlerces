/* Clínica Los Alerces · v8 "Cubos por línea"
   Las 8 figuras se generan aquí: cada línea estratégica es una figura y cada componente es un bloque (36 en total).
   La cámara es ortográfica y trabaja en píxeles del lienzo, así las figuras calzan con el HTML y con el hilo (SVG). */
import {
  WebGLRenderer, Scene, OrthographicCamera, InstancedMesh, InstancedBufferAttribute, MeshStandardMaterial, MeshBasicMaterial,
  PlaneGeometry, RoundedBoxGeometry, DirectionalLight, HemisphereLight, Color, Matrix4, Quaternion, Vector3, Euler,
  CanvasTexture, LineSegments, BufferGeometry, BufferAttribute, LineBasicMaterial, PCFShadowMap, DynamicDrawUsage
} from './vendor/three-0.188.min.js';

/* ---------- Figuras: figura > bloques (componentes) > cubitos [x, y, z] ---------- */
function box(x0, x1, y0, y1, z0, z1) { const o = []; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) o.push([x, y, z]); return o; }
const plano = (a) => a.map(c => [c[0], c[1], 0]);
export const FIGURAS = [
  // 1. Formación e investigación: birrete
  [box(1, 2, 0, 0, 1, 2), box(0, 1, 1, 1, 0, 3), box(2, 3, 1, 1, 0, 3), [[1, 2, 1], [2, 2, 1], [1, 2, 2], [2, 2, 2]], [[4, 1, 3], [4, 0, 3], [4, -1, 3]]],
  // 2. Equipo interprofesional: cuatro columnas unidas por la base
  [[...box(0, 0, 0, 2, 0, 0), [1, 0, 0]], [...box(2, 2, 0, 3, 0, 0), [2, 0, 1]], [...box(2, 2, 0, 1, 2, 2), [1, 0, 2]], [...box(0, 0, 0, 2, 2, 2), [0, 0, 1]]],
  // 3. Bienestar del usuario: corazón
  [plano([[1, 5], [2, 5], [0, 4], [1, 4], [2, 4]]), plano([[4, 5], [5, 5], [4, 4], [5, 4], [6, 4]]), plano([[0, 3], [1, 3], [2, 3], [1, 2], [2, 2]]), plano([[4, 3], [5, 3], [6, 3], [4, 2], [5, 2]]), plano([[3, 4], [3, 3], [3, 2], [2, 1], [3, 1], [4, 1], [3, 0]])],
  // 4. Apoyo e integración de la familia: casa con la puerta abierta
  [[...box(1, 1, 0, 1, 0, 2), [2, 1, 2]], [...box(3, 3, 0, 1, 0, 2), [2, 0, 0], [2, 1, 0]], box(0, 4, 2, 2, 0, 2), [...box(1, 3, 3, 3, 0, 2), ...box(2, 2, 4, 4, 0, 2)]],
  // 5. Comunicación: dos globos que conversan
  [[...box(0, 1, 3, 5, 0, 0), [0, 2, 0]], box(2, 3, 3, 5, 0, 0), box(4, 5, 1, 3, 1, 1), [...box(6, 7, 1, 3, 1, 1), [7, 0, 1]]],
  // 6. Bienestar del equipo humano: pulso
  [box(0, 2, 2, 2, 0, 1), box(3, 3, 2, 6, 0, 1), box(4, 4, 0, 4, 0, 1), [...box(5, 5, 0, 2, 0, 1), ...box(6, 7, 2, 2, 0, 1)]],
  // 7. Cuidados al final de la vida: flor
  [plano([[1, 7], [0, 6], [1, 6]]), plano([[3, 7], [4, 6], [3, 6]]), plano([[0, 4], [1, 4], [1, 3]]), plano([[4, 4], [3, 4], [3, 3]]), [...plano([[2, 6], [1, 5], [2, 5], [3, 5], [2, 4], [2, 3], [2, 2], [2, 1], [2, 0], [1, 1], [3, 0]]), [2, 5, 1]]],
  // 8. Espacios humanizados: árbol en su plaza
  [box(0, 4, 0, 0, 0, 4).filter(c => !((c[0] % 4 === 0) && (c[2] % 4 === 0))), box(2, 2, 1, 2, 2, 2), box(1, 3, 3, 3, 1, 3), box(1, 3, 4, 4, 1, 3), [[2, 5, 2], [1, 5, 2], [3, 5, 2], [2, 5, 1], [2, 5, 3], [2, 6, 2]]]
];

const PITCH = 0.46, YAW = [-0.62, -0.62, -0.34, -0.55, -0.34, -0.36, -0.34, -0.62];
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const out3 = (t) => 1 - Math.pow(1 - t, 3);
const seed = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const qx = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), PITCH);

export function crear(movil) {
  const canvas = document.createElement('canvas');
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  gl.setClearColor(0, 0);
  gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new OrthographicCamera(0, 1, 0, -1, -4000, 4000);
  scene.add(new HemisphereLight(0xffffff, 0xe4dfc4, 2.45));
  const sun = new DirectionalLight(0xfff3dc, 1.9); sun.castShadow = true;
  sun.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048); sun.shadow.radius = 4; sun.shadow.normalBias = 1.2; sun.shadow.intensity = 0.55;
  scene.add(sun, sun.target);

  /* Cubitos: una sola malla para todas las figuras */
  const cubos = [], figs = FIGURAS.map((bloques, f) => {
    const todos = bloques.flat(), min = [9, 9, 9], max = [-9, -9, -9];
    todos.forEach(c => c.forEach((v, k) => { min[k] = Math.min(min[k], v); max[k] = Math.max(max[k], v); }));
    const mid = new Vector3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
    const q = qx.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), YAW[f])), v = new Vector3(); let ext = 0;
    bloques.forEach((cs, b) => cs.forEach(c => {
      const l = new Vector3(...c).sub(mid), n = cubos.length + 1;
      v.copy(l).applyQuaternion(q); ext = Math.max(ext, Math.abs(v.x) + 0.8, Math.abs(v.y) + 0.8);
      const a = seed(n) * 6.283, z = seed(n + 500) * 2 - 1, r = 3 + 3 * seed(n + 900), s = Math.sqrt(1 - z * z);
      cubos.push({ f, b, l, r: seed(n + 300), lejos: new Vector3(Math.cos(a) * s * r, Math.sin(a) * s * r, z * r).add(l),
        giro: new Quaternion().setFromEuler(new Euler(seed(n + 1) * 6, seed(n + 2) * 6, seed(n + 3) * 6)) });
    }));
    return { ext, bloques: bloques.length };
  });
  const N = cubos.length, mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0 });
  const verde = new Color(0x6f8426);
  mat.onBeforeCompile = (s) => {
    s.uniforms.uVerde = { value: verde };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLuz; varying float vLuz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLuz = aLuz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uVerde; varying float vLuz;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uVerde, vLuz * 0.85);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uVerde * vLuz * 0.35;');
  };
  const geo = new RoundedBoxGeometry(0.95, 0.95, 0.95, movil ? 2 : 3, 0.13);
  const luz = new InstancedBufferAttribute(new Float32Array(N), 1); luz.setUsage(DynamicDrawUsage); geo.setAttribute('aLuz', luz);
  const malla = new InstancedMesh(geo, mat, N); malla.instanceMatrix.setUsage(DynamicDrawUsage); malla.castShadow = malla.receiveShadow = true; malla.frustumCulled = false;
  const tonos = [0xf0ead6, 0xe6dec6, 0xf5f1e3, 0xe0d7ba, 0xebe4cf], col = new Color();
  cubos.forEach((c, i) => malla.setColorAt(i, col.set(tonos[(c.b + c.f) % 5])));
  scene.add(malla);

  /* Sombra de contacto bajo cada figura */
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const cx = sc.getContext('2d'), gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(70,74,38,.34)'); gr.addColorStop(0.55, 'rgba(70,74,38,.13)'); gr.addColorStop(1, 'rgba(70,74,38,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
  const sombra = new InstancedMesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: new CanvasTexture(sc), transparent: true, depthWrite: false }), 8); sombra.frustumCulled = false; sombra.renderOrder = -1; scene.add(sombra);

  /* Hilos finos entre los cubos sueltos de la portada */
  const lp = new BufferAttribute(new Float32Array(14 * 6), 3), lg = new BufferGeometry(); lg.setAttribute('position', lp);
  const lm = new LineBasicMaterial({ color: 0x5f7020, transparent: true }), lineas = new LineSegments(lg, lm); lineas.frustumCulled = false; scene.add(lineas);

  let W = 1, H = 1;
  function tamano(w, h) {
    if (w === W && h === H) return; W = w; H = h;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); gl.setSize(w, h);
    cam.right = w; cam.bottom = -h; cam.updateProjectionMatrix();
    sun.target.position.set(w / 2, -h / 2, 0); sun.position.set(w / 2 - 500, -h / 2 + 900, 1100);
    const r = Math.hypot(w, h) / 2 + 60, s = sun.shadow.camera; s.left = -r; s.right = r; s.top = r; s.bottom = -r; s.near = 1; s.far = 3400; s.updateProjectionMatrix();
  }

  const M = new Matrix4(), P = new Vector3(), S = new Vector3(), Q = new Quaternion(), QF = new Quaternion(), QY = new Quaternion(), Y = new Vector3(0, 1, 0), I = new Quaternion(), P2 = new Vector3();
  const giroFig = (f, dy) => QF.copy(qx).multiply(QY.setFromAxisAngle(Y, YAW[f] + (dy || 0)));
  function pon(i, p, q, s, g) { malla.setMatrixAt(i, M.compose(p, q, S.setScalar(Math.max(s, 0.0001)))); luz.array[i] = g; }
  function ponSombra(f, x, y, s) { sombra.setMatrixAt(f, M.compose(P.set(x, -(y + s * 0.46), -3000), I, S.set(Math.max(s * 1.05, 0.001), Math.max(s * 0.3, 0.001), 1))); }
  function pinta() { malla.instanceMatrix.needsUpdate = sombra.instanceMatrix.needsUpdate = luz.needsUpdate = true; gl.render(scene, cam); }

  /* Escena de las 8 líneas. e[f] = {x, y, s: tamaño en px, a: armado 0..1, giro, luz: [por bloque]} */
  function dibuja(e) {
    lineas.visible = false;
    e.forEach((o, f) => ponSombra(f, o.x, o.y, o.s * clamp(o.a * 1.6 - 0.6)));
    cubos.forEach((c, i) => {
      const o = e[c.f], raw = clamp(o.a * 1.55 - c.r * 0.55), t = out3(raw), u = o.s / (2 * figs[c.f].ext);
      giroFig(c.f, o.giro);
      P.lerpVectors(c.lejos, c.l, t).applyQuaternion(QF).multiplyScalar(u); P.x += o.x; P.y -= o.y;
      Q.copy(c.giro).slerp(I, t).premultiply(QF);
      pon(i, P, Q, u * clamp(raw * 3), o.luz ? o.luz[c.b] || 0 : 0);
    });
    pinta();
  }

  /* Portada: 24 cubos sueltos (3 por figura) viajan a su lugar. zona = rectángulo de deriva, minis[f] = {x, y, s} */
  const sueltos = []; for (let f = 0; f < 8; f++) { const own = []; cubos.forEach((c, i) => { if (c.f === f) own.push(i); }); own.sort((a, b) => cubos[b].l.y - cubos[a].l.y); [0, 1, 3].forEach(k => sueltos.push(own[k])); }
  const orden = new Map(sueltos.map((i, k) => [i, k]));
  const pares = [[0, 5], [5, 10], [3, 8], [8, 13], [12, 17], [17, 22], [6, 11], [1, 6], [14, 19], [2, 7], [16, 21], [18, 23], [9, 14], [4, 9]];
  const pos = sueltos.map(() => new Vector3());
  function portada(zona, minis, avance, t) {
    lineas.visible = true;
    minis.forEach((o, f) => ponSombra(f, o.x, o.y, o.s));
    cubos.forEach((c, i) => {
      const o = minis[c.f], u = o.s / (2 * figs[c.f].ext); giroFig(c.f);
      P.copy(c.l).applyQuaternion(QF).multiplyScalar(u); P.x += o.x; P.y -= o.y;
      if (!orden.has(i)) return pon(i, P, QF, u, 0);
      const k = orden.get(i), col6 = k % 6, fila = Math.floor(k / 6), e0 = clamp(avance * 1.5 - seed(k + 40) * 0.5), e = e0 * e0 * (3 - 2 * e0);
      const gx = zona.x + zona.w * ((col6 + 0.5 + (seed(k + 60) - 0.5) * 0.7) / 6), gy = zona.y + 22 + (zona.h - 48) * ((fila + 0.5 + (seed(k + 80) - 0.5) * 0.6) / 4);
      P2.set(gx + Math.sin(t * 0.32 + k * 1.7) * 9, -(gy + Math.cos(t * 0.27 + k * 2.3) * 11), 300);
      P.lerp(P2, 1 - e); pos[k].copy(P); P.z += Math.sin(e * 3.1416) * 300;
      Q.copy(c.giro).multiply(QY.setFromAxisAngle(Y, t * (0.1 + 0.1 * seed(k + 7)))).slerp(QF, e);
      pon(i, P, Q, u + (Math.min(zona.w / 11, zona.h / 8, 44) * (0.65 + 0.5 * seed(k + 9)) - u) * (1 - e), 0);
    });
    pares.forEach((p, n) => { lp.setXYZ(n * 2, pos[p[0]].x, pos[p[0]].y, 0); lp.setXYZ(n * 2 + 1, pos[p[1]].x, pos[p[1]].y, 0); });
    lp.needsUpdate = true; lm.opacity = 0.55 * (1 - clamp(avance * 2.2));
    pinta();
  }
  return { canvas, tamano, dibuja, portada, total: N, libera() { gl.dispose(); } };
}
