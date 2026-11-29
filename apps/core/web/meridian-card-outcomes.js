/* Meridian Core — Knowledge Outcome overview.
   Read-only aggregation. No polling, no writes to learned cards, no Fixer/Sandbox execution.
   Render once when Settings is opened, or when the owner presses Refresh.
   Card outcomes and Sandbox evidence remain separate metrics.
*/
(function () {
  "use strict";
  var D=document, W=window, rendered=false, busy=false;
  var $=function(id){return D.getElementById(id);};
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function ML(){return W.MeridianLearn||null;}
  function cards(){var L=ML();try{return L&&typeof L.all==="function"?L.all().filter(function(c){return c&&c.id&&!c.deleted;}):[];}catch(e){return [];}}
  function count(L,c,k){try{return Math.max(0,Number(L.counts(c,k))||0);}catch(e){return 0;}}
  function aggregate(){
    var L=ML(), list=cards(), totals={uses:0,confirms:0,fails:0}, byApp={};
    list.forEach(function(c){
      ["uses","confirms","fails"].forEach(function(k){
        var v=c[k], sum=count(L,c,k); totals[k]+=sum;
        if(v&&typeof v==="object") Object.keys(v).forEach(function(app){byApp[app]=byApp[app]||{uses:0,confirms:0,fails:0};byApp[app][k]+=Number(v[app])||0;});
      });
    });
    var outcomes=totals.confirms+totals.fails;
    return {cards:list.length,uses:totals.uses,confirms:totals.confirms,fails:totals.fails,
      outcomeN:outcomes,ratio:outcomes?Math.round(totals.confirms*100/outcomes):null,
      confidence:outcomes===0?"No outcome data":outcomes<5?"Early signal":outcomes<20?"Limited evidence":"Larger sample",
      byApp:byApp};
  }
  function readSandbox(){
    var data=W.MeridianData, rows=[], cursor="", seen={}, pages=0;
    if(!data||typeof data.since!=="function")return {available:false,rows:rows};
    /* One paged read per panel refresh. No second pull for the same namespace. */
    do{
      var result=null;
      try{result=JSON.parse(String(data.since("learned.test.c",cursor)||"null"));}catch(e){result=null;}
      if(!result||!Array.isArray(result.rows))break;
      result.rows.forEach(function(raw){
        try{var r=JSON.parse(raw.v);if(r&&r.id&&!seen[r.id]){seen[r.id]=1;rows.push(r);}}catch(e){}
      });
      cursor=result.next||""; pages++;
      if(!result.more||pages>=50)break;
    }while(true);
    return {available:true,rows:rows};
  }
  function summarizeSandbox(){
    var s=readSandbox(), valid=s.rows.filter(function(r){return !r.infraError;});
    var pass=valid.filter(function(r){return r.pass===true;}).length, fail=valid.length-pass;
    return {available:s.available,total:valid.length,pass:pass,fail:fail,infra:s.rows.length-valid.length,
      ratio:valid.length?Math.round(pass*100/valid.length):null};
  }
  function appStats(o){
    var names=Object.keys(o.byApp).filter(function(n){return /^(chat|gaming|parallel|nullcloud|core)$/.test(n);});
    if(!names.length)return "";
    return '<div class="mcoe-apps">'+names.sort().map(function(n){var x=o.byApp[n];return '<span class="mcoe-app"><b>'+esc(n)+'</b><small>'+x.confirms+' ✓ · '+x.fails+' ✕ · '+x.uses+' uses</small></span>';}).join("")+'</div>';
  }
  function ensure(){
    var anchor=$("kline");if(!anchor)return null;
    var box=$("mcoe");if(!box){
      box=D.createElement("section");box.id="mcoe";box.className="hl-card";
      box.setAttribute("aria-label","Knowledge outcomes");
      anchor.insertAdjacentElement("afterend",box);
    }
    return box;
  }
  function style(){
    if($("mcoe-style"))return;
    var st=D.createElement("style");st.id="mcoe-style";
    /* inherit Health card surface and current theme; no hard-coded dark panel */
    st.textContent="#mcoe{margin:10px 0 12px;padding:14px 14px 12px 16px;border-radius:18px;position:relative;overflow:hidden}"+
      "#mcoe .mcoe-title{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:650}"+
      "#mcoe .mcoe-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}"+
      "#mcoe .mcoe-metric{padding:10px;border:1px solid rgba(127,127,127,.25);border-radius:14px;background:rgba(127,127,127,.06)}"+
      "#mcoe .mcoe-metric strong{display:block;font-size:20px;font-weight:650;line-height:1.2}"+
      "#mcoe .mcoe-metric small{display:block;margin-top:4px;opacity:.7;font-size:11px}"+
      "#mcoe .mcoe-apps{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}"+
      "#mcoe .mcoe-app{padding:7px 9px;border:1px solid rgba(127,127,127,.25);border-radius:12px;background:rgba(127,127,127,.04)}"+
      "#mcoe .mcoe-app b{display:block;text-transform:capitalize;font-size:12px}#mcoe .mcoe-app small{display:block;opacity:.7;font-size:10px;margin-top:3px}"+
      "#mcoe .mcoe-foot{font-size:11px;opacity:.72;line-height:1.4;margin:8px 0}"+
      "#mcoe .mcoe-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}"+
      "#mcoe button{min-height:34px;padding:0 12px}";
    D.head.appendChild(st);
  }
  function render(){
    var box=ensure();if(!box||busy)return;busy=true;
    try{
      style();
      var o=aggregate(), s=summarizeSandbox();
    var sRatio=s.ratio===null?"—":s.ratio+"% pass";
    box.innerHTML='<div class="mcoe-title"><span>Knowledge outcomes</span><span class="muted">'+esc(o.confidence)+'</span></div>'+
      '<div class="mcoe-grid">'+
      '<div class="mcoe-metric"><strong>'+esc(o.ratio===null?"—":o.ratio+"%")+'</strong><small>Card outcome ratio · confirms / outcomes</small></div>'+
      '<div class="mcoe-metric"><strong>'+o.cards.toLocaleString()+'</strong><small>Learned cards in Core copy</small></div>'+
      '<div class="mcoe-metric"><strong>'+o.confirms.toLocaleString()+' / '+o.fails.toLocaleString()+'</strong><small>Confirmations / failures</small></div>'+
      '<div class="mcoe-metric"><strong>'+o.uses.toLocaleString()+'</strong><small>Card uses</small></div>'+
      '<div class="mcoe-metric"><strong>'+esc(s.available?(s.pass+" / "+s.fail):"Unavailable")+'</strong><small>Sandbox pass / fail</small></div>'+
      '<div class="mcoe-metric"><strong>'+esc(s.available?sRatio:"Unavailable")+'</strong><small>Sandbox pass ratio · tested cases</small></div>'+
      '</div>'+appStats(o)+
      '<p class="mcoe-foot">Card outcomes are confirmations and failures recorded during card use—not model accuracy. Sandbox results are separate evidence; infrastructure errors are excluded from pass/fail ('+s.infra+' infrastructure errors).</p>'+
      '<div class="mcoe-actions"><button type="button" class="ghost mcoe-refresh" id="mcoe-refresh">Refresh</button><button type="button" class="ghost" id="mcoe-health">Open Health</button></div>';
    box.querySelector("#mcoe-refresh").addEventListener("click",render);
    box.querySelector("#mcoe-health").addEventListener("click",function(){
      var target=$("healthline")||$("constbox");if(target&&target.scrollIntoView)target.scrollIntoView({behavior:"smooth",block:"center"});
    });
      rendered=true;
    }catch(err){
      try{if(box)box.innerHTML='<div class="mcoe-title">Knowledge outcomes</div><p class="mcoe-foot">Could not refresh this section. Please try again.</p><div class="mcoe-actions"><button type="button" class="ghost mcoe-refresh" id="mcoe-refresh">Refresh</button></div>';var retry=box&&box.querySelector("#mcoe-refresh");if(retry)retry.addEventListener("click",render);}catch(ignore){}
    }finally{
      busy=false;
    }
  }
  function opened(){
    var prefs=$("prefs");if(prefs&&prefs.classList.contains("on"))render();
  }
  D.addEventListener("click",function(e){
    var gear=e.target&&e.target.closest&&e.target.closest("#gear");if(gear)setTimeout(opened,450);
  });
  W.MeridianKnowledgeOutcome={render:render,refresh:render,aggregate:aggregate,summarizeSandbox:summarizeSandbox};
})();
