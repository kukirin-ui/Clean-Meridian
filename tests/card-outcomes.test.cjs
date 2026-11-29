const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const src=fs.readFileSync("apps/core/web/meridian-card-outcomes.js","utf8");
function make(cards, sandboxRows){
 let pulls=0;
 const Learn={all:()=>cards,counts:(c,k)=>{const v=c[k];return typeof v==="number"?v:Object.values(v||{}).reduce((s,n)=>s+(Number(n)||0),0);}};
 const Data={since:(ns,cursor)=>{pulls++;return JSON.stringify({rows:sandboxRows.map(r=>({v:JSON.stringify(r)})),next:"",more:false});}};
 const W={MeridianLearn:Learn,MeridianData:Data};const D={head:{appendChild(){}},getElementById:()=>null,addEventListener(){}};
 vm.runInNewContext(src,{window:W,document:D,Date,JSON,Object,Array,String,Number,Math});
 return {W,pulls:()=>pulls};
}
test("aggregates existing learned counters and does not label as accuracy",()=>{
 const f=make([{id:"a",uses:{chat:4,parallel:2},confirms:{chat:3},fails:{parallel:1}}],[]);
 const o=f.W.MeridianKnowledgeOutcome;assert.equal(o.aggregate().ratio,75);assert.equal(o.aggregate().uses,6);assert.equal(o.aggregate().cards,1);
});
test("Sandbox evidence separated and Core namespace pulled once per refresh",()=>{
 const f=make([], [{id:"1",pass:true},{id:"2",pass:false},{id:"3",infraError:true}]);
 const s=f.W.MeridianKnowledgeOutcome.summarizeSandbox();assert.equal(s.pass,1);assert.equal(s.fail,1);assert.equal(s.infra,1);assert.equal(f.pulls(),1);
});
test("empty learned outcomes return null ratio, no divide-by-zero",()=>{
 const f=make([],[]);assert.equal(f.W.MeridianKnowledgeOutcome.aggregate().ratio,null);
});
test("no auto polling interval in source",()=>{assert.equal(src.includes("setInterval"),false);});
