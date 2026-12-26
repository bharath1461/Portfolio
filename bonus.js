const theme = document.querySelector('#theme');
theme.addEventListener('click', () => {
  const night = document.body.classList.toggle('night');
  theme.setAttribute('aria-pressed', String(night));
});

const button = document.querySelector('#egg');
const hint = document.querySelector('#hint');
const ctx = button.querySelector('canvas').getContext('2d');
const ink = '#182422', white = '#fffef1', red = '#fc5434', gold = '#ffbc19';

function rect(x,y,w,h,color = ink) {
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
}

// Plot straight runs in whole pixels, including diagonals.
function line(x,y,endX,endY,width,color = ink) {
  const steps = Math.max(Math.abs(x-endX), Math.abs(y-endY));
  for (let i=0; i<=steps; i++) {
    rect(Math.round(x+(endX-x)*i/steps), Math.round(y+(endY-y)*i/steps), width, width, color);
  }
}

function oval(x,y,rx,ry,color = ink) {
  for (let row=-ry; row<=ry; row++) {
    const half = Math.round(rx*Math.sqrt(1-(row/(ry+.35))**2));
    rect(x-half,y+row,half*2+1,1,color);
  }
}

function sneaker(x,y) {
  rect(x,y,13,10);
  rect(x-6,y+4,20,9);
  rect(x-9,y+7,23,7);
  rect(x-7,y+14,19,1);
  rect(x+2,y+2,9,4,red);
  rect(x-4,y+6,16,5,red);
  rect(x-7,y+9,7,2,white);
  rect(x-7,y+11,19,2,white);
  rect(x+1,y+6,2,2,white);
  rect(x+5,y+6,2,2,white);
}

function sparkle(x,y) {
  rect(x-1,y-5,3,11);
  rect(x-5,y-1,11,3);
  rect(x-2,y-2,5,5);
  rect(x,y-3,1,7,gold);
  rect(x-3,y,7,1,gold);
}

function draw(pose) {
  ctx.clearRect(0,0,112,92);
  oval(54,86,32,2);
  sparkle(13,29);
  sparkle(81,10);
  sparkle(98,61);
  // Striding legs and red high-tops.
  line(47,60,38,68,4);
  line(38,68,35,71,4);
  line(63,61,73,69,4);
  line(73,69,79,62,4);
  sneaker(29,70);
  ctx.save();
  ctx.translate(78,68);
  ctx.rotate(-Math.PI/2);
  sneaker(0,0);
  ctx.restore();

  line(24,44,12,47,4);
  line(12,47,8,55,4);
  oval(10,59,7,6);
  oval(10,59,5,4,white);
  rect(12,57,3,2);
  line(80,42,91,41,4);
  line(91,41,96,31,4);
  // Waving glove
  for (const [width,color] of [[6,ink],[3,white]]) {
    const d = width === 6 ? 0 : 1;
    line(90+d,26+d,86+d,22+d,width,color);
    line(94+d,26+d,92+d,16+d,width,color);
    line(97+d,26+d,99+d,17+d,width,color);
    line(99+d,27+d,105+d,22+d,width,color);
    oval(97,29,7-d*2,6-d*2,color);
  }

  // Overlapping lobes give the egg white its irregular outline.
  const lobes = [[54,33,25,26],[39,40,21,20],[71,44,17,17],[52,49,24,17]];
  for (const [inset,color] of [[0,ink],[2,'#dbddcc'],[2,white]]) {
    for (const [x,y,w,h] of lobes) oval(x,y-(color===white?2:0),w-inset,h-inset-(color===white?2:0),color);
  }
  oval(52,37,19,19);
  oval(52,37,17,17,'#ff8f12');
  oval(52,35,17,15,gold);
  rect(41,24,5,2,'#ffed95');
  rect(39,26,3,3,'#ffed95');
  for (const x of [42,56]) {
    if (pose===2) {
      rect(x-2,31,12,7);
      rect(x,38,8,2);
      rect(x,32,2,2,white);
      rect(49,32,7,2);
    } else if (pose===1 && x===56) {
      rect(x,35,6,2);
    } else {
      rect(x,31,4,8);
      rect(x+1,32,1,2,white);
    }
    rect(x-3,40,5,2,'#f57526');
  }
  if (pose===3) {
    oval(51,44,3,3);
    rect(47,19,10,3);
    rect(49,11,7,9);
    rect(50,12,5,7,red);
  } else {
    rect(47,42,2,3);
    rect(55,42,2,3);
    rect(49,45,6,2);
    if (pose===1) rect(50,47,4,3,red);
  }
}

const messages = ['Tap the egg!', 'Nice to meet yolk.', 'Sunny side up!', 'Wait… who ordered a hat?'];
let pose = 0;
draw(pose);
button.addEventListener('click', () => {
  pose = (pose+1)%messages.length;
  draw(pose);
  hint.textContent = messages[pose];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    button.animate([{transform:'translateY(0)'},{transform:'translateY(-8%) rotate(-6deg)'},{transform:'translateY(0)'}],{duration:270});
  }
});
