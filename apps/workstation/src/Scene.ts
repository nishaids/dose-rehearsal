import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// All markings are generated locally. A silhouette always carries the identity.
function texture(
  w: number,
  h: number,
  paint: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
const teal = "#086757",
  orange = "#c45831";
function printFace(old: boolean, side = false) {
  return texture(512, 896, (c) => {
    const ink = old ? orange : teal;
    const paper = c.createLinearGradient(0, 0, 500, 800);
    paper.addColorStop(0, "#fcf5e6");
    paper.addColorStop(0.55, "#f8f4ec");
    paper.addColorStop(1, "#e2dccf");
    c.fillStyle = paper;
    c.fillRect(0, 0, 512, 896);
    c.fillStyle = ink;
    c.fillRect(0, 738, 512, 195);
    // Paper grain and a fine varnished pattern on the end of each carton.
    c.strokeStyle = "#fff6dc40";
    c.lineWidth = 2;
    c.save();
    c.beginPath();
    c.rect(0, 738, 512, 200);
    c.clip();
    for (let i = 0; i < 26; i++) {
      c.beginPath();
      c.ellipse(457, 989, 90 + i * 14, 153 + i * 14, -0.24, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
    if (side) {
      c.fillStyle = "#5a50462b";
      for (let i = 0; i < 11; i++)
        c.fillRect(70, 182 + i * 17, i % 3 === 0 ? 268 : 350, 4);
      for (let i = 0; i < 36; i++)
        c.fillRect(80 + i * 10, 522, 2 + ((i * 17) % 6), 84);
    } else {
      c.fillStyle = ink;
      c.strokeStyle = ink;
      if (old) {
        c.save();
        c.translate(256, 374);
        c.rotate(0.27);
        for (const x of [-110, 30]) {
          c.beginPath();
          c.roundRect(x, -144, 76, 307, 5);
          c.fill();
        }
        c.restore();
      } else {
        c.lineWidth = 65;
        c.beginPath();
        c.ellipse(256, 376, 122, 118, 0, 0, Math.PI * 2);
        c.stroke();
      }
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 3; i++) {
          c.fillStyle = "#9d8b7552";
          c.beginPath();
          c.arc(54 + i * 17, 595 + j * 17, 4.8, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "#fffff5";
          c.beginPath();
          c.arc(55 + i * 17, 593 + j * 17, 4.3, 0, Math.PI * 2);
          c.fill();
        }
    }
    // Subtle edge shading on the paper and a narrow flap seam.
    const edge = c.createLinearGradient(0, 0, 0, 896);
    edge.addColorStop(0, "#ffffff57");
    edge.addColorStop(0.17, "#fffdf400");
    edge.addColorStop(0.6, "#6c462300");
    edge.addColorStop(1, "#4228152a");
    c.fillStyle = edge;
    c.fillRect(0, 0, 512, 896);
    if (side) {
      c.fillStyle = "#5c483722";
      c.fillRect(26, 0, 3, 896);
      c.fillStyle = "#fffbf046";
      c.fillRect(29, 0, 4, 896);
    }
    let state = 777;
    for (let i = 0; i < 35000; i++) {
      state = (state * 16807) % 2147483647;
      const x = state % 512;
      state = (state * 16807) % 2147483647;
      c.fillStyle = i % 2 ? "#3a302314" : "#fffae922";
      c.fillRect(x, state % 896, 1.4, 1.4);
    }
    c.fillStyle = "#71513348";
    c.fillRect(0, 6, 512, 2);
    c.fillRect(0, 886, 512, 2);
  });
}
const mat = (color: string, roughness = 0.65, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
const mesh = (
  parent: T.Object3D,
  geo: T.BufferGeometry,
  m: T.Material,
  x: number,
  y: number,
  z: number,
) => {
  const part = new T.Mesh(geo, m);
  part.position.set(x, y, z);
  parent.add(part);
  return part;
};
export function carton(old: boolean) {
  const g = new T.Group();

  const w = 1.32,
    h = old ? 2.08 : 2.38,
    d = 0.68;
  mesh(
    g,
    new RoundedBoxGeometry(w, h, d, 2, 0.023),
    mat("#c7b9a6"),
    0,
    h / 2,
    0,
  );
  for (const side of [false, true]) {
    const paper = new T.MeshStandardMaterial({
      map: printFace(old, side),
      roughness: 0.9,
    });
    for (const k of [1, -1]) {
      const part = mesh(
        g,
        new T.PlaneGeometry((side ? d : w) - 0.012, h - 0.016),
        paper,
        side ? k * (w / 2 + 0.001) : 0,
        h / 2,
        side ? 0 : k * (d / 2 + 0.001),
      );
      part.rotation.y = side ? k * Math.PI * 0.5 : k === 1 ? 0 : Math.PI;
    }
  }
  mesh(
    g,
    new RoundedBoxGeometry(w - 0.025, 0.015, d - 0.03, 1, 0.007),
    mat("#fff5df"),
    0,
    h + 0.002,
    0,
  );
  // Slightly recessed tuck flap and crease along the folded top.
  mesh(
    g,
    new RoundedBoxGeometry(w - 0.1, 0.008, d - 0.16, 2, 0.003),
    mat("#efe7d8"),
    0,
    h + 0.014,
    0.036,
  );
  mesh(
    g,
    new T.BoxGeometry(w - 0.09, 0.003, 0.013),
    mat("#a9977c"),
    0,
    h + 0.014,
    -d / 2 + 0.11,
  );
  return g;
}
export function studioLights(scene: T.Scene) {
  const light = (
    x: number,
    y: number,
    z: number,
    color: number,
    energy: number,
  ) => {
    const lamp = new T.DirectionalLight(color, energy);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  };
  scene.add(new T.HemisphereLight(0xfff9ea, 0x716553, 1.38));
  light(5, 5, 3, 0xffe1bd, 1.9);
  light(-3, 2, 5, 0xe4f2ff, 1.28);
  light(4, 4, -5, 0xffbd75, 2.4);
}
function shadow() {
  return texture(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "#060807");
    g.addColorStop(0.48, "#050806bf");
    g.addColorStop(1, "#03040300");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
function reflection(color: string) {
  return texture(128, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, color + "93");
    g.addColorStop(0.65, color + "12");
    g.addColorStop(1, color + "00");
    c.fillStyle = g;
    c.filter = "blur(7px)";
    c.fillRect(9, -10, 110, 266);
  });
}
export function mount(canvas: HTMLCanvasElement) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 60);
  if (
    !canvas.getContext("webgl2", {
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    })
  )
    throw new Error("WebGL unavailable");
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const shade = shadow();
  function base(g: T.Group, w: number, d: number, color: string) {
    for (const [x, z, width, depth, opacity] of [
      [-0.48, 0.12, w * 2.3, d * 2.6, 0.64],
      [0, 0.03, w * 1.53, d * 1.65, 0.98],
    ]) {
      const m = new T.MeshBasicMaterial({
        map: shade,
        transparent: true,
        depthWrite: false,
        opacity,
      });
      mesh(
        g,
        new T.PlaneGeometry(width, Math.max(0.7, depth)),
        m,
        x,
        0.002,
        z,
      ).rotation.x = -Math.PI / 2;
    }
    const m = new T.MeshBasicMaterial({
      map: reflection(color),
      transparent: true,
      depthWrite: false,
      opacity: 0.23,
    });
    const reflected = mesh(
      g,
      new T.PlaneGeometry(w * 1.12, 1.1),
      m,
      0,
      -0.54,
      d / 2,
    );
    reflected.renderOrder = -1;
  }
  const old = carton(true),
    fresh = carton(false),
    phone = new T.Group();
  scene.add(phone);
  const display = new T.TextureLoader().load("/world/guide.png", () =>
    schedule(),
  );
  display.colorSpace = T.SRGBColorSpace;
  display.anisotropy = 4;
  display.wrapS = display.wrapT = T.ClampToEdgeWrapping;
  const body = new T.Group();
  phone.add(body);
  const shell = (
    w: number,
    h: number,
    d: number,
    r: number,
    z: number,
    m: T.Material,
  ) => {
    const shape = new T.Shape(),
      x = w / 2,
      y = h / 2;
    shape.moveTo(-x + r, -y);
    shape.lineTo(x - r, -y);
    shape.quadraticCurveTo(x, -y, x, -y + r);
    shape.lineTo(x, y - r);
    shape.quadraticCurveTo(x, y, x - r, y);
    shape.lineTo(-x + r, y);
    shape.quadraticCurveTo(-x, y, -x, y - r);
    shape.lineTo(-x, -y + r);
    shape.quadraticCurveTo(-x, -y, -x + r, -y);
    const geo = new T.ExtrudeGeometry(shape, {
      depth: d,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 8,
    });
    const uv = geo.getAttribute("uv"),
      p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i++)
      uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return mesh(body, geo, m, 0, 1.42, z);
  };
  shell(1.38, 2.82, 0.138, 0.177, -0.09, mat("#767a7b", 0.26, 0.64));
  shell(1.352, 2.8, 0.046, 0.169, 0.052, mat("#131916", 0.18, 0.2));
  shell(
    1.284,
    2.718,
    0.003,
    0.132,
    0.102,
    new T.MeshBasicMaterial({ map: display, color: "#eeeae4" }),
  );
  const lens = mesh(
    body,
    new T.CircleGeometry(0.038, 32),
    mat("#111419"),
    0,
    2.697,
    0.121,
  );
  mesh(
    lens,
    new T.CircleGeometry(0.014, 20),
    mat("#466373", 0.13, 0.45),
    -0.008,
    0.005,
    0.001,
  );
  body.rotation.x = -0.108;
  for (const y of [1.56, 1.86, 2.14])
    mesh(
      body,
      new RoundedBoxGeometry(0.032, 0.209, 0.056, 2, 0.009),
      mat("#989c9c", 0.2, 0.54),
      -0.7,
      y,
      0,
    );
  base(phone, 1.45, 0.24, "#e7d7b9");
  studioLights(scene);
  base(old, 1.32, 0.68, orange);
  base(fresh, 1.32, 0.68, teal);
  scene.add(old, fresh);
  const tablet = new T.Group();
  const section = [
    [0, 0.035],
    [0.105, 0.034],
    [0.138, 0.027],
    [0.149, 0.018],
    [0.149, -0.018],
    [0.138, -0.027],
    [0.105, -0.034],
    [0, -0.035],
  ];
  mesh(
    tablet,
    new T.LatheGeometry(
      section.reverse().map(([r, h]) => new T.Vector2(r, h)),
      48,
    ),
    mat("#fff8ec", 0.88),
    0,
    0.038,
    0,
  );
  mesh(
    tablet,
    new T.PlaneGeometry(0.59, 0.52),
    new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      depthWrite: false,
    }),
    -0.035,
    0.001,
    0,
  ).rotation.x = -Math.PI / 2;
  scene.add(tablet);
  let frame = 0,
    alive = true,
    visible = true,
    px = 0,
    py = 0,
    targetX = 0,
    targetY = 0,
    sw = 0,
    sh = 0;
  const root = canvas.parentElement!;
  const chapter = (id: string) => document.getElementById(id)!;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  function draw() {
    frame = 0;
    if (!alive || !visible || document.hidden) return;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    const a = w / h,
      mobile = w < 760 || a < 1.04;
    if (w !== sw || h !== sh) {
      sw = w;
      sh = h;
      renderer.setPixelRatio(
        Math.min(
          devicePixelRatio,
          mobile ? 1.35 : 1.5,
          Math.sqrt(2300000 / (w * h)),
        ),
      );
      renderer.setSize(w, h, false);
    }
    const dolly = clamp(-chapter("home").getBoundingClientRect().top / h);
    const reveal = clamp(1 - chapter("guide").getBoundingClientRect().top / h);
    const end = reveal * reveal * (3 - 2 * reveal);
    px += (targetX - px) * 0.16;
    py += (targetY - py) * 0.16;
    // Approach the packs on the way into review. The home shot starts behind
    // the opaque rehearsal surface, with the phone already closest to camera.
    const atHome = reveal > 0;
    const push = atHome ? 0.9 + end * 0.1 : 1 + dolly * 0.24;
    const focus = mobile ? 0.5 : 0.721;
    const fit = mobile ? Math.min(a * 1.09, 0.553) : Math.min(1.085, a * 0.639);
    const zoom = fit * push * (atHome ? 1.13 : 1);
    const offsetY = mobile ? (atHome ? 0.733 : 0.704) : atHome ? 0.529 : 0.556;
    camera.aspect = a;
    camera.setViewOffset(w, h, (0.5 - focus) * w, (0.5 - offsetY) * h, w, h);
    const drift = atHome ? 0 : px;
    camera.position.set(
      atHome ? 0.78 - 0.34 * end : 0.16 + drift * 0.65 - 0.97 * dolly,
      1.31 + (1.62 + (atHome ? 0 : py * 0.13) + 0.21 * dolly) / zoom,
      9.2 / zoom,
    );
    camera.lookAt(0, 1.31, 0);
    old.position.set(-1.13, 0, 1.04);
    old.rotation.y = 0.52 + 0.13 * dolly;
    old.visible = !atHome;
    fresh.position.set(atHome ? -0.91 : 0.155, 0, atHome ? -0.27 : -0.23);
    fresh.rotation.y = atHome ? 0.44 : -0.41;
    phone.position.set(atHome ? 0.7 : 1.65, 0, atHome ? 0.98 : -1.46);
    phone.rotation.y = atHome ? -0.29 : -0.61;
    phone.scale.setScalar(atHome ? 1 : 0.839);
    tablet.visible = atHome;
    tablet.position.set(-0.603, 0, 1.236);
    root.style.setProperty("--drift", String(px * 6) + "px");
    if (!display.image) return;
    renderer.render(scene, camera);
    canvas.dataset.ready = "true";
    if (atHome) {
      const center = body
        .localToWorld(new T.Vector3(0, 0.62, 0.12))
        .project(camera);
      const guide = chapter("guide");
      guide.style.setProperty("--speaker-x", ((center.x + 1) * w) / 2 + "px");
      guide.style.setProperty(
        "--speaker-y",
        ((1 - center.y) * h) / 2 - guide.getBoundingClientRect().top + "px",
      );
    }
    canvas.dataset.stats = JSON.stringify({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries,
    });
    if (Math.abs(targetX - px) + Math.abs(targetY - py) > 0.006) schedule();
  }
  function schedule() {
    if (!frame && alive && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function pointer(e: PointerEvent) {
    if (
      e.pointerType !== "mouse" ||
      window.scrollY > innerHeight * 0.9 ||
      innerWidth < 760
    )
      return;
    targetX = e.clientX / innerWidth - 0.5;
    targetY = e.clientY / innerHeight - 0.5;
    schedule();
  }
  const observer = new ResizeObserver(schedule);
  observer.observe(canvas);
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) views.set(entry.target, entry.isIntersecting);
    visible = [...views.values()].some(Boolean);
    schedule();
  });
  const views = new Map<Element, boolean>();
  for (const name of ["home", "guide"]) io.observe(chapter(name));
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("pointermove", pointer, { passive: true });
  document.addEventListener("visibilitychange", schedule);
  schedule();
  return () => {
    alive = false;
    cancelAnimationFrame(frame);
    io.disconnect();
    observer.disconnect();
    document.removeEventListener("visibilitychange", schedule);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("pointermove", pointer);
    const materials = new Set<T.Material>();
    scene.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        materials.add(obj.material);
      }
    });
    materials.forEach((m) => {
      if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
      m.dispose();
    });
    chapter("guide")?.style.removeProperty("--speaker-x");
    chapter("guide")?.style.removeProperty("--speaker-y");
    renderer.dispose();
  };
}
