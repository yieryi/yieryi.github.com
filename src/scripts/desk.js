import vertex from "./desk.vert?raw";
import fragment from "./desk.frag?raw";

const $ = (s) => document.querySelector(s),
  stage = $("#stage"),
  still = $("#still"),
  canvas = $("#stage canvas"),
  hint = $(".workspace output");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const zh = document.documentElement.lang !== "en";
const theme = document.querySelector("[data-theme-toggle]");
const labels = zh
  ? ["台灯", "代码", "地形", "玻璃结", "咖啡"]
  : ["Lamp", "Code", "Terrain", "Glass", "Coffee"];
const tips = zh
  ? [
      "点击台灯切换昼夜",
      "点击左屏，运行或暂停代码",
      "点击右屏，切换地形与流光",
      "点击玻璃结，切换折射色彩",
      "点击咖啡杯，升起一缕热气",
    ]
  : [
      "Switch lighting",
      "Toggle code animation",
      "Switch shader",
      "Change glass colors",
      "Toggle steam",
    ];
const isNight = () => Number(document.documentElement.dataset.theme === "dark");
const states = [isNight(), 0, 0, 0, 0],
  values = states.slice(),
  keys = ["night", "code", "terrain", "jewel", "steam"];
let aim = [0, 0],
  view = [0, 0],
  pick = 0,
  ready = false;
const buttons = labels.map((name, i) => {
  let b = document.createElement("button");
  b.textContent = name;
  b.title = tips[i];
  b.onclick = () => toggle(i);
  b.onmouseenter = b.onfocus = () => highlight(i + 1);
  b.onmouseleave = b.onblur = () => highlight(0);
  $(".desk-controls").append(b);
  return b;
});
function highlight(n) {
  pick = n;
  stage.style.cursor = n ? "pointer" : "";
  hint.textContent = n
    ? tips[n - 1]
    : zh
      ? "点击台灯切换昼夜 · 试试两块屏幕"
      : "Tap the lamp or either monitor";
  buttons.forEach((b, i) =>
    b.classList.toggle("active", states[i] === 1 || n === i + 1),
  );
}
function sync() {
  states[0] = isNight();
  buttons.forEach((b, i) => b.setAttribute("aria-pressed", !!states[i] + ""));
  highlight(pick);
}
function toggle(i) {
  if (i === 0) theme.click();
  else states[i] = 1 - states[i];
  sync();
  hint.textContent = (
    zh
      ? [
          ["日间 · 自然光", "夜间 · 暖灯已点亮"],
          ["左屏 · 已暂停", "左屏 · 代码运行中"],
          ["右屏 · 数字地形", "右屏 · 流光 Shader"],
          ["玻璃结 · 原色", "玻璃结 · 色散"],
          ["咖啡 · 静置", "咖啡 · 热气升起"],
        ]
      : [
          ["Day", "Night"],
          ["Code paused", "Code running"],
          ["Terrain", "Waves"],
          ["Original", "Dispersion"],
          ["Still", "Steam"],
        ]
  )[i][states[i]];
}
new MutationObserver(sync).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-theme"],
});
sync();
// Invert the perspective and depth offsets in desk.vert before testing the object bounds.
function hit(e) {
  const r = canvas.getBoundingClientRect();
  let x = ((e.clientX - r.left) / r.width - 0.5) * 2,
    y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  let a = x / 0.94,
    b = y / 0.94;
  for (let i = 0; i < 3; i++) {
    const u = a * 0.5 + 0.5,
      v = b * 0.5 + 0.5,
      c = Math.min(
        1,
        Math.max(
          0,
          (Math.hypot((u - 0.3) * 1.25, (v - 0.7) * 0.9) - 0.22) / 0.14,
        ),
      );
    const d =
        0.3 -
        0.72 * v -
        0.36 * (1 - c * c * (3 - 2 * c)) +
        0.1 * Math.sin(u * 3.14),
      w = 1 + a * view[0] * 0.029 + b * view[1] * 0.018;
    a = (x * w - view[0] * 0.085 * d) / 0.94;
    b = (y * w - view[1] * 0.1 * d) / 0.94;
  }
  x = (a + 1) * 768;
  y = (b + 1) * 512;
  if (
    (x > 1110 && x < 1320 && y < 206) ||
    (x > 1250 && Math.abs(y - 1.03 * (x - 1210)) < 48 && x < 1475) ||
    (x > 1330 && x < 1475 && y > 179 && y < 530)
  )
    return 1;
  if (
    x > 380 &&
    x < 788 &&
    y > 83 + 0.08 * (x - 380) &&
    y < 342 + 0.1 * (x - 380)
  )
    return 2;
  if (
    x >= 788 &&
    x < 1168 &&
    y > 122 + 0.14 * (x - 788) &&
    y < 385 + 0.15 * (x - 788) &&
    x + y < 1530
  )
    return 3;
  if (x > 1090 && x < 1340 && y > 320 && y < 562) return 4;
  if (x > 900 && x < 1060 && y > 451 && y < 606) return 5;
  return 0;
}
window.addEventListener("pointermove", (e) => {
  if (reduce.matches) return;
  aim = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
});
stage.onpointermove = (e) => {
  const n = hit(e);
  if (!ready && n !== 1) return;
  if (n !== pick) highlight(n);
};
stage.onpointerleave = () => highlight(0);
stage.onclick = (e) => {
  let n = hit(e);
  if (n && (ready || n === 1)) toggle(n - 1);
};
document.documentElement.onpointerleave = () => (aim = [0, 0]);
window.onpointerup = (e) => {
  if (e.pointerType === "touch") aim = [0, 0];
};
function run() {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl) throw Error("WebGL unavailable");
  let prog = gl.createProgram();
  for (let [key, type] of [
    [vertex, gl.VERTEX_SHADER],
    [fragment, gl.FRAGMENT_SHADER],
  ]) {
    let s = gl.createShader(type);
    gl.shaderSource(s, key);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  let coords = [];
  for (let i = 0; i < 72; i++)
    for (let j = 0; j < 48; j++)
      for (let [x, y] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [1, 1],
        [0, 1],
        [0, 0],
      ])
        coords.push((i + x) / 72, (j + y) / 48);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coords), gl.STATIC_DRAW);
  let at = gl.getAttribLocation(prog, "uv");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  let T = gl.TEXTURE_2D;
  gl.bindTexture(T, gl.createTexture());
  gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, still);
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(T, k, gl.CLAMP_TO_EDGE);
  const loc = Object.fromEntries(
    [...keys, "look", "pick", "time"].map((k) => [
      k,
      gl.getUniformLocation(prog, k),
    ]),
  );
  const resize = () => {
    canvas.width = Math.round(
      Math.min(1752, canvas.clientWidth * devicePixelRatio),
    );
    canvas.height = Math.round(canvas.width / 1.5);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  const sizing = new ResizeObserver(resize);
  sizing.observe(canvas);
  let prev = 0,
    t = 0;
  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      observer.disconnect();
      sizing.disconnect();
      visible = false;
      ready = false;
      still.hidden = false;
    },
    { once: true },
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      init();
    },
    { once: true },
  );
  let visible = true;
  const observer = new IntersectionObserver(([e]) => {
    if (!visible && e.isIntersecting) requestAnimationFrame(frame);
    visible = e.isIntersecting;
  });
  observer.observe(stage);
  function frame(now) {
    if (!visible || gl.isContextLost()) return;
    let dt = Math.min(0.065, (now - prev) / 1000);
    if (dt < 0.014) {
      requestAnimationFrame(frame);
      return;
    }
    prev = now;
    if (!reduce.matches || states.slice(1).some(Boolean)) t += dt;
    view = view.map((v, i) =>
      reduce.matches ? 0 : v + (aim[i] - v) * (1 - Math.exp(-7 * dt)),
    );
    gl.uniform2fv(loc.look, view);
    gl.uniform1f(loc.pick, pick);
    gl.uniform1f(loc.time, t);
    keys.forEach((name, i) => {
      let d = dt / (i ? 0.36 : 1.05);
      let v = (values[i] = reduce.matches
        ? states[i]
        : values[i] + Math.max(-d, Math.min(d, states[i] - values[i])));
      gl.uniform1f(loc[name], v * v * (3 - 2 * v));
    });
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, coords.length / 2);
    still.hidden = true;
    ready = true;
    requestAnimationFrame(frame);
  }
  frame(performance.now());
}

function init() {
  try {
    run();
  } catch (err) {
    console.warn(err);
    buttons.slice(1).forEach((b) => (b.hidden = true));
    hint.textContent = zh
      ? "静态预览 · WebGL 不可用"
      : "Static preview · WebGL unavailable";
  }
}
if (still.complete) init();
else still.addEventListener("load", init, { once: true });
