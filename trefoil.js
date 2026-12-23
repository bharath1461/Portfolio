// Rotate a trefoil built from closely spaced, depth-sorted discs.
const canvas = document.querySelector("#knot");
const ctx = canvas.getContext("2d");
const tau = Math.PI * 2;
const points = Array.from({length: 360}, (_, i) => {
  const t = tau * i / 360;
  const r = 2.2 + Math.cos(3*t);
  return [r*Math.cos(2*t), r*Math.sin(2*t), 1.25*Math.sin(3*t)];
});

// Cache the lighting once per resolution instead of painting 360 gradients per frame.
const levels = 40;
const sprites = new Map();
function discAtlas(size) {
  if (sprites.has(size)) return sprites.get(size);
  const radius = size * 0.8 / 8.4;
  const cell = 2 * Math.ceil(radius + 2);
  const atlas = document.createElement("canvas");
  atlas.width = cell * 8;
  atlas.height = cell * 5;
  const brush = atlas.getContext("2d");
  for (let i = 0; i < levels; i++) {
    brush.setTransform(1, 0, 0, 1, (i % 8 + .5) * cell, (Math.floor(i / 8) + .5) * cell);
    brush.scale(size / 8.4, size / 8.4);
    brush.rotate(-0.32);
    const paint = brush.createRadialGradient(-.34, -.42, 0, 0, 0, .81);
    paint.addColorStop(0, "#ffac77");
    paint.addColorStop(.5, "#ff5019");
    paint.addColorStop(.84, "#fa3606");
    paint.addColorStop(1, "#ae1b00");
    brush.beginPath();
    brush.arc(0, 0, .8, 0, tau);
    brush.fillStyle = paint;
    brush.fill();
    brush.fillStyle = `rgba(59,5,0,${i / 60})`;
    brush.fill();
    brush.lineWidth = .012;
    brush.strokeStyle = "rgba(80,12,0,.56)";
    brush.stroke();
  }
  // Keep only the current viewport's resting and drag sizes.
  if (sprites.size >= 2) sprites.clear();
  sprites.set(size, { atlas, cell });
  return sprites.get(size);
}

const discs = points.map(() => ({x: 0, y: 0, z: 0}));
const depthOrder = discs.slice();
const tiltCos = Math.cos(-.32);
const tiltSin = Math.sin(-.32);
let displayWidth = canvas.clientWidth;
function draw(angle) {
  const dragging = pointer != null;
  const ratio = Math.min(devicePixelRatio, dragging ? 1.25 : 2);
  const size = Math.min(dragging ? 600 : 960, Math.round(displayWidth * ratio));
  if (!size) return;
  if (canvas.width !== size) {
    canvas.width = canvas.height = size;
  } else {
    ctx.clearRect(0, 0, size, size);
  }
  const {atlas, cell} = discAtlas(size);
  const cos = Math.cos(angle * tau / 360);
  const sin = Math.sin(angle * tau / 360);
  const offset = (size - cell) / 2;
  for (let i = 0; i < points.length; i++) {
    const [x,y,z] = points[i];
    const u = x*cos + z*sin;
    const v = z*cos - x*sin;
    const projected = y*.94 - v*.34;
    const disc = discs[i];
    disc.x = Math.round(offset + (u*tiltCos - projected*tiltSin)*size/8.4);
    disc.y = Math.round(offset + (u*tiltSin + projected*tiltCos)*size/8.4);
    disc.z = v*.94 + y*.34;
  }
  depthOrder.sort((a,b) => a.z - b.z);
  for (const disc of depthOrder) {
    const shade = Math.max(0, Math.min(levels - 1, Math.round((.17 - disc.z*.14)*60)));
    ctx.drawImage(atlas, shade%8*cell, Math.floor(shade/8)*cell, cell, cell,
      disc.x, disc.y, cell, cell);
  }
}

let pending = false;
function scheduleDraw() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    canvas.setAttribute("aria-valuenow", angle);
    draw(angle);
  });
}

let pointer;
let start;
let angle = 18;
function rotate(value) {
  const next = (Math.round(value)%360+360)%360;
  if (angle === next) return;
  angle = next;
  scheduleDraw();
}
canvas.addEventListener("pointerdown", e => {
  if (!e.isPrimary || e.button !== 0) return;
  pointer = e.pointerId;
  start = angle - e.clientX*0.6;
  canvas.setPointerCapture(pointer);
});
canvas.addEventListener("pointermove", e => {
  if (pointer === e.pointerId) rotate(start + e.clientX*0.6);
});
canvas.addEventListener("lostpointercapture", e => {
  if (pointer !== e.pointerId) return;
  pointer = null;
  scheduleDraw();
});
canvas.addEventListener("keydown", e => {
  const keys = {ArrowLeft:angle-5, ArrowDown:angle-5, ArrowRight:angle+5, ArrowUp:angle+5, Home:0, End:359};
  if (Object.hasOwn(keys,e.key)) {
    e.preventDefault();
    rotate(keys[e.key]);
  }
});
new ResizeObserver(() => {
  if (canvas.clientWidth === displayWidth) return;
  displayWidth = canvas.clientWidth;
  scheduleDraw();
}).observe(canvas);
draw(angle);
