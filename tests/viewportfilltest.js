/* Tall-phone regression: native portrait art: no letterbox/dead top/bottom bands, static and animated fill,
   natural dark source tones retained (not forced bright), current-theme uniforms, fixed background during real long-page scrolling.
   Software WebGL; Android bridges are mocks, not physical-device acceptance. */
const path=require('path'),assert=require('assert'),{chromium}=require('playwright');
const R=path.resolve(__dirname,'..'),DIR={chat:'www',gaming:'www_gaming',parallel:'www_parallel',nullcloud:'www_nullcloud'};
// Native Gaming has deliberately sparse bright copper lines on dark stone;
// 20% >9 luminance plus mean>=7.5 and SD>=2.5 retains that art.
// b1's empty Core bottom (mean4.4, SD1.46) still fails both stronger gates.
const SIZES=[[390,844],[412,915],[360,800]];
(async()=>{const b=await chromium.launch(require('./chrome.js').launchOpts({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}));let pass=0;
try{for(const [width,height] of SIZES)for(const [app,dir] of Object.entries(DIR)){
 const ctx=await b.newContext({viewport:{width,height},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript({path:path.join(__dirname,'bridges.js')});
 await p.addInitScript(()=>{
  localStorage.setItem('m-prefs',JSON.stringify({motion:'reduce',level:'high',_t:1}));let now=0;window.__q=[];window.__shaderTime=3;
  performance.now=()=>now;window.requestAnimationFrame=f=>{__q.push(f);return __q.length;};window.cancelAnimationFrame=()=>{__q=[];};
  window.__tick=t=>{now=t;const q=__q;__q=[];q.forEach(f=>f(t));};
  const P=WebGL2RenderingContext.prototype,get=P.getUniformLocation,one=P.uniform1f,three=P.uniform3f,locs=new Map();
  P.getUniformLocation=function(prog,name){const x=get.call(this,prog,name);if(x)locs.set(x,name);return x;};
  P.uniform1f=function(x,v){if(locs.get(x)==='time')v=__shaderTime;return one.call(this,x,v);};
  P.uniform3f=function(x,r,g,b){if(locs.get(x)==='tone')window.__tone=[r,g,b];return three.call(this,x,r,g,b);};
  window.__bands=()=>{
   const c=document.getElementById('mfx-gl'),g=c.getContext('webgl2'),w=c.width,h=c.height,d=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,d);
   const bands=[];for(const [lo,hi] of [[0,.18],[.82,1]]){let sum=0,sq=0,n=0,lit=0,hash=0;for(let y=Math.floor(h*lo);y<Math.floor(h*hi);y+=2)for(let x=0;x<w;x+=2){const i=(y*w+x)*4,v=d[i]*.299+d[i+1]*.587+d[i+2]*.114;sum+=v;sq+=v*v;lit+=v>9;n++;hash=(Math.imul(hash,31)+d[i]+d[i+1]*3+d[i+2]*7)|0;}const mean=sum/n;bands.push({mean,sd:Math.sqrt(Math.max(0,sq/n-mean*mean)),lit:lit/n,hash});}return bands;
  };
 });
 await p.goto('file://'+path.join(R,'out/assets',dir,'index.html'));
 if(app==='chat'){
  // 3.0.38 Chat's background is still: its own CSS layer fills the tall screen, stays put through a long page, no WebGL
  await p.waitForTimeout(800);
  const c=await p.evaluate(()=>{xsheet='settings';paint();let count=0;for(const e of document.querySelectorAll('*')){if(e.clientHeight>100&&e.scrollHeight>e.clientHeight+30&&/auto|scroll/.test(getComputedStyle(e).overflowY)){e.scrollTop=e.scrollHeight;if(e.scrollTop>0)count++;}}
   const l=document.getElementById('xbg'),r=l?l.getBoundingClientRect():{x:9,y:9,width:0,height:0},cs=l?getComputedStyle(l):{};return {count,rect:[r.x,r.y,r.width,r.height],fixed:cs.position,gl:!!window.MfxGL||!!document.getElementById('mfx-gl'),img:cs.backgroundImage||''};});
  assert(c.count>0&&c.fixed==='fixed'&&!c.gl&&/gradient/.test(c.img)&&c.rect[0]<=1&&c.rect[1]<=1&&c.rect[2]>=width-1&&c.rect[3]>=height-1,'chat still layer must fill the viewport after scroll '+JSON.stringify(c));
  assert.equal(errors.length,0,errors.join('\n'));console.log('PASS',app,width+'x'+height,'still layer fills the screen, long scroll, no WebGL');pass++;await ctx.close();continue;
 }
 if(app==='core'){await p.waitForTimeout(300);await p.evaluate(()=>{const r=document.getElementById('reveal');if(r)r.remove();hubPause();MeridianCorePage.open();});}
 await p.waitForFunction(()=>window.MfxGL&&MfxGL.photo,{},{polling:100});
 const off=await p.evaluate(()=>{__tick(1000);MfxGL.redraw();const a=__bands();MfxGL.redraw();return {a,b:__bands(),q:__q.length,err:MfxGL.error||''};});
 assert(!off.err,off.err);assert.equal(off.q,0);for(let i=0;i<2;i++){const band=off.a[i];assert(band.mean>=7.5&&band.sd>=2.5&&band.lit>=.20,app+' '+width+'x'+height+' dead static band '+i+' '+JSON.stringify(band));assert.equal(band.hash,off.b[i].hash,'Off must remain still');}
 // Real settings/Core content is taller than the viewport; no synthetic filler.
 await p.evaluate(a=>{if(a==='chat'){xsheet='settings';paint();}else if(a==='gaming'||a==='parallel'){goNav({view:'settings',more:'menu',openCmd:''});}else if(a==='nullcloud')go('settings');},app);
 const scrolled=await p.evaluate(()=>{
  let count=0;for(const e of document.querySelectorAll('*')){if(e.clientHeight>100&&e.scrollHeight>e.clientHeight+30&&/auto|scroll/.test(getComputedStyle(e).overflowY)){e.scrollTop=e.scrollHeight;if(e.scrollTop>0)count++;}}
  window.scrollTo(0,document.documentElement.scrollHeight);MfxGL.redraw();const r=document.getElementById('mfx-gl').getBoundingClientRect();return {count,rect:[r.x,r.y,r.width,r.height],bands:__bands()};
 });
 assert(scrolled.count>0,app+': must exercise a real long-page scroller');assert(scrolled.rect[0]<=1&&scrolled.rect[1]<=1&&scrolled.rect[2]>=width-1&&scrolled.rect[3]>=height-1,app+': background must fill viewport after scroll '+JSON.stringify(scrolled.rect));
 for(const band of scrolled.bands)assert(band.mean>=7.5&&band.sd>=2.5&&band.lit>=.20,app+': dead band after scrolling');
 const on=await p.evaluate(()=>{
  localStorage.setItem('m-prefs',JSON.stringify({motion:'full',level:'high'}));MfxGL.refresh();document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));__shaderTime=3;__tick(1000);const a=__bands();__shaderTime=17;__tick(1100);const b=__bands();
  const old=document.documentElement.style.getPropertyValue('--mfx-a');document.documentElement.style.setProperty('--mfx-a','#55aa33');MfxGL.refresh();__tick(1200);const tint=__tone;document.documentElement.style.setProperty('--mfx-a',old);MfxGL.refresh();
  return {a,b,tint};
 });
 for(let i=0;i<2;i++)assert.notEqual(on.a[i].hash,on.b[i].hash,app+': top and bottom must both animate');
 assert(on.tint&&on.tint.every((v,i)=>Math.abs(v-[85/255,170/255,51/255][i])<.001),app+': fill must use current accent token '+JSON.stringify(on.tint));
 assert.equal(errors.length,0,errors.join('\n'));console.log('PASS',app,width+'x'+height,'Off fully filled/still, On top+bottom motion, theme token, long scroll',JSON.stringify(off.a.map(v=>({mean:+v.mean.toFixed(1),sd:+v.sd.toFixed(1),lit:+v.lit.toFixed(2)}))));pass++;await ctx.close();
}}finally{await b.close();}console.log(pass+'/'+(SIZES.length*Object.keys(DIR).length)+' tall-viewport fill checks passed');if(pass!==SIZES.length*Object.keys(DIR).length)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1;});
