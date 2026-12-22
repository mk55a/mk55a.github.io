// Act III · Interact. The game developer's act, as a lobby: a voxel world of glass to play with, no goal, no clock.
// Out of the black, the cubes rise out of a pool of shadow and clear into glass as the lights come up.
// Sweep the cursor fast to knock cubes loose, click to blast; loose cubes tumble, pile up and stay there.
// The black pool is a hole: cubes that land in it fall through and are gone, until Rebuild.
// The red thread runs in across the floor and is tied to the one red voxel, on the tallest tower until it is
// knocked off. Follow it: clicking the red voxel moves on. Rebuild puts everything back. Stay as long as you like.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sound } from './sound.js';

const N = 18;
const CUBE = 0.94;
const GRAVITY = 30;
const BG = new THREE.Color('#E4E0D8');
const BLACK = new THREE.Color('#0A0A0A');
const RED = 0xc8102e;

const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const inPool = (x, z) => x >= 1 && x <= 7 && z >= 11 && z <= 17 && (x - 4) ** 2 + (z - 14) ** 2 < 9;
const easeOutBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Low terrain, towers near the middle, a pool of shadow at the front-left.
function buildWorld() {
  const heights = [];
  let tallest = { x: 0, z: 0, h: 0 };
  for (let x = 0; x < N; x++) {
    heights[x] = [];
    for (let z = 0; z < N; z++) {
      if (inPool(x, z)) { heights[x][z] = 0; continue; }
      const d = Math.hypot(x - 8, z - 9);
      let h = 1 + Math.floor(hash(x * 0.37, z * 0.41) * 2 + (hash(Math.floor(x / 3), Math.floor(z / 3)) > 0.5 ? 1 : 0));
      if (d < 6.5 && hash(x, z) > 0.72) h += 3 + Math.floor(hash(z, x) * 6 * (1 - d / 8));
      if (d > 8.5) h = Math.max(1, h - 1);
      heights[x][z] = h;
      if (h > tallest.h) tallest = { x, z, h };
    }
  }
  return { heights, tallest };
}

export function createAct3(section, { reducedMotion, onWin }) {
  const canvas = section.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(BLACK);

  const scene = new THREE.Scene();
  // a soft studio room for the glass to reflect
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0;

  const center = new THREE.Vector3(N / 2, 2.5, N / 2);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  camera.position.copy(center).add(new THREE.Vector3(60, 60, 60));
  camera.lookAt(center);

  const ambient = new THREE.AmbientLight(0xffffff, 0);
  const sun = new THREE.DirectionalLight(0xffffff, 0);
  sun.position.set(N / 2 + 10, 40, N / 2 + 22);
  sun.target.position.copy(center);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 100 });
  sun.shadow.bias = -0.001;
  scene.add(ambient, sun, sun.target);

  const groundMat = new THREE.ShadowMaterial({ opacity: 0 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), groundMat);
  ground.position.set(N / 2, 0, N / 2);
  ground.receiveShadow = true;
  scene.add(ground);

  // --- The world ---------------------------------------------------------------
  const { heights, tallest } = buildWorld();
  const homes = [];
  for (let x = 0; x < N; x++)
    for (let z = 0; z < N; z++)
      for (let y = 0; y < heights[x][z]; y++) homes.push({ x, y, z });
  const count = homes.length;

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.04,
    transmission: 1,
    thickness: 0.5,
    ior: 1.5,
    attenuationColor: new THREE.Color('#9fd0c6'),
    attenuationDistance: 1.4,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    specularIntensity: 1,
  });
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(CUBE, CUBE, CUBE), glass, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false; // instances move far from where the bounds were first computed
  mesh.castShadow = true;
  scene.add(mesh);

  // Glass needs its edges to read: a thin frame around each cube, like cut acrylic.
  const E = 0.028;
  const bars = [];
  for (const ax of ['x', 'y', 'z'])
    for (const u of [-1, 1]) for (const v of [-1, 1]) {
      const size = { x: E, y: E, z: E, [ax]: CUBE };
      const g = new THREE.BoxGeometry(size.x, size.y, size.z);
      const o = { x: 0, y: 0, z: 0 };
      const [p1, p2] = ['x', 'y', 'z'].filter((k) => k !== ax);
      o[p1] = (u * CUBE) / 2;
      o[p2] = (v * CUBE) / 2;
      g.translate(o.x, o.y, o.z);
      bars.push(g);
    }
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x24302e, transparent: true, opacity: 0 });
  const edges = new THREE.InstancedMesh(mergeGeometries(bars), edgeMat, count);
  edges.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  edges.frustumCulled = false;
  scene.add(edges);

  // sea glass: clear low down, a touch greener higher up
  const baseColor = homes.map(({ x, y, z }) => {
    const v = 0.9 + ((x + z) % 2) * 0.05;
    const g = 0.12 + Math.min(1, y * 0.03);
    return new THREE.Color().setRGB(v * (1 - g * 0.22), v, v * (1 - g * 0.1), THREE.SRGBColorSpace);
  });
  const ink = new THREE.Color('#0A0A0A');

  // Per-voxel state, in flat arrays. The red voxel is one more body, at index R.
  const R = count;
  const T = count + 1;
  homes.push({ x: tallest.x, y: tallest.h, z: tallest.z });
  const pos = new Float32Array(T * 3);
  const vel = new Float32Array(T * 3);
  const spin = new Float32Array(T * 3);
  const quat = new Float32Array(T * 4);
  const from = new Float32Array(T * 7); // pose a move starts from: position + quaternion
  const to = new Float32Array(T * 7); // pose it ends in
  const mode = new Uint8Array(T); // 0 at rest, 1 loose, 2 settling into the pile, 3 building, 4 gone down the hole
  const clock = new Float32Array(T); // time in the current mode
  const delay = new Float32Array(T);
  const cellOf = new Int32Array(T).fill(-1); // the cell a resting voxel stands in

  // Every resting voxel, original or rubble, stands in a cell of this grid. It is wider than the world, so
  // cubes blown off the edge land on the floor around it and stay there.
  const GRID = 128;
  const OFF = 55;
  const top = new Int16Array(GRID * GRID); // how many cubes high each cell is
  const stacks = new Map(); // cell -> voxel indices, bottom to top
  const cellAt = (x, z) => {
    const cx = Math.min(GRID - 2, Math.max(1, Math.floor(x) + OFF));
    const cz = Math.min(GRID - 2, Math.max(1, Math.floor(z) + OFF));
    return cx * GRID + cz;
  };
  const hole = new Uint8Array(GRID * GRID); // the pool: no floor here
  const HOLE_END = -4; // how deep a cube falls before it has vanished
  const stackAt = (c) => stacks.get(c) ?? stacks.set(c, []).get(c);

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const v3 = new THREE.Vector3();
  const w3 = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  const tmpColor = new THREE.Color();

  // the red voxel never goes: the thread holds it
  const level = (c, i) => (hole[c] ? (i === R ? -1.6 : -99) : top[c]);
  const homePos = (i) => [homes[i].x + 0.5, homes[i].y + 0.5, homes[i].z + 0.5];

  function writePose(i) {
    v3.fromArray(pos, i * 3);
    q.fromArray(quat, i * 4);
    if (i === R) { red.position.copy(v3); red.quaternion.copy(q); return; }
    // falling down the hole a cube shrinks into the dark; rebuilding, it grows back out of it
    const size = v3.y > -0.5 || (mode[i] === 3 && freshBuild) ? 1 : Math.max(0.001, 1 - (-0.5 - v3.y) / (-0.5 - HOLE_END));
    m4.compose(v3, q, w3.set(size, size, size));
    mesh.setMatrixAt(i, m4);
    edges.setMatrixAt(i, m4);
  }

  // Black pool tiles where the shadow landed.
  const poolCells = [];
  for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (inPool(x, z)) { poolCells.push([x, z]); hole[cellAt(x, z)] = 1; }
  const pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0a0a0a }), poolCells.length);
  poolCells.forEach(([x, z], i) => pool.setMatrixAt(i, m4.makeTranslation(x + 0.5, 0.01, z + 0.5)));
  scene.add(pool);
  // An unseen floor, drawn first: it hides whatever has dropped below ground, so cubes vanish at the hole's edge.
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false }));
  cover.position.y = -0.02;
  cover.renderOrder = -1;
  scene.add(cover);
  const poolCenter = [4.5, -1.5, 14.5];

  // The red voxel, with a soft halo. It starts on the tallest tower and falls like any other.
  const redMat = new THREE.MeshLambertMaterial({ color: RED, emissive: RED, emissiveIntensity: 0.9 });
  const red = new THREE.Mesh(new THREE.BoxGeometry(CUBE, CUBE, CUBE), redMat);
  red.castShadow = true;
  scene.add(red);
  // A generous invisible hit box, so the red voxel is easy to tap on a phone.
  const redHit = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial({ visible: false }));
  scene.add(redHit);
  const haloTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(200,16,46,0.45)');
    grad.addColorStop(1, 'rgba(200,16,46,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, depthWrite: false, transparent: true }));
  halo.scale.setScalar(5);
  scene.add(halo);

  // --- The red thread ----------------------------------------------------------
  // Across the floor from off-screen to the pool it lies still; from the pool on it is a rope tied to the red
  // voxel. It drapes over whatever is standing, and pays out when the voxel is thrown further than it reaches.
  const threadMat = new THREE.MeshBasicMaterial({ color: RED });
  const anchor = new THREE.Vector3(4.5, 0.08, 14.5);
  const floorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-30, 0.08, 40), new THREE.Vector3(-12, 0.08, 27), new THREE.Vector3(-2, 0.08, 19), new THREE.Vector3(2.2, 0.08, 15.6), anchor,
  ], false, 'centripetal');
  const floorGeo = new THREE.TubeGeometry(floorCurve, 120, 0.07, 6);
  const floorIndexCount = floorGeo.index.count;
  const floorThread = new THREE.Mesh(floorGeo, threadMat);
  floorThread.frustumCulled = false;
  scene.add(floorThread);

  const NODES = 56;
  const rope = new Float32Array(NODES * 3);
  const ropePrev = new Float32Array(NODES * 3);
  let ropeLen = 0;
  const ropeMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 6), threadMat, NODES - 1);
  const knots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 5), threadMat, NODES);
  for (const m of [ropeMesh, knots]) {
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    scene.add(m);
  }

  function resetRope() {
    for (let k = 0; k < NODES; k++) anchor.toArray(rope, k * 3);
    ropePrev.set(rope);
    ropeLen = 0;
  }

  function stepRope() {
    const rx = pos[R * 3], ry = pos[R * 3 + 1], rz = pos[R * 3 + 2];
    const reach = Math.hypot(rx - anchor.x, ry - anchor.y, rz - anchor.z) * 1.04;
    ropeLen = building ? reach : Math.max(ropeLen, reach);
    const seg = ropeLen / (NODES - 1);
    const redCell = cellAt(rx, rz);
    for (let k = 1; k < NODES - 1; k++) {
      const o = k * 3;
      for (let a = 0; a < 3; a++) {
        const p = rope[o + a];
        rope[o + a] = p + (p - ropePrev[o + a]) * 0.96 - (a === 1 ? GRAVITY / 3600 : 0);
        ropePrev[o + a] = p;
      }
    }
    for (let it = 0; it < 24; it++) {
      anchor.toArray(rope, 0);
      rope.set([rx, ry, rz], (NODES - 1) * 3);
      for (let k = 0; k < NODES - 1; k++) {
        const a = k * 3, b = a + 3;
        const dx = rope[b] - rope[a], dy = rope[b + 1] - rope[a + 1], dz = rope[b + 2] - rope[a + 2];
        const d = Math.hypot(dx, dy, dz);
        if (d <= seg || d < 1e-6) continue; // a thread pulls, it doesn't push
        const wa = k === 0 ? 0 : k === NODES - 2 ? 1 : 0.5;
        const wb = k === NODES - 2 ? 0 : k === 0 ? 1 : 0.5;
        const c = (d - seg) / d;
        rope[a] += dx * c * wa; rope[a + 1] += dy * c * wa; rope[a + 2] += dz * c * wa;
        rope[b] -= dx * c * wb; rope[b + 1] -= dy * c * wb; rope[b + 2] -= dz * c * wb;
      }
    }
    for (let k = 1; k < NODES - 1; k++) {
      const o = k * 3;
      const cell = cellAt(rope[o], rope[o + 2]);
      const floor = (cell === redCell ? Math.min(top[cell], Math.max(0, ry - 0.5)) : top[cell]) + 0.08;
      if (rope[o + 1] < floor) {
        rope[o + 1] = floor;
        ropePrev.set([rope[o], floor, rope[o + 2]], o); // it lies where it lands
      }
    }
  }

  function drawRope() {
    for (let k = 0; k < NODES; k++) {
      v3.fromArray(rope, k * 3);
      knots.setMatrixAt(k, m4.makeTranslation(v3.x, v3.y, v3.z));
      if (k === NODES - 1) break;
      w3.fromArray(rope, k * 3 + 3).sub(v3);
      const len = w3.length();
      v3.addScaledVector(w3, 0.5);
      if (len > 1e-5) q.setFromUnitVectors(UP, w3.divideScalar(len)); else q.identity();
      ropeMesh.setMatrixAt(k, m4.compose(v3, q, w3.set(1, Math.max(len, 1e-4), 1)));
    }
    ropeMesh.instanceMatrix.needsUpdate = knots.instanceMatrix.needsUpdate = true;
  }

  // a bead of light runs along the thread to the red voxel every few seconds, wherever it ended up
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff5a6e }));
  scene.add(bead);
  const beadHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, depthWrite: false, transparent: true }));
  beadHalo.scale.setScalar(1.6);
  scene.add(beadHalo);
  function beadAt(u, out) {
    if (u < 0.5) return floorCurve.getPointAt(u * 2, out);
    const f = Math.min(NODES - 1.001, (u - 0.5) * 2 * (NODES - 1));
    const k = Math.floor(f);
    return out.fromArray(rope, k * 3).lerp(w3.fromArray(rope, k * 3 + 3), f - k);
  }

  // --- Input -------------------------------------------------------------------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let pointer = null;
  let down = null;
  let hoverRed = false;
  let lastTap = 0;

  function hitAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const redHitTest = ray.intersectObject(redHit)[0];
    const worldHit = ray.intersectObject(mesh)[0];
    if (redHitTest && (!worldHit || redHitTest.distance <= worldHit.distance + 1.5)) return { red: true, point: red.position.clone() };
    if (worldHit) return { red: false, point: worldHit.point };
    return null;
  }

  function knock(point, radius, power, lift) {
    let n = 0;
    for (let i = 0; i < T; i++) {
      if (cellOf[i] < 0) continue; // already in the air
      const o = i * 3;
      const dx = pos[o] - point.x;
      const dy = pos[o + 1] - point.y;
      const dz = pos[o + 2] - point.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > radius) continue;
      const f = power * (1 - d / radius) + 2;
      const inv = 1 / Math.max(d, 0.3);
      // everything stacked above it loses its support
      const cell = cellOf[i];
      const stack = stackAt(cell);
      const above = stack.splice(stack.indexOf(i));
      top[cell] = stack.length;
      for (const j of above) if (j !== i) release(j, (Math.random() - 0.5) * 2, Math.random() * 2, (Math.random() - 0.5) * 2);
      release(i, dx * inv * f, lift * (1 - d / radius) + 4 + Math.random() * 3, dz * inv * f);
      n++;
    }
    return n;
  }

  function release(i, vx, vy, vz) {
    mode[i] = 1;
    clock[i] = 0;
    cellOf[i] = -1;
    vel.set([vx, vy, vz], i * 3);
    for (let a = 0; a < 3; a++) spin[i * 3 + a] = (Math.random() - 0.5) * 12;
  }

  function onMove(ev) {
    const t = performance.now();
    const prev = pointer;
    pointer = { x: ev.clientX, y: ev.clientY, t };
    const hit = hitAt(ev.clientX, ev.clientY);
    hoverRed = !!hit?.red;
    section.classList.toggle('over-red', hoverRed);
    if (!prev || !hit || reducedMotion || building) return;
    const speed = Math.hypot(pointer.x - prev.x, pointer.y - prev.y) / Math.max(1, t - prev.t); // px/ms
    if (speed > 0.9) {
      const n = knock(hit.point, 1.1 + Math.min(speed, 4) * 0.35, 6 + Math.min(speed, 4) * 5, 5 + Math.min(speed, 4) * 3);
      if (n) { sound.knock(Math.min(1, n / 12)); section.classList.add('played'); }
    }
  }

  function onDown(ev) { down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; }

  function onUp(ev) {
    if (!down) return;
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y);
    const quick = performance.now() - down.t < 500;
    down = null;
    if (moved > 8 || !quick) return;
    const hit = hitAt(ev.clientX, ev.clientY);
    if (!hit || building) return;
    if (hit.red) { sound.click(); onWin?.(); return; }
    const n = knock(hit.point, 4, 30, 20);
    if (n) { sound.knock(1); section.classList.add('played'); }
  }

  // --- Simulation --------------------------------------------------------------
  let building = false;
  let made = false; // built once; after that the world stays as the visitor left it
  let raf = 0;
  let lastT = 0;
  let elapsed = 0;
  let lights = 0;

  // Rubble may lie anywhere on the floor, so raycasts must not be cut short by the tidy world's bounds.
  mesh.boundingSphere = new THREE.Sphere(center.clone(), 120);

  // Everyone home: the grid as it was designed.
  function standAll() {
    stacks.clear();
    top.fill(0);
    for (let i = 0; i < T; i++) {
      pos.set(homePos(i), i * 3);
      quat.set([0, 0, 0, 1], i * 4);
      mode[i] = 0;
      const c = cellAt(pos[i * 3], pos[i * 3 + 2]);
      cellOf[i] = c;
      stackAt(c)[homes[i].y] = i;
      top[c] = Math.max(top[c], homes[i].y + 1);
      writePose(i);
    }
    mesh.instanceMatrix.needsUpdate = edges.instanceMatrix.needsUpdate = true;
    building = false;
    made = true;
    section.classList.add('built');
  }

  // fresh: the world rises out of the pool, black clearing to glass. Otherwise the rubble flies home.
  function startBuild(fresh) {
    stacks.clear();
    top.fill(0);
    building = true;
    if (fresh) resetRope();
    for (let i = 0; i < T; i++) {
      const [hx, hy, hz] = homePos(i);
      if (fresh) {
        pos.set(poolCenter, i * 3);
        q.setFromEuler(new THREE.Euler(3, 2, 0)).toArray(quat, i * 4);
        if (i !== R) mesh.setColorAt(i, reducedMotion ? baseColor[i] : ink);
      }
      from.set(pos.subarray(i * 3, i * 3 + 3), i * 7);
      from.set(quat.subarray(i * 4, i * 4 + 4), i * 7 + 3);
      to.set([hx, hy, hz, 0, 0, 0, 1], i * 7);
      mode[i] = 3;
      clock[i] = 0;
      cellOf[i] = -1;
      // cubes nearest the pool go first, the far ones later, the red voxel last of all with the thread behind it
      delay[i] = i === R ? (fresh ? 2.3 : 1.3)
        : fresh ? 0.5 + Math.hypot(hx - poolCenter[0], hz - poolCenter[2]) * 0.07 + homes[i].y * 0.05 + Math.random() * 0.25
        : homes[i].y * 0.09 + Math.random() * 0.3;
      if (fresh) { m4.makeTranslation(0, -80, 0); if (i !== R) { mesh.setMatrixAt(i, m4); edges.setMatrixAt(i, m4); } }
    }
    mesh.instanceMatrix.needsUpdate = edges.instanceMatrix.needsUpdate = true;
    if (fresh) mesh.instanceColor.needsUpdate = true;
    freshBuild = fresh;
    if (reducedMotion) { standAll(); for (let k = 0; k < 240; k++) stepRope(); }
  }
  let freshBuild = true;

  // Pose a voxel part-way along its move.
  function tween(i, k, lift) {
    const f = i * 7;
    const o = i * 3;
    for (let a = 0; a < 3; a++) pos[o + a] = from[f + a] + (to[f + a] - from[f + a]) * k;
    pos[o + 1] += lift;
    q.fromArray(from, f + 3).slerp(q2.fromArray(to, f + 3), Math.min(1, Math.max(0, k))).toArray(quat, i * 4);
  }

  // A cube that has stopped takes its place on the pile: flat on whichever face is nearest, a little askew.
  function settle(i, c) {
    const o = i * 3;
    const f = i * 7;
    const y = top[c];
    stackAt(c).push(i);
    top[c]++;
    cellOf[i] = c;
    from.set(pos.subarray(o, o + 3), f);
    from.set(quat.subarray(i * 4, i * 4 + 4), f + 3);
    to.set([Math.floor(c / GRID) - OFF + 0.5 + (Math.random() - 0.5) * 0.14, y + 0.5, (c % GRID) - OFF + 0.5 + (Math.random() - 0.5) * 0.14], f);
    q.fromArray(quat, i * 4);
    let best = null;
    let bestY = -1;
    for (const ax of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
      v3.fromArray(ax).applyQuaternion(q);
      if (Math.abs(v3.y) > bestY) { bestY = Math.abs(v3.y); best = v3.clone().multiplyScalar(Math.sign(v3.y) || 1); }
    }
    q.premultiply(q2.setFromUnitVectors(best, UP));
    // now flat: find how far it is twisted from the grid and take most of that out, so neighbours don't overlap much
    let yaw = 0;
    for (const ax of [[1, 0, 0], [0, 1, 0]]) {
      v3.fromArray(ax).applyQuaternion(q);
      if (Math.abs(v3.y) < 0.5) { yaw = Math.atan2(-v3.z, v3.x); break; }
    }
    yaw -= Math.round(yaw / (Math.PI / 2)) * (Math.PI / 2);
    q.premultiply(q2.setFromAxisAngle(UP, -yaw * 0.65)).toArray(to, f + 3);
    mode[i] = 2;
    clock[i] = 0;
  }

  let flungT = 0; // seconds left of the red voxel being flung out of the hole
  const SIDES = [GRID, -GRID, 1, -1];
  function stepLoose(i, dt) {
    const o = i * 3;
    const ox = pos[o];
    const oz = pos[o + 2];
    vel[o + 1] -= GRAVITY * dt;
    for (let a = 0; a < 3; a++) pos[o + a] += vel[o + a] * dt;
    // the thread holds the red voxel over the world: it never ends up out of sight
    if (i === R) for (const a of [0, 2]) {
      if (pos[o + a] < 0.5 || pos[o + a] > N - 0.5) {
        pos[o + a] = Math.min(N - 0.5, Math.max(0.5, pos[o + a]));
        vel[o + a] *= -0.35;
      }
    }
    w3.fromArray(spin, o);
    const w = w3.length();
    if (w > 0.01) q.fromArray(quat, i * 4).premultiply(q2.setFromAxisAngle(w3.divideScalar(w), w * dt)).normalize().toArray(quat, i * 4);

    let c = cellAt(pos[o], pos[o + 2]);
    // flying into the side of a taller stack, or of the hole from inside it: bounce off
    const flung = i === R && flungT > 0;
    if (flung) flungT -= dt;
    if (!flung && c !== cellAt(ox, oz) && level(c, i) > pos[o + 1] + 0.1) {
      pos[o] = ox;
      pos[o + 2] = oz;
      vel[o] *= -0.4;
      vel[o + 2] *= -0.4;
      c = cellAt(ox, oz);
    }
    if (hole[c] && i !== R) {
      if (pos[o + 1] < 0.5) {
        // it goes dark as it drops
        const k = Math.min(1, (0.5 - pos[o + 1]) / 2.5);
        mesh.setColorAt(i, tmpColor.copy(baseColor[i]).lerp(ink, k));
        mesh.instanceColor.needsUpdate = true;
        if (pos[o + 1] < HOLE_END) { mode[i] = 4; pos[o + 1] = HOLE_END; }
      }
      return;
    }
    const floor = level(c, i) + 0.5;
    if (flung || pos[o + 1] >= floor) return;
    // the red voxel dropped in: the thread snaps taut and flings it back out onto solid ground
    if (hole[c]) {
      vel.set([(8.5 - pos[o]) / 0.9, 16, (10.5 - pos[o + 2]) / 0.9], o);
      flungT = 0.5;
      sound.knock(0.5);
      return;
    }
    pos[o + 1] += (floor - pos[o + 1]) * Math.min(1, dt * 25);
    const v = -vel[o + 1];
    if (v > 2 && performance.now() - lastTap > 30) { sound.tap(Math.min(1, v / 25)); lastTap = performance.now(); }
    vel[o + 1] = v > 0 ? v * 0.3 : vel[o + 1];
    vel[o] *= 0.6; vel[o + 2] *= 0.6;
    for (let a = 0; a < 3; a++) spin[o + a] *= 0.6;
    if (vel[o + 1] > 1.2 || Math.hypot(vel[o], vel[o + 2]) > 1.2) return;
    // on a ledge two or more high it tumbles down the side, so piles slope instead of standing in pillars
    if (clock[i] < 7) {
      let low = 0;
      let drop = 1;
      for (const s of SIDES) {
        const inside = i !== R || (Math.floor((c + s) / GRID) - OFF >= 0 && Math.floor((c + s) / GRID) - OFF < N && ((c + s) % GRID) - OFF >= 0 && ((c + s) % GRID) - OFF < N);
        const next = hole[c + s] ? (i === R ? 99 : -1) : top[c + s]; // beside the hole, cubes tip in
        if (inside && top[c] - next > drop) { drop = top[c] - next; low = s; }
      }
      if (low) {
        const dx = low === GRID ? 1 : low === -GRID ? -1 : 0;
        const dz = low === 1 ? 1 : low === -1 ? -1 : 0;
        vel.set([dx * 3.4, 3, dz * 3.4], o);
        spin.set([dz * 6, 0, -dx * 6], o);
        return;
      }
    }
    settle(i, c);
  }

  let ropeDebt = 0;
  let threadLaid = false;
  function step(dt) {
    elapsed += dt;
    let moving = false;
    let left = 0;

    // lights up out of Act II's black
    lights = Math.min(1, lights + dt / 1.6);
    const L = easeInOut(lights);
    renderer.setClearColor(tmpColor.copy(BLACK).lerp(BG, L));
    ambient.intensity = 0.55 * L;
    sun.intensity = 2.0 * L;
    scene.environmentIntensity = 1.5 * L;
    groundMat.opacity = 0.13 * L;
    edgeMat.opacity = 0.6 * L;
    redMat.emissiveIntensity = 0.9 - 0.55 * L;

    for (let i = 0; i < T; i++) {
      const m = mode[i];
      if (m === 0 || m === 4) continue;
      moving = true;
      clock[i] += dt;
      if (m === 1) stepLoose(i, dt);
      else if (m === 2) {
        const t = Math.min(1, clock[i] / 0.2);
        tween(i, easeInOut(t), 0);
        if (t >= 1) mode[i] = 0;
      } else {
        left++;
        const t = Math.min(1, Math.max(0, (clock[i] - delay[i]) / 0.9));
        if (t <= 0) continue;
        tween(i, freshBuild ? easeOutBack(t) : easeInOut(t), Math.sin(Math.PI * t) * 3);
        // the shadow clears: black at first, glass by the time it lands
        if (i !== R && (freshBuild || from[i * 7 + 1] < 0)) mesh.setColorAt(i, tmpColor.copy(ink).lerp(baseColor[i], easeInOut(t)));
        if (t >= 1) {
          mode[i] = 0;
          const c = cellAt(pos[i * 3], pos[i * 3 + 2]);
          top[c] = Math.max(top[c], homes[i].y + 1);
        }
      }
      writePose(i);
    }
    if (moving) mesh.instanceMatrix.needsUpdate = edges.instanceMatrix.needsUpdate = true;
    if (left) mesh.instanceColor.needsUpdate = true;
    if (building && !left) standAll();

    // the thread, at a fixed rate so it behaves the same on every screen
    ropeDebt = Math.min(ropeDebt + dt, 0.05);
    while (ropeDebt >= 1 / 60) { stepRope(); ropeDebt -= 1 / 60; }
    drawRope();

    const appear = building && freshBuild ? Math.min(1, Math.max(0, (clock[R] - delay[R]) / 0.4)) : 1;
    red.visible = appear > 0;
    red.scale.setScalar(hoverRed ? 1.15 : 1);
    halo.position.copy(red.position);
    redHit.position.copy(red.position);
    halo.material.opacity = appear * (hoverRed ? 1 : 0.75 + Math.sin(elapsed * 2.4) * 0.2);

    // The thread draws itself in across the floor, then the bead runs along it every few seconds.
    const drawn = reducedMotion || made || threadLaid ? 1 : Math.min(1, Math.max(0, (elapsed - 0.3) / 1.8));
    floorGeo.setDrawRange(0, Math.floor((drawn * floorIndexCount) / 36) * 36);
    const cycle = elapsed % 3.6;
    bead.visible = beadHalo.visible = !building && !reducedMotion && cycle < 1.8;
    if (bead.visible) {
      const u = easeInOut(cycle / 1.8);
      beadAt(u, bead.position);
      beadHalo.position.copy(bead.position);
      beadHalo.material.opacity = Math.sin(Math.PI * u);
    }
  }

  // Fires on press, not on release: a press that slides off the button still counts. (Click is for the keyboard.)
  const rebuild = () => {
    if (building || !made) return;
    section.classList.remove('played');
    down = null;
    startBuild(false);
    sound.rise();
  };
  section.querySelector('.rebuild').addEventListener('pointerdown', (e) => { if (e.button === 0) rebuild(); });
  section.querySelector('.rebuild').addEventListener('click', rebuild);

  function frame(t) {
    const dt = Math.min(0.05, (t - lastT) / 1000 || 0);
    lastT = t;
    step(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  function resize() {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    // fit the whole world: by height on wide screens, by width on tall ones
    let halfH = 11.5;
    let halfW = halfH * aspect;
    if (halfW < 13.6) { halfW = 13.6; halfH = halfW / aspect; }
    camera.left = -halfW; camera.right = halfW; camera.top = halfH; camera.bottom = -halfH;
    camera.updateProjectionMatrix();
  }

  return {
    // Compile the glass shaders ahead of time, so the act doesn't open with a stutter.
    warm() {
      resize();
      return renderer.compileAsync(scene, camera).catch(() => {});
    },
    // line: Act II's thread is already lying where this one goes, so it doesn't draw itself in
    enter(line) {
      threadLaid = !!line;
      resize();
      section.classList.remove('over-red');
      pointer = down = null;
      hoverRed = false;
      elapsed = 0;
      lights = reducedMotion ? 1 : 0;
      if (!made) { startBuild(true); sound.rise(); } // coming back, it is as you left it
      window.addEventListener('resize', resize);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointerup', onUp);
      lastT = performance.now();
      raf = requestAnimationFrame(frame);
    },
    leave() {
      this.stop();
      return Promise.resolve();
    },
    stop() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      section.classList.remove('over-red');
    },
    // The thread as it is on screen now, in client pixels, from off-screen to the red voxel: the finale
    // picks it up from here, and Act II leads into it (arriving). Until the world is built it ends at the pool.
    threadOnScreen(arriving) {
      if (arriving) { resize(); camera.updateMatrixWorld(); }
      else if (!made) return null;
      const box = canvas.getBoundingClientRect();
      const px = box.height / (camera.top - camera.bottom); // pixels per world unit
      const out = [];
      const add = (v) => { v.project(camera); out.push({ x: box.left + ((v.x + 1) / 2) * box.width, y: box.top + ((1 - v.y) / 2) * box.height }); };
      for (let k = 0; k <= 60; k++) add(floorCurve.getPointAt(k / 60, v3));
      if (made) for (let k = 1; k < NODES; k++) add(v3.fromArray(rope, k * 3));
      return { points: out, width: 0.14 * px, voxel: 0.62 * px };
    },
    // for testing
    run(seconds) { const t = performance.now(); for (let k = 0; k < seconds * 60; k++) step(1 / 60); const ms = (performance.now() - t) / (seconds * 60); renderer.render(scene, camera); return ms; },
    debug: () => ({ building, gone: mode.reduce((n, m) => n + (m === 4), 0), moving: mode.reduce((n, m) => n + (m !== 0 && m !== 4), 0), home: homes.filter((h, i) => mode[i] === 0 && Math.hypot(pos[i * 3] - h.x - 0.5, pos[i * 3 + 1] - h.y - 0.5, pos[i * 3 + 2] - h.z - 0.5) < 0.01).length, total: T, red: [...pos.subarray(R * 3)], redHome: homePos(R), ropeEnd: [...rope.subarray(-3)] }),
  };
}
