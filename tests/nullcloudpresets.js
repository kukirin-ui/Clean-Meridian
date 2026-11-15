/* NullCloud presets: three models, the phone's RAM picks the marked one, no Qwen or Llama left; a model that
   needs a newer llama.cpp says which build Termux has and offers Update the engine.
   node tests/nullcloudpresets.js      (needs the Node playwright package) */
const path=require("path"); const {chromium}=require("playwright"); const {launchOpts}=require("./chrome");
const ROOT=path.resolve(__dirname,"..");
const src=require("fs").readFileSync(ROOT+"/tests/nullcloudtest.js","utf8"); const a=src.indexOf("const PHONE = () => {"); const PH=src.slice(a+"const PHONE = ".length, src.indexOf("\n};\n",a)+2);
(async()=>{
 const b=await chromium.launch(launchOpts({args:["--allow-file-access-from-files"]}));
 const ctx=await b.newContext({viewport:{width:384,height:832},deviceScaleFactor:2,reducedMotion:"reduce"}); const p=await ctx.newPage();
 const errs=[]; p.on("pageerror",e=>errs.push(e.message));
 await p.addInitScript({path:path.join(ROOT,"tests/bridges.js")}); await p.addInitScript("("+PH+")()");
 await p.addInitScript(()=>{ window.__mf.over["NC.termuxJob"]=function(id,s){ window.__ph.jobs.push(s); setTimeout(()=>window.ncJob(id,JSON.stringify({out:"OLDENGINE 9000 11960"})),30); return "sent"; }; });
 await p.goto("file://"+ROOT+"/out/assets/www_nullcloud/index.html",{waitUntil:"domcontentloaded"}); await p.waitForTimeout(800);
 let fails=0; const ok=(c,n,x)=>{ console.log((c?"ok   ":"FAIL ")+n+(x?"  | "+x:"")); if(!c) fails++; };
 for (const [ram,want] of [[4,"fast"],[6,"balanced"],[8,"balanced"],[12,"strong"],[16,"strong"]]) {
   const got=await p.evaluate((r)=>{ cfg.mode="solo"; cfg.phone={name:"Test",ram:r,chip:""}; saveCfg(); go("tools"); return {n:document.querySelectorAll(".preset").length, rec:[...document.querySelectorAll(".preset.rec")].map(e=>e.dataset.preset).join(), big:[...document.querySelectorAll(".preset.big")].map(e=>e.dataset.preset).join()}; }, ram);
   ok(got.n===3 && got.rec===want, ram+" GB: three presets, "+want+" is marked", JSON.stringify(got));
 }
 ok(await p.evaluate(()=>!/qwen|llama 3/i.test(document.getElementById("main").innerText) && !/qwen|llama-3/i.test(JSON.stringify(CATALOG))), "no Qwen or Llama in the list");
 ok(await p.evaluate(()=>CATALOG.every(m=>/^https:\/\/huggingface\.co\/[^/]+\/[^/]+\/resolve\/main\/[^/]+\.gguf$/.test(m.url) && m.url.endsWith("/"+m.file) && LIC[m.lic])), "every preset has a Hugging Face file link and a license");
 ok(await p.evaluate(()=>{ cfg.phone={name:"Test",ram:4,chip:""}; go("tools"); return /Needs more RAM/.test(document.querySelector('[data-preset="strong"]').innerText) && !!document.querySelector('[data-preset="strong"] [data-dl]'); }), "a preset too big for the phone says so and can still be downloaded");
 await p.evaluate(()=>{ window.__urls=[]; Phone.openUrl=function(u){ window.__urls.push(u); }; });
 await p.click('[data-preset="strong"] [data-lic]');
 ok(await p.evaluate(()=>window.__urls[0]==="https://www.apache.org/licenses/LICENSE-2.0"), "the license chip opens the license");
 await p.evaluate(()=>{ cfg.phone=null; saveCfg(); });
 await p.evaluate(()=>{ cfg.mode="solo"; cfg.model={id:"fast",name:"LFM3 1.7B",file:"LFM3-1.7B-Q4_K_M.gguf",path:"/storage/emulated/0/Download/MeridianModels/LFM3-1.7B-Q4_K_M.gguf",ctx:4096}; saveCfg(); go("tools"); startEngine(); });
 await p.waitForTimeout(400);
 const r=await p.evaluate(()=>({script:__ph.jobs[__ph.jobs.length-1], err:state.engineError, btn:!!document.getElementById("updateengine")}));
 ok(/OLDENGINE/.test(r.script)&&/-lt 11960/.test(r.script),"the start script checks the engine build (11960 for LFM3)");
 ok(/build 9000/.test(r.err)&&/11960/.test(r.err),"the message names both builds",r.err);
 ok(r.btn,"Update the engine shows");
 await p.click("#updateengine"); await p.waitForTimeout(200);
 ok(await p.evaluate(()=>/pkg install -y llama-cpp/.test(__ph.jobs[__ph.jobs.length-1])),"Update the engine runs the engine install in Termux");
 await p.evaluate(()=>{ cfg.model.id="balanced"; cfg.model.file="LFM2.5-2.6B-QAD-Q4_0.gguf"; startEngine(); }); await p.waitForTimeout(200);
 ok(await p.evaluate(()=>!/OLDENGINE/.test(__ph.jobs[__ph.jobs.length-1])),"no build check for a model without a known limit");
 ok(!errs.length,"no page errors",errs.join("|"));
 await b.close();
 console.log(fails ? fails + " failed" : "all ok"); process.exit(fails ? 1 : 0);
})();
