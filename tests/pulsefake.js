/* Test stand-in for Meridian Core's shared data, the Mind's arms and Core's telemetry, with 29 days of history: the Pulse
   tests and screenshots read it. Not the phone. */
(function(){
  var now=Date.now(), DAY=864e5, store={};
  function ns(n){return store[n]=store[n]||{};}
  function d(t){var x=new Date(t);return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2);}
  for(var i=29;i>=1;i--){ns("pulse.know")[d(now-i*DAY)]=JSON.stringify({day:d(now-i*DAY),at:now-i*DAY,cards:3480+Math.round((29-i)*2.8),by:{proven:90+Math.round((29-i)/3),verified:2880,inbox:380,method:139},qa3:420+(29-i)*2,qaAny:460+(29-i)*2,learned:40+(29-i),corrections:Math.round((29-i)/4),sourced:Math.round((29-i)/6),tested:Math.round((29-i)/8),provenByWork:Math.round((29-i)/5)});}
  var slots=["termux","code","localai","android","reading"];
  slots.forEach(function(s,j){for(var i=13;i>=0;i--){var p=5+((i*7+j*3)%6),f=(j===2?6:1)+((i+j)%3);ns("pulse.adapt")[d(now-i*DAY)+"|"+s]=JSON.stringify({day:d(now-i*DAY),slot:s,used:p+f+2,missing:j===4?2:0,pass:p,fail:f,errs:j===2?["exit 1: llama-server: model file not found"]:[]});}});
  var news=[["llama.cpp b6123: Vulkan: faster MoE on Adreno","https://github.com/ggml-org/llama.cpp/releases/tag/b6123","llama.cpp releases",0.2],["Termux 0.119.0 released","https://github.com/termux/termux-app/releases/tag/v0.119.0","Termux releases",1.1],["Speculative decoding with tiny drafts on phones","https://arxiv.org/abs/2611.01234","arXiv cs.CL",0.6],["Android 17 developer preview: background job limits","https://android-developers.googleblog.com/2026/11/a17","Android Developers",2.3],["Show HN: A local-first news reader","https://news.ycombinator.com/item?id=1","Hacker News",0.4]];
  news.forEach(function(n,i){ns("radar.item")["k"+i]=JSON.stringify({title:n[0],url:n[1],src:n[2],at:now-n[3]*DAY,seen:now-3600e3,text:""});});
  ns("radar.meta").last=JSON.stringify({at:now-2*3600e3,added:5,sources:8,failed:["Phoronix (HTTP 403)"]});
  var arms=[{key:"chat:model:tools|Qwen3.5-4B-Q4_K_M",mean:.85,n:4},{key:"chat:model:tools|Gemma-3-4B-Q4",mean:.55,n:3},{key:"chat:model:speed|Qwen3.5-4B-Q4_K_M",mean:.21,n:6},{key:"chat:model:speed|Gemma-3-4B-Q4",mean:.26,n:5},{key:"chat:model:code|Qwen3.5-4B-Q4_K_M",mean:.7,n:3},{key:"chat:model:code|Gemma-3-4B-Q4",mean:.62,n:3}];
  var D={available:function(){return "1"},get:function(n,k){return ns(n)[k]||""},put:function(n,k,v){ns(n)[k]=v;return "ok"},del:function(n,k){delete ns(n)[k];return "ok"},list:function(n){return JSON.stringify(ns(n))},watch:function(){return "ok"},
    mirrorIndex:function(){return JSON.stringify({version:1,sections:{arms:1}})},mirrorSection:function(n){return n==="arms"?JSON.stringify(arms):""}};
  window.MeridianData=D;
  window.MeridianTelemetry={latest:function(){return {at:now,zones:[{n:"cpu",type:0,t:41.5},{n:"gpu",type:1,t:38}],memTotal:12e9,memAvail:2.1e9,battery:64}},want:function(){},on:function(){}};
})();
