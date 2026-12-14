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
const teal = "#197d70",
  orange = "#dc6d37";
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
    c.fillRect(0, 701, 512, 195);
    // Paper grain and a fine varnished pattern on the end of each carton.
    c.strokeStyle = "#fff6dc40";
    c.lineWidth = 2;
    c.save();
    c.beginPath();
    c.rect(0, 701, 512, 200);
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
        c.translate(256, 360);
        c.rotate(0.235);
        for (const x of [-110, 30]) {
          c.beginPath();
          c.roundRect(x, -144, 80, 288, 5);
          c.fill();
        }
        c.restore();
      } else {
        c.lineWidth = 65;
        c.beginPath();
        c.arc(256, 360, 121, 0, Math.PI * 2);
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
    let state = 777;
    for (let i = 0; i < 65000; i++) {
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
function screen() {
  return texture(384, 800, (c) => {
    const circle = (x: number, y: number, r: number, fill: string) => {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    };
    c.fillStyle = "#faf4e7";
    c.fillRect(0, 0, 384, 800);
    circle(192, 225, 137, "#e3e9d8");
    c.fillStyle = "#ccbca4";
    c.fillRect(148, 133, 112, 193);
    c.fillStyle = "#fffcf2";
    c.fillRect(134, 122, 112, 196);
    c.fillStyle = teal;
    c.fillRect(134, 274, 112, 44);
    circle(190, 201, 35, teal);
    circle(190, 201, 20, "#fffcf2");
    circle(108, 450, 51, "#193e40");
    circle(124, 434, 46, "#faf4e7");
    circle(146, 435, 7, "#cb743a");
    circle(129, 405, 4, "#cb743a");
    c.save();
    c.translate(261, 451);
    c.rotate(-0.65);
    circle(0, 6, 40, "#b3a691");
    circle(0, 0, 40, "#fff");
    c.fillStyle = "#c1b39c";
    c.fillRect(-39, -3, 78, 6);
    c.restore();
    circle(192, 634, 86, "#09544d");
    c.fillStyle = "#fff4d9";
    c.beginPath();
    c.moveTo(143, 618);
    c.lineTo(160, 618);
    c.lineTo(186, 594);
    c.lineTo(186, 674);
    c.lineTo(160, 650);
    c.lineTo(143, 650);
    c.fill();
    c.strokeStyle = "#fff4d9";
    c.lineWidth = 10;
    c.lineCap = "round";
    for (const r of [34, 54]) {
      c.beginPath();
      c.arc(180, 634, r, -0.71, 0.71);
      c.stroke();
    }
    c.fillStyle = "#262827";
    c.beginPath();
    c.roundRect(146, 18, 92, 24, 12);
    c.fill();
    c.fillRect(146, 769, 92, 6);
    const glass = c.createLinearGradient(0, 0, 384, 800);
    glass.addColorStop(0, "#e7f4ff2b");
    glass.addColorStop(0.4, "#ffffff08");
    glass.addColorStop(0.41, "#26333b10");
    glass.addColorStop(1, "#a18e680b");
    c.fillStyle = glass;
    c.fillRect(0, 0, 384, 800);
  });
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
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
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
      opacity: 0.39,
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
  function carton(old: boolean) {
    const g = new T.Group();
    scene.add(g);
    const w = old ? 1.25 : 1.3,
      h = old ? 2.02 : 2.46,
      d = old ? 0.63 : 0.7;
    base(g, w, d, old ? orange : teal);
    mesh(
      g,
      new RoundedBoxGeometry(w, h, d, 2, 0.023),
      mat("#e8dcc4"),
      0,
      h / 2,
      0,
    );
    for (const side of [false, true]) {
      const paper = new T.MeshStandardMaterial({
        map: printFace(old, side),
        roughness: 0.72,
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
    return g;
  }
  const old = carton(true),
    fresh = carton(false),
    phone = new T.Group();
  scene.add(phone);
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
  shell(1.38, 2.82, 0.133, 0.205, -0.09, mat("#96816e", 0.3, 0.52));
  shell(1.352, 2.8, 0.046, 0.193, 0.052, mat("#131916", 0.18, 0.2));
  shell(
    1.245,
    2.68,
    0.003,
    0.153,
    0.102,
    new T.MeshBasicMaterial({ map: screen() }),
  );
  body.rotation.x = -0.128;
  for (const y of [1.56, 1.86, 2.14])
    mesh(
      body,
      new RoundedBoxGeometry(0.032, 0.209, 0.056, 2, 0.009),
      mat("#bb9d7e", 0.2, 0.54),
      -0.7,
      y,
      0,
    );
  base(phone, 1.45, 0.24, "#e7d7b9");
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
  scene.add(new T.HemisphereLight(0xfff9ea, 0x4c443b, 1.24));
  light(5, 5, 3, 0xffe0b9, 2.42);
  light(-4, 2, 3, 0xb3e9ec, 0.61);
  light(4, 4, -5, 0xffbd75, 2.4);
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
    const focus = mobile ? 0.5 : 0.715;
    const zoom =
      (mobile ? Math.min(a * 1.03, 0.55) : Math.min(1.06, a * 0.622)) *
      (1 + 0.27 * dolly - (mobile ? 0.04 : 0.1) * end);
    const offsetY = mobile ? 0.715 + 0.028 * end : 0.55 - 0.022 * end;
    camera.aspect = a;
    camera.setViewOffset(w, h, (0.5 - focus) * w, (0.5 - offsetY) * h, w, h);
    camera.position.set(
      0.12 + px * 0.52 - 0.84 * dolly + end * 1.12,
      1.38 + (1.36 + py * 0.24 + 0.4 * dolly) / zoom,
      9.2 / zoom,
    );
    camera.lookAt(0.03, 1.37, 0);
    old.position.set(-1.23 - end * 4.7, 0, 1.08 + end * 2.65);
    old.rotation.y = 0.41 + 0.2 * dolly;
    old.visible = end < 0.87;
    fresh.position.set(0.03 - 0.88 * end, 0, 0.06 - 0.77 * end);
    fresh.rotation.y = -0.29 + 0.5 * end;
    phone.position.set(1.51 - 1.09 * end, 0, -0.56 + 1.72 * end);
    phone.rotation.y = -0.36 + 0.3 * end;
    root.style.setProperty("--drift", String(px * 6) + "px");
    renderer.render(scene, camera);
    canvas.dataset.ready = "true";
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
    renderer.dispose();
  };
}
