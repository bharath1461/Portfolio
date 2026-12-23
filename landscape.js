// An indexed pixel landscape. Redraw only when the sky changes or the hero resizes.
const landscape = document.querySelector('#landscape');
const theme = document.querySelector('#theme');
const palettes = {
  night: {
    sky: ['#0b0c21','#151638','#302969','#6851b8','#be78c7','#ffa992'],
    glow: '#ffabbf', light: '#fffadd', shade: '#ffe5cf', cloud: '#463889',
    rim: '#f8a3d0', hills: ['#8661b4','#594593','#38326f','#222051','#141533'],
    water: '#6056a4', glint: '#ffc8d1', ink:'#090a17', pine: '#10102a',
    wall: '#412537', roof: '#16152c', wood: '#9f4c39', window: '#ffcc64'
  },
  day: {
    sky: ['#93c6ff','#a9d6ff','#9ccefa','#b0d9ff','#ffe6c6','#ffd39c'],
    glow: '#fff2ac', light: '#fffde4', shade: '#fffde4', cloud: '#fff7e9',
    rim: '#ffffff', hills: ['#afa7cc','#858dba','#5e7fa5','#436787','#315470'],
    water: '#70b6de', glint: '#fffbe3', ink:'#193444', pine:'#214557',
    wall:'#ac5534', roof:'#553845', wood:'#ee8d50', window:'#fff0ac'
  }
};

function paint() {
  const day = document.body.classList.contains('day');
  const p = day ? palettes.day : palettes.night;
  const {clientWidth,clientHeight} = landscape;
  const h = 270;
  const w = Math.round(h * clientWidth / clientHeight);
  if (!w) return;
  landscape.width = w;
  landscape.height = h;
  const g = landscape.getContext('2d');
  let seed = 567;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const round = Math.round;
  const mobile = w < 305;
  const moonX = round(w * (mobile ? .68 : .735));
  const moonY = mobile ? 166 : 105;
  const horizon = mobile ? 222 : 192;
  const scale = Math.min(1,w/390);
  const radius = round(12+scale*18);
  function box(x,y,width,height,color,alpha=1) {
    g.fillStyle = color;
    g.globalAlpha = alpha;
    g.fillRect(round(x),round(y),round(width),round(height));
    g.globalAlpha = 1;
  }
  function disc(x,y,r,color,alpha=1) {
    for(let i=-r;i<=r;i++) {
      const span = round(Math.sqrt(r*r-i*i));
      box(x-span,y+i,span*2+1,1,color,alpha);
    }
  }
  function halo(x,y,r,color,strength) {
    const light = g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);
    light.addColorStop(1,color+'00');
    box(x-r,y-r,r*2,r*2,light,strength);
  }

  const sky = g.createLinearGradient(0, mobile ? 92 : 0, 0, horizon);
  p.sky.forEach((c,i)=>sky.addColorStop(i/5,c));
  box(0,0,w,h,sky);
  halo(moonX,moonY+30,160*scale+40,p.glow,.52);
  if (!day) {
    for(let i=0;i<w*.62;i++) {
      const x=round(random()*w), y=round(random()*(horizon-38));
      box(x,y,1,1,'#fff',random()*.7+.16);
      if(i%29===0) {
        box(x-1,y,3,1,'#fff',.64);
        box(x,y-2,1,5,'#fff',.62);
        halo(x,y,5,'#bcc6ff',.52);
      }
    }
    for(const [x,y] of (mobile ? [[.76,127]] : [[.54,62],[.91,84],[.62,105]])) {
      for(let n=0;n<26;n++) box(w*x+n,y-n*.52,1,1,'#efe6ff',.85-n/30);
    }
  }
  halo(moonX,moonY,radius*2.4,p.light,.48);
  disc(moonX,moonY,radius,p.light);
  if (!day) {
    for (let i=0;i<44;i++) {
      const a=random()*6.28, d=random()*radius*.8;
      disc(moonX+d*Math.cos(a),moonY+d*Math.sin(a),round(random()*radius*.16),p.shade,.46);
    }
  }

  // Horizontal banks of broken clouds, edged in reflected light.
  for(let i=0;i<30;i++) {
    const x=random()*w, y=horizon-(random()**2*90+12)*(mobile?.53:1);
    if (Math.abs(x-moonX)<radius*1.4 && y<moonY+radius*.6) continue;
    const length=(random()*70+25)*(.45+scale*.55);
    for(let j=0;j<16;j++) {
      const t=random();
      const height=1+Math.sin(t*Math.PI)*random()*6;
      box(x+t*length-length/2,y-height,length*.34,height,p.cloud,.45);
      box(x+t*length-length/2,y,length*.18,1,p.rim,.56);
    }
  }

  function fir(x,y,size,color) {
    box(x,y-size,1,size,color);
    for(let i=2;i<size*.93;i++) {
      const span = i*(.13+random()*.11)*(1-(i%6)*.055);
      box(x-span,y-size+i,span*2+1,1,color);
      if(i%3===0) box(x-span-1,y-size+i+1,2,1,color);
    }
  }
  for(let layer=0;layer<5;layer++) {
    let noise=0;
    for(let x=0;x<w;x++) {
      const dist=Math.abs(x-moonX)/w;
      const z=x/(.45+scale*.55)+layer*53;
      noise=noise*.86+random()*2.6-1.3;
      const peaks=12*Math.sin(z/26)+7*Math.cos(z/12)+2*Math.sin(z/3.6)+noise;
      const top=horizon-30+layer*10+(peaks-70*dist+6)*(mobile?.44:1);
      box(x,top,1,h,p.hills[layer]);
      if(layer<2) box(x,top,1,random()*3,p.rim,.32);
      if(layer>2 && random()<.4) fir(x,top+2,3+random()*layer,p.hills[layer]);
    }
  }
  const lake=g.createLinearGradient(0,horizon,0,h);
  lake.addColorStop(0,p.water);
  lake.addColorStop(1,p.pine);
  box(0,horizon,w,h, lake);
  for(let i=0;i<w*2;i++) {
    const y=random()*(h-horizon);
    box(random()*w,horizon+y,random()*15+1,1,p.hills[2],random()*.65);
    box(moonX+(random()-.5)*(radius+y)*1.4,horizon+y,random()*10+1,1,p.glint,random()*.6*(1-y/75));
  }

  const houseX=round(w*.825);
  const ground=horizon+19;
  const unit=Math.min(1,Math.max(.55,w/450));
  const shore=x=>ground+6+Math.sin(x/16)*3+Math.max(0,houseX-x-26)*.56-Math.max(0,x-houseX-30)*.29;
  for(let x=0;x<w;x++) {
    const y=shore(x)+random()*3;
    box(x,y-3,1,h,p.ink);
    if(x<houseX-29*unit || x>houseX+34*unit) {
      if(random()<.24) fir(x,y,random()*38*unit+5,p.pine);
    }
  }
  // The lit cabin sits above the right bank.
  function block(x,y,a,b,color) {
    box(houseX+x*unit,ground+y*unit,Math.max(1,a*unit),Math.max(1,b*unit),color);
  }
  block(-26,-1,62,12,p.ink);
  block(-23,-21,49,22,p.wall);
  for(let i=0;i<7;i++) block(-23,-i*3,48,1,p.ink);
  block(12,-37,5,15,p.ink);
  block(11,-38,7,2,p.roof);
  for(let i=0;i<12;i++) disc(houseX+(14+i*.95)*unit,ground-(41+i*2)*unit,round(1+i*.22),p.light,.18);
  for(let i=0;i<19;i++) {
    block(-9-i,-38+i,32+i*1.36,1.5,p.roof);
    block(-9-i,-38+i,2*i,1.5,p.wall);
    block(-9-i,-38+i,2,1.5,p.rim);
    block(-8+i,-38+i,2,1.5,p.ink);
  }
  block(10,-21,21,3,p.ink);
  block(-23,-20,30,2,p.wood);
  for(const x of [-20,-11,1,13,20]) {
    block(x,-15,5,10,p.window);
    block(x+2,-15,1,10,p.wood);
    block(x,-11,5,1,p.wood);
  }
  block(-11,-27,5,5,p.window);
  block(-26,-3,57,2,p.wood);
  for(let i=0;i<8;i++) block(-33+i*6,-7,1,9,p.ink);
  block(-33,-7,44,1,p.ink);
  if(!day) halo(houseX-9*unit,ground-10*unit,24*unit,'#ff922f',.48);

  for(let x=0;x<w;x++) {
    const y=250-42*Math.max(0,1-x/(w*.45))+Math.sin(x*.04)*5+random()*5;
    box(x,y,1,60,p.ink);
    if(x<w*.52 && random()<.4) fir(x,y+6,(12+random()*41)*(1-x/w),p.ink);
    if(x>houseX+36*unit && random()<.35) fir(x,shore(x)+6,random()*75*unit+18,p.ink);
  }
  fir(w-5,ground,96*unit,p.ink);
}
theme.addEventListener('click',()=>{
  const light=document.body.classList.toggle('day');
  theme.setAttribute('aria-pressed',String(light));
  paint();
});
new ResizeObserver(paint).observe(landscape);
paint();
