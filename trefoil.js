// Rotate a trefoil built from closely spaced, depth-sorted discs.
const canvas = document.querySelector("#knot");
const ctx = canvas.getContext("2d");
const tau = Math.PI * 2;
const points = Array.from({length: 360}, (_, i) => {
  const t = tau * i / 360;
  const r = 2.2 + Math.cos(3*t);
  return [r*Math.cos(2*t), r*Math.sin(2*t), 1.25*Math.sin(3*t)];
});

function draw(angle) {
  const a = angle * tau / 360;
  const size = canvas.width;
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size/2, size/2);
  ctx.scale(size/8.4, size/8.4);
  ctx.rotate(-0.32);
  const discs = points.map(([x,y,z]) => {
    const u = x*Math.cos(a) + z*Math.sin(a);
    const v = z*Math.cos(a) - x*Math.sin(a);
    return [u, y*0.94 - v*0.34, v*0.94 + y*0.34];
  });
  discs.sort((a,b) => a[2]-b[2]);
  const paint = ctx.createRadialGradient(-0.34,-0.42,0,0,0,0.81);
  paint.addColorStop(0, "#ffac77");
  paint.addColorStop(0.5, "#ff5019");
  paint.addColorStop(0.84, "#fa3606");
  paint.addColorStop(1, "#ae1b00");
  ctx.lineWidth = 0.012;
  for (const [x,y,z] of discs) {
    ctx.save();
    ctx.translate(x,y);
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.arc(0,0,0.8,0,tau);
    ctx.fill();
    ctx.fillStyle = "rgba(59,5,0," + Math.max(0,0.17-z*0.14) + ")";
    ctx.fill();
    ctx.strokeStyle = "rgba(80,12,0,0.56)";
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

let pointer;
let start;
let angle = 18;
function rotate(value) {
  angle = (Math.round(value)%360+360)%360;
  canvas.setAttribute("aria-valuenow", angle);
  draw(angle);
}
canvas.addEventListener("pointerdown", e => {
  pointer = e.pointerId;
  start = angle - e.clientX*0.6;
  canvas.setPointerCapture(pointer);
});
canvas.addEventListener("pointermove", e => {
  if (pointer === e.pointerId) rotate(start + e.clientX*0.6);
});
canvas.addEventListener("lostpointercapture", () => { pointer = null; });
canvas.addEventListener("keydown", e => {
  const keys = {ArrowLeft:angle-5, ArrowDown:angle-5, ArrowRight:angle+5, ArrowUp:angle+5, Home:0, End:359};
  if (Object.hasOwn(keys,e.key)) {
    e.preventDefault();
    rotate(keys[e.key]);
  }
});
rotate(angle);
