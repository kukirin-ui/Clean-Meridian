/* Existing Meridian motion only: software-WebGL gyro/twist pixel differences,
   Off still, System reduced motion, On, hidden pause. No video-specific shaders.
   Core is not here: since 3.0.32 it shows one page with hub-hole's own WebGL and no background engine. */
const path=require('path'),assert=require('assert'),{chromium}=require('playwright');
const R=path.resolve(__dirname,'..'),dirs={chat:'www',gaming:'www_gaming',parallel:'www_parallel',nullcloud:'www_nullcloud'};
(async()=>{const b=await chromium.launch(require('./chrome.js').launchOpts({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}));let n=0;
try{for(const [app,dir] of Object.entries(dirs)){
 const ctx=await b.newContext({viewport:{width:360,height:780},reducedMotion:'no-preference'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript({path:path.join(__dirname,'bridges.js')});await p.addInitScript(()=>{
  localStorage.setItem('m-prefs',JSON.stringify({motion:'full',level:'high',_t:1}));let now=0;window.__q=[];window.__tilt={x:0,y:0,z:0};
  performance.now=()=>now;window.requestAnimationFrame=f=>{__q.push(f);return __q.length;};window.cancelAnimationFrame=()=>{__q=[];};window.__tick=t=>{now=t;const q=__q;__q=[];q.forEach(f=>f(t));};
  // Freeze shader time: A/B differences must come from the OWN gyroscope/twist,
  // not grain, a recreated movie, or advancing clocks.
  const P=WebGL2RenderingContext.prototype,get=P.getUniformLocation,set=P.uniform1f,names=new Map();P.getUniformLocation=function(pr,n){const l=get.call(this,pr,n);if(l)names.set(l,n);return l;};P.uniform1f=function(l,v){if(names.get(l)==='time')v=10;return set.call(this,l,v);};
  window.__sample=()=>{const c=document.getElementById('mfx-gl'),g=c.getContext('webgl2'),d=new Uint8Array(c.width*c.height*4);g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,d);return d;};
  window.__difference=(a,b)=>{let s=0;for(let i=0;i<a.length;i+=4)s+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);return s/(a.length/4*3);};
 });
 await p.goto('file://'+path.join(R,'out/assets',dir,'index.html'));if(app==='core'){await p.waitForTimeout(300);await p.evaluate(()=>{const r=document.getElementById('reveal');if(r)r.remove();hubPause();MeridianCorePage.open();});}
 await p.waitForFunction(()=>window.MfxGL&&MfxGL.photo,{},{polling:100});
 const result=await p.evaluate(()=>{
  window.MfxMotion={get:()=>__tilt,refresh(){},recenter(){}};document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));__tick(1000);__tick(1100);const a=__sample();
  __tilt={x:.9,y:.6,z:.7};for(let t=1200;t<=1800;t+=100)__tick(t);const b=__sample();
  __tilt={x:.9,y:.6,z:-.7};for(let t=1900;t<=2500;t+=100)__tick(t);const c=__sample();
  localStorage.setItem('m-prefs',JSON.stringify({motion:'reduce',level:'high'}));MfxGL.refresh();MfxGL.redraw();const off=__sample(),asked=__q.length;__tick(2600);MfxGL.redraw();const still=__sample();
  return {gyro:__difference(a,b),twist:__difference(b,c),offFrames:asked,offDelta:__difference(off,still),error:MfxGL.error||''};
 });
 assert(!result.error,result.error);assert(result.gyro>.05,app+': own gyro must visibly move pixels '+JSON.stringify(result));assert(result.twist>.02,app+': own twist must visibly move pixels');assert.equal(result.offFrames,0);assert.equal(result.offDelta,0);
 await p.emulateMedia({reducedMotion:'reduce'});const life=await p.evaluate(()=>{localStorage.setItem('m-prefs',JSON.stringify({motion:'system',level:'high'}));MfxGL.refresh();const system=__q.length;localStorage.setItem('m-prefs',JSON.stringify({motion:'full',level:'high'}));MfxGL.refresh();const on=__q.length;Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));return {system,on,hidden:__q.length};});
 assert.equal(life.system,0);assert(life.on>0);assert.equal(life.hidden,0);assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS',app,'OWN gyro delta',result.gyro.toFixed(4),'twist',result.twist.toFixed(4),'Off still, System reduce, On, hidden pause');n++;await ctx.close();
}}finally{await b.close();}console.log(n+'/'+Object.keys(dirs).length+' existing-motion rendering checks passed');})().catch(e=>{console.error(e);process.exitCode=1;});
