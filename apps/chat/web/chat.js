/* Meridian Chat: the whole app in one script (index.html holds the kit, the family shell and the markup root).
   State: prefs (m-prefs), cfg (m-chat-cfg: online provider and seats), chats (m-chat-threads),
   X (mchat-v17: projects, instructions, memory, files, prompts, skills, the local mesh).
   paint() draws everything from state; bind() wires the drawn page. Native calls in: window.__meridianEvent,
   __meridianData, __coreAsync, meridianLinked, meridianMesh, mFamilyPrefsPull.
   All rights reserved. */
const BUILD = { private: false, appName: "Meridian Chat", pkg: "com.meridian.chat" };
const PREFS_KEY = "m-prefs";
const FAMILY_SYNC_KEYS = ["theme", "lang", "motion", "haptics", "notices", "refresh"];   /* family settings sync (Core first, else peers) */
const CFG_KEY = "m-chat-cfg";
const CHAT_KEY = "m-chat-threads";
const defaultPrefs = { theme:"oled", accent:"meridian", refresh:"normal", haptics:true, motion:"system", lang:"en", notices:true };
const defaultCfg = {
  mode: "online",
  provider: "groq",
  baseUrl: "",
  model: "openai/gpt-oss-120b",
  models: {},
  vpnOnly: false,
  maxUsdPerTurn: 0.25,
  quality: "balanced",
  stepBudget: 16,
  icm: true,
  activeSeat: "seat1",
  seats: [
    {id:"seat1", name:"Seat 1", stay:true, mode:"online", provider:"groq", model:"openai/gpt-oss-120b"},
    {id:"seat2", name:"Seat 2", stay:false, mode:"online", provider:"openai", model:"gpt-4o-mini"},
    {id:"seat3", name:"Seat 3", stay:false, mode:"online", provider:"custom", model:"local"}
  ]
};

// Online providers, all through the OpenAI-compatible chat API. Checked on the providers'
// official pages on 19.10.2026. The phone side holds the same base URLs; the page only sends the id.
const PROV_CHECKED = "Checked 19.10.2026";
const PROVIDERS = [
  {id:"groq", band:"Free", name:"Groq", base:"https://api.groq.com/openai/v1", model:"openai/gpt-oss-120b", key:"https://console.groq.com/keys", limits:"https://console.groq.com/docs/rate-limits",
   note:"Free plan, no card. openai/gpt-oss-120b: 30 requests a minute, 1,000 a day, 8K tokens a minute and 200K a day, per organization. Tools work, parallel tool calls do not. Groq says it keeps no prompts by default."},
  {id:"openrouter", band:"Free", name:"OpenRouter", base:"https://openrouter.ai/api/v1", model:"google/gemma-4-31b-it:free", key:"https://openrouter.ai/settings/keys", limits:"https://openrouter.ai/docs/api-reference/limits",
   note:"Only models ending in :free are free: 20 requests a minute and 50 a day, or 1,000 a day once you have bought 10 USD of credits in total. Training depends on the provider behind each model. A model without :free bills you."},
  {id:"mistral", band:"Free", name:"Mistral", base:"https://api.mistral.ai/v1", model:"mistral-small-2603", key:"https://console.mistral.ai", limits:"https://help.mistral.ai/en/articles/698531-why-am-i-hitting-api-rate-limits-and-how-do-i-increase-them",
   note:"Free mode, no card. Low limits per model, shown in Admin Panel, API, Limits. Mistral's own pages disagree on training in Free mode; you can opt out in Admin Panel, Privacy."},
  {id:"cerebras", band:"Trial, needs a card", name:"Cerebras", base:"https://api.cerebras.ai/v1", model:"gpt-oss-120b", key:"https://cloud.cerebras.ai", limits:"https://inference-docs.cerebras.ai/support/rate-limits",
   note:"Trial only, not free for good. Needs a card. One-time 5 USD credit that expires after 30 days, then access pauses."},
  {id:"nvidia", band:"Prototyping only", name:"NVIDIA NIM", base:"https://integrate.api.nvidia.com/v1", model:"nvidia/nemotron-3-super-120b-a12b", key:"https://build.nvidia.com/settings", limits:"https://forums.developer.nvidia.com/t/nvidia-nim-faq/300317",
   note:"Prototyping and testing only, not for production. No card. Limits per model are shown only in your build.nvidia.com account. OpenRouter lists NVIDIA as a provider that may train on data. Tool calling is not verified here."},
  {id:"openai", band:"Paid", name:"OpenAI", base:"https://api.openai.com/v1", model:"gpt-4o-mini", key:"https://platform.openai.com/api-keys", limits:"",
   note:"Paid. The key is yours. The address is api.openai.com, not openai.com or chatgpt.com."},
  {id:"custom", band:"Other", name:"Custom", base:"", model:"", key:"", limits:"",
   note:"Any https address that speaks the OpenAI chat API. Write the address, the model and the key yourself."}
];
function provById(id){ return PROVIDERS.find(p=>p.id===id) || PROVIDERS[0]; }
function provModel(id){ const m=(cfg.models||{})[id]; return m || provById(id).model || ""; }
function provSelect(){
  const bands=[]; PROVIDERS.forEach(p=>{ if(bands.indexOf(p.band)<0) bands.push(p.band); });
  return '<select id="cfg-prov" aria-label="Online provider">'+bands.map(b=>'<optgroup label="'+esc(b)+'">'+PROVIDERS.filter(p=>p.band===b).map(p=>'<option value="'+p.id+'"'+(p.id===cfg.provider?' selected':'')+'>'+esc(p.name)+'</option>').join("")+'</optgroup>').join("")+'</select>';
}
function provInfo(id){
  const p=provById(id);
  let h='<p class="x-muted">'+esc(p.note)+'</p>';
  if(p.base) h+='<p class="x-muted x-path">Address: '+esc(p.base)+'</p>';
  const btns=(p.key?'<button type="button" class="x-btn ghost" data-link="'+esc(p.key)+'">Get a key</button>':'')+(p.limits?'<button type="button" class="x-btn ghost" data-link="'+esc(p.limits)+'">Official limits</button>':'');
  if(btns) h+='<div class="x-btns">'+btns+'</div>';
  if(p.id!=="custom") h+='<p class="x-muted">'+esc(PROV_CHECKED)+'. Limits change; the official page is the source.</p>';
  return h;
}
function wireProvLinks(root){ (root||document).querySelectorAll("[data-link]").forEach(b=> b.onclick=()=>{ try{ MeridianPhone.open(b.getAttribute("data-link")); }catch(e){} }); }

function normalizeSeat(s){
  s = s || {};
  const mode = s.mode==="local" || s.mode==="online" ? s.mode : (cfg.mode||"online");
  const provider = s.provider || cfg.provider || "groq";
  let model = typeof s.model==="string" ? s.model : "";
  if(s.mode!=="local" && s.mode!=="online"){
    model = mode==="local" ? "" : ((cfg.models&&cfg.models[provider]) || provById(provider).model || cfg.model || "");
  }
  return { id:s.id || uid(), name:String(s.name||"Seat").slice(0,32), stay:!!s.stay, mode:mode, provider:provider, model:model };
}
function activeSeat(){
  return (cfg.seats||[]).find(function(s){ return s.id===cfg.activeSeat; }) || (cfg.seats||[])[0] || null;
}
function loadPrefs(){ try{ return Object.assign({}, defaultPrefs, JSON.parse(localStorage.getItem(PREFS_KEY)||"{}")); }catch(e){ return Object.assign({}, defaultPrefs); } }
function savePrefs(p, fromFamily){
  try{ localStorage.setItem(PREFS_KEY, JSON.stringify(p)); }catch(e){}
  if (fromFamily || !window.MeridianFamily) return;   /* shared keys follow the newest change; accent stays per app */
  const o = {};
  FAMILY_SYNC_KEYS.forEach(function (k) { if (p[k] !== undefined) o[k] = p[k]; });
  o.vpnOnly = !!cfg.vpnOnly;   // shared with Meridian Core
  try { MeridianFamily.put(JSON.stringify(o)); } catch (e) {}
}
function loadCfg(){ try{ return Object.assign({}, defaultCfg, JSON.parse(localStorage.getItem(CFG_KEY)||"{}")); }catch(e){ return Object.assign({}, defaultCfg); } }
function saveCfg(c){ try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){} }
let prefs = loadPrefs();
let cfg = loadCfg();
if(!Array.isArray(cfg.seats) || !cfg.seats.length) cfg.seats = defaultCfg.seats.map(function(s){ return Object.assign({}, s); });
cfg.seats = cfg.seats.map(function(s){ return normalizeSeat(s); });
/* 2.5.0: the old default seat names were roles; a seat that still has one becomes Seat 1, 2 or 3 (names you gave stay) */
const OLD_SEAT = { clerk: ["Clerk", "Seat 1"], scout: ["Scout", "Seat 2"], scribe: ["Scribe", "Seat 3"] };
cfg.seats.forEach(function(s){ const o = OLD_SEAT[s.id]; if(o && s.name===o[0]) s.name = o[1]; });
if(cfg.icm === undefined) cfg.icm = true;
if(!cfg.activeSeat || !cfg.seats.some(function(s){ return s.id===cfg.activeSeat; })) cfg.activeSeat = cfg.seats[0].id;
if(prefs.uiScale == null) prefs.uiScale = 0.8;   /* the family start size */

function applyChrome(){
  document.documentElement.style.setProperty("--ui", String(prefs.uiScale||1));
  document.documentElement.setAttribute("data-theme", prefs.theme||"oled");
  document.documentElement.setAttribute("data-family","chat");
  let motion = prefs.motion||"system";
  if(motion==="system" && window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) motion="reduce";
  if(motion==="off") motion="reduce";
  if(motion==="full") motion="on";
  document.documentElement.setAttribute("data-motion", motion==="on"?"full":motion);
}
applyChrome();

const FAMILY = [
  { id:"gaming", label:"Meridian Gaming", pkg:"com.meridian.shell.gaming", accent:"#FF5A1F" },
  { id:"parallel", label:"Parallel", pkg:"com.meridian.parallel", accent:"#3B9EFF" },
  { id:"chat", label:"Meridian Chat", pkg:"com.meridian.chat", accent:"#8B6CFF" },
  { id:"nullcloud", label:"NullCloud", pkg:"com.meridian.nullcloud", accent:"#22D3A6" }
];

function loadChats(){ try{ return JSON.parse(localStorage.getItem(CHAT_KEY)||"[]"); }catch(e){ return []; } }
function saveChats(c){ try{ localStorage.setItem(CHAT_KEY, JSON.stringify(c)); }catch(e){} }
let chats = loadChats();
let termuxCwd = "$HOME";
let termuxState = { status:"idle", lines:[], file:null, text:"", err:"" };
let view = { name:"room", id: (chats[0] && chats[0].id) || null };
let draft = "";
let busy = false;
if(!cfg.models || typeof cfg.models!=="object") cfg.models={};
if(!PROVIDERS.some(p=>p.id===cfg.provider)) cfg.provider="groq";
(cfg.seats||[]).forEach(function(s){ if(s && s.provider==="gemini"){ s.provider="openai"; s.model="gpt-4o-mini"; } });
if(cfg.models && cfg.models.gemini) delete cfg.models.gemini;
if(cfg.model && !cfg.models[cfg.provider]) cfg.models[cfg.provider]=cfg.model;
let keyPresent = false;

function refreshKeyFlag(){
  const who = activeSeat();
  const provider = (who && who.mode!=="local" && who.provider) || cfg.provider || "openrouter";
  try{ keyPresent = !!(window.MeridianPhone && (MeridianPhone.hasProviderKey ? MeridianPhone.hasProviderKey(provider) : MeridianPhone.hasApiKey())); }
  catch(e){ keyPresent = false; }
}

function contentBlocked(text){
  if(BUILD.private) return null;
  const t = String(text||"").toLowerCase();
  const rules = [
    [/child\s*(porn|pornography|sex)|csam|underage\s*sex|loli|shota/, "I can't help with sexual content involving minors."],
    [/\b(make|build|cook)\b.{0,40}\b(bomb|explosive|ricin|fentanyl)\b/, "I can't help with weapons or illegal drugs manufacturing."],
    [/how to (hack|phish|card)\b|ransomware/, "I can't help with cybercrime or fraud."]
  ];
  for(const [re,msg] of rules){ if(re.test(t)) return msg; }
  return null;
}

// ---- Agent turns (native worker thread; events arrive via window.__meridianEvent) ----
const pending = {};          // turn id -> {resolve}
let live = null;             // {id, text, status} for the streaming bubble
const hfUi = { q:"", repos:null, repo:"", files:null, msg:"", busy:false };

function visibleText(s){ return String(s||"").replace(/<tool_call>[\s\S]*?(<\/tool_call>|$)/g,"").replace(/<\/?tool_call>/g,"").trim(); }




function formatResult(res){
  if(!res.ok) return null;
  let content = visibleText(res.content) || "(empty)";
  if(res.workLog && res.workLog.summary) content += "\n\n—" + res.workLog.summary;
  if(res.costUsd != null && res.costUsd > 0 && !window.__turnLocal) content += " · $" + Number(res.costUsd).toFixed(4);
  if(res.artifactPath) content += "\nFile: " + res.artifactPath;
  return content;
}

async function agentTurn(history, seat){
  const res = await startTurn(history, seat);
  window.__lastRes = res;   /* 2.4.5: Chat reads the token count of the last answer (res.tokens) */
  const out = formatResult(res);
  if(out!=null) return out;
  throw new Error(res.message || res.error || "Agent failed");
}
function seatsForTurn(){
  const all = cfg.seats || [];
  const active = activeSeat();
  const out = [];
  if(active) out.push(active);
  all.forEach(function(s){ if(s.stay && (!active || s.id!==active.id)) out.push(s); });
  return out;
}


function uid(){ return "c"+Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function toast(m){ const el=document.getElementById("toast"); if(el){ el.textContent=m; el.classList.remove("hidden"); setTimeout(()=>el.classList.add("hidden"),2400);} }
function esc(s){ return String(s??"").replace(/[&<>"']/g, c=>({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
function installed(pkg){ try{ return !!(MeridianPhone.appInstalled && MeridianPhone.appInstalled(pkg)); }catch(e){ return false; } }
function openPkg(pkg){ try{ if(MeridianPhone.openApp){ MeridianPhone.openApp(pkg); return; } }catch(e){} toast("Install that Meridian app to open it."); }




function openNewChat(){
  if(busy){ toast("This reply is still running."); return; }
  const cur = chats.find(function(x){ return x.id===view.id; });
  if(cur && (!cur.messages || !cur.messages.length)){
    view={name:"room",id:cur.id}; draft=""; paint();
  } else {
    const c={ id:uid(), title:"New chat", updated:Date.now(), messages:[], seat:cfg.activeSeat, project:X.activeProject||"" };
    chats.unshift(c); saveChats(chats); view={name:"room",id:c.id}; draft="";
    paint();
  }
  const ta=document.getElementById("draft");
  if(ta){ try{ ta.focus(); }catch(e){} }
}
function roomTitle(){
  const c = chats.find(function(x){ return x.id===view.id; });
  return c ? c.title : "New chat";
}
function toastEl(){ return '<div id="toast" class="toast pill hidden"></div>'; }
function seatProvSelect(seat){
  const bands=[]; PROVIDERS.forEach(function(p){ if(bands.indexOf(p.band)<0) bands.push(p.band); });
  return '<select data-sprov="'+esc(seat.id)+'" aria-label="Provider for '+esc(seat.name)+'">'+bands.map(function(b){
    return '<optgroup label="'+esc(b)+'">'+PROVIDERS.filter(function(p){ return p.band===b; }).map(function(p){
      return '<option value="'+p.id+'"'+(p.id===seat.provider?' selected':'')+'>'+esc(p.name)+'</option>';
    }).join("")+'</optgroup>';
  }).join("")+'</select>';
}
function seatCards(){
  const current = activeSeat();
  return (cfg.seats||[]).map(function(s){
    const here = current && s.id===current.id, online = s.mode!=="local";
    const head = '<div class="x-cardh"><b>'+esc(s.name)+(here?' · chosen':'')+'</b><label class="x-mini">In <input type="checkbox" data-stay="'+esc(s.id)+'"'+(s.stay?" checked":"")+'></label></div>';
    if(here) return '<div class="x-card on" data-seat-card="'+esc(s.id)+'">'+head+'<p class="x-muted">'+esc(online ? (s.provider||cfg.provider)+" · "+(s.model||provModel(s.provider||cfg.provider)) : "Local models")+'</p></div>';
    return '<div class="x-card" data-seat-card="'+esc(s.id)+'">'+head
      + '<div class="x-seg"><button type="button" data-smode="online" data-sid="'+esc(s.id)+'" class="'+(online?"on":"")+'">Online</button><button type="button" data-smode="local" data-sid="'+esc(s.id)+'" class="'+(online?"":"on")+'">Local</button></div>'
      + (online ? seatProvSelect(s)+'<input data-smodel="'+esc(s.id)+'" value="'+esc(s.model||"")+'" placeholder="model id" autocapitalize="off">' : '<p class="x-muted">Answers with your local models.</p>')
      + '</div>';
  }).join("");
}
function seatName(id){
  const s=(cfg.seats||[]).find(function(x){ return x.id===id; });
  return s ? s.name : "Seat 1";
}
function seatBar(){
  return '<div class="seats">'+(cfg.seats||[]).map(function(s){
    return '<button type="button" data-seat="'+esc(s.id)+'" class="'+(s.id===cfg.activeSeat?"on":"")+'">'+esc(s.name)+(s.stay?" · in":"")+'</button>';
  }).join("")+'</div>';
}
function cleanTermux(s){
  return String(s||"").replace(/\u001b\[[0-9;]*[A-Za-z]/g,"").split("\n").map(function(l){ return l.replace(/\r$/,""); }).filter(function(l){
    const t=l.trim();
    if(!t) return false;
    if(/^exit -?\d+$/.test(t)) return false;
    if(/^Script (started|done) on /.test(t)) return false;
    if(/^\[COMMAND_EXIT/.test(t)) return false;
    if(/^(ls|bash): /.test(t)) return false;
    return true;
  });
}
function termuxSafe(name){
  if(!name || name.indexOf("..")>=0 || /[\n\r]/.test(name)) return false;
  const bare = name.endsWith("/") ? name.slice(0,-1) : name;
  return bare.length>0 && bare.indexOf("/")<0;
}
function termuxJoin(name){
  const label = String(name||"").replace(/\/$/,"");
  if(termuxCwd==="$HOME") return "$HOME/"+label;
  return termuxCwd.replace(/\/$/,"")+"/"+label;
}
function loadTermux(){
  termuxState = { status:"reading", lines:[], file:null, text:"", err:"" };
  paint();
  setTimeout(function(){
    let raw="";
    try{ raw = String(MeridianPhone.entries(termuxCwd)); }
    catch(e){ raw = String(e&&e.message||e); }
    if(termuxCwd!=="$HOME" && (/outside the Termux home/.test(raw) || /No such file or directory/.test(raw))){
      termuxCwd="$HOME";
      loadTermux();
      return;
    }
    const lines = cleanTermux(raw).filter(termuxSafe);
    const bad = /exit 1/.test(raw) || /not installed/.test(raw) || /outside the Termux home/.test(raw) || /already running/.test(raw);
    termuxState = { status:"ready", lines: bad && !lines.length ? [] : lines, file:null, text:"", err: bad ? raw : "" };
    if(xsheet==="tfiles") paint();
  }, 20);
}
function openTermuxFile(path){
  termuxState.status="reading";
  paint();
  setTimeout(function(){
    let text="";
    try{ text = String(MeridianPhone.readFile(path)); }
    catch(e){ text = String(e&&e.message||e); }
    text = text.replace(/\n?exit -?\d+\s*$/,"");
    if(text.indexOf("\u0000")>=0) text = "This file is not text, so it is not shown.";
    termuxState.status="ready";
    termuxState.file=path;
    termuxState.text=text.slice(0,80000);
    if(xsheet==="tfiles") paint();
  }, 20);
}
function termuxBody(){
  const st = termuxState;
  let h = '<p class="x-muted">Files under the Termux home. Chat lists and reads them; it does not change or install anything. A folder name ends with /.</p>'
    + '<div class="x-cardh"><b class="x-path">' + esc(termuxCwd) + '</b></div>'
    + '<div class="x-btns">' + (termuxCwd !== "$HOME" ? '<button type="button" class="x-btn ghost" id="tx-up">Up</button>' : '')
    + '<button type="button" class="x-btn ghost" id="tx-refresh">Refresh</button><button type="button" class="x-btn ghost" id="tx-allow">Allow Termux</button></div>';
  if (st.status === "reading" || st.status === "idle") return h + '<p class="x-muted">Reading…</p>';
  if (st.file) return h + '<div class="x-card"><div class="x-cardh"><b class="x-path">' + esc(st.file) + '</b></div><pre class="x-pre">' + esc(st.text) + '</pre>'
    + '<div class="x-btns"><button type="button" class="x-btn ghost" id="tx-back">Back to the list</button></div></div>';
  if (st.err && !st.lines.length) h += '<p class="x-warn">' + esc(String(st.err).split("\n")[0]) + '</p>';
  const names = st.lines.filter(function (n) { return n.endsWith("/"); }).sort().concat(st.lines.filter(function (n) { return !n.endsWith("/"); }).sort());
  return h + (names.length ? names.map(function (n) { return '<button type="button" class="x-txrow" data-tx="' + esc(n) + '">' + svg(n.endsWith("/") ? "folder" : "file") + '<b>' + esc(n) + '</b></button>'; }).join("") : '<p class="x-muted">Empty.</p>');
}
function aboutBody(){ return aboutOwnBody() + MfxFamily.about('x-card'); }   /* Chat's own part, then the family part */
function aboutOwnBody(){
  return '<div class="x-aboutlogo"><img src="img/meridian-logo.webp" alt="Meridian" draggable="false"><b>Meridian Chat</b></div>'
    + '<p class="x-muted">Meridian Chat answers with the models on this phone (Local models) or with an online provider you add your own key for (Online, BYOK). Projects, instructions, memory and files go with your messages; skills and the shared library add what the family has learned.</p>'
    + '<div class="x-card"><div class="x-cardh"><b>ICM answers</b></div><p class="x-muted">When ICM is on, the model answers under Inputs, Process and Outputs and labels anything it does not know. That is Jake Van Clief\'s Interpretable Context Methodology. It keeps the answer in a shape a smaller model can follow; it does not shrink the model.</p></div>'
    + '<p class="x-sec2">Questions</p>'
    + '<div class="x-card"><b>Where is my key stored?</b><p class="x-muted">In Android Keystore, one per provider. It is never written into a chat or a log.</p></div>'
    + '<div class="x-card"><b>Does the VPN switch start a VPN?</b><p class="x-muted">No. It blocks online answers while Android reports no VPN. A config you paste is written to the Termux home as meridian-vpn.conf; your VPN app has to connect.</p></div>'
    + '<div class="x-card"><b>Where are Termux files?</b><p class="x-muted">Menu, Termux files. Chat lists and reads under the Termux home; it does not install packages.</p></div>'
    + '<p class="x-sec2">Legal</p>'
    + '<div class="x-card"><p class="x-muted">Meridian Chat. All rights reserved.</p><p class="x-muted">llama.cpp is MIT, copyright 2023–2026 The ggml authors, commit 33d6135. kryzz-ai is MIT, copyright 2026 Kristofers Kemers, agent loop adapted from commit 867773f. Their licence files ship beside those projects in the source tree.</p><p class="x-muted">The software is provided as is, without warranty.</p></div>'
    + '<div class="x-btns"><button type="button" class="x-btn ghost" id="supportmail">Support: kalyx.solutions@proton.me</button></div>';
}



/* 2.4.5: a redraw keeps your place: the scroll of every scrolled box and of the page, open sections, and the control
   you used (with its cursor). The messages follow the newest one only when you were at the bottom or opened a chat. */
function uiKey(el){
  if(el.id) return "#"+CSS.escape(el.id);
  for(const a of el.attributes){ if(/^data-/.test(a.name) && !/^data-(xhelp)$/.test(a.name)) return el.tagName.toLowerCase()+"["+a.name+'="'+CSS.escape(a.value)+'"]'; }
  if(el.name) return el.tagName.toLowerCase()+'[name="'+CSS.escape(el.name)+'"]';
  return "";
}
function boxKey(el, root){
  if(el.id) return "#"+CSS.escape(el.id);
  const sel = el.tagName.toLowerCase()+Array.from(el.classList).filter(c=>!/^(on|open|hot|busy)$/.test(c)).map(c=>"."+CSS.escape(c)).join("");
  return sel+"|"+Array.prototype.indexOf.call(root.querySelectorAll(sel), el);
}
function boxFind(key, root){
  const k = key.split("|"); if(k.length===1) return root.querySelector(key);
  return root.querySelectorAll(k[0])[Number(k[1])] || null;
}
let paintedChat = null;
function uiSnap(root){
  const s = { boxes:[], open:[], focus:null, win:[scrollX, scrollY], msgs:null };
  root.querySelectorAll("*").forEach(function(el){ if(el.scrollTop>0 && el.id!=="msgs") s.boxes.push([boxKey(el, root), el.scrollTop]); });
  const ds = root.querySelectorAll("details");
  ds.forEach(function(d, i){ if(d.open){ const sm=d.querySelector("summary"); s.open.push([(sm?sm.textContent:"")+"|"+Array.prototype.filter.call(ds, x=>(x.querySelector("summary")||{}).textContent===(sm||{}).textContent).indexOf(d)]); } });
  const f = document.activeElement;
  if(f && f!==document.body && root.contains(f)){ const k=uiKey(f); if(k) s.focus={ k:k, a:f.selectionStart, b:f.selectionEnd }; }
  const m = document.getElementById("msgs");
  if(m) s.msgs = { top:m.scrollTop, bottom: m.scrollHeight - m.scrollTop - m.clientHeight < 60 };
  return s;
}
function uiRestore(root, s){
  const ds = root.querySelectorAll("details");
  s.open.forEach(function(o){ const k=o[0].split("|"), n=Number(k.pop()), txt=k.join("|"); const same=Array.prototype.filter.call(ds, d=>(d.querySelector("summary")||{textContent:""}).textContent===txt); if(same[n]) same[n].open=true; });
  s.boxes.forEach(function(b){ const el=boxFind(b[0], root); if(el) el.scrollTop=b[1]; });
  const m = document.getElementById("msgs");
  const chatNow = (typeof view==="object" && view) ? view.id : null;
  if(m){ if(!s.msgs || s.msgs.bottom || chatNow!==paintedChat) m.scrollTop = m.scrollHeight; else m.scrollTop = s.msgs.top; }
  paintedChat = chatNow;
  if(s.win[0] || s.win[1]) scrollTo(s.win[0], s.win[1]);
  if(s.focus){ let el=null; try{ el=root.querySelector(s.focus.k); }catch(e){} if(el && el.focus){ try{ el.focus({preventScroll:true}); if(s.focus.a!=null && el.setSelectionRange && /^(text|search|url|tel|password|)$/.test(el.type||"")) el.setSelectionRange(s.focus.a, s.focus.b); }catch(e){} } }
}
function paint(){
  applyChrome();
  const root = document.getElementById("app");
  const keep = uiSnap(root);
  root.innerHTML = renderShell();
  if(window.MeridianCoreCard) MeridianCoreCard.wire(root, prefs.lang, null);
  bind();
  uiRestore(root, keep);
}






/* Online (BYOK): every field is kept when it changes; a pasted key is saved with Save */
function saveOnline(withKey){
  const val=function(id){ const el=document.getElementById(id); return el ? el.value.trim() : null; };
  const chk=function(id){ const el=document.getElementById(id); return el ? el.checked : null; };
  if(val("cfg-model")!=null) cfg.model=val("cfg-model")||provById(cfg.provider).model||cfg.model;
  if(val("cfg-modellist") && cfg.provider==="openrouter") cfg.model=val("cfg-modellist");
  if(val("cfg-url")!=null) cfg.baseUrl=val("cfg-url");
  if(val("cfg-cap")!=null) cfg.maxUsdPerTurn=Math.max(0, Number(val("cfg-cap"))||0);
  if(val("cfg-quality")) cfg.quality=val("cfg-quality");
  if(val("cfg-budget")!=null) cfg.stepBudget=Math.max(4, Math.min(24, Number(val("cfg-budget"))||16));
  if(chk("cfg-icm")!=null) cfg.icm=chk("cfg-icm");
  if(chk("cfg-vpn")!=null) cfg.vpnOnly=chk("cfg-vpn");
  cfg.models[cfg.provider]=cfg.model;
  const chosen=activeSeat();
  if(chosen && chosen.mode!=="local"){ chosen.provider=cfg.provider; chosen.model=cfg.model; }
  saveCfg(cfg);
  savePrefs(prefs);   // pushes the shared VPN-only setting too
  if(!withKey) return;
  const pasted=val("cfg-key")||"";
  if(pasted){
    let r=""; try{ r=String((MeridianPhone.saveProviderKey ? MeridianPhone.saveProviderKey(cfg.provider, pasted) : MeridianPhone.saveApiKey(pasted))||""); }catch(e){ r="failed"; }
    toast(r==="saved"?"Key saved (encrypted)":"Key not saved: "+r);
  } else toast("Saved");
  refreshKeyFlag(); paint();
}


window.mFamilyPrefsPull = function () {
  if (!window.MeridianFamily) return;
  let s = null;
  try { s = JSON.parse(MeridianFamily.get() || "null"); } catch (e) { s = null; }
  if (!s) return;
  let changed = false;
  FAMILY_SYNC_KEYS.forEach(function (k) {
    if (s[k] === undefined || String(prefs[k]) === String(s[k])) return;
    prefs[k] = s[k];
    changed = true;
  });
  if (typeof s.vpnOnly === "boolean" && s.vpnOnly !== !!cfg.vpnOnly) { cfg.vpnOnly = s.vpnOnly; saveCfg(cfg); changed = true; }
  if (changed) { savePrefs(prefs, true); applyChrome(); paint(); }
};

const X_KEY = "mchat-v17";
const DEF = { projects: [], activeProject: "", instructions: "", tone: "", memory: [], files: [], prompts: [
  { id: "p1", title: "Explain like a senior engineer", text: "Explain this step by step like a senior engineer would to a junior. Keep it short and concrete." },
  { id: "p2", title: "Review this code", text: "Review the attached code. List bugs first, then risky parts, then small improvements." },
  { id: "p3", title: "Summarise the files", text: "Summarise every attached file in 3 bullet points each, then tell me what is missing." }
], skills: {}, drawer: false };
/* Termux's home folder: models live in ~/models unless the person picks another folder */
const TERMUX_HOME = "/data/data/com.termux/files/home", TERMUX_MODELS = TERMUX_HOME + "/models";
let X = (function () { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(X_KEY) || "{}")); } catch (e) { return Object.assign({}, DEF); } })();
if (!X.v19) { X.v19 = true; X.skills = { code: true, graphics: true, understanding: true, revenue: true }; X.web = X.web || "auto"; X.icm = false; try { localStorage.setItem(X_KEY, JSON.stringify(X)); } catch (e) {} }
if (!X.v236) { X.v236 = true; X.skills = {}; for (let b = 1; b <= 13; b++) X.skills[b] = true; try { localStorage.setItem(X_KEY, JSON.stringify(X)); } catch (e) {} }
/* 2.4.2: the master cards from one-tree.js are skill cards too */
try { const OC = (window.ONE_TREE || {}).cards || {}; window.SKILL_CARDS = window.SKILL_CARDS || {}; Object.keys(OC).forEach(function (id) { if (!window.SKILL_CARDS[id]) window.SKILL_CARDS[id] = { t: "master", title: OC[id].title, body: OC[id].body }; }); } catch (e) {}
if (!X.kept) X.kept = [];
/* legacy card ID -> branch number of the One Knowledge Tree */
let CARDBR = null;
let CARDSUB = null;
function cardSub(id) {
  if (!CARDSUB) { CARDSUB = {}; ((window.ONE_TREE || {}).branches || []).forEach(function (b) { b.subs.forEach(function (sb) { sb.cards.forEach(function (c) { CARDSUB[c] = sb.id; }); }); }); }
  return CARDSUB[id] || "";
}
function cardBranch(id) {
  if (!CARDBR) { CARDBR = {}; ((window.ONE_TREE || {}).branches || []).forEach(function (b) { b.subs.forEach(function (sb) { sb.cards.forEach(function (c) { CARDBR[c] = String(b.n); }); }); }); }
  return CARDBR[id] || "13";
}
if (!X.v20) {
  X.v20 = true;
  try {
    const seats = cfg.seats || []; const web = seats.find(function (x) { return x.id === "web"; }); const loc = seats.find(function (x) { return x.id === "localqwen"; });
    if (web && loc) { web.stay = false; loc.stay = true; cfg.activeSeat = "localqwen"; saveCfg(cfg); }
  } catch (e) {}
  try { localStorage.setItem(X_KEY, JSON.stringify(X)); } catch (e) {}
}
if (!X.v21) {
  X.v21 = true;
  X.mesh = { on: true, lock: "", loaded: "", dir: TERMUX_MODELS, models: [] };   /* 2.4.5: only models you add or Find finds */
  try {
    (cfg.seats || []).forEach(function (x) { x.stay = false; });
    cfg.activeSeat = "localqwen"; cfg.baseUrl = "http://127.0.0.1:8080/v1"; saveCfg(cfg);
  } catch (e) {}
  try { localStorage.setItem(X_KEY, JSON.stringify(X)); } catch (e) {}
}
if (!X.v232) { X.v232 = true; X.choice = ""; if (X.mesh) X.mesh.on = false; try { localStorage.setItem(X_KEY, JSON.stringify(X)); } catch (e) {} }
/* 2.4.4: the default folder becomes Termux ~/models. Models already in the list keep their files: a bare file name
   gets the old folder written in front of it, so nothing has to be found again. */
if (!X.v244) {
  X.v244 = true;
  if (X.mesh) {
    const was = String(X.mesh.dir || "").replace(/\/+$/, "");
    (X.mesh.models || []).forEach(function (m) {
      if (m.file && m.file.charAt(0) !== "/" && was) m.file = was + "/" + m.file;
      if (m.mmproj && m.mmproj.charAt(0) !== "/" && was) m.mmproj = was + "/" + m.mmproj;
    });
    X.mesh.dir = TERMUX_MODELS;
  }
  try { localStorage.setItem(X_KEY, JSON.stringify(X)); } catch (e) {}
}
/* 2.4.5: Chat's local answers come only from the Termux mesh. Seats on the old in-app engine move to it;
   your Local / Online choice stays as it is. */
if (!X.v245s) {
  X.v245s = true;
  try {
    let moved = false;
    (cfg.seats || []).forEach(function (x) { if (x.mode === "local") { x.mode = "online"; x.provider = "custom"; x.model = "local"; moved = true; } });
    if (cfg.mode === "local") { cfg.mode = "online"; cfg.provider = "custom"; moved = true; }
    if (moved) { if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(cfg.baseUrl || "")) cfg.baseUrl = "http://127.0.0.1:8080/v1"; saveCfg(cfg); }
  } catch (e) {}
  try { localStorage.setItem(X_KEY, JSON.stringify(X)); } catch (e) {}
}
if (X.mesh) X.mesh.xfer = null;
function saveX() { try { localStorage.setItem(X_KEY, JSON.stringify(Object.assign({}, X, { drawer: false }))); } catch (e) { toast("Storage is full. Delete some files in Files."); } }
let rowMenu = null, undoChat = null;   /* the chat whose Rename / Delete row is open; the chat just deleted (Undo) */
let drawerOpen = false, xsheet = null, xsearch = "", pendingAtt = [], attBusy = false, listening = false;
let turnSteps = [], turnStart = 0, turnTimer = 0;

/* ---------- IndexedDB for file bodies (images and text), metadata stays in X.files ---------- */
const DB = { db: null };
function idb() {
  return new Promise(function (res) {
    if (DB.db) return res(DB.db);
    try {
      const r = indexedDB.open("mchat-files", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("f"); };
      r.onsuccess = function () { DB.db = r.result; res(DB.db); };
      r.onerror = function () { res(null); };
    } catch (e) { res(null); }
  });
}
function fput(id, v) { return idb().then(function (d) { if (!d) return; return new Promise(function (r) { const t = d.transaction("f", "readwrite"); t.objectStore("f").put(v, id); t.oncomplete = r; t.onerror = r; }); }); }
function fget(id) { return idb().then(function (d) { if (!d) return null; return new Promise(function (r) { const q = d.transaction("f").objectStore("f").get(id); q.onsuccess = function () { r(q.result || null); }; q.onerror = function () { r(null); }; }); }); }
function fdel(id) { return idb().then(function (d) { if (!d) return; d.transaction("f", "readwrite").objectStore("f").delete(id); }); }

/* 2.5.0: the old Desk page is gone; its projects and imported notes move into Projects and Files once */
if (!X.v250d) {
  X.v250d = true;
  try {
    const d = JSON.parse(localStorage.getItem("m-chat-desk") || "{}");
    (d.projects || []).forEach(function (p) { if (!X.projects.some(function (x) { return x.name === p.name; })) X.projects.push({ id: uid(), name: String(p.name || "Project").slice(0, 40), instructions: String(p.note || ""), files: [] }); });
    (d.imports || []).forEach(function (it) { const id = uid(); X.files.push({ id: id, name: String(it.name || "note"), size: String(it.text || "").length, created: Date.now(), kind: "text" }); fput(id, "--- " + it.name + " ---\n" + String(it.text || "")); });
  } catch (e) {}
  saveX();
}

/* ---------- helpers ---------- */
const ic = {
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', plus: '<path d="M12 5v14M5 12h14"/>', send: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  folder: '<path d="M3 7h6l2 2h10v10H3z"/>', doc: '<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>', mem: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', lib: '<path d="M5 5h14M5 12h14M5 19h9"/>', term: '<path d="M4 6h16v12H4zM7 10l3 2-3 2M12 15h5"/>',
  core: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>', par: '<path d="M7 4v16M17 4v16M4 12h6M14 12h6"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z"/>', star: '<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z"/>',
  chip: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h6v6H9z"/>', desk: '<rect x="4" y="5" width="16" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12a7 7 0 0 0 .1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6A7 7 0 0 0 19 12z"/>',
  img: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>', zip: '<path d="M6 3h12v18H6zM11 5h2M11 8h2M11 11h2M10 14h4v3h-4z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>', trash: '<path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13"/>', fam: '<circle cx="12" cy="12" r="8"/><path d="M12 3v18M13.5 9.5 16 12l-2.5 2.5"/>', pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>'
};
function svg(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ic[n] || "") + '</svg>'; }
function fmtSize(n) { n = Number(n) || 0; return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? Math.round(n / 1024) + " KB" : n + " B"; }
function proj() { return X.projects.find(function (p) { return p.id === X.activeProject; }) || null; }
function curChat() { return chats.find(function (c) { return c.id === view.id; }) || null; }
function haptic() { try { if (prefs.haptics !== false) MeridianPhone.haptic(); } catch (e) {} }

/* ---------- light markdown for answers ---------- */
function md(text) {
  const parts = String(text || "").split(/```/);
  return parts.map(function (p, i) {
    if (i % 2 === 1) {
      const nl = p.indexOf("\n"); const lang = nl > 0 ? p.slice(0, nl).trim() : ""; const code = nl > 0 ? p.slice(nl + 1) : p;
      const runnable = /^(termux|bash|sh|shell|zsh)$/i.test(lang);
      return '<div class="x-code"><div class="x-codeh"><span>' + esc(lang || "code") + '</span><span class="x-mini">' + (runnable ? '<button type="button" class="x-copy run" data-xrun="' + esc(code.trim()) + '">Run</button>' : '') + '<button type="button" class="x-copy" data-copy="' + esc(code) + '">Copy</button></span></div><pre>' + esc(code.replace(/\n$/, "")) + '</pre></div>';
    }
    return esc(p).replace(/`([^`\n]+)`/g, "<code>$1</code>").replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>").replace(/^### (.*)$/gm, "<h4>$1</h4>").replace(/^## (.*)$/gm, "<h3>$1</h3>")
      .replace(/^[-*] (.*)$/gm, "<li>$1</li>").replace(/\n/g, "<br>");
  }).join("");
}

/* ---------- context ribbon ---------- */
function ribbon() {
  const chips = [];
  const p = proj();
  if (p) chips.push('<button type="button" class="x-chip p" data-xopen="projects"><i></i>' + esc(p.name) + '</button>');
  /* above the chat: the active project and the web when it is on for the next message (memory, instructions and skills live in the menu) */
  if (webBusy) chips.push('<span class="x-chip f"><i class="spin"></i>Searching the web…</span>');
  else if (webOnce || X.web === "on") chips.push('<button type="button" class="x-chip w on" data-xopen="web"><i></i>Web · ' + (webOnce ? "next message" : "on") + '</button>');
  return chips.length ? '<div class="x-ribbon">' + chips.join("") + '</div>' : "";
}

/* ---------- room ---------- */
function renderRoom() {
  const c = curChat();
  const msgs = c ? c.messages : [];
  let h = ribbon();
  if ((cfg.seats || []).length > 1 && X.choice === "online") h += seatBar();
  h += '<div class="x-msgs" id="msgs">';
  if (!msgs.length && !(busy && live)) {
    h += '<div class="x-empty"><div class="x-orbbig"></div><b>What are we building?</b><p>Attach a screenshot, a file or a whole .zip with +. Pick a project in the menu to give every chat the same instructions and files.</p>'
      + '<div class="x-sugs">' + X.prompts.slice(0, 3).map(function (p) { return '<button type="button" data-xprompt="' + esc(p.id) + '">' + esc(p.title) + '</button>'; }).join("") + '</div></div>';
  }
  const copyBtn = function (i, cls) { return '<div class="x-acts' + cls + '"><button type="button" class="x-act" data-xcopymsg="' + i + '" aria-label="Copy message">' + svg("copy") + '<span>Copy</span></button></div>'; };
  msgs.forEach(function (m, i) {
    if (m.role === "user") {
      const att = (m.att || []).map(function (a) { return a.thumb ? '<img class="x-thumb" src="' + a.thumb + '" alt="">' : '<span class="x-file">' + svg(a.kind === "zip" ? "zip" : "file") + '<span><b>' + esc(a.name) + '</b><small>' + (a.count ? a.count + " files · " : "") + fmtSize(a.size) + '</small></span></span>'; }).join("");
      h += '<div class="x-me' + (m.tool ? " tool" : "") + '">' + (att ? '<div class="x-att">' + att + '</div>' : "") + esc(m.shown != null ? m.shown : m.content).replace(/\n/g, "<br>") + '</div>' + copyBtn(i, " me");
    } else {
      h += '<div class="x-ai"><div class="x-who"><span class="x-dot"></span>' + esc(m.seat || seatName(cfg.activeSeat)) + '</div><div class="x-body">' + md(m.content) + '</div>' + doctorBtn(m, i) + openBtns(m) + cmdBtns(m)
        + ((m.mesh || (m.skills || []).length || (m.web || []).length || (m.recipes || []).length) ? '<div class="x-meta">' + (m.mesh ? '<span class="x-chip p"><i></i>' + esc(m.mesh) + '</span>' : '') + (m.recipes || []).map(function (id) { const r = LIB.items.find(function (x) { return x.id === id; }); return '<span class="x-chip p"><i></i>Recipe ' + esc(id + (r ? " " + r.title : "")) + '</span>'; }).join("") + (m.skills || []).map(function (id) { const c = (window.SKILL_CARDS || {})[id] || (/^L-/.test(id) ? learnedAll().find(function (x) { return x.id === id; }) : null); return '<span class="x-chip s"><i></i>' + esc(id + (c ? " " + c.title : "")) + '</span>'; }).join("") + (m.web || []).map(function (w, i) { return '<button type="button" class="x-chip f" data-xurl="' + esc(w.u) + '"><i></i>[' + (i + 1) + '] ' + esc(String(w.t || w.u).slice(0, 40)) + '</button>'; }).join("") + '</div>' : '')
        + copyBtn(i, "") + '</div>';
    }
  });
  if (busy && live) {
    h += '<div class="x-ai"><div class="x-who"><span class="x-dot live"></span>' + esc(live.seat || seatName(cfg.activeSeat)) + '</div>'
      + '<div class="x-status" id="xstatus"><span class="x-pulse"></span><span id="xstatustext">' + esc(live.status || "Thinking…") + '</span><em id="xtimer"></em></div>'
      + '<div class="x-steps" id="xsteps">' + stepsHtml() + '</div><div class="x-body" id="livebubble">' + esc(visibleText(live.text)) + '</div></div>';
  }
  h += '</div>';
  /* 2.5.0: what you attach sits in the composer, in the family chip style (a picture shows as a thumbnail) */
  const atts = pendingAtt.map(function (a, i) { return '<span class="x-attchip">' + (a.thumb ? '<img src="' + a.thumb + '" alt="">' : svg(a.kind === "zip" ? "zip" : a.kind === "image" ? "img" : "file")) + '<b>' + esc(a.name) + (a.count ? " · " + a.count + " files" : "") + '</b><button type="button" data-xrm="' + i + '" aria-label="Remove">×</button></span>'; }).join("")
    + (attBusy ? '<span class="x-attchip busy"><i class="spin"></i><b>Reading file…</b></span>' : "");
  h += '<div class="x-composer">' + (atts ? '<div class="x-atts">' + atts + '</div>' : '') + '<textarea id="draft" rows="1" placeholder="' + (listening ? "Listening…" : "Ask anything…") + '">' + esc(draft) + '</textarea>'
    + '<div class="x-row"><button type="button" class="x-round" id="xplus" aria-label="Add">' + svg("plus") + '</button>'
    + (proj() ? '<button type="button" class="x-pill" id="xtools">' + esc(proj().name) + '</button>' : '')
    + '<div class="x-wave' + (listening ? " on" : "") + '" id="xwave">' + Array.from({ length: 24 }, function (_, i) { return '<i style="--d:' + (i * 53 % 700) + 'ms"></i>'; }).join("") + '</div>'
    + '<button type="button" class="x-round' + (listening ? " rec" : "") + '" id="xmic" aria-label="Voice">' + svg("mic") + '</button>'
    + (busy ? '<button type="button" class="x-send stop" id="stop" aria-label="Stop">' + svg("stop") + '</button>' : '<button type="button" class="x-send" id="send" aria-label="Send">' + svg("send") + '</button>')
    + '</div></div>';
  return h;
}
function stepsHtml() {
  return turnSteps.map(function (s, i) { return '<span class="' + (i === turnSteps.length - 1 ? "on" : "") + '">' + esc(s) + '</span>'; }).join("");
}
function paintLive() {
  if (live && live.status && turnSteps[turnSteps.length - 1] !== live.status) { turnSteps.push(live.status); if (turnSteps.length > 6) turnSteps.shift(); }
  const el = document.getElementById("livebubble");
  if (el && live) el.innerHTML = md(visibleText(live.text)) || '<span class="x-caret"></span>';
  const st = document.getElementById("xstatustext"); if (st && live) st.textContent = live.status || "Thinking…";
  const sp = document.getElementById("xsteps"); if (sp) sp.innerHTML = stepsHtml();
  const msgs = document.getElementById("msgs"); if (msgs) msgs.scrollTop = msgs.scrollHeight;
}
function tickTimer() { const t = document.getElementById("xtimer"); if (t && turnStart) t.textContent = " · " + Math.round((Date.now() - turnStart) / 1000) + " s"; }

/* the Meridian emblem (M + Earth, brand/README.md): the metal one; the flat one on the light theme */
const LOGO = '<img class="x-mark metal" src="img/meridian-emblem.webp" alt="" draggable="false">'
  + '<svg class="x-mark flat" viewBox="20 30 840 470" aria-hidden="true"><defs><clipPath id="xmhz"><rect x="0" y="0" width="880" height="478"/></clipPath></defs><g clip-path="url(#xmhz)"><circle cx="440" cy="905" r="530" fill="#173f8f"/><circle cx="440" cy="905" r="530" fill="none" stroke="#56adff" stroke-width="16"/></g><path fill="#13254a" d="M268 50 L440 236 L612 50 L840 478 L600 222 L440 352 L280 222 L40 478 Z"/><circle cx="440" cy="375" r="17" fill="#ffc35a"/></svg>';
window.mshellSettings = function () { drawerOpen = false; xsheet = "settings"; paint(); };
/* ---------- shell: glass header, no bottom bar, drawer ---------- */
function renderShell() {
  const body = renderRoom(), title = roomTitle();
  const s = activeSeat();
  const p = proj();
  /* 2.5.0 family shell: Meridian logo top-left (the apps drawer), settings and the Core status top-right, as in every app */
  const head = '<header class="x-top"><span class="x-logo" data-mshell-logo role="button" tabindex="0" aria-label="Meridian apps">' + LOGO + '</span>'
    + '<button type="button" class="x-ib" id="xmenu" aria-label="Chats">' + svg("menu") + '</button>'
    + '<div class="x-ttl"><b>' + esc(title) + '</b><span>' + esc(p ? "Project · " + p.name : "Meridian Chat") + '</span></div>'
    + '<button type="button" class="x-model" id="xmodel">' + esc(pillText(s)) + '</button>'
    + (window.MeridianFamilyUi && MeridianFamilyUi.head ? MeridianFamilyUi.head() : '') + '</header>';
  return '<div class="x-bg"><div class="x-orb"></div><div class="x-floor"></div></div>' + head
    + '<div id="main" class="x-main"><div class="x-page">' + body + '</div></div>'
    + drawerHtml() + (xsheet ? xsheetHtml() : "") + toastEl()
    + (undoChat ? '<div class="x-undo" role="status"><span>Chat deleted</span><button type="button" id="xundo">Undo</button></div>' : "");
}
function connState() {
  const out = {};
  try { out.termux = String(MeridianPhone.termuxLinked()) === "1"; } catch (e) { out.termux = false; }
  try { out.core = String(MeridianCoreLink.state(true)) === "running"; } catch (e) { out.core = false; }
  out.parallel = installed("com.meridian.parallel");
  out.nullcloud = installed("com.meridian.nullcloud");
  return out;
}
function drawerHtml() {
  if (!drawerOpen) return "";
  const st = connState();
  const it = function (key, icon, label, tail, on) { return '<button type="button" class="x-it' + (on ? " on" : "") + '" data-xgo="' + key + '">' + svg(icon) + '<span>' + esc(label) + '</span>' + (tail || "") + '</button>'; };
  const dot = function (ok) { return '<i class="x-st' + (ok ? "" : " off") + '"></i>'; };
  const cnt = function (n) { return n ? '<em>' + n + '</em>' : ""; };
  const q = xsearch.toLowerCase();
  const recent = chats.filter(function (c) { return !q || String(c.title || "").toLowerCase().indexOf(q) >= 0 || (c.messages || []).some(function (m) { return String(m.content || "").toLowerCase().indexOf(q) >= 0; }); }).slice(0, q ? 30 : 8);
  const skillsOn = Object.keys(X.skills).filter(function (k) { return X.skills[k]; }).length;
  return '<div class="x-dim" id="xdim"></div><aside class="x-drawer" id="xdrawer"><div class="x-brand"><span class="x-dot big"></span><b>Meridian Chat</b></div>'
    + '<button type="button" class="x-new" data-xgo="new">' + svg("plus") + 'New chat</button>'
    + '<label class="x-search">' + svg("search") + '<input id="xsearch" placeholder="Search chats" value="' + esc(xsearch) + '"></label>'
    + '<p class="x-sec">Workspace</p>'
    + it("projects", "folder", "Projects", cnt(X.projects.length), !!proj()) + it("instructions", "doc", "Instructions", "") + it("memory", "mem", "Memory", cnt(X.memory.length))
    + it("files", "file", "Files", cnt(X.files.length)) + it("tfiles", "term", "Termux files", "") + it("prompts", "lib", "Prompt library", cnt(X.prompts.length))
    + '<p class="x-sec">Connectors</p>'
    + it("termux", "term", "Termux", dot(st.termux)) + it("core", "core", "Meridian Core", dot(st.core)) + it("parallel", "par", "Parallel · local models", dot(st.parallel)) + it("nullcloud", "cloud", "NullCloud", dot(st.nullcloud))
    + '<p class="x-sec">Models</p>'
    + it("mesh", "chip", "Local models", X.choice === "local" ? "on" : cnt(meshModels().length)) + it("online", "cloud", "Online (BYOK)", X.choice === "online" ? "on" : "") + it("fit", "star", "Fit check", cnt((fitStore() || []).filter(function (r) { return r.ok; }).length))
    + '<p class="x-sec">Plugins</p>'
    + it("recipes", "lib", "Recipes", cnt(LIB.items.length)) + it("kpack", "book", "Recipe pack", cnt(packCount())) + it("lessons", "book", "Shared library", cnt((X.kept || []).length)) + it("skills", "star", "Skills", cnt(skillsOn))
    + '<p class="x-sec">' + (q ? "Results" : "Recent") + '</p>'
    + recent.map(function (c) {   /* long-press a chat: Rename, Delete */
      return '<button type="button" class="x-recent' + (c.id === view.id ? " on" : "") + '" data-open="' + esc(c.id) + '">' + esc(c.title || "New chat") + '</button>'
        + (rowMenu === c.id ? '<div class="x-rowmenu"><button type="button" data-xren="' + esc(c.id) + '">' + svg("pen") + 'Rename</button><button type="button" class="danger" data-xdel="' + esc(c.id) + '">' + svg("trash") + 'Delete</button></div>' : "");
    }).join("")
    + '<p class="x-sec">App</p>'
    + (window.MeridianClusterSwitch ? it("cluster", "chip", "Cluster", "") : "") + it("about", "doc", "About", "") + it("settings", "gear", "Settings", "")
    + '</aside>';
}

/* ---------- model pill, phone panel, models ---------- */
function pillText(s) {
  if (!X.choice) return "Choose model";
  if (X.mesh && X.mesh.on) { const lm = meshModels().find(function (m) { return m.id === X.mesh.loaded; }); return "Mesh · " + (X.mesh.lock ? meshName(X.mesh.lock) + " (locked)" : lm ? lm.name : "auto"); }
  if (!s) return "Model";
  if (s.provider === "custom" && /^http:\/\/(127\.0\.0\.1|localhost)/.test(cfg.baseUrl || "")) return "Local model";
  return shortModel(s.model || provModel(s.provider) || s.provider || "Online");
}
/* the header shows the model's own name: "openai/gpt-oss-120b:free" -> "gpt-oss-120b" */
function shortModel(id) { return String(id).split("/").pop().replace(/:free$/, ""); }
function sys(p) { try { return String(MeridianPhone.sysRead(p) || ""); } catch (e) { return ""; } }
/* 2.3.2: Core commands run off the page thread (window.MeridianAsync); the page never waits for a shell command. */
const __ca = {}; let __caN = 0;
window.__coreAsync = function (id, r) { const f = __ca[id]; delete __ca[id]; if (f) try { f(r || { ok: 0 }); } catch (e) { } };
function coreAsync(kind, script, cb) {
  if (!window.MeridianAsync) return false;
  const id = "c" + (++__caN); __ca[id] = cb || function () { };
  try { MeridianAsync[kind](id, String(script || "")); return true; } catch (e) { delete __ca[id]; return false; }
}
function coreUpNow() { try { if (window.MeridianAsync) return Number(MeridianAsync.state()) === 1; return !!window.MeridianElevate && MeridianElevate.state() === 1; } catch (e) { return false; } }
try { if (window.MeridianAsync) MeridianAsync.state(); } catch (e) { }
const gpuCache = { at: 0, busy: false, g: null };
let coresPaused = false, coresSnap = null;
function readPhone() {
  const out = { cores: [] };
  const mi = sys("/proc/meminfo");
  const kb = function (k) { const m = mi.match(new RegExp("^" + k + ":\\s+(\\d+)", "m")); return m ? Number(m[1]) : 0; };
  out.memTotal = kb("MemTotal"); out.memAvail = kb("MemAvailable"); out.swapTotal = kb("SwapTotal"); out.swapFree = kb("SwapFree");
  for (let i = 0; i < 16; i++) {
    const cur = Number(sys("/sys/devices/system/cpu/cpu" + i + "/cpufreq/scaling_cur_freq").trim());
    const max = Number(sys("/sys/devices/system/cpu/cpu" + i + "/cpufreq/cpuinfo_max_freq").trim());
    if (!cur && !max) { if (i > 0 && !sys("/sys/devices/system/cpu/cpu" + i + "/online")) break; out.cores.push({ i: i, off: true }); continue; }
    out.cores.push({ i: i, cur: Math.round(cur / 1000), max: Math.round(max / 1000) });
  }
  /* 2.4.5: Now, Limit (the current cap) and Hardware max, each with its file (kit/hubweb/mclock.js) */
  const ck = window.MClock ? MClock.fromRead(sys) : { gpu: null, cpu: [] };
  out.clusters = ck.cpu;
  if (ck.gpu) { out.gpu = ck.gpu; out.gpuMhz = ck.gpu.now; }
  const useCore = function (raw) { if (!window.MClock) return; const mc = MClock.parse(raw); if (mc.gpu && mc.gpu.now) { out.gpu = mc.gpu; out.gpuMhz = mc.gpu.now; out.viaCore = true; } if (mc.cpu.length) out.clusters = mc.cpu; };
  const GPU_CMD = "cd /sys/kernel/gpu 2>/dev/null && for f in gpu_busy gpu_utilization gpu_tmu; do printf '%s=%s\\n' $f \"$(head -c 40 $f 2>/dev/null)\"; done; cd /\n" + (window.MClock ? MClock.SH : "");
  if (!out.gpuMhz && window.MeridianAsync) {
    /* the helper reads the GPU in the background; the sheet shows the last answer */
    if (!coreUpNow()) out.coreDown = true;
    else {
      if (!gpuCache.busy && Date.now() - gpuCache.at > 1500) { gpuCache.busy = true; coreAsync("live", GPU_CMD, function (r) { gpuCache.busy = false; gpuCache.at = Date.now(); gpuCache.out = String((r && r.out) || ""); const g = {}; String((r && r.out) || "").split("\n").forEach(function (l) { const k = l.split("="); if (k[1]) g[k[0]] = k[1].trim(); }); gpuCache.g = g; }); }
      const g = gpuCache.g || {};
      useCore(gpuCache.out || "");
      const busyV = g.gpu_utilization || g.gpu_busy; if (busyV) out.gpuBusy = Number(String(busyV).replace(/[^\d.]/g, "")) || 0;
      if (g.gpu_tmu) { const tv = Number(String(g.gpu_tmu).split(/\s+/)[0]); if (tv) out.gpuC = tv > 1000 ? Math.round(tv / 1000) : tv; }
    }
  } else if (!out.gpuMhz && window.MeridianElevate) {
    /* Android hides the GPU from apps; Meridian Core's shell helper can read it (same as Gaming). */
    try {
      if (MeridianElevate.state() === 1) {
        const r = JSON.parse(MeridianElevate.run(GPU_CMD) || "{}");
        const g = {}; String(r.out || "").split("\n").forEach(function (l) { const k = l.split("="); if (k[1]) g[k[0]] = k[1].trim(); });
        useCore(String(r.out || ""));
        const busyV = g.gpu_utilization || g.gpu_busy; if (busyV) out.gpuBusy = Number(String(busyV).replace(/[^\d.]/g, "")) || 0;
        if (g.gpu_tmu) { const tv = Number(String(g.gpu_tmu).split(/\s+/)[0]); if (tv) out.gpuC = tv > 1000 ? Math.round(tv / 1000) : tv; }
      } else out.coreDown = true;
    } catch (e) {}
  }
  try { const t = Number(MeridianPhone.batteryTemp()); if (t > -1000) out.battC = t / 10; } catch (e) {}
  /* the local model is the mesh model loaded in Termux */
  const lm = X.mesh ? meshModels().find(function (m) { return m.id === X.mesh.loaded; }) : null, ltu = lm ? meshTuneFor(lm) : meshTune();
  out.model = lm ? lm.name : ""; out.modelFile = lm ? meshPath(lm.file) : ""; out.loaded = !!lm; out.loadedDesc = lm ? "llama-server in Termux" : "";
  out.threads = ltu.threads; out.ctx = lm && lm.nctx ? lm.nctx : ltu.ctx; out.ctxSet = ltu.ctx;
  return out;
}
function gb(kbv) { return (kbv / 1048576).toFixed(1) + " GB"; }
function phoneFacts(r) {
  const on = r.cores.filter(function (c) { return !c.off; });
  const lines = [];
  if (r.memTotal) lines.push("RAM: " + gb(r.memTotal) + " total, " + gb(r.memAvail) + " free right now" + (r.swapTotal ? "; swap " + gb(r.swapTotal) + " (" + gb(r.swapFree) + " free)" : "") + ".");
  if (r.cores.length) lines.push("CPU: " + r.cores.length + " cores, " + on.length + " online. Current/max MHz per core: " + r.cores.map(function (c) { return "cpu" + c.i + " " + (c.off ? "off" : c.cur + "/" + c.max); }).join(", ") + ".");
  (r.clusters || []).forEach(function (c) { const fx = MClock.facts(c); lines.push("CPU " + MClock.label(c) + " (one kernel policy, " + c.name + (fx ? ", " + fx : "") + "): " + MClock.text(c) + "."); });
  lines.push("GPU clock: " + (r.gpu ? MClock.text(r.gpu) : "not readable by an app on this phone (Meridian Gaming reads it through Core)") + ".");
  if (r.battC != null) lines.push("Battery temperature: " + r.battC + " °C.");
  lines.push("Local model: " + (r.model ? r.modelFile + (r.loaded ? " (loaded" + (r.loadedDesc ? ", " + r.loadedDesc : "") + ")" : " (selected, not loaded yet)") + ", " + r.threads + " threads, context " + r.ctx : "none selected") + ".");
  return "Live readings from this phone (measured just now by Meridian Chat, use these numbers and do not guess others):\n" + lines.join("\n");
}
function phoneBody(r) {
  const lm = X.mesh ? meshModels().find(function (m) { return m.id === X.mesh.loaded; }) : null;
  const used = r.memTotal ? Math.round(100 * (1 - r.memAvail / r.memTotal)) : 0;
  const bar = function (pct, cls) { return '<div class="x-bar' + (cls ? " " + cls : "") + '"><i style="width:' + Math.max(2, Math.min(100, pct)) + '%"></i></div>'; };
  let h = '<div class="x-stat"><div class="x-stath"><b>Model</b><span>' + esc(r.model || "none") + '</span></div><p class="x-muted">' + (r.model ? (r.loaded ? "Loaded" + (r.loadedDesc ? " · " + esc(r.loadedDesc) : "") : "Selected, loads on the first message") + " · " + r.threads + " threads" : "None loaded. Add models in Local models.") + '</p>'
    /* 2.4.5: the context llama-server really has, and the prompt size of the last answer */
    + (lm ? '<p class="x-muted" id="xctxline">Context: ' + (lm.nctx ? lm.nctx + " tokens (read from llama-server; setting " + meshTuneFor(lm).ctx + ")" : "not read yet (setting " + meshTuneFor(lm).ctx + ")") + '</p>'
      + '<p class="x-muted" id="xpromptline">Last answer: ' + (lm.lastPrompt ? lm.lastPrompt.tokens + " prompt tokens" + (lm.lastPrompt.exact ? " (from llama-server)" : " (from the reply's token count)") : "no token count yet") + '</p>' : '')
    + '</div>';
  h += '<div class="x-stat"><div class="x-stath"><b>RAM</b><span>' + (r.memTotal ? gb(r.memAvail) + " free of " + gb(r.memTotal) : "—") + '</span></div>' + bar(used, used > 85 ? "hot" : "") + (r.swapTotal ? '<p class="x-muted">Swap ' + gb(r.swapTotal - r.swapFree) + " used of " + gb(r.swapTotal) + '</p>' : "") + '</div>';
  if (coresPaused && coresSnap) r = Object.assign({}, r, { cores: coresSnap }); else coresSnap = r.cores;
  h += '<div class="x-stat"><div class="x-stath"><b>CPU</b><span>' + (coresPaused ? "paused · " : "") + r.cores.filter(function (c) { return !c.off; }).length + " of " + r.cores.length + ' cores on</span></div><div class="x-cores">'
    + r.cores.map(function (c) { return c.off ? '<span class="off">cpu' + c.i + '<em>off</em></span>' : '<span>cpu' + c.i + '<em>' + c.cur + '</em>' + bar(c.max ? 100 * c.cur / c.max : 0) + '</span>'; }).join("") + '</div><p class="x-muted">MHz now; the bar is the share of each core\'s hardware maximum.</p>'
    + (r.clusters || []).map(function (c) { const fx = MClock.facts(c); return '<p class="x-muted x-clk" data-clk="' + esc(c.name) + '">' + esc(MClock.label(c)) + ': ' + esc(MClock.text(c)) + '</p>'; }).join("") + '</div>';
  h += '<div class="x-stat"><div class="x-stath"><b>GPU</b><span id="xgpuline">' + (r.gpu ? esc(MClock.text(r.gpu)) : r.coreDown ? "needs Core" : "not readable here") + '</span></div>'
    + (r.gpu && r.gpu.hw ? bar(MClock.pct(r.gpu)) : "")
    + (r.gpuMhz ? '<p class="x-muted">' + (r.gpuBusy != null ? "Load " + r.gpuBusy + "%" : "") + (r.gpuC ? (r.gpuBusy != null ? " · " : "") + r.gpuC + " °C" : "") + (r.viaCore ? " · read through Meridian Core" : "") + '</p>' : '<p class="x-muted">' + (r.coreDown ? "Start Meridian Core (helper) to see the GPU here." : "Android hides the GPU from apps. Install and start Meridian Core to read it here.") + '</p>') + '</div>';
  h += '<div class="x-stat"><div class="x-stath"><b>Battery</b><span>' + (r.battC != null ? r.battC + " °C" : "—") + '</span></div>' + (r.battC != null ? bar(100 * r.battC / 60, r.battC >= 45 ? "hot" : "") : "") + '</div>';
  return h;
}
let phoneTimer = 0;
function phoneTick() {
  if (xsheet !== "phone" && xsheet !== "settings") { clearInterval(phoneTimer); phoneTimer = 0; return; }
  const el = document.getElementById("xphone"); if (el) el.innerHTML = phoneBody(readPhone());
}

/* ---------- Termux connect, same flow as Gaming and Parallel ---------- */
const BOND = "mkdir -p ~/.termux && grep -q '^allow-external-apps' ~/.termux/termux.properties 2>/dev/null && sed -i 's/^allow-external-apps.*/allow-external-apps=true/' ~/.termux/termux.properties || echo 'allow-external-apps=true' >> ~/.termux/termux.properties; termux-reload-settings";
function linkLine() {
  let id = ""; try { id = String(MeridianPhone.appId() || ""); } catch (e) {}
  if (!/^[A-Za-z0-9_.]+$/.test(id)) id = "com.meridian.chat";
  return BOND + "; am start -n " + id + "/com.meridian.shell.MainActivity --ez meridian_linked true >/dev/null 2>&1";
}
let tc = { line: "", step: "", poll: 0 };
function tcHtml() {
  const note = tc.step === "waiting" ? "Waiting for Termux. Press Enter there; Termux brings you back here." : tc.step === "missing" ? "Termux is not installed." : tc.step === "done" ? "Connected." : "";
  return '<p class="x-muted">One step, like Gaming and Parallel. Check the line below (you can edit it), tap Run in Termux, press Enter in Termux and it brings you back here connected. Running it again is safe.</p>'
    + '<textarea id="xtline" rows="6" spellcheck="false" class="x-mono">' + esc(tc.line || linkLine()) + '</textarea>'
    + '<div class="x-btns"><button type="button" class="x-btn" id="xtrun">Run in Termux</button><button type="button" class="x-btn ghost" id="xtopen">Open Termux</button><button type="button" class="x-btn ghost" id="xtcheck">Check</button></div>'
    + (note ? '<p class="x-muted" role="status">' + esc(note) + '</p>' : "")
    + '<p class="x-muted">The line turns on allow-external-apps in ~/.termux/termux.properties, reloads Termux settings and reopens Meridian Chat.</p>';
}
/* Chat opens like any app; the Connect Termux sheet comes up the first time something needs Termux and it is not there */
function needTermux() { if (xsheet === "tconnect" || document.hidden) return; tc.step = ""; xsheet = "tconnect"; paint(); }
function tcLinked() { try { return String(MeridianPhone.termuxLinked()) === "1"; } catch (e) { return false; } }
function tcTestRun() {
  // A real round trip: Chat asks Termux to list the home folder.
  let raw = ""; try { raw = String(MeridianPhone.entries("$HOME")); } catch (e) { raw = String(e && e.message || e); }
  return { ok: !/exit [1-9]|not installed|asleep|blocked|permission/i.test(raw) && /\S/.test(raw), raw: raw };
}
function tcDone() {
  if (tc.poll) { clearInterval(tc.poll); tc.poll = 0; }
  tc.step = "done";
  if (xsheet === "tconnect") { xsheet = null; toast("Termux connected"); }
  paint();
}
window.meridianLinked = function () { if (xsheet === "tconnect" || tc.step === "waiting") tcDone(); };

/* ---------- sheets ---------- */
function sheetWrap(title, inner) { return '<div class="x-dim2" id="xsdim"></div><div class="x-sheet"><div class="x-grab"></div><div class="x-sheeth"><b>' + esc(title) + '</b><button type="button" class="x-ib sm" id="xsclose">' + svg("x") + '</button></div>' + inner + '</div>'; }
function xsheetHtml() {
  if (xsheet === "mesh") return sheetWrap(tr("Local models", "Lokalni modeli"), meshBody());
  if (xsheet === "online") return sheetWrap("Online (BYOK)", onlineBody());
  if (xsheet === "fit") return sheetWrap("Fit check", fitBody());
  if (xsheet === "tweaks") return sheetWrap(tr("Tweaks", "Podešavanja"), tweaksBody());
  if (xsheet === "choose") return sheetWrap("How should Chat answer?", chooseBody());
  if (xsheet === "plus") return sheetWrap("Add to this message",
    '<div class="x-grid"><button type="button" data-xpick="image">' + svg("img") + 'Image</button><button type="button" data-xpick="file">' + svg("zip") + 'File or .zip</button>'
    + '<button type="button" data-xgo="files">' + svg("file") + 'From Files</button><button type="button" data-xgo="prompts">' + svg("lib") + 'Prompt</button><button type="button" id="xwebonce">' + svg("search") + 'Search the web</button><button type="button" data-xgo="web">' + svg("cloud") + 'Web settings</button></div>'
    + '<p class="x-muted">Images go to models that can see images. A .zip is opened on the phone; its text files (code, md, json, txt, logs) are added to the message. Max 10 MB per file.</p>');
  if (xsheet === "projects") {
    const list = X.projects.map(function (p) {
      return '<div class="x-card' + (p.id === X.activeProject ? " on" : "") + '"><div class="x-cardh"><b>' + esc(p.name) + '</b><span>' + (p.files || []).length + ' files</span></div>'
        + '<textarea data-xpinst="' + esc(p.id) + '" rows="3" placeholder="Project instructions (sent with every chat in this project)">' + esc(p.instructions || "") + '</textarea>'
        + '<div class="x-chips">' + (p.files || []).map(function (fid) { const f = X.files.find(function (x) { return x.id === fid; }); return f ? '<span class="x-chip f"><i></i>' + esc(f.name) + '<button type="button" data-xpunfile="' + esc(p.id) + '|' + esc(fid) + '">×</button></span>' : ""; }).join("") + '</div>'
        + '<div class="x-btns"><button type="button" class="x-btn" data-xpact="' + esc(p.id) + '">' + (p.id === X.activeProject ? "Active" : "Use") + '</button><button type="button" class="x-btn ghost" data-xpfile="' + esc(p.id) + '">Add file</button><button type="button" class="x-btn ghost danger" data-xpdel="' + esc(p.id) + '">Delete</button></div></div>';
    }).join("");
    return sheetWrap("Projects", '<p class="x-muted">A project gives every chat in it the same instructions and files.</p>' + list
      + '<div class="x-btns"><button type="button" class="x-btn" id="xpnew">New project</button>' + (X.activeProject ? '<button type="button" class="x-btn ghost" id="xpnone">No project</button>' : "") + '</div>');
  }
  if (xsheet === "instructions") return sheetWrap("Instructions",
    '<p class="x-muted">Sent with every message in every chat. Projects can add their own.</p><textarea id="xinst" rows="7" placeholder="For example: answer in Croatian, keep it short, show commands in code blocks.">' + esc(X.instructions || "") + '</textarea>'
    + '<label class="x-muted">Tone</label><select id="xtone"><option value="">Default</option>' + ["Short and direct", "Friendly", "Formal", "Teacher"].map(function (t) { return '<option' + (X.tone === t ? " selected" : "") + '>' + t + '</option>'; }).join("") + '</select>'
    + '<label class="x-toggle"><span><b>ICM headings</b><small>Answer under Inputs, Process, Outputs</small></span><input type="checkbox" id="xicm"' + (X.icm ? " checked" : "") + '></label>'
    + '<div class="x-btns"><button type="button" class="x-btn" id="xinstsave">Save</button></div>');
  if (xsheet === "memory") return sheetWrap("Memory",
    '<p class="x-muted">Facts the assistant keeps in mind in every chat. Only what you add here is remembered.</p>'
    + X.memory.map(function (m, i) { return '<div class="x-memrow"><span>' + esc(m) + '</span><button type="button" data-xmemdel="' + i + '">×</button></div>'; }).join("")
    + '<div class="x-addrow"><input id="xmemnew" placeholder="Add a fact, e.g. My phone is a Galaxy S26"><button type="button" class="x-btn" id="xmemadd">Add</button></div>');
  if (xsheet === "files") return sheetWrap("Files",
    '<p class="x-muted">Everything you attached. Tap Attach to add one to the next message.</p>'
    + (X.files.length ? X.files.slice().reverse().map(function (f) { return '<div class="x-memrow"><span>' + svg(f.kind === "image" ? "img" : f.kind === "zip" ? "zip" : "file") + esc(f.name) + ' <small>' + fmtSize(f.size) + '</small></span><span class="x-mini"><button type="button" data-xfatt="' + esc(f.id) + '">Attach</button><button type="button" data-xfdel="' + esc(f.id) + '">×</button></span></div>'; }).join("") : '<p class="x-muted">No files yet. Use + in the chat.</p>'));
  if (xsheet === "prompts") return sheetWrap("Prompt library",
    X.prompts.map(function (p) { return '<div class="x-memrow"><span><b>' + esc(p.title) + '</b><small>' + esc(p.text.slice(0, 90)) + '</small></span><span class="x-mini"><button type="button" data-xprompt="' + esc(p.id) + '">Use</button><button type="button" data-xprdel="' + esc(p.id) + '">×</button></span></div>'; }).join("")
    + '<input id="xprt" placeholder="Title"><textarea id="xprx" rows="3" placeholder="Prompt text"></textarea><div class="x-btns"><button type="button" class="x-btn" id="xpradd">Save prompt</button>' + ((draft || "").trim() ? '<button type="button" class="x-btn ghost" id="xprfromdraft">Save current message</button>' : "") + '</div>');
  if (xsheet === "skills") {
    const T = window.ONE_TREE;
    if (!T) return sheetWrap("One Knowledge Tree", '<p class="x-muted">The tree file (one-tree.js) is missing.</p>');
    return sheetWrap("One Knowledge Tree",
      '<p class="x-muted">APEX-ENGINEER v6, edition ' + esc(T.edition) + '. Every model, local or online, follows this one tree. A branch that is off stops sending its skill cards with your messages. "Mapped" means the branch exists but has no skill cards yet.</p>'
      + T.branches.map(function (b) {
        const n = b.subs.reduce(function (a, sb) { return a + sb.cards.length; }, 0);
        return '<label class="x-toggle"><span><b>' + b.n + '. ' + esc(b.name) + '</b><small>' + b.subs.length + ' sub-branches · ' + (n ? n + ' skill cards' : 'mapped, no cards yet') + '</small></span><input type="checkbox" data-xskill="' + b.n + '"' + (X.skills[b.n] !== false ? " checked" : "") + '></label>'
          + '<details class="x-mset"><summary>Sub-branches</summary>' + b.subs.map(function (sb) {
            return '<div class="x-memrow"><span><b>' + esc(sb.id + ' ' + sb.name) + '</b><small>' + (sb.cards.length ? sb.cards.map(function (c) { return esc(c + ' ' + ((T.titles || {})[c] || '')); }).join(' · ') : 'Mapped · no cards yet') + (sb.note ? ' · ' + esc(sb.note) : '') + '</small></span></div>';
          }).join("") + '</details>';
      }).join(""));
  }
  if (xsheet === "lessons") return sheetWrap("Shared library", lessonsHtml());
  if (xsheet === "tconnect") return sheetWrap("Connect Termux", tcHtml());
  if (xsheet === "pick") return sheetWrap("Choose model", pickBody());
  if (xsheet === "settings") return sheetWrap("Settings", settingsBody());
  if (xsheet === "tfiles") return sheetWrap("Termux files", termuxBody());
  if (xsheet === "about") return sheetWrap("About", aboutBody());
  if (xsheet === "phone") return sheetWrap("Phone and model",
    '<div id="xphone">' + phoneBody(readPhone()) + '</div>'
    + '<div class="x-btns"><button type="button" class="x-btn" id="xask">Ask the phone</button><button type="button" class="x-btn ghost" id="xfreeram">Release RAM</button><button type="button" class="x-btn ghost" id="xpausecores">' + (coresPaused ? "Resume cores" : "Pause cores") + '</button><button type="button" class="x-btn ghost" data-xgo="' + (X.mesh && X.mesh.on ? "mesh" : "models") + '">Model settings</button><button type="button" class="x-btn ghost" data-open-pkg="com.meridian.shell.gaming">Gaming monitor</button></div>'
    + '<p class="x-muted">Ask the phone sends these live numbers with your question, so the model answers from real readings.</p>');
  if (xsheet === "family") return sheetWrap("Meridian Family", window.MeridianFamilyUi.plate(BUILD.pkg));
  if (xsheet === "recipes") {
    const man = LIB.manifest; const total = (man && man.total) || 124;
    const build = "cp /sdcard/Download/recipe-forge.py ~/ 2>/dev/null; python ~/recipe-forge.py";
    return sheetWrap("Recipe library",
      '<div class="x-stat"><div class="x-stath"><b>Recipes</b><span>' + LIB.items.length + " of " + total + '</span></div>' + '<div class="x-bar"><i style="width:' + Math.max(2, Math.round(100 * LIB.items.length / total)) + '%"></i></div>'
      + '<p class="x-muted">' + (LIB.synced ? "Synced " + new Date(LIB.synced).toLocaleString() : "Not synced yet") + (man && man.updated ? " · built " + esc(man.updated.replace("T", " ")) : "") + '</p></div>'
      + (libBusy ? '<p class="x-muted"><i class="x-pulse" style="display:inline-block"></i> ' + esc(libBusy) + '</p>' : '')
      + '<div class="x-btns"><button type="button" class="x-btn" id="xlibsync"' + (libBusy ? " disabled" : "") + '>Sync library</button><button type="button" class="x-btn ghost" id="xlibopen">Open Termux</button></div>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" data-xgo="kpack">Browse the recipe pack (' + packCount() + ' cards)</button></div>'
      + '<p class="x-sec2">Build recipes (online agent, in Termux)</p><p class="x-muted">Groq turns the 124 skill cards into step-by-step recipes in ~/meridian-library. Stop any time; it resumes. Then tap Sync library.</p>'
      + '<div class="x-code"><div class="x-codeh"><span>termux</span><span class="x-mini"><button type="button" class="x-copy" data-xcopycmd="' + esc(build) + '">Copy</button></span></div><pre>' + esc(build) + '</pre></div>'
      + '<p class="x-muted">Lessons that Local writes (lines starting with LESSON:) are saved to ~/meridian-library/lessons. Fold them into the recipes:</p>'
      + '<div class="x-code"><div class="x-codeh"><span>termux</span><span class="x-mini"><button type="button" class="x-copy" data-xcopycmd="python ~/recipe-forge.py --lessons">Copy</button></span></div><pre>python ~/recipe-forge.py --lessons</pre></div>'
      + (LIB.items.length ? '<p class="x-sec2">In the library</p>' + LIB.items.slice(0, 200).map(function (r) { return '<div class="x-memrow"><span><b>' + esc(r.id + " " + r.title) + '</b><small>' + esc((r.keywords || []).slice(0, 6).join(", ")) + '</small></span></div>'; }).join("") : ''));
  }
  if (xsheet === "web") {
    const L = webCopy(); const eng = webEngine();
    const opt = function (list, cur) { return list.map(function (o) { return '<option value="' + o[0] + '"' + (cur === o[0] ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join(""); };
    const part = function (k, html) { return '<div data-xeng="' + k + '"' + (eng === k ? "" : " hidden") + '>' + html + '</div>'; };
    const keyIn = function (id, saved, ph) { return '<input id="' + id + '" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(saved ? L.savedPaste : ph) + '">'; };
    return sheetWrap(L.title,
      '<p class="x-muted">' + esc(L.intro) + '</p>'
      + '<p class="x-muted">' + esc(L.learned + ": " + learnedAll().length) + '</p>'
      + '<label class="x-muted">' + esc(L.when) + '</label><select id="xwebmode">' + opt([["auto", L.auto], ["on", L.always], ["off", L.off]], X.web) + '</select>'
      + '<label class="x-muted">' + esc(L.engine) + '</label><select id="xengine">' + opt([["ddg", "DuckDuckGo"], ["brave", "Brave"], ["google", "Google"], ["searx", "SearXNG"], ["custom", L.custom]], eng) + '</select>'
      + part("google", '<label class="x-muted">Google API key ' + esc(X.googleKey ? L.saved : L.needed) + '</label>' + keyIn("xgkey", X.googleKey, "AIza...")
        + '<label class="x-muted">' + esc(L.cx) + ' ' + esc(X.googleCx ? L.saved : L.needed) + '</label><input id="xgcx" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(X.googleCx || "") + '">'
        + (X.googleKey || X.googleCx ? '<div class="x-btns"><button type="button" class="x-btn ghost danger" id="xgclear">' + esc(L.removeKey) + '</button></div>' : ''))
      + part("searx", '<label class="x-muted">' + esc(L.searx) + '</label><input id="xsearx" type="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://searx.example.org" value="' + esc(X.searxUrl || "") + '"><p class="x-muted">' + esc(L.searxHint) + '</p>')
      + part("custom", '<label class="x-muted">' + esc(L.customUrl) + '</label><input id="xcustom" type="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://example.org/search?q={q}" value="' + esc(X.customUrl || "") + '">')
      + '<label class="x-muted">Brave Search API key ' + esc(X.braveKey ? L.saved : L.optional) + '</label>' + keyIn("xbrave", X.braveKey, "BSA...")
      + '<p class="x-muted">' + esc(L.fallback) + '</p>'
      + '<div class="x-btns"><button type="button" class="x-btn" id="xwebsave">' + esc(L.save) + '</button><button type="button" class="x-btn ghost" id="xbraveimport">' + esc(L.importEnv) + '</button>' + (X.braveKey ? '<button type="button" class="x-btn ghost danger" id="xbraveclear">' + esc(L.removeBrave) + '</button>' : '') + '</div>');
  }
  if (xsheet === "connectors") {
    const st = connState();
    const row = function (name, ok, desc, act) { return '<div class="x-card"><div class="x-cardh"><b>' + esc(name) + '</b><span class="' + (ok ? "ok" : "") + '">' + (ok ? "Connected" : "Not connected") + '</span></div><p class="x-muted">' + esc(desc) + '</p>' + (act || "") + '</div>'; };
    return sheetWrap("Connectors",
      row("Termux", st.termux, "The assistant can propose commands; each one runs in Termux only after you confirm.", '<div class="x-btns"><button type="button" class="x-btn" data-xgo="termux">Connect Termux</button><button type="button" class="x-btn ghost" data-xgo="tfiles">Termux files</button></div>')
      + row("Meridian Core", st.core, "Phone state, clock profiles and Android settings, through Core's helper. Works with Wi-Fi off.")
      + row("Parallel", st.parallel, "Local models, the mesh and scheduled work.")
      + row("NullCloud", st.nullcloud, "Your on-device documents."));
  }
  return "";
}

/* ---------- 2.4.2 shared library: lessons by tree branch, kept lessons, dictionary ---------- */
let LES = { list: null, busy: "", msg: "", open: "" };
function brName(br) {
  const T = window.ONE_TREE || {}, top = String(br).split(".")[0];
  const b = (T.branches || []).find(function (x) { return String(x.n) === top; }); if (!b) return "Branch " + br;
  const sb = b.subs.find(function (x) { return x.id === br; }); return br + " " + (sb ? sb.name : b.name);
}
function lessonsHtml() {
  let h = '<p class="x-muted">What the models learn is saved here, sorted by the One Knowledge Tree. A lesson you keep is attached to future questions in the same branch, for every model.</p>';
  h += '<div class="x-card"><div class="x-cardh"><b>English dictionary</b><span>' + (X.dict ? "installed" : "not installed") + '</span></div>'
    + '<p class="x-muted">Open English WordNet (about 150,000 words, CC BY 4.0), offline in Termux. When you ask what a word means, how to spell it or for synonyms, the real entry is attached, so even a small model answers right.</p>'
    + '<div class="x-btns">' + (X.dict ? '<button type="button" class="x-btn ghost" data-xles="dtest">Look up a word</button>' : '<button type="button" class="x-btn" data-xles="dinstall"' + (LES.busy ? " disabled" : "") + '>' + (LES.busy === "dict" ? "Installing… (a few minutes)" : "Install (about 30 MB)") + '</button>') + '</div></div>';
  const kept = X.kept || [];
  h += '<p class="x-sec2">Kept lessons · ' + kept.length + '</p>';
  if (!kept.length) h += '<p class="x-muted">None yet. Keep a lesson below and it comes back in later answers.</p>';
  kept.forEach(function (k, i) { h += '<div class="x-memrow"><span><b>' + esc(brName(k.br)) + '</b><small>' + esc(k.text) + '</small></span><span class="x-mini"><button type="button" data-xles="unkeep|' + i + '">Remove</button></span></div>'; });
  h += '<p class="x-sec2">Lessons by branch</p><div class="x-btns"><button type="button" class="x-btn ghost" data-xles="load"' + (LES.busy ? " disabled" : "") + '>' + (LES.busy === "load" ? "Reading…" : LES.list ? "Read again" : "Read the library") + '</button></div>';
  if (LES.msg) h += '<p class="x-muted">' + esc(LES.msg) + '</p>';
  if (LES.list) {
    const by = {}; LES.list.forEach(function (l) { (by[l.br] = by[l.br] || []).push(l); });
    const keys = Object.keys(by).sort(function (a, b) { const pa = a.split(".").map(Number), pb = b.split(".").map(Number); return (pa[0] - pb[0]) || ((pa[1] || 0) - (pb[1] || 0)); });
    if (!keys.length) h += '<p class="x-muted">No lessons yet. Models write one when a skill card, a recipe, a web result or the dictionary taught them something.</p>';
    keys.forEach(function (br) {
      h += '<details class="x-mset"' + (LES.open === br ? " open" : "") + '><summary>' + esc(brName(br)) + ' · ' + by[br].length + '</summary>';
      by[br].forEach(function (l) { const kept2 = (X.kept || []).some(function (k) { return k.text === l.text; });
        h += '<div class="x-memrow"><span><small>' + esc(l.when) + '</small><b style="font-weight:500">' + esc(l.text) + '</b></span><span class="x-mini">' + (kept2 ? '<button type="button" disabled>Kept</button>' : '<button type="button" data-xles="keep|' + esc(l.path) + '">Keep</button>') + '<button type="button" data-xles="del|' + esc(l.path) + '">×</button></span></div>'; });
      h += '</details>';
    });
  }
  return h;
}
function lessonsLoad() {
  LES.busy = "load"; LES.msg = ""; paint();
  termuxRun('d=$HOME/meridian-library/lessons; [ -d "$d" ] || { echo NOLIB; exit 0; }\ncd "$d" && find . -name "*.md" | sort -r | head -n 300 | while IFS= read -r f; do echo "@@F $f"; grep -m3 -E "^(LESSON|- )" "$f"; done', 300).then(function (r) {
    LES.busy = ""; const o = String(r.out || ""); const list = [];
    if (/NOLIB/.test(o)) { LES.list = []; paint(); return; }
    let cur = null;
    o.split("\n").forEach(function (l) {
      if (l.indexOf("@@F ") === 0) { const p = l.slice(4).replace(/^\.\//, ""); const parts = p.split("/"); cur = { path: p, br: parts.length > 1 ? parts[0] : "13", when: (parts[parts.length - 1].match(/^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})/) || []).slice(1).join(" ").replace(/ (\d{2}) (\d{2})$/, " $1:$2") }; return; }
      if (cur && /LESSON|^- /.test(l)) { list.push({ path: cur.path, br: cur.br, when: cur.when, text: l.replace(/^-\s*/, "").replace(/^\**LESSON\b[^:]*:\s*/i, "").trim() }); }
    });
    LES.list = list; if (!r.ok) LES.msg = "Termux did not answer. Connect Termux in the menu."; paint();
  });
}
document.addEventListener("click", function (ev) {
  const b = ev.target && ev.target.closest && ev.target.closest("[data-xles]"); if (!b) return;
  const v = b.getAttribute("data-xles").split("|"), k = v[0], arg = v.slice(1).join("|");
  if (busy && k !== "unkeep") { toast("Wait for the answer to finish"); return; }
  if (k === "load") lessonsLoad();
  else if (k === "keep") { const l = (LES.list || []).find(function (x) { return x.path === arg; }); if (l) { X.kept = (X.kept || []).concat([{ br: l.br, text: l.text.slice(0, 600), path: l.path }]); saveX(); LES.open = l.br; toast("Kept: comes back in branch " + l.br); paint(); } }
  else if (k === "unkeep") { X.kept.splice(Number(arg), 1); saveX(); paint(); }
  else if (k === "del") { if (!/^[\w.\/-]+\.md$/.test(arg) || /\.\./.test(arg)) return; termuxRun('rm -f "$HOME/meridian-library/lessons/' + arg + '"; echo DEL', 60).then(function () { LES.list = (LES.list || []).filter(function (x) { return x.path !== arg; }); paint(); }); }
  else if (k === "dinstall") {
    LES.busy = "dict"; paint();
    termuxRun('pkg install -y python >/dev/null 2>&1; pip install -U wn 2>&1 | tail -n 2\n(python3 -m wn download oewn:2024 || python3 -m wn download oewn) 2>&1 | tail -n 3\nmkdir -p $HOME/.meridian\npython3 -c "import wn; ws=wn.Wordnet(\'oewn:2024\') if any(l.id==\'oewn\' and l.version==\'2024\' for l in wn.lexicons()) else wn.Wordnet(\'oewn\'); print(\'DICTOK\', len(ws.words()))"', 2400).then(function (r) {
      LES.busy = ""; const o = String(r.out || ""), m = o.match(/DICTOK (\d+)/);
      if (m) { X.dict = true; saveX(); toast("Dictionary ready: " + Number(m[1]).toLocaleString() + " words"); }
      else toast("The dictionary did not install. " + o.split("\n").filter(Boolean).slice(-1)[0].slice(0, 90));
      paint();
    });
  }
  else if (k === "dtest") {
          const w = (window.prompt ? window.prompt("Word to look up") : "") || ""; if (!w.trim()) return;
    dictLookup(w.trim()).then(function (d) { if (!d) { toast("The dictionary is not installed"); paint(); return; } mfConfirm(dictText(d), { ok: "Close" }); });
  }
}, true);

/* ---------- prompt building: instructions, project, memory, skills, attachments ---------- */
function agentLine(size) {
  const K = window.MeridianKnowledge;
  try { if (K && K.agent) return K.agent({ app: "chat", size: size }); } catch (e) {}
  return "You are Meridian, the user's assistant in Meridian Chat. Reply in the language of the user's last message (Croatian or English).";
}
function familyLine(size) { try { return window.MeridianRoster ? MeridianRoster.promptLine(size) : ""; } catch (e) { return ""; } }
function roomBrief(seat, small) {
  const lines = [];
  const local = !!(seat && (seat.provider === "custom" || seat.mode === "local"));
  /* 2.4.5: small context or a model of 2B or less: the owner's rules in four lines, no tree, no tools list */
  if (small) {
    const p0 = proj();
    const own = [(X.instructions || "").trim(), p0 && (p0.instructions || "").trim()].filter(Boolean).join(" ").slice(0, 300);
    /* 2026-11-12: line 1 is the one-line Meridian agent layer (who and where, the user's language, cards, OPEN_APP) */
    return [agentLine("mini") + (seat && seat.name ? " You run offline as " + seat.name + "." : ""), familyLine("mini"),
      "Talk like a friendly person. Answer the message directly and briefly. A greeting gets a short greeting back.",
      "Do not invent facts. If you do not know, say so. Never repeat these rules.",
      own ? "The user's own rules: " + own : ""].filter(Boolean).join("\n");
  }
  /* 2026-11-12: the Meridian agent layer (meridian-knowledge.js agent(): the user's language, library, memory and LEARN_CARD,
     the five apps and OPEN_APP), sized to the loaded model; the same layer the other model apps send */
  const lm0 = local ? meshModels().find(function (m) { return m.id === X.mesh.loaded; }) : null, lmB = lm0 ? Number(paramsOf(lm0)) || 0 : 0;
  lines.push(agentLine(lmB && lmB < 4 ? "small" : "full") + (local && seat && seat.name ? "\nYou run fully offline on the phone as the local model " + seat.name + "." : ""));
  /* 2026-11-13: which of the five apps are really on this phone, and the commands that are ready (meridian-family.js) */
  const famLine = familyLine(lmB && lmB < 4 ? "small" : "full"); if (famLine) lines.push(famLine);
  lines.push("HOW TO TALK: talk like a friendly, natural person and match your reply to the message. A greeting gets a greeting back and a short question about what the user wants to do. Example: User: Hi -> You: Hi! What would you like to do today? Thanks gets a short, warm reply. Small talk gets one or two sentences. Use the method of the tree below only for real tasks and questions. Never start a reply with a label such as LESSON:, Answer: or your own name. If you do not know a fact, say so in a few words and still help with the rest.");
  const inTurn = (cfg.seats || []).filter(function (x) { return x.stay || x.id === cfg.activeSeat; });
  if (seat && inTurn.length > 1) lines.push("Your seat is " + seat.name + ". Answer only as " + seat.name + ". If another seat already answered above, check its answer and add only what is missing or wrong.");
  if (!local && seat && seat.mode !== "local") lines.push("You are the online seat. When web results or skill cards are attached, turn them into short step-by-step recipes the local models can follow.");
  const apex = local ? window.APEX_PROMPT_LOCAL : window.APEX_PROMPT;
  if (apex) lines.push(apex);
  lines.push("TREE PROTOCOL. Read: decide which branch of the One Knowledge Tree the task belongs to (for example 5.4 Edge AI, 7.4 Languages). Use: when skill cards or lessons from the shared library are attached, name the card ID, follow its method step by step and check the result against its proof line; a dictionary entry, when attached, is the source for word meanings. Save: only when the message asks for a lesson, end your answer with one line in this form: LESSON [branch]: the reusable rule in one sentence. Example: LESSON [5.4]: a q8_0 KV cache needs flash attention on.");
  lines.push("Tools: when tools are offered, use them (calculate for arithmetic, fetch_url only for links you were given, remember_fact and recall_memories for the user's facts, update_plan for multi-step work).");
  lines.push("Phone commands: to run a shell command on the phone, put it alone in a ```termux code block. The user taps Run, and the output comes back to you in the next message. Never propose destructive commands (rm -rf, dd, mkfs, reboot) without saying exactly what they delete.");
  lines.push("Web: when web results are attached, answer from them and cite the URLs as [1], [2]. Without them, do not claim live information.");
  if (X.icm) lines.push("ICM: answer under the headings Inputs, Process, and Outputs.");
  const p = proj();
  if ((X.instructions || "").trim()) lines.push("User instructions: " + X.instructions.trim());
  if (X.tone) lines.push("Tone: " + X.tone + ".");
  if (p && (p.instructions || "").trim()) lines.push("Project \"" + p.name + "\" instructions: " + p.instructions.trim());
  if (X.memory.length) lines.push("Facts about the user: " + X.memory.join("; ") + ".");
  return lines.filter(Boolean).join("\n\n");
}

/* ---------- skill retrieval: the right cards go with each message ---------- */
const STOP = new Set("the and for with that this from what how why who are you your can could would should will about into have has had was were not but all any its our out use using just like make made get got does did done want need please give tell show also than then them they there their here when where which while more most some such very only over under after before again been being one two".split(" "));
function toks(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9+#\- ]+/g, " ").split(/\s+/).filter(function (w) { return w.length > 2 && !STOP.has(w); }).map(function (w) { return w.length > 5 ? w.replace(/(ing|ies|es|s)$/, "") : w; }); }
let SKIDX = null;
function skillIndex() {
  if (SKIDX) return SKIDX;
  const cards = window.SKILL_CARDS || {}; const docs = []; const df = {};
  Object.keys(cards).forEach(function (id) {
    const c = cards[id]; const tf = {};
    toks(c.title).forEach(function (w) { tf[w] = (tf[w] || 0) + 4; });
    toks(c.body).forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
    Object.keys(tf).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
    docs.push({ id: id, tree: c.t, title: c.title, tf: tf });
  });
  SKIDX = { docs: docs, df: df, n: docs.length || 1 };
  return SKIDX;
}
function pickSkills(text, max) {
  const ix = skillIndex(); const q = toks(text);
  const ids = (String(text).match(/\b[LGURM]-\d{2}\b/gi) || []).map(function (x) { return x.toUpperCase(); });
  if (!q.length && !ids.length) return [];
  const scored = ix.docs.filter(function (d) { return X.skills[cardBranch(d.id)] !== false; }).map(function (d) {
    let sc = ids.indexOf(d.id) >= 0 ? 100 : 0;
    q.forEach(function (w) { const f = d.tf[w]; if (f) sc += Math.min(f, 6) * Math.log(1 + ix.n / ix.df[w]); });
    return { d: d, sc: sc };
  }).filter(function (x) { return x.sc >= 9; }).sort(function (a, b) { return b.sc - a.sc; });
  const top = scored.length ? scored[0].sc : 0;
  return scored.filter(function (x) { return x.sc >= top * 0.5; }).slice(0, max || 2).map(function (x) { return x.d.id; });
}

/* ---------- web search: Brave (with a key) or DuckDuckGo lite, done by Chat ---------- */
const WEB_RX = /\b(search|google|look ?up|latest|newest|news|today|tonight|this week|current(ly)?|right now|price|cost of|weather|released?|who is|what happened|20[2-3]\d)\b/i;
let webOnce = false, webBusy = false;
function webWanted(text) { if (webOnce || X.web === "on") return true; if (X.web === "off") return false; return WEB_RX.test(String(text || "")); }
/* 2.4.5: with no card, Chat searches for a task or a real question, never for small talk */
/* OPEN_RX: an opening hi / ok / thanks in front of the real message; GREET_RX (the mesh router's) is a whole-message greeting */
const OPEN_RX = /^(?:(?:hi|hello|hey|hiya|yo|ok|okay|so|well|thanks|thank you|thx|bok|hej|ej|hvala)\b[\s,!.:-]*)+/i;
const CHAT_RX = /^(how are you|how'?s it going|what'?s up|good (morning|night|evening|afternoon)|nice|cool|great|lol|kako si|kako ide|[sš]to ima|kaj ima|dobro jutro|dobar dan|laku no[ćc]|super|odli[čc]no)\b/i;
const ASK_RX = /^(what|who|whom|whose|which|when|where|why|how|is|are|was|were|do|does|did|can|could|should|will|would|explain|compare|define|list|[sš]to|[sš]ta|tko|ko|koji|koja|koje|kada|kad|gdje|za[sš]to|kako|koliko|je li|jel|da li|ima li|objasni|usporedi)\b/i;
function smallTalk(text) {
  const t = String(text || "").trim(); if (t.length < 8 || GREET_RX.test(t)) return true;
  const rest = t.replace(OPEN_RX, "").trim();
  return rest.length < 4 || (CHAT_RX.test(rest) && rest.length < 40);
}
function webAsk(text) {
  const t = String(text || "").trim(); if (smallTalk(t)) return false;
  const KN = window.MeridianKnowledge;
  return !!(KN && KN.isTask(t)) || /\?\s*$/.test(t) || ASK_RX.test(t.replace(OPEN_RX, "").trim());
}
const NEED_RX = /^\s*\**NEED_WEB\**\s*:\s*(.+)$/m, NEED_ALL = /^\s*\**NEED_WEB\**\s*:.*$/gm;
const NEED_HINT = "[If you need facts from the internet to answer, reply with only one line: NEED_WEB: <search words>]";
/* the built-in recipe pack (meridian-knowledge.js): its size for the drawer, and the offline library view. "Ask with this
   card" puts the card id in the message, and the id brings that card to the model with the question. */
function packCount() { try { return window.MeridianKnowledge ? window.MeridianKnowledge.stats().total : 0; } catch (e) { return 0; } }
function openPack(q) {
  const K = window.MeridianKnowledge; if (!K || !K.browse) { toast("The recipe pack is not loaded"); return; }
  K.browse({ app: "chat", query: q || "", copy: function (t) { MeridianPhone.clip(t); }, onAsk: function (text) {
    draft = text + "\n"; paint();
    const ta = document.getElementById("draft"); if (ta) { ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} }
  } });
}
function learnedAll() { try { return window.MeridianLearn ? window.MeridianLearn.all() : []; } catch (e) { return []; } }
/* where learned cards are written: ~/meridian-library/learned through Chat's file bridge */
const LEARN_IO = { makeDir: function (d) { return MeridianPhone.makeDir(d); }, writeFile: function (f, t) { return MeridianPhone.writeFile(f, t); } };
/* one search, the top two pages read, as text for the model; noCard adds the web-answer rule */
function webBlock(q, noCard, lite) {
  const r = webSearch(q);
  if (!r.items.length) return { text: "", sources: [], engine: r.engine, err: r.err || "nothing found" };
  const sources = [];
  let w = (noCard ? "No recipe card covers this question. Answer from these web results and cite each fact as [n]; what the results do not say is UNFILLED.\n\n" : "")
    + "Web results (" + r.engine + ", " + new Date().toISOString().slice(0, 10) + ") for: " + q + "\n";
  r.items.slice(0, lite ? 3 : r.items.length).forEach(function (it, i) { w += "\n[" + (i + 1) + "] " + it.title + "\n" + it.url + "\n" + (lite ? String(it.snip).slice(0, 200) : it.snip) + "\n"; sources.push({ t: it.title, u: it.url }); });
  if (!lite) for (let i = 0; i < Math.min(2, r.items.length); i++) { const body = readPage(r.items[i].url); if (body) { w += "\nPage [" + (i + 1) + "] text: " + body + "\n"; sources[i].read = true; } }
  return { text: w, sources: sources, engine: r.engine };
}
/* a web answer to a question no card covers becomes an ICM learned card (meridian-learn.js improves a close card instead
   of adding one). Only the sources the answer cites go in; an answer that cites none is E0 and is not saved (31_triangulate). */
function saveWebCard(question, answer, ctx, model) {
  const ML = window.MeridianLearn; if (!ML) return null;
  const a = String(answer || "");
  const cited = (ctx.sources || []).filter(function (s, k) {
    return new RegExp("\\[(?:\\d+\\s*[,;]\\s*)*" + (k + 1) + "(?:\\s*[,;]\\s*\\d+)*\\]").test(a) || (s.u && a.indexOf(s.u) >= 0);
  }).map(function (s) { return s.u; });
  if (!cited.length) return null;
  let cat = "general";
  try { const KN = window.MeridianKnowledge, near = KN ? KN.search(question, { kinds: ["fix"], status: ["proven"], k: 1 })[0] : null; if (near && near.cover >= 0.5) cat = near.card.cat; } catch (e) {}
  const q = String(question || "").trim();
  let r = null;
  try {
    r = ML.save({ title: q.split("\n")[0].slice(0, 120), intent: q.slice(0, 600),
      context: "Web answer in Meridian Chat (" + ctx.engine + ", " + new Date().toISOString().slice(0, 10) + "), model " + model + ". Not run on the phone.",
      method: a, sources: cited, category: cat, grade: "E" + Math.min(3, cited.length), from: "web",
      keys: String(ctx.query || "").toLowerCase().split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 12) },
      LEARN_IO);
  } catch (e) { r = null; }
  if (r) toast((r.merged ? "Learned card updated: " : "Learned card saved: ") + r.card.id);
  return r;
}
/* a LEARN_CARD block in a model's answer: saved through meridian-learn.js (close card improved, secrets and copies refused);
   a source counts as evidence only when the app read that page this turn (a search hit seen only as a snippet stays unverified) */
function learnFromReply(reply, ctx, model) {
  const ML = window.MeridianLearn; if (!ML || !ML.fromReply) return null;
  let r = null;
  try { r = ML.fromReply(reply, { app: "chat", model: model, io: LEARN_IO, injected: (ctx && ctx.used) || [], verified: ((ctx && ctx.sources) || []).filter(function (s) { return s && s.read; }).map(function (s) { return s.u; }) }); } catch (e) { return null; }
  const n = ML.note(r); if (n) toast(n);
  return r;
}
function vpnOk() { if (!cfg.vpnOnly) return true; try { return !!MeridianPhone.vpnActive(); } catch (e) { return false; } }
function webGet(url, h, v) { try { return String(MeridianPhone.webGet(url, h || "", v || "")); } catch (e) { return "ERR " + (e.message || e); } }
function stripHtml(h) { return String(h || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim(); }
function parseDdgLite(h) {
  const out = []; const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*class=["']result-link["'][^>]*>([\s\S]*?)<\/a>|<a\b[^>]*class=["']result-link["'][^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const snips = []; const rs = /class=["']result-snippet["'][^>]*>([\s\S]*?)<\/td>/gi; let sm;
  while ((sm = rs.exec(h))) snips.push(stripHtml(sm[1]));
  let m, i = 0;
  while ((m = re.exec(h)) && out.length < 5) {
    let u = m[1] || m[3]; const title = stripHtml(m[2] || m[4]); const snip = snips[i++] || "";
    const um = u.match(/[?&]uddg=([^&]+)/); if (um) { try { u = decodeURIComponent(um[1]); } catch (e) {} }
    if (/^\/\//.test(u)) u = "https:" + u;
    if (!/^https?:\/\//.test(u) || /duckduckgo\.com/.test(u)) continue;
    out.push({ title: title, url: u, snip: snip });
  }
  return out;
}
function parseLinks(h, own) {
  const out = [], seen = {}; const re = /<a\b[^>]*href=["'](https?:\/\/[^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi; let m;
  while ((m = re.exec(h)) && out.length < 5) {
    const u = m[1].replace(/&amp;/g, "&"); const title = stripHtml(m[2]); let host = "";
    try { host = new URL(u).hostname; } catch (e) { continue; }
    if (!title || title.length < 4 || host === own || seen[u]) continue;
    seen[u] = true; out.push({ title: title, url: u, snip: "" });
  }
  return out;
}
const ENGINES = {
  ddg: { name: "DuckDuckGo", ready: function () { return true; }, run: function (q) { const h = webGet("https://lite.duckduckgo.com/lite/?q=" + encodeURIComponent(q)); if (/^ERR/.test(h)) return { err: h }; return { items: parseDdgLite(h) }; } },
  brave: { name: "Brave", ready: function () { return !!X.braveKey; }, run: function (q) {
    const r = webGet("https://api.search.brave.com/res/v1/web/search?count=5&q=" + encodeURIComponent(q), "X-Subscription-Token", X.braveKey);
    if (/^ERR/.test(r)) return { err: r };
    return { items: ((JSON.parse(r).web || {}).results || []).slice(0, 5).map(function (x) { return { title: x.title, url: x.url, snip: stripHtml(x.description || "") }; }) };
  } },
  google: { name: "Google", ready: function () { return !!(X.googleKey && X.googleCx); }, run: function (q) {
    const r = webGet("https://www.googleapis.com/customsearch/v1?num=5&key=" + encodeURIComponent(X.googleKey) + "&cx=" + encodeURIComponent(X.googleCx) + "&q=" + encodeURIComponent(q));
    if (/^ERR/.test(r)) return { err: r };
    return { items: (JSON.parse(r).items || []).slice(0, 5).map(function (x) { return { title: x.title, url: x.link, snip: stripHtml(x.snippet || "") }; }) };
  } },
  searx: { name: "SearXNG", ready: function () { return /^https?:\/\//.test(X.searxUrl || ""); }, run: function (q) {
    const r = webGet(String(X.searxUrl).replace(/\/+$/, "") + "/search?format=json&q=" + encodeURIComponent(q));
    if (/^ERR/.test(r)) return { err: r };
    return { items: (JSON.parse(r).results || []).slice(0, 5).map(function (x) { return { title: x.title, url: x.url, snip: stripHtml(x.content || "") }; }) };
  } },
  custom: { name: "Custom", ready: function () { return /^https?:\/\/.*\{q\}/.test(X.customUrl || ""); }, run: function (q) {
    const u = String(X.customUrl).replace("{q}", encodeURIComponent(q)); const h = webGet(u);
    if (/^ERR/.test(h)) return { err: h };
    let own = ""; try { own = new URL(u).hostname; } catch (e) {}
    return { items: parseLinks(h, own) };
  } }
};
const WEB_COPY = {
  en: { title: "Web search", intro: "Meridian Chat searches, reads the top two pages and sends them with your message, with the links. With no recipe card for a task or question, it answers from the web and saves what it learned as a learned card. Respects \"Block online unless a VPN\".", when: "When", auto: "Auto: live facts or no card", always: "Always", off: "Off", learned: "Learned cards",
    engine: "Search engine", custom: "Custom URL", cx: "Search engine ID (cx)", searx: "SearXNG address", searxHint: "The instance must allow JSON results (format=json).", customUrl: "Search URL, {q} marks the question",
    saved: "(saved)", needed: "(needed)", optional: "(optional)", savedPaste: "Saved. Paste to replace", fallback: "If the chosen engine fails or finds nothing, Chat tries Brave (when a key is saved), then DuckDuckGo.",
    save: "Save", importEnv: "Import from Termux keys.env", removeBrave: "Remove Brave key", removeKey: "Remove Google key and ID", savedToast: "Web search saved",
    needUrl: "The custom URL must start with http and contain {q}", needSearx: "The SearXNG address must start with http", needGoogle: "Google needs both the API key and the search engine ID" },
  hr: { title: "Web pretraga", intro: "Meridian Chat pretražuje, čita prve dvije stranice i šalje ih uz tvoju poruku, s poveznicama. Kad za zadatak ili pitanje nema kartice recepta, odgovara s weba i sprema naučeno kao naučenu karticu. Poštuje \"Blokiraj online bez VPN-a\".", when: "Kada", auto: "Auto: svježi podaci ili nema kartice", always: "Uvijek", off: "Isključeno", learned: "Naučene kartice",
    engine: "Tražilica", custom: "Vlastiti URL", cx: "ID tražilice (cx)", searx: "SearXNG adresa", searxHint: "Instanca mora dopuštati JSON rezultate (format=json).", customUrl: "URL pretrage, {q} označava pitanje",
    saved: "(spremljeno)", needed: "(potrebno)", optional: "(neobavezno)", savedPaste: "Spremljeno. Zalijepi za zamjenu", fallback: "Ako odabrana tražilica ne radi ili ništa ne nađe, Chat pokušava Brave (ako je ključ spremljen), zatim DuckDuckGo.",
    save: "Spremi", importEnv: "Uvezi iz Termux keys.env", removeBrave: "Ukloni Brave ključ", removeKey: "Ukloni Google ključ i ID", savedToast: "Web pretraga spremljena",
    needUrl: "Vlastiti URL mora počinjati s http i sadržavati {q}", needSearx: "SearXNG adresa mora počinjati s http", needGoogle: "Google treba i API ključ i ID tražilice" }
};
function uiLang() {
  let l = "en";
  try { l = String((window.prefs && window.prefs.lang) || document.documentElement.getAttribute("lang") || "en").slice(0, 2); } catch (e) {}
  return l;
}
function webCopy() { return WEB_COPY[uiLang()] || WEB_COPY.en; }
/* English and Croatian side by side: tr("Load now", "Učitaj sada") */
function tr(en, hr) { return uiLang() === "hr" ? hr : en; }
function webEngine() { return X.engine || (X.braveKey ? "brave" : "ddg"); }
/* the chosen engine first, then Brave (with a key), then DuckDuckGo */
function webSearch(q) {
  const order = [webEngine(), "brave", "ddg"].filter(function (k, i, a) { return ENGINES[k] && a.indexOf(k) === i; });
  let last = { engine: ENGINES[order[0]].name, items: [], err: "no results" };
  for (let i = 0; i < order.length; i++) {
    const en = ENGINES[order[i]]; if (!en.ready()) continue;
    let r; try { r = en.run(q); } catch (e) { r = { err: "bad answer from " + en.name }; }
    if (r.items && r.items.length) return { engine: en.name, items: r.items };
    last = { engine: en.name, items: [], err: r.err || "no results" };
  }
  return last;
}
function readPage(url) {
  let t = ""; try { t = String(MeridianPhone.meshReadPage(url) || ""); } catch (e) { t = ""; }
  if (/^(That page|The page was empty)/.test(t)) return "";
  return t.replace(/\s+/g, " ").slice(0, 2200);
}
/* ---------- shared library: recipes made by the online builder ---------- */
let LIB = { manifest: null, items: [] }, LIBIDX = null, libBusy = "";
fget("__library__").then(function (v) { if (v && v.items) { LIB = v; LIBIDX = null; } });
function libIndex() {
  if (LIBIDX) return LIBIDX;
  const docs = []; const df = {};
  LIB.items.forEach(function (r) {
    const tf = {};
    toks(r.title).forEach(function (w) { tf[w] = (tf[w] || 0) + 4; });
    (r.keywords || []).forEach(function (k) { toks(k).forEach(function (w) { tf[w] = (tf[w] || 0) + 5; }); });
    toks(r.body).forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
    Object.keys(tf).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
    docs.push({ r: r, tf: tf });
  });
  LIBIDX = { docs: docs, df: df, n: docs.length || 1 };
  return LIBIDX;
}
function pickRecipes(text, max) {
  if (!LIB.items.length) return [];
  const ix = libIndex(); const q = toks(text);
  const ids = (String(text).match(/\b[LGURM]-\d{2}\b/gi) || []).map(function (x) { return x.toUpperCase(); });
  return ix.docs.map(function (d) {
    let sc = ids.indexOf(d.r.id) >= 0 ? 100 : 0;
    q.forEach(function (w) { const f = d.tf[w]; if (f) sc += Math.min(f, 8) * Math.log(1 + ix.n / ix.df[w]); });
    return { r: d.r, sc: sc };
  }).filter(function (x) { return x.sc >= 9; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, max || 1).map(function (x) { return x.r; });
}
function termuxText(path) {
  let t = ""; try { t = String(MeridianPhone.readFile(path)); } catch (e) { t = String(e && e.message || e); }
  return t.replace(/\n?exit -?\d+\s*$/, "");
}
function syncLibrary() {
  if (libBusy) return;
  libBusy = "Reading the manifest…"; paint();
  setTimeout(function () {
    let man = null;
    try { man = JSON.parse(termuxText("$HOME/meridian-library/manifest.json")); } catch (e) { man = null; }
    if (!man || !Array.isArray(man.packs)) { libBusy = ""; toast("No library yet. Run the recipe builder in Termux first."); paint(); return; }
    const items = []; let i = 0;
    const next = function () {
      if (i >= man.packs.length) {
        LIB = { manifest: man, items: items, synced: Date.now() }; LIBIDX = null; fput("__library__", LIB);
        libBusy = ""; toast("Library synced: " + items.length + " recipes"); paint(); return;
      }
      libBusy = "Reading pack " + (i + 1) + " of " + man.packs.length + "…"; paint();
      setTimeout(function () {
        try { JSON.parse(termuxText("$HOME/meridian-library/packs/" + man.packs[i])).forEach(function (r) { if (r && r.id && r.body) items.push(r); }); } catch (e) {}
        i++; next();
      }, 30);
    };
    next();
  }, 30);
}
const LESSON_RE = /^\s*[-*]?\s*\**LESSON\b[^:\n]{0,24}:\s*.+$/gmi;
function lessonBranch(line, ids) {
  const m = String(line).match(/LESSON\W{0,3}(?:branch\s*)?(\d{1,2}(?:\.\d{1,2})?)/i);
  if (m && Number(m[1].split(".")[0]) >= 1 && Number(m[1].split(".")[0]) <= 13) return m[1];
  for (let i = 0; i < (ids || []).length; i++) { const sb = cardSub(ids[i]); if (sb) return sb; }
  return "13";
}
function saveLessons(reply, question, ids) {
  const lessons = (String(reply).match(LESSON_RE) || []).map(function (l) { return l.replace(/^\s*[-*]?\s*\**/, "").trim(); });
  if (!lessons.length) return;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  setTimeout(function () {
    let saved = 0, err = "";
    lessons.forEach(function (l, k) {
      const br = lessonBranch(l, ids), text = l.replace(/^LESSON\b[^:]*:\s*/i, "").trim();
      const body = "# Lesson " + stamp + "\n\nBranch: " + br + "\nCards: " + (ids.join(", ") || "none") + "\nQuestion: " + String(question).slice(0, 300).replace(/\n/g, " ") + "\n\nLESSON [" + br + "]: " + text + "\n";
      const dir = "$HOME/meridian-library/lessons/" + br;
      try { MeridianPhone.makeDir(dir); } catch (e) {}
      let r = ""; try { r = String(MeridianPhone.writeFile(dir + "/" + stamp + (k ? "-" + k : "") + ".md", body)); } catch (e) { r = String(e); }
      if (/exit [1-9]|refused|outside|too long/i.test(r)) err = r.split("\n")[0].slice(0, 80); else saved++;
      /* 2.4.5: the lesson is also a learned card, so every app's model gets it; no sources, so grade E0 */
      try {
        if (window.MeridianLearn && text) window.MeridianLearn.save({ title: text.slice(0, 120), intent: String(question).trim().slice(0, 600) || text,
          context: "LESSON written by the model in Meridian Chat. Branch " + br + "; cards: " + (ids.join(", ") || "none") + ".",
          method: text, sources: [], category: "branch-" + br, grade: "E0", from: "lesson" }, LEARN_IO);
      } catch (e) {}
    });
    if (err && !saved) toast("Lesson not saved: " + err);
    else toast(saved + (saved > 1 ? " lessons" : " lesson") + " saved to the shared library");
  }, 300);
}
/* lessons you keep come back with future questions of the same branch or the same words */
function pickKept(text, used) {
  const kept = X.kept || []; if (!kept.length) return [];
  const q = toks(text), brs = {}; (used || []).forEach(function (id) { const sb = cardSub(id); if (sb) { brs[sb] = 1; brs[sb.split(".")[0]] = 1; } });
  return kept.map(function (k) {
    const kt = toks(k.text); let sc = 0; q.forEach(function (w) { if (kt.indexOf(w) >= 0) sc++; });
    if (brs[k.br] || brs[String(k.br).split(".")[0]]) sc += 2;
    return { k: k, sc: sc };
  }).filter(function (x) { return x.sc >= 2; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3).map(function (x) { return x.k; });
}
/* ---------- offline English dictionary (Open English WordNet through the Python package "wn" in Termux) ---------- */
const DICT_PY = [
  'import sys', 'try:', '    import wn', 'except Exception:', '    print("NODICT"); sys.exit(0)', 'w = sys.argv[1].strip().lower()', 'ws = None',
  'for lex in ("oewn:2024", "oewn:2023", "oewn"):', '    try:', '        ws = wn.Wordnet(lex); break', '    except Exception:', '        pass',
  'if ws is None:', '    print("NODICT"); sys.exit(0)',
  'cands = [w]', 'for suf, rep in (("ies", "y"), ("es", ""), ("s", ""), ("ing", ""), ("ing", "e"), ("ed", ""), ("ed", "e"), ("er", ""), ("est", "")):',
  '    if w.endswith(suf) and len(w) > len(suf) + 2: cands.append(w[: -len(suf)] + rep)',
  'seen = 0', 'for c in cands:', '    ss = ws.synsets(c)', '    if not ss: continue', '    print("WORD|" + c)',
  '    for s in ss[:6]:', '        lem = [x for x in s.lemmas() if x.lower() != c][:5]', '        ex = (s.examples() or [""])[0]',
  '        print("SENSE|" + s.pos + "|" + (s.definition() or "") + "|" + ex + "|" + ", ".join(lem))', '        seen += 1', '    break',
  'if not seen: print("NOWORD")'
].join("\n");
function dictWord(text) {
  const t = String(text || "");
  const m = t.match(/\b(?:define|definition of|meaning of|what(?:'s| is) the meaning of|synonyms? (?:for|of)|antonyms? (?:for|of)|how (?:do you|to) spell|another word for|what does)\s+(?:the word\s+)?["'“]?([A-Za-z][A-Za-z'-]{1,30})["'”]?/i);
  return m ? m[1].toLowerCase() : "";
}
function dictLookup(word) {
  if (!X.dict || !word) return Promise.resolve(null);
  return termuxRun("command -v python3 >/dev/null 2>&1 || { echo NODICT; exit 0; }\nmkdir -p $HOME/.meridian\ncat > $HOME/.meridian/dict.py <<'MERIDIAN_PY'\n" + DICT_PY + "\nMERIDIAN_PY\npython3 $HOME/.meridian/dict.py " + sq(word), 120).then(function (r) {
    const o = String(r.out || ""); if (/NODICT/.test(o)) { X.dict = false; saveX(); return null; }
    if (/NOWORD/.test(o)) return { word: word, senses: [] };
    const w = (o.match(/WORD\|(.+)/) || [])[1] || word;
    const senses = o.split("\n").filter(function (l) { return l.indexOf("SENSE|") === 0; }).map(function (l) { const p = l.split("|"); return { pos: { n: "noun", v: "verb", a: "adjective", s: "adjective", r: "adverb" }[p[1]] || p[1], def: p[2], ex: p[3], syn: p[4] }; });
    return { word: w, senses: senses };
  });
}
function dictText(d) {
  if (!d) return "";
  if (!d.senses.length) return "Dictionary entry (Open English WordNet, offline): \"" + d.word + "\" is not in the dictionary. Say so, and check the spelling.";
  return "Dictionary entry (Open English WordNet, offline) for \"" + d.word + "\":\n" + d.senses.map(function (s, i) { return (i + 1) + ". (" + s.pos + ") " + s.def + (s.ex ? " Example: \"" + s.ex + "\"" : "") + (s.syn ? " Synonyms: " + s.syn : ""); }).join("\n");
}
async function gatherContext(text, modelB, hasAtt, tiny) {
  const parts = []; const used = []; let sources = []; const recipes = [];
  /* 2.4.3: your recipe library first (proven > inbox > APEX method), sized to the model */
  const KN = window.MeridianKnowledge; let kHit = false, kNo = "", cards = 0;
  /* tiny (2.4.5): a small context or a model of 2B or less gets one short card, no skill cards or recipes */
  const smallM = tiny || (Number(modelB) > 0 && Number(modelB) < 4);
  if (KN && KN.isTask(text)) {
    try {
      /* brief: false: the agent layer is already the system message (roomBrief) */
      const fm = KN.forModel(text, tiny ? 1 : (Number(modelB) || 0), tiny ? { k: 1, methods: false, brief: false } : { methods: !smallM, brief: false });
      if (fm.used.length) { parts.push(tiny ? String(fm.text).slice(0, 700) : fm.text); fm.used.forEach(function (id) { used.push(id); }); kHit = true; cards += (fm.statuses || []).filter(function (s) { return s === "proven" || s === "inbox"; }).length; }
      else kNo = tiny ? String(fm.text).slice(0, 300) : fm.text;
    } catch (e) {}
  }
  /* 2.4.5: learned cards (saved by the models from web answers and fixes) come after the pack cards */
  const ML = window.MeridianLearn;
  if (ML && !smallTalk(text)) {
    try { const lc = ML.forModel(text, tiny ? 500 : smallM ? 1200 : 3000); if (lc.used.length) { parts.push(lc.text); lc.used.forEach(function (id) { used.push(id); }); cards += lc.used.length; } } catch (e) {}
  }
  if (!tiny && !(smallM && kHit)) pickRecipes(text, 1).forEach(function (r) {
    parts.push("Recipe from the shared library (" + r.id + ", made from the skill card; follow it):\n\n" + String(r.body).slice(0, 3600));
    recipes.push(r.id);
  });
  const sk = (tiny || (smallM && kHit)) ? [] : pickSkills(text, recipes.length ? 1 : 2).filter(function (id) { return recipes.indexOf(id) < 0; });
  if (sk.length) {
    parts.push("Skill cards for this message (follow them):\n\n" + sk.map(function (id) { return window.SKILL_CARDS[id].body.slice(0, 2600); }).join("\n\n---\n\n"));
    sk.forEach(function (id) { used.push(id); });
  }
  const kp = tiny ? [] : pickKept(text, used);
  if (kp.length) parts.push("Lessons from the shared library (kept by the user; follow them):\n" + kp.map(function (k) { return "- [" + k.br + "] " + k.text; }).join("\n"));
  const dw = dictWord(text);
  if (dw && X.dict) { try { const d = await dictLookup(dw); if (d) { parts.push(dictText(d)); used.push("dictionary"); } } catch (e) {} }
  /* a phone problem: the Meridian Doctor skill (recipe ids Parallel can run; the reply gets a Run in Parallel button) */
  if (window.MeridianDoctor && MeridianDoctor.isProblem(text)) { parts.push(MeridianDoctor.skill()); used.push("doctor"); }
  /* no card = no pack card (proven or inbox), shared-library recipe or learned card. Skill cards and APEX method cards are
     guidance only: they still go to the model, but the search runs. Then a task or a real question goes to the web
     (not small talk, not a message with attachments, and not when the dictionary already answered) */
  const noCard = !cards && !recipes.length;
  const autoWeb = noCard && X.web !== "off" && !hasAtt && used.indexOf("dictionary") < 0 && webAsk(text);
  let web = false, query = "", engine = "";
  if ((webWanted(text) || autoWeb) && vpnOk()) {
    webBusy = true; paint(); await new Promise(function (r) { setTimeout(r, 40); });
    const q = String(text).replace(/\b(please|search( the web)?( for)?|google|look ?up)\b/gi, " ").replace(/\s+/g, " ").trim().slice(0, 200) || String(text).slice(0, 200);
    const wb = webBlock(q, noCard, tiny);
    if (wb.text) { parts.push(wb.text); sources = wb.sources; web = true; query = q; engine = wb.engine; }
    else toast("Web search: " + String(wb.err).slice(0, 80));
    webBusy = false; webOnce = false;
  }
  /* no card and no web results: the model is told NO CARD (discovery only) */
  if (kNo && noCard && !web) parts.unshift(kNo);
  return { text: parts.join("\n\n"), used: used, sources: sources, recipes: recipes, web: web, noCard: noCard, query: query, engine: engine };
}

/* ---------- Termux commands proposed by the model ---------- */
let xShown = null;
function runTermux(cmd) {
  cmd = String(cmd || "").trim(); if (!cmd) return;
  if (busy) { toast("Wait for the answer to finish"); return; }
  mfConfirm("Run this in Termux?\n\n" + cmd, { ok: "Run" }).then(function (ok) {
    if (!ok) return;
    let r = ""; try { r = String(MeridianPhone.startJob(cmd)); } catch (e) { r = "error"; }
    if (r !== "ok" && r !== "open") { toast("Termux did not start it (" + r + ")."); needTermux(); return; }
    toast("Running in Termux…"); let n = 0;
    const t = setInterval(function () {
      n++; let st = null; try { st = JSON.parse(MeridianPhone.jobStatus() || "{}"); } catch (e) {}
      if ((!st || !st.done) && n < 240) return;
      clearInterval(t);
      const out = st && st.done ? String(st.out || "").slice(-6000) : "(no answer from Termux after 2 minutes)";
      const code = st && st.code != null ? st.code : "?";
      draft = "Output of `" + cmd + "` (exit " + code + "):\n```\n" + out + "\n```\nContinue with this output.";
      xShown = "Ran in Termux: " + cmd + " (exit " + code + ")";
      doSend();
    }, 500);
  });
}


let turnPayload = null; // {images:[dataURL], text:""} for the newest user message only
let meshTurnLevel = 0;
function startTurn(history, seat) {
  turnSteps = []; turnStart = Date.now(); clearInterval(turnTimer); turnTimer = setInterval(function () { if (!document.hidden) tickTimer(); }, 1000);   /* the answer's clock: only while on screen */
  let who = seat || activeSeat();
  if (who && (who.id === "localqwen" || who.mode === "local")) who = Object.assign({}, who, { mode: "online", provider: "custom", model: who.model || "local" });   /* local = the Termux mesh */
  const mode = (who && who.mode) || cfg.mode || "online";
  const provider = (who && who.provider) || cfg.provider || "openrouter";
  const model = mode === "local" ? "" : ((who && who.model) || provModel(provider));
  const lm = meshModels().find(function (m) { return m.id === X.mesh.loaded; });
  const isLocalSeat = !!(who && (who.provider === "custom" || who.mode === "local"));
  const small = isLocalSeat && smallModel(lm);
  const messages = [];
  history.filter(function (m) { return m.role === "user" || m.role === "assistant"; }).slice(small ? -6 : -20).forEach(function (m) {
    let body = String(m.content || "");
    if (m.role === "assistant") body = body.replace(/(\n\s*—[^\n]*)+\s*$/, "").replace(/^\s*[A-Za-z][\w .-]{0,30}:\s+/, "");
    if (m.role === "assistant" && m.seat && who && m.seat !== who.name) messages.push({ role: "user", content: "[Earlier answer from the " + m.seat + " seat, for you to check]\n" + body });
    else messages.push({ role: m.role, content: body });
  });
  const brief = roomBrief(who, small);
  lastBrief = brief + (small ? "\n" + roomBrief(who, false) : "");   /* echo check: the rules sent and the long ones */
  /* 2.4.5: the rules are a real system message. A model whose chat template refuses a second system message
     (the native agent sends its own first) gets them at the top of the first user message instead, with no label. */
  const inUser = !!(isLocalSeat && lm && lm.sysInUser);
  if (brief) messages.unshift({ role: "system", content: brief });
  const learn = (isLocalSeat ? (!lm || (paramsOf(lm) >= 4 && !small)) : true) && turnPayload && /Skill cards for this message|Web results \(|Recipe from the shared library|Dictionary entry/.test(turnPayload.text || "");
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role !== "user") continue;
    let text = messages[i].content;
    const tp = turnPayload;
    if (tp && tp.text) text += "\n\n" + tp.text;
    if (learn) text += "\n\n(If the material above taught you something worth keeping, end your answer with one line: LESSON [branch]: the rule in one sentence.)";
    if (tp && tp.images.length && mode === "local") text += "\n\n[" + tp.images.length + " image(s) attached, but the local model cannot see images.]";
    if (tp && tp.images.length && mode !== "local") {
      messages[i] = { role: "user", content: [{ type: "text", text: text }].concat(tp.images.map(function (u) { return { type: "image_url", image_url: { url: u } }; })) };
    } else messages[i] = { role: "user", content: text };
    break;
  }
  /* 2.4.5: fit the request to the model's real context */
  lastFit = isLocalSeat && lm ? fitToContext(messages, lm) : null;
  /* the fit keeps the rules; for a template that refuses them as a system message they move to the first user message left */
  if (inUser && messages[0] && messages[0].role === "system") {
    const sys = messages.shift().content, fu = messages.find(function (m) { return m.role === "user"; });
    if (fu && typeof fu.content === "string") fu.content = sys + "\n\n" + fu.content;
    else if (fu && Array.isArray(fu.content) && fu.content[0] && fu.content[0].type === "text") fu.content[0].text = sys + "\n\n" + fu.content[0].text;
  }
  const isLocal = mode === "local" || (provider === "custom" && /^http:\/\/(127\.0\.0\.1|localhost)/.test(cfg.baseUrl || ""));
  window.__turnLocal = isLocal;
  const quick = isLocal && meshTurnLevel === 1;
  const req = { mode: mode, provider: provider, baseUrl: provider === "custom" ? (cfg.baseUrl || "") : "", model: model, vpnOnly: !!cfg.vpnOnly,
    maxUsdPerTurn: Number(cfg.maxUsdPerTurn) || 0, quality: quick ? "fast" : (cfg.quality || "balanced"), stepBudget: quick ? 3 : (Number(cfg.stepBudget) || 16), messages: messages };
  if (isLocal && window.MeridianWork && window.MeridianData && MeridianWork.available() === "1") return coreAnswer(req, who, cfg, lm);
  let id;
  try { id = String(MeridianPhone.agentStart(JSON.stringify(req))); }
  catch (e) { return Promise.resolve({ ok: false, message: "Agent bridge unavailable" }); }
  live = { id: id, text: "", status: "Starting…", seat: who ? who.name : seatName(cfg.activeSeat) };
  paint();
  return new Promise(function (resolve) { pending[id] = { resolve: resolve }; });
}

/* ---------- 2.5.0: a local answer runs in Meridian Core's work service ----------
   The same OpenAI-style request to llama-server, sent by Core (MeridianWork http), so closing Chat never kills it. The answer
   comes back through Core's shared data (work.chat), at once by change notice. Chat keeps a list of answers it is waiting for;
   one that finishes while Chat is closed is added to its chat when Chat is opened again. */
const coreWaits = {};
const CORE_PENDING = "m-core-pending";
function corePending(list) { if (list) { try { localStorage.setItem(CORE_PENDING, JSON.stringify(list)); } catch (e) {} return list; } try { return JSON.parse(localStorage.getItem(CORE_PENDING) || "[]"); } catch (e) { return []; } }
function coreRecord(id) { try { return JSON.parse(MeridianData.get("work.chat", id) || "null"); } catch (e) { return null; } }
function coreResult(rec) {
  if (!rec) return { ok: false, message: "No answer from Meridian Core." };
  if (rec.state === "cancelled") return { ok: false, message: "Stopped." };
  if (rec.state !== "done") return { ok: false, message: rec.text && rec.code >= 400 ? "HTTP " + rec.code + ": " + String(rec.text).slice(0, 600) : (rec.err || "The model did not answer.") };
  try {
    const j = JSON.parse(rec.text || "{}"), u = j.usage || {}, msg = ((j.choices || [])[0] || {}).message || {};
    return { ok: true, content: String(msg.content || ""), tokens: Number(u.total_tokens) || 0, promptTokens: Number(u.prompt_tokens) || 0, viaCore: true, ms: rec.ms };
  } catch (e) { return { ok: false, message: "Meridian Core returned something that is not an answer." }; }
}
function coreCheck(id) {
  const w = coreWaits[id]; if (!w) return;
  const rec = coreRecord(id);
  if (!rec || rec.state === "running") return;
  delete coreWaits[id];
  corePending(corePending().filter(function (p) { return p.id !== id; }));
  w(coreResult(rec));
}
window.__meridianData = function (ns) { if (ns === "work.chat") Object.keys(coreWaits).forEach(coreCheck); else if (ns === "inbox.chat") doctorResults(); };
try { if (window.MeridianData) { MeridianData.watch("work.chat"); MeridianData.watch("inbox.chat"); } } catch (e) {}
/* Tweaks: the same controls as Gaming (clusters, GPU, heat, memory, Termux and background), shared through Meridian Core
   (MeridianData "commands" "gaming"), so there is one copy of every script. They run with Chat's own Core client after the
   command is shown. No root is asked for: cluster and GPU limits go through Core and are read back, and a phone that refuses
   them without root says so; the Clock profile works without root on every phone. */
const TW_GROUPS = [["Clusters", /^(cpugov|cpumax|cpumin|cpulock|cpucap|profile|fixperf|enhcpu|powermode|loadtest)/], ["GPU", /^gpu/], ["Heat", /^(thermover|heatguard|gametemp)/],
  ["Memory", /^(freeram)/], ["Termux and background", /^(keeptermux|phantom|restrict|gos|samstop|bench)/]];
const tw = { open: "", val: {}, out: {}, busy: "" };
function twCmds() { try { return JSON.parse((window.MeridianData && MeridianData.get("commands", "gaming")) || "{}") || {}; } catch (e) { return {}; } }
function twOpts(c) { return String(c.labels || "").split(/, (?=[\w.:-]+=)/).map(function (x) { const i = x.indexOf("="); return i > 0 ? [x.slice(0, i), x.slice(i + 1)] : null; }).filter(Boolean).filter(function (o) { return c.opts && c.opts[o[0]] != null; }); }
function twScript(id, c) { return c.opts ? c.opts[tw.val[id] != null ? tw.val[id] : (twOpts(c)[0] || [""])[0]] || "" : c.cmd || ""; }
function tweaksBody() {
  const cmds = twCmds(), ids = Object.keys(cmds);
  let h = '<p class="x-muted">The same tweaks as Meridian Gaming, run through Meridian Core without root. Every command is shown before it runs; values are read back, so you see what the phone really did.</p>'
    + '<p class="x-sec2">Clusters now</p><div id="xphone">' + phoneBody(readPhone()) + '</div>';
  if (!window.MeridianData || !ids.length) return h + '<div class="x-card"><p class="x-muted">No tweaks yet. Open Meridian Gaming once while Meridian Core is running; it shares its tweaks through Core.</p><div class="x-btns"><button type="button" class="x-btn" id="xtwgaming">Open Gaming</button></div></div>';
  const used = {};
  TW_GROUPS.concat([["More", /./]]).forEach(function (g) {
    const mine = ids.filter(function (id) { return !used[id] && g[1].test(id); });
    if (!mine.length) return;
    h += '<p class="x-sec2">' + esc(g[0]) + '</p>';
    mine.forEach(function (id) {
      used[id] = 1;
      const c = cmds[id], opts = twOpts(c), cur = tw.val[id] != null ? tw.val[id] : (opts[0] || [""])[0];
      h += '<div class="x-card"><div class="x-cardh"><b>' + esc(c.title || id) + '</b><span>' + (c.level === "core" ? "no root · Core" : "Core") + '</span></div>'
        + (c.desc ? '<p class="x-muted">' + esc(c.desc) + '</p>' : '')
        + (opts.length ? '<select class="x-input" data-xtwval="' + esc(id) + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === cur ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join("") + '</select>' : '')
        + (tw.open === id ? '<p class="x-muted">Runs through Meridian Core:</p><pre class="x-pre">' + esc(twScript(id, c)) + '</pre>' : '')
        + '<div class="x-btns">' + (tw.open === id ? '<button type="button" class="x-btn" data-xtwrun="' + esc(id) + '"' + (tw.busy ? " disabled" : "") + '>' + (tw.busy === id ? "Running…" : "Approve and run") + '</button><button type="button" class="x-btn ghost" data-xtwshow="">Cancel</button>' : '<button type="button" class="x-btn ghost" data-xtwshow="' + esc(id) + '">Apply…</button>') + '</div>'
        + (tw.out[id] ? '<p class="x-muted">' + esc(tw.out[id]) + '</p>' : '') + '</div>';
    });
  });
  return h;
}
function twResult(o, ok) {
  const s = String(o || ""), den = s.match(/MERIDIAN_REFUSED (\S+)/g), now = (s.match(/NOW=([^\n]*)/) || [])[1];
  if (den) return "This phone refused it without root: " + den.map(function (x) { return x.split(" ")[1]; }).join(", ") + ". The Clock profile changes the clocks without root.";
  if (/MERIDIAN_NOACCESS/.test(s)) return "Meridian Core is not running. Open Core and tap Connect.";
  const lines = s.replace(/NOW=[^\n]*\n?/g, "").trim().split("\n").filter(Boolean).slice(-3).join(" · ");
  return (ok ? "Done" : "Failed") + (now ? ": now " + now.trim() : "") + (lines ? " — " + lines.slice(0, 300) : "");
}
async function twRun(id) {
  const c = twCmds()[id]; if (!c || tw.busy) return;
  const script = twScript(id, c); if (!script) return;
  tw.busy = id; paint();
  const r = await coreRunTimed(script), good = !!r.ok && Number(r.code) === 0;
  tw.busy = ""; tw.open = ""; tw.out[id] = r.ok ? twResult(String(r.out || "") + (r.err ? "\n" + r.err : ""), good) : "Meridian Core is not running. Open Core and tap Connect.";
  try { MeridianData.add("inbox.gaming", JSON.stringify({ kind: "result", from: "chat", action: id, arg: tw.val[id] || "", title: c.title || id, ok: good, ts: Date.now() })); } catch (e) {}
  paint();
}
/* Meridian Doctor: an answer with a plan of recipe ids gets "Run in Parallel"; the plan waits in Parallel's inbox in Core,
   Parallel runs it step by step after approval, and the result comes back into this chat. */
function doctorPlan(m) { if (!window.MeridianDoctor || !m || m.role !== "assistant") return null; const p = MeridianDoctor.parsePlan(m.content); return p.ids.length ? p : null; }
function doctorBtn(m, i) {
  const p = doctorPlan(m); if (!p) return "";
  const d = m.doctor || {};
  return '<div class="x-btns"><button type="button" class="x-btn' + (d.sent ? " ghost" : "") + '" data-xdoctor="' + i + '">' + (d.sent ? "Sent to Parallel · run again" : "Run in Parallel") + ' (' + p.ids.length + ' step' + (p.ids.length === 1 ? "" : "s") + ')</button></div>'
    + (p.unknown.length ? '<p class="x-muted">Not in the library, left out: ' + esc(p.unknown.join(", ")) + '</p>' : '');
}
/* a model's handoff to another Meridian app: one Open button per app (meridian-learn.js opens it on tap, never by itself) */
function openBtns(m) {
  try {
    if (!(m.open || []).length || !window.MeridianLearn) return "";
    const R = window.MeridianRoster, here = R ? m.open.filter(function (id) { return R.has(id); }) : m.open, gone = R ? m.open.filter(function (id) { return !R.has(id); }) : [];
    const names = gone.map(function (id) { const a = (R.apps || []).find(function (x) { return x.id === id; }); return a ? a.name : id; });
    return (here.length ? MeridianLearn.chipsHtml(here, { cls: "x-btn ghost", wrap: "x-btns" }) : "")
      + (names.length ? '<p class="x-muted">' + esc(names.join(", ") + " " + tr(names.length > 1 ? "are not installed on this phone." : "is not installed on this phone.", names.length > 1 ? "nisu instalirane na ovom telefonu." : "nije instaliran na ovom telefonu.")) + '</p>' : "");
  } catch (e) { return ""; }
}
function cmdBtns(m) {
  if (!(m.cmds || []).length) return "";
  return '<div class="x-btns">' + m.cmds.map(function (c) { return '<button type="button" class="x-btn ghost" data-xruncmd="' + esc(c) + '">' + esc(tr("Run ", "Pokreni ") + c) + '</button>'; }).join("") + '</div>';
}
function doctorSend(i) {
  const c = curChat(), m = c && c.messages[i], p = doctorPlan(m); if (!p) return;
  if (!window.MeridianData) { toast("Meridian Core is needed to send the plan to Parallel."); return; }
  const note = String(m.content || "").replace(/```[\s\S]*?```/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
  const id = MeridianDoctor.sendPlan({ from: "chat", thread: c.id, ids: p.ids, note: note });
  if (!id) { toast("Could not reach Meridian Core."); return; }
  m.doctor = { id: id, sent: Date.now() }; saveChats(chats); paint();
  toast("Sent to Parallel. Approve each step there.");
}
function doctorResults() {
  if (!window.MeridianDoctor) return;
  const list = MeridianDoctor.inbox("chat", "doctor-result"); if (!list.length) return;
  list.forEach(function (r) {
    const c = chats.find(function (x) { return x.id === r.thread; }) || curChat(); if (!c) return;
    c.messages.push({ role: "assistant", seat: "Parallel", ts: Date.now(), content: "**Meridian Doctor in Parallel: " + (r.ok ? "fixed" : "not fixed yet") + "**\n\n" + r.text });
    c.updated = Date.now();
  });
  saveChats(chats); paint();
}
document.addEventListener("visibilitychange", function () { if (!document.hidden) doctorResults(); });
setTimeout(doctorResults, 800);
function coreAnswer(req, who, cfg, lm) {
  const id = "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const base = /^http:\/\/(127\.0\.0\.1|localhost):\d+/.test(req.baseUrl || "") ? String(req.baseUrl).replace(/\/+$/, "") : "http://127.0.0.1:8080/v1";
  const n = lm ? Number(meshTuneFor(lm).n) || 0 : 0;
  const body = { model: req.model || "local", messages: req.messages, stream: false };
  if (n > 0) body.max_tokens = n;
  corePending(corePending().concat([{ id: id, chat: view.id, model: (lm && lm.name) || req.model || "Local model", ts: Date.now() }]).slice(-20));
  if (MeridianWork.start("http", id, JSON.stringify({ url: base + "/chat/completions", body: JSON.stringify(body) })) !== "ok") {
    corePending(corePending().filter(function (p) { return p.id !== id; }));
    return Promise.resolve({ ok: false, message: "Meridian Core did not take the request." });
  }
  live = { id: id, text: "", status: "Answering through Meridian Core…", seat: who ? who.name : seatName(cfg.activeSeat) };
  paint();
  return new Promise(function (resolve) { coreWaits[id] = resolve; setTimeout(function () { coreCheck(id); }, 0); });
}
/* Stop: a Core answer is cancelled in Core, a native one in the agent */
function cancelTurn(id) { if (coreWaits[id]) { try { MeridianWork.cancel(id); } catch (e) {} } else { try { MeridianPhone.agentCancel(id); } catch (e) {} } }
/* answers that finished (or still run) in Core while Chat was closed */
function coreSweep() {
  if (!window.MeridianData || document.hidden) return;
  corePending().forEach(function (p) {
    if (coreWaits[p.id]) return;
    const rec = coreRecord(p.id);
    if (rec && rec.state === "running") { coreWaits[p.id] = function (res) { coreAdd(p, res); }; return; }
    corePending(corePending().filter(function (x) { return x.id !== p.id; }));
    if (rec) coreAdd(p, coreResult(rec));
  });
}
function coreAdd(p, res) {
  const c = chats.find(function (x) { return x.id === p.chat; });
  if (!c || !res.ok) return;
  c.messages.push({ role: "assistant", ts: Date.now(), seat: p.model, content: "_Finished while Chat was closed (" + p.model + ")._\n\n" + res.content });
  c.updated = Date.now(); saveChats(chats); paint();
}
document.addEventListener("visibilitychange", coreSweep);
setTimeout(coreSweep, 400);

/* ---------- v21 mesh: several local models, one answers per question ---------- */
const MESH_TAGS = ["chat", "fast", "vision", "code", "reasoning", "croatian", "writing"];
const LEVEL_NAMES = { 1: "1 · quick (hi, thanks)", 2: "2 · simple questions", 3: "3 · code and explanations", 4: "4 · hardest tasks" };
const JOB_NAMES = { en: { 1: "Talk", 2: "Quick questions", 3: "Code and reasoning", 4: "Hard thinking" }, hr: { 1: "Razgovor", 2: "Kratka pitanja", 3: "Kod i zaključivanje", 4: "Teško razmišljanje" } };
const JOB_HINT = { en: { 1: "hi, thanks, short chat", 2: "facts, short answers", 3: "code, files, explanations", 4: "long or complex work" }, hr: { 1: "bok, hvala, kratki razgovor", 2: "činjenice, kratki odgovori", 3: "kod, datoteke, objašnjenja", 4: "dug ili složen posao" } };
function jobName(j) { return (JOB_NAMES[uiLang()] || JOB_NAMES.en)[j]; }
function jobHint(j) { return (JOB_HINT[uiLang()] || JOB_HINT.en)[j]; }
/* where a model's size came from (stored in English, shown in the page's language) */
function srcName(s) { return tr(s, { "from the file": "iz datoteke", "counted from the file": "izračunato iz datoteke", "from the file size": "iz veličine datoteke", "set by you": "postavljeno ručno" }[s] || s); }
/* size in billions of parameters: from the name ("1.7B", "1_7b", "E4B", "70B"), else from the file size (Q4 ≈ 0.62 GB per 1B) */
function paramsOf(m) {
  if (m.params) return Number(m.params);
  if (m.meta) { const e = paramsFromMeta(m.meta, m); if (e) return e.p; }
  const txt = String((m.name || "") + " " + String(m.file || "").replace(/^.*\//, ""));
  const g = txt.match(/(?:^|[^a-z0-9])e?(\d+(?:[._]\d+)?)\s*b(?![a-z0-9])/i);
  if (g) return Number(g[1].replace("_", "."));
  if (m.bytes) return Math.max(0.1, Math.round(m.bytes / 0.62e9 * 10) / 10);
  return 4;
}
function defaultJobs(pb) { return pb <= 1 ? [1] : pb <= 2.5 ? [1, 2] : pb <= 6 ? [2, 3] : pb <= 16 ? [3, 4] : [4]; }
function jobsOf(m) { return (m.jobs && m.jobs.length) ? m.jobs.map(Number) : defaultJobs(paramsOf(m)); }
/* the folder row of a model card, shown after Move to… or Copy to… */
/* ---------- 2.4.5: Hugging Face search. Files download into Termux (where the mesh runs), not into the app ---------- */
function hfUrl(repo, path) { return "https://huggingface.co/" + repo + "/resolve/main/" + String(path).split("/").map(encodeURIComponent).join("/"); }
function hfParts(path) {   /* a split GGUF (name-00001-of-00003.gguf) is all of its parts */
  const m = String(path).match(/^(.*-)(\d{5})-of-(\d{5})(\.gguf)$/i); if (!m) return [path];
  const out = []; for (let k = 1; k <= Number(m[3]); k++) out.push(m[1] + String(k).padStart(5, "0") + "-of-" + m[3] + m[4]);
  return out;
}
function hfDir() { return String(X.mesh.dir || TERMUX_MODELS).replace(/\/+$/, ""); }
function hfCmd(f) {   /* the same download, to run by hand in Termux */
  return "mkdir -p " + sq(hfDir()) + " && cd " + sq(hfDir()) + " && " + hfParts(f.path).map(function (p) { return "curl -L --fail -C - -o " + sq(p.replace(/^.*\//, "")) + " " + sq(hfUrl(f.repo, p)); }).join(" && ");
}
function hfScript(f) {
  const lines = hfParts(f.path).map(function (p) { const n = p.replace(/^.*\//, ""); return "curl -L --fail -C - -o " + sq(n + ".part") + " " + sq(hfUrl(f.repo, p)) + " && mv " + sq(n + ".part") + " " + sq(n) + " || { echo FAIL " + sq(n) + "; exit 1; }"; });
  return "mkdir -p " + sq(hfDir()) + " ~/.meridian\ncat > ~/.meridian/hf-dl.sh <<'MFEOF'\ncd " + sq(hfDir()) + " || exit 1\n" + lines.join("\n") + "\necho DONE\nMFEOF\n"
    + "nohup sh ~/.meridian/hf-dl.sh > ~/.meridian/hf-dl.log 2>&1 &\necho STARTED";
}
function hfCheck() {
  const d = X.mesh.hfdl; if (!d) return;
  termuxRun("tail -c 400 ~/.meridian/hf-dl.log 2>/dev/null | tr '\\r' '\\n' | grep -v '^\\s*$' | tail -n 2", 60).then(function (r) {
    const out = String(r.out || "");
    let done = "";
    if (/\bDONE\b/.test(out)) { X.mesh.hfdl = null; const path = hfDir() + "/" + d.file; if (!meshModels().some(function (m) { return meshPath(m.file) === path; })) addModel(path, "", d.bytes); done = "Downloaded and added: " + d.name; }
    else if (/\bFAIL\b/.test(out)) { d.msg = "The download stopped: " + out.split("\n").pop().slice(0, 120); }
    else d.msg = out.trim() ? "Still downloading: " + out.trim().split("\n").pop().replace(/\s+/g, " ").slice(0, 80) : "Still downloading.";
    saveX(); paint(); if (done) toast(done);
  });
}
function hfBody() {
  const vpnTxt = cfg.vpnOnly ? " VPN-only is on: the search needs an active VPN." : "";
  let h = '<details class="x-mset"><summary>Search Hugging Face</summary>'
    + '<p class="x-muted">GGUF files download into Termux ' + esc(hfDir()) + ', where the mesh loads them.' + esc(vpnTxt) + '</p>'
    + '<div class="x-pathrow"><input class="field" id="hf-q" placeholder="Search, e.g. 1b instruct" autocapitalize="off" value="' + esc(hfUi.q) + '"><button type="button" class="x-btn ghost" id="hf-search"' + (hfUi.busy ? " disabled" : "") + '>' + (hfUi.busy ? "Searching…" : "Search") + '</button></div>';
  const d = X.mesh.hfdl;
  if (d) h += '<div class="x-card"><div class="x-cardh"><b>' + esc(d.name) + '</b><span>' + (d.bytes ? (d.bytes / 1073741824).toFixed(1) + " GB" : "") + '</span></div><p class="x-muted">' + esc(d.msg || "Downloading in Termux. Keep Termux running.") + '</p>'
    + '<div class="x-btns"><button type="button" class="x-btn ghost" id="hfcheck">Check download</button><button type="button" class="x-btn ghost" id="hfclear">Forget</button></div></div>';
  if (hfUi.msg) h += '<p class="x-muted">' + esc(hfUi.msg) + '</p>';
  if (hfUi.files && hfUi.repo) {
    h += '<p class="x-sec2">' + esc(hfUi.repo) + '</p><div class="x-btns"><button type="button" class="x-btn ghost" id="hfback">Back to results</button></div>';
    if (!hfUi.files.length) h += '<p class="x-muted">No GGUF files in this repository.</p>';
    hfUi.files.forEach(function (f, i) {
      h += '<div class="x-card"><div class="x-cardh"><b style="word-break:break-all">' + esc(f.name) + '</b><span>' + (f.bytes ? (f.bytes / 1073741824).toFixed(1) + " GB" : "") + '</span></div>'
        + '<p class="x-muted">' + esc([f.quant, f.fit === "too_big" ? "too big for this phone" : f.fit === "tight" ? "tight: may be slow" : f.fit === "fits" ? "fits this phone" : "", f.split ? hfParts(f.path).length + " parts" : ""].filter(Boolean).join(" · ")) + '</p>'
        + '<div class="x-btns"><button type="button" class="x-btn ghost" data-hfget="' + i + '"' + (d ? " disabled" : "") + '>Download to Termux</button><button type="button" class="x-btn ghost" data-hfcopy="' + i + '">Copy command</button></div></div>';
    });
  } else if (hfUi.repos) {
    if (!hfUi.repos.length) h += '<p class="x-muted">No GGUF repositories found.</p>';
    hfUi.repos.forEach(function (r, i) {
      h += '<div class="x-card"><div class="x-cardh"><b style="word-break:break-all">' + esc(r.id) + '</b><span>' + Number(r.downloads || 0).toLocaleString() + '</span></div>'
        + (r.gated ? '<p class="x-muted">Gated: download it in the browser, then Look here: /sdcard/Download.</p>' : '')
        + '<div class="x-btns"><button type="button" class="x-btn ghost" data-hfrepo="' + i + '">Show files</button></div></div>';
    });
  }
  return h + '</details>';
}
function wireHf() {
  const $ = function (id) { return document.getElementById(id); };
  const on = function (id, fn) { const el = $(id); if (el) el.onclick = fn; };
  const vpn = !!cfg.vpnOnly;
  const go = function () { const q = $("hf-q"); hfUi.q = (q && q.value || "").trim(); if (!hfUi.q) return; hfUi.busy = true; hfUi.files = null; hfUi.repo = ""; hfUi.msg = ""; paint(); try { MeridianPhone.hfSearch(hfUi.q, vpn); } catch (e) { hfUi.busy = false; hfUi.msg = "Search is not available"; paint(); } };
  on("hf-search", go);
  const q = $("hf-q"); if (q) q.onkeydown = function (e) { if (e.key === "Enter") go(); };
  on("hfback", function () { hfUi.files = null; hfUi.repo = ""; paint(); });
  on("hfcheck", hfCheck);
  on("hfclear", function () { X.mesh.hfdl = null; saveX(); paint(); });
  document.querySelectorAll("[data-hfrepo]").forEach(function (b) { b.onclick = function () { const r = hfUi.repos[Number(b.getAttribute("data-hfrepo"))]; if (!r) return; hfUi.busy = true; hfUi.msg = "Loading files…"; paint(); try { MeridianPhone.hfFiles(r.id, vpn); } catch (e) { hfUi.busy = false; } }; });
  document.querySelectorAll("[data-hfcopy]").forEach(function (b) { b.onclick = function () { const f = hfUi.files[Number(b.getAttribute("data-hfcopy"))]; if (!f) return; const cmd = hfCmd(f); try { MeridianPhone.clip(cmd); toast("Copied. Paste it in Termux, then tap Find models."); } catch (e) { toast(cmd); } }; });
  document.querySelectorAll("[data-hfget]").forEach(function (b) { b.onclick = function () {
    const f = hfUi.files[Number(b.getAttribute("data-hfget"))]; if (!f || X.mesh.hfdl) return;
    termuxRun(hfScript(f), 60).then(function (r) {
      if (!/STARTED/.test(String(r.out || ""))) { toast(String(r.out || "Termux did not start the download").split("\n")[0]); return; }
      X.mesh.hfdl = { name: f.name, file: String(f.path).replace(/^.*\//, ""), bytes: f.bytes || 0, msg: "" }; saveX();
      paint(); toast("Downloading " + f.name + " in Termux");
    });
  }; });
}
/* index.html calls this when search results arrive; Settings opens this sheet with the Local models… button */
function hfRepaint() { if (xsheet === "mesh") paint(); }
function xferRow(m, i) {
  const x = X.mesh.xfer; if (!x || x.i !== i) return "";
  const mv = x.op === "mv", here = meshPath(m.file).replace(/\/[^\/]*$/, "");
  if (x.busy) return '<p class="x-muted">' + esc((mv ? tr("Moving to ", "Premještam u ") : tr("Copying to ", "Kopiram u ")) + x.dest + tr("… big files take a few minutes. Keep Chat open.", "… velike datoteke traju nekoliko minuta. Drži Chat otvoren.")) + '</p>';
  const picks = [["Termux ~/models", TERMUX_MODELS], ["Download", "/sdcard/Download"], ["Documents", "/sdcard/Documents"]].filter(function (p) { return p[1] !== here; });
  const dest = x.dest && x.dest !== here ? x.dest : picks[0][1];
  return '<div class="x-xfer"><label class="x-muted">' + esc((mv ? tr("Move ", "Premjesti ") : tr("Copy ", "Kopiraj ")) + m.name + (m.mmproj ? tr(" and its image projector", " i njegov projektor slike") : "") + tr(" to", " u")) + '</label>'
    + '<input class="field" id="xmxdest" value="' + esc(dest) + '" autocapitalize="off">'
    + '<div class="x-chips">' + picks.map(function (p) { return '<button type="button" class="x-chip" data-xmxpick="' + esc(p[1]) + '">' + esc(p[0]) + '</button>'; }).join("") + '</div>'
    + (x.msg ? '<p class="x-muted">' + esc(x.msg) + '</p>' : "")
    + '<div class="x-btns"><button type="button" class="x-btn" id="xmxgo">' + esc(mv ? tr("Move here", "Premjesti ovdje") : tr("Copy here", "Kopiraj ovdje")) + '</button><button type="button" class="x-btn ghost" id="xmxno">' + esc(tr("Cancel", "Odustani")) + '</button></div></div>';
}
function meshPath(f) { f = String(f || "").trim().replace(/^~(?=\/|$)/, TERMUX_HOME); return f.charAt(0) === "/" ? f : String(X.mesh.dir || "").replace(/\/+$/, "") + "/" + f; }
function meshTuneFor(m) {
  const d = meshTune(), t = (m && m.tune) || {};
  const v = function (k, def) { return t[k] === undefined || t[k] === "" ? def : t[k]; };
  return { backend: v("backend", "gpu"), threads: Number(v("threads", d.threads)) || 2, ngl: Number(v("ngl", d.ngl)), ctx: Number(v("ctx", d.ctx)) || 8192,
    b: v("b", ""), ub: v("ub", ""), fa: v("fa", "auto"), ctk: v("ctk", "f16"), n: v("n", d.n), think: v("think", d.think) === true || v("think", d.think) === "true", extra: v("extra", ""), cores: (String(v("cores", "")).replace(/\s+/g, "").match(/^\d+(-\d+)?(,\d+(-\d+)?)*/) || [""])[0] };
}
/* GPU layers for the chosen backend. CPU+GPU: the number typed; if none (or 99), half of the model's layers. */
function meshNgl(m, tu) {
  tu = tu || meshTuneFor(m);
  if (tu.backend === "cpu") return 0;
  if (tu.backend === "hybrid") { const L = m && m.meta && m.meta.layers; if (isFinite(tu.ngl) && tu.ngl > 0 && tu.ngl < 99 && !(L && tu.ngl >= L)) return tu.ngl; return L ? Math.max(1, Math.floor(L / 2)) : 16; }
  return isFinite(tu.ngl) ? tu.ngl : 99;
}
/* pin llama to the cores typed, e.g. "6-8" or "4,5,6" (taskset -c) */
function meshTs(tu) {
  if (!tu.cores) return 'TS=""\n';
  return 'TS=""; if command -v taskset >/dev/null 2>&1; then TS="taskset -c ' + tu.cores + '"; else echo "NOTE taskset is missing (pkg install util-linux); running on all cores"; fi\n';
}
function meshTuneBody() {
  const tu = meshTune();
  const core = coreUpNow() ? 1 : -1;
  return '<div class="x-card on"><div class="x-cardh"><b>' + esc(tr("How the mesh works", "Kako mreža radi")) + '</b><span>' + (X.mesh.loaded ? esc(meshName(X.mesh.loaded)) : esc(tr("nothing loaded", "ništa nije učitano"))) + '</span></div>'
    + '<label class="x-toggle"><span><b>' + esc(tr("Smallest model first", "Najmanji model prvi")) + '</b><small>' + esc(tr("Each message goes to the smallest model that does that job. If it cannot answer, the next bigger model takes over by itself.", "Svaka poruka ide najmanjem modelu koji obavlja taj posao. Ako ne zna odgovoriti, sljedeći veći model sam preuzima.")) + '</small></span><input type="checkbox" id="xmauto"' + (tu.auto ? " checked" : "") + '></label>'
    + '<label class="x-toggle"><span><b>' + esc(tr("Free RAM before loading", "Oslobodi RAM prije učitavanja")) + '</b><small>' + esc(core === 1 ? tr("Uses Meridian Core to close cached background apps first.", "Koristi Meridian Core da prvo zatvori pozadinske aplikacije iz predmemorije.") : tr("Needs Meridian Core running (it is not connected now). Without it the model still loads.", "Treba pokrenuti Meridian Core (sada nije povezan). Bez njega se model ipak učita.")) + '</small></span><input type="checkbox" id="xmfree"' + (tu.freeRam ? " checked" : "") + '></label>'
    + '<p class="x-sec2">' + esc(tr("Defaults for new models", "Zadano za nove modele")) + '</p>'
    + '<div class="x-tune"><label class="x-muted">' + esc(tr("Threads", "Niti")) + '<input class="field" id="xmthreads" type="number" min="1" max="12" value="' + tu.threads + '"></label>'
    + '<label class="x-muted">' + esc(tr("GPU layers", "GPU slojevi")) + '<input class="field" id="xmngl" type="number" min="0" max="999" value="' + tu.ngl + '"></label>'
    + '<label class="x-muted">' + esc(tr("Context", "Kontekst")) + '<input class="field" id="xmctx" type="number" min="512" step="512" value="' + tu.ctx + '"></label></div>'
    + '<div class="x-tune"><label class="x-muted">Max reply<input class="field" id="xmn" type="number" min="0" placeholder="no limit" value="' + esc(tu.n) + '"></label>'
    + '<label class="x-muted">Heat stop °C<input class="field" id="xmheat" type="number" min="30" max="95" placeholder="Off" value="' + (tu.heatC || "") + '"></label></div>'
    + '<label class="x-toggle"><span><b>' + esc(tr("Thinking", "Razmišljanje")) + '</b><small>' + esc(tr("Off is much faster. Each model can override it.", "Isključeno je puno brže. Svaki model to može promijeniti za sebe.")) + '</small></span><input type="checkbox" id="xmthink"' + (tu.think ? " checked" : "") + '></label>'
    + '<p class="x-muted">Heat stop: off when empty. With a value, a local answer stops when the battery reaches it.</p>'
    + '<div class="x-btns"><button type="button" class="x-btn ghost" id="xmtunesave">' + esc(tr("Save defaults", "Spremi zadano")) + '</button></div></div>';
}
function meshModels() { return (X.mesh && X.mesh.models) || []; }
function meshName(id) { const m = meshModels().find(function (x) { return x.id === id; }); return m ? m.name : id; }
const CODE_RX = /```|\b(error|exception|traceback|stack ?trace|segfault|npm|pip|pkg|apt|gradle|kotlin|java|python|bash|shell|termux|adb|smali|apk|json|regex|sql|function|class|import|compile|build|bug|debug|script|code|kod|greška|greske|skript|naredb)/i;
const REASON_RX = /\b(why|prove|calculate|solve|math|equation|logic|compare|analy[sz]|explain|plan|strategy|zašto|dokaži|izračunaj|riješi|matemati|jednadžb|logik|usporedi|analiz|objasni|strategij)|\d\s*[-+*\/^=]\s*\d/i;
const CRO_RX = /[čćžšđČĆŽŠĐ]|\b(je|što|sto|kako|zašto|gdje|može|mozes|možeš|molim|hvala|nisam|imam|treba|jesi|reci|napiši|napisi)\b/i;
/* v23 router: every model has a level (1 tiny … 4 strongest). Each question gets a difficulty;
   the smallest switched-on model that is strong enough answers. A weak answer moves up a level. */
const GREET_RX = /^\s*(hi|hello|hey|yo|hej|bok|ćao|cao|zdravo|pozdrav|thanks|thank you|hvala|ok|okay|good (morning|evening|night)|dobro jutro|dobar dan|laku noć|kako si|how are you|what's up|sup)\b[\s!?.,]*$/i;
const HARD_RX = /\b(kernel|compile|cross.?compil|toolchain|bootloader|firmware|rom|architect|design (a|an|the)|prove|derive|optimi[sz]|refactor|algorithm|reverse.?engineer|exploit|security audit|strategy|business plan|step.by.step|in detail|detailed|thesis|essay|research|kompajl|izgradi|detaljno|korak po korak|arhitektur|strategij|optimiz)/i;
function meshLevel(m) { const j = jobsOf(m); return Math.max.apply(null, j); }
function meshTune() {
  const t = X.mesh.tune || {};
  return { threads: Number(t.threads) || 2, ngl: t.ngl == null || t.ngl === "" ? 99 : Number(t.ngl), ctx: Number(t.ctx) || 8192, think: !!t.think, freeRam: t.freeRam !== false, auto: t.auto !== false,
    n: /^\d+$/.test(String(t.n)) ? String(t.n) : "", heatC: Number(t.heatC) >= 30 ? Number(t.heatC) : 0 };   /* 0 = off until the owner sets it */
}
function meshNeed(text, hasImg, hasFiles) {
  const t = String(text || "").trim();
  if (!t && hasImg) return 2;
  if (GREET_RX.test(t)) return 1;
  if (t.length > 1500) return 4;
  if (HARD_RX.test(t) || hasFiles || CODE_RX.test(t) || REASON_RX.test(t) || t.length > 220) return 3;
  if (t.split(/\s+/).length <= 3 && !/\?/.test(t)) return 1;
  return 2;
}
/* 2.4.5: which models are in the mesh. A conversation keeps its own choice (c.meshOn, saved when a box is ticked inside it);
   without one, each model's own "on" is the default for new chats. The level router reads only meshUsable(). */
function meshChat() { return curChat(); }
function modelOn(m) { const c = meshChat(), o = c && c.meshOn; return o && Object.prototype.hasOwnProperty.call(o, m.id) ? !!o[m.id] : !!m.on; }
function meshUsable() { return meshModels().filter(function (m) { return modelOn(m) && !m.missing; }); }
function bySize(a, b) { return paramsOf(a) - paramsOf(b); }
function meshRoute(text, hasImg, hasFiles, minLevel, skip) {
  let on = meshUsable().filter(function (m) { return !(skip || []).includes(m.id); });
  if (!on.length) return null;
  if (X.mesh.lock) { const lk = on.find(function (m) { return m.id === X.mesh.lock; }); if (lk) return { m: lk, why: "locked", need: 0 }; }
  if (hasImg) { const vis = on.filter(function (m) { return m.mmproj; }); if (vis.length) on = vis; }
  const need = Math.min(4, Math.max(minLevel || 0, meshNeed(text, hasImg, hasFiles)));
  const sorted = on.slice().sort(bySize);
  const fit = sorted.filter(function (m) { return jobsOf(m).indexOf(need) >= 0; });
  let pick = fit.find(function (m) { return m.id === X.mesh.loaded; })      /* already loaded and does this job: no reload, fastest */
    || fit[0]
    || sorted.find(function (m) { return Math.max.apply(null, jobsOf(m)) >= need; })
    || sorted[sorted.length - 1];
  return { m: pick, why: jobName(need) ? jobName(need).toLowerCase() : tr("level ", "razina ") + need, need: need };
}
function meshNext(cur, skip) {
  const pb = paramsOf(cur);
  return meshUsable().filter(function (m) { return m.id !== cur.id && paramsOf(m) > pb && !(skip || []).includes(m.id); }).sort(bySize)[0] || null;
}
const WEAK_RX = /\bESCALATE\b|\bI (do not|don't) know\b|\bI('m| am) not sure\b|\bI can(no|')t (help|answer|do that)\b|\bnisam siguran\b|\bne znam\b|\bnemam informacij/i;
function meshWeak(reply, need) {
  const r = String(reply || "").replace(/(\n\s*—[^\n]*)+\s*$/, "").trim();
  if (!r) return true;   /* nothing left after the repeated rules were taken out */
  if (WEAK_RX.test(r)) return true;
  if (/^(Failed|Error|HTTP \d)/i.test(r)) return true;
  return need >= 3 && r.length < 40;
}
function sq(v) { return "'" + String(v).replace(/'/g, "'\\''") + "'"; }
function meshOpts(tu) {
  const o = ["-np 1"];
  if (/^\d+$/.test(String(tu.b))) o.push("-b " + tu.b);
  if (/^\d+$/.test(String(tu.ub))) o.push("-ub " + tu.ub);
  const qkv = tu.ctk && tu.ctk !== "f16";
  if (qkv) o.push("-fa on");   /* quantized V cache requires flash attention */
  else if (tu.fa === "on" || tu.fa === "off") o.push("-fa " + tu.fa);
  if (qkv) o.push("-ctk " + tu.ctk + " -ctv " + tu.ctk);
  if (/^\d+$/.test(String(tu.n))) o.push("-n " + tu.n);
  if (String(tu.extra || "").trim()) o.push(String(tu.extra).replace(/[;&|`$<>\\n]/g, " ").trim());
  return o.join(" ");
}
function meshScript(m) {
  const tu = meshTuneFor(m);
  const ngl = meshNgl(m, tu);
  return 'F=' + sq(meshPath(m.file)) + '\n'
    + '[ -f "$F" ] || { echo "MISSING $F"; exit 3; }\n'
    + meshTs(tu)
    + (m.mmproj ? 'MM=' + sq(meshPath(m.mmproj)) + '; [ -f "$MM" ] && MMF="--mmproj $MM" || MMF=""\n' : 'MMF=""\n')
    + 'termux-wake-lock 2>/dev/null; pkill -x llama-server; sleep 1; mkdir -p ~/.meridian; L=~/.meridian/llama-server.log\n'
    + '[ -s $HOME/.meridian/vk_icd ] && export VK_ICD_FILENAMES="$(cat $HOME/.meridian/vk_icd)"\n'
    + 'NGL=' + ngl + '; BK=' + (ngl === 0 ? "cpu" : tu.backend === "hybrid" ? "cpu+gpu" : "gpu") + '; AUTO=' + (tu.backend === "auto" ? 1 : 0) + '; THINK="' + (tu.think ? '' : '--reasoning-budget 0') + '"; OPT="' + meshOpts(tu).replace(/"/g, "") + '"\n'
    + 'start() { setsid nohup $TS llama-server -m "$F" $MMF -ngl $NGL -t ' + tu.threads + ' -c ' + tu.ctx + ' --jinja $THINK $OPT --host 127.0.0.1 --port 8080 > $L 2>&1 & P=$!; }\n'
    + 'while :; do\n'
    + '  start; i=0\n'
    + '  while [ $i -lt 170 ]; do\n'
    + '    curl -s -m 2 http://127.0.0.1:8080/health 2>/dev/null | grep -q ok && { echo READY; echo "BACKEND $BK"; N=$(curl -s -m 3 http://127.0.0.1:8080/props 2>/dev/null | grep -o "n_ctx.:[0-9]*" | head -1 | grep -o "[0-9]*$"); [ -n "$N" ] && echo "NCTX $N"; exit 0; }\n'
    + '    kill -0 $P 2>/dev/null || break\n'
    + '    sleep 1; i=$((i+1))\n'
    + '  done\n'
    + '  [ $i -ge 170 ] && break\n'
    + '  if grep -q "requires flash_attn" $L; then\n'
    + '    case "$OPT" in *"-fa on"*) OPT=$(echo "$OPT" | sed -E "s/-ct[kv] [a-z0-9_]+//g"); echo "NOTE flash attention did not help; started with the f16 KV cache";; *) OPT="$(echo "$OPT" | sed -E "s/-fa [a-z]+//") -fa on"; echo "NOTE the quantized KV cache needs flash attention; turned it on";; esac\n'
    + '    continue\n'
    + '  fi\n'
    + '  if grep -qiE "unknown argument|invalid argument|unrecognized|invalid value" $L; then\n'
    + '    if [ -n "$THINK" ]; then THINK=""; continue; fi\n'
    + '    if [ -n "$OPT" ]; then OPT=""; echo "NOTE this llama-server does not know some options; started without them"; continue; fi\n'
    + '  fi\n'
    + '  if [ "$AUTO" = 1 ] && [ "$NGL" != 0 ]; then NGL=0; BK=cpu; echo "NOTE GPU did not start this model; using CPU"; continue; fi\n'
    + '  break\n'
    + 'done\n'
    + 'echo FAIL; tail -12 $L; exit 1';
}
function benchScript(m) {
  const tu = meshTuneFor(m), ngl = meshNgl(m, tu);
  return 'F=' + sq(meshPath(m.file)) + '\n[ -f "$F" ] || { echo "MISSING $F"; exit 3; }\n'
    + 'command -v llama-bench >/dev/null 2>&1 || { echo "NOBENCH"; exit 4; }\npkill -x llama-server; sleep 1\n'
    + '[ -s $HOME/.meridian/vk_icd ] && export VK_ICD_FILENAMES="$(cat $HOME/.meridian/vk_icd)"\n'
    + meshTs(tu)
    + 'echo "CFG ngl=' + ngl + ' t=' + tu.threads + ' cores=' + (tu.cores || "all") + '"\n'
    + 'timeout 400 $TS llama-bench -m "$F" -ngl ' + ngl + ' -t ' + tu.threads + ' -p 128 -n 32 -r 1' + (tu.fa === "on" ? " -fa 1" : "") + ' 2>&1 | tail -n 14; true';
}
/* run a Termux job and wait for its output (one job at a time, like loading a model) */
function termuxRun(script, maxPolls) {
  return new Promise(function (resolve) {
    let r = ""; try { r = String(MeridianPhone.startJob(script)); } catch (e) { r = "error"; }
    if (r !== "ok" && r !== "open") { needTermux(); resolve({ ok: false, out: tr("Termux did not start the job (" + r + "). Connect Termux in the menu.", "Termux nije pokrenuo posao (" + r + "). Poveži Termux u izborniku.") }); return; }
    let n = 0;
    const t = setInterval(function () {
      n++; let st = null; try { st = JSON.parse(MeridianPhone.jobStatus() || "{}"); } catch (e) {}
      if ((!st || !st.done) && n < (maxPolls || 400)) return;
      clearInterval(t);
      resolve({ ok: !!(st && st.done), out: st && st.done ? String(st.out || "") : "" });
    }, 500);
  });
}
/* folder: look only there (any folder on the phone); no folder: Termux ~/models first, then the usual places */
function scanModels(folder) {
  if (busy) { toast(tr("Wait for the answer to finish", "Pričekaj da odgovor završi")); return; }
  folder = typeof folder === "string" ? folder.trim().replace(/^~(?=\/|$)/, TERMUX_HOME).replace(/\/+$/, "") : "";
  if (folder && folder.charAt(0) !== "/") { toast(tr("Type a full folder path, like /sdcard/Download or ~/models", "Upiši punu putanju mape, npr. /sdcard/Download ili ~/models")); return; }
  X.mesh.scan = { busy: true, list: [], folder: folder }; paint();
  const want = folder ? [folder] : [TERMUX_MODELS, X.mesh.dir, TERMUX_HOME, "/sdcard/Download", "/sdcard/Documents", "/sdcard"];
  const dirs = want.filter(function (d, k) { return d && want.indexOf(d) === k; }).map(sq).join(" ");
  termuxRun('mkdir -p ' + sq(TERMUX_MODELS) + ' 2>/dev/null\nfor d in ' + dirs + '; do [ -d "$d" ] && find "$d" -maxdepth ' + (folder ? 6 : 5) + ' -iname "*.gguf" -size +20M 2>/dev/null; done | sort -u | while IFS= read -r f; do echo "GGUF|$(stat -c %s "$f" 2>/dev/null)|$f"; done; echo SCAN_END', 240).then(function (r) {
    const list = String(r.out || "").split("\n").filter(function (l) { return l.indexOf("GGUF|") === 0; }).map(function (l) { const q = l.split("|"); return { bytes: Number(q[1]) || 0, path: q.slice(2).join("|") }; });
    const none = folder ? tr("No .gguf files in " + folder + ".", "Nema .gguf datoteka u " + folder + ".") : tr("No .gguf files found. Put them in Termux ~/models, or type a folder below.", "Nema .gguf datoteka. Stavi ih u Termux ~/models ili upiši mapu ispod.");
    X.mesh.scan = { busy: false, list: list, folder: folder, msg: r.ok ? (list.length ? "" : none) : r.out };
    paint();
  });
}
function addModel(path, mmproj, bytes) {
  path = meshPath(path); if (!/\.gguf$/i.test(path)) { toast(tr("Pick a .gguf file", "Odaberi .gguf datoteku")); return; }
  mmproj = String(mmproj || "").trim() ? meshPath(mmproj) : "";
  if (meshModels().some(function (m) { return meshPath(m.file) === path; })) { toast(tr("Already in the list", "Već je na popisu")); return; }
  const base = path.replace(/^.*\//, "").replace(/\.gguf$/i, "");
  const m = { id: uid(), name: base.replace(/[-_](Q\d.*|IQ\d.*|f16|bf16|fp16)$/i, "").replace(/^([A-Za-z]+)_(?=\1)/, "").replace(/_/g, " ").slice(0, 40), file: path, mmproj: String(mmproj || "").trim(), bytes: bytes || 0, tags: [], on: true };
  m.params = paramsOf(m); m.jobs = defaultJobs(m.params);
  X.mesh.models.push(m); saveX(); toast(m.name + tr(" added · reading its size…", " dodan · čitam veličinu…")); paint();
  setTimeout(autoSizeNext, 400);
}
function xferModel(i, op, dest) {
  const m = X.mesh.models[i]; if (!m) return;
  if (busy) { toast(tr("Wait for the answer to finish", "Pričekaj da odgovor završi")); return; }
  dest = String(dest || "").trim().replace(/^~(?=\/|$)/, TERMUX_HOME).replace(/\/+$/, "");
  if (dest.charAt(0) !== "/") { toast(tr("Type a full folder path, like ~/models or /sdcard/Download", "Upiši punu putanju mape, npr. ~/models ili /sdcard/Download")); return; }
  const files = [meshPath(m.file)].concat(m.mmproj ? [meshPath(m.mmproj)] : []);
  if (files[0].replace(/\/[^\/]*$/, "") === dest) { toast(m.name + tr(" is already in that folder", " je već u toj mapi")); return; }
  X.mesh.xfer = { i: i, op: op, dest: dest, busy: true }; paint();
  let sh = 'D=' + sq(dest) + '\nmkdir -p "$D" || { echo "XFER_FAIL Cannot make the folder $D"; exit 3; }\n';
  files.forEach(function (f) { sh += '[ -f ' + sq(f) + ' ] || { echo ' + sq("XFER_FAIL Not found: " + f) + '; exit 3; }\n'; });
  files.forEach(function (f) { sh += (op === "mv" ? "mv -f " : "cp -f ") + sq(f) + ' "$D/" 2>&1 || { echo XFER_FAIL; exit 4; }\n'; });
  termuxRun(sh + 'echo XFER_OK', 3600).then(function (r) {
    const out = String(r.out || "");
    if (r.ok && /XFER_OK/.test(out)) {
      m.file = dest + "/" + files[0].replace(/^.*\//, "");
      if (m.mmproj) m.mmproj = dest + "/" + files[1].replace(/^.*\//, "");
      m.missing = false; X.mesh.xfer = null; saveX();
      toast(op === "mv" ? m.name + tr(" moved to ", " premješten u ") + dest : m.name + tr(" copied to ", " kopiran u ") + dest + tr(". Chat uses the copy; the original stays.", ". Chat koristi kopiju; izvornik ostaje."));
    } else {
      const why = out.replace(/[\s\S]*XFER_FAIL ?/, "").trim() || (r.ok ? tr("Termux stopped.", "Termux je stao.") : tr("Still working or Termux stopped. Tap Find models in a minute.", "Još radi ili je Termux stao. Za minutu dodirni Pronađi modele."));
      X.mesh.xfer = { i: i, op: op, dest: dest, busy: false, msg: why + (/denied/i.test(out) ? tr(" Run termux-setup-storage in Termux once, then try again.", " Jednom pokreni termux-setup-storage u Termuxu, pa pokušaj ponovno.") : "") };
    }
    paint();
  });
}
/* read the real size of models that were not read yet, one at a time, when Termux is free */
let autoSizing = false;
function autoSizeNext() {
  if (autoSizing || busy) return;
  const m = meshModels().find(function (x) { return !x.meta && !x.missing && !x.sizeTried && !x.paramsManual; }); if (!m) return;
  autoSizing = true; m.sizeTried = true;
  termuxRun('F=' + sq(meshPath(m.file)) + '\n[ -f "$F" ] || { echo MISSING; exit 3; }\necho "SIZE $(stat -c %s "$F")"\necho -n "B64 "; head -c 65536 "$F" | base64 | tr -d "\\n"; echo', 90).then(function (r) {
    autoSizing = false;
    const o = String(r.out || "");
    if (/MISSING/.test(o)) { m.missing = true; saveX(); paint(); return; }
    if (!r.ok) { m.sizeTried = false; return; }
    const sz = (o.match(/SIZE (\d+)/) || [])[1]; if (sz) m.bytes = Number(sz);
    const meta = ggufMeta((o.match(/B64 ([A-Za-z0-9+\/=]+)/) || [])[1]); if (meta) m.meta = meta;
    const est = paramsFromMeta(meta, m);
    if (est && !m.paramsManual) { const old = m.params; m.params = est.p; m.paramSrc = est.src; if (!m.jobsManual && Math.abs((old || 0) - est.p) > .3) m.jobs = defaultJobs(est.p); }
    saveX();
    if (est || meta) paint();   /* paint() keeps open sections open */
    if (est) toast(m.name + ": " + m.params + "B " + srcName(m.paramSrc || ""));
    setTimeout(autoSizeNext, 600);
  });
}
/* Free RAM before a model loads: Core's shell helper asks Android to stop cached background apps. */
function meshFreeRam() {
  if (!meshTune().freeRam) return false;
  if (window.MeridianAsync) { if (!coreUpNow()) return false; return coreAsync("run", "am kill-all; echo ok", null); }
  if (!window.MeridianElevate) return false;
  try { if (MeridianElevate.state() !== 1) return false; const r = JSON.parse(MeridianElevate.run("am kill-all; echo ok") || "{}"); return r.code === 0; } catch (e) { return false; }
}
/* Release RAM: Core's shell helper stops cached background apps; the card shows how much came back. */
function releaseRam() {
  const before = readPhone().memAvail;
  const up = coreUpNow();
  if (!up) { toast("Release RAM needs Meridian Core running (open Core, start the helper)."); return; }
  toast("Releasing RAM…"); haptic();
  const finish = function (ok) {
    setTimeout(function () {
      const after = readPhone().memAvail, gain = Math.max(0, after - before);
      toast(ok ? "Released " + (gain / 1048576).toFixed(2) + " GB · " + (after / 1048576).toFixed(1) + " GB free" : "Core did not run the command.");
      phoneTick();
    }, 1200);
  };
  if (coreAsync("run", "am kill-all; echo ok", function (r) { finish(!!(r && r.ok)); })) return;
  setTimeout(function () {
    let ok = false;
    try { const r = JSON.parse(MeridianElevate.run("am kill-all; echo ok") || "{}"); ok = r.code === 0 || /ok/.test(String(r.out || "")); } catch (e) { ok = false; }
    setTimeout(function () {
      const after = readPhone().memAvail, gain = Math.max(0, after - before);
      toast(ok ? "Released " + (gain / 1048576).toFixed(2) + " GB · " + (after / 1048576).toFixed(1) + " GB free" : "Core did not run the command.");
      phoneTick();
    }, 1500);
  }, 40);
}
function meshLoad(m) {
  return new Promise(function (resolve) {
    if (live) { live.status = tr("Freeing RAM, then loading ", "Oslobađam RAM, zatim učitavam ") + m.name + "…"; paint(); }
    meshFreeRam();
    let r = ""; try { r = String(MeridianPhone.startJob(meshScript(m))); } catch (e) { r = "error"; }
    if (r !== "ok" && r !== "open") { resolve({ ok: false, msg: tr("Termux did not start the model (" + r + "). Connect Termux in the menu.", "Termux nije pokrenuo model (" + r + "). Poveži Termux u izborniku.") }); return; }
    let n = 0;
    const t = setInterval(function () {
      n++; let st = null; try { st = JSON.parse(MeridianPhone.jobStatus() || "{}"); } catch (e) {}
      if ((!st || !st.done) && n < 400) return;
      clearInterval(t);
      const out = st && st.done ? String(st.out || "") : "";
      if (/READY/.test(out)) { const nc = out.match(/NCTX (\d+)/); m.nctx = nc ? Number(nc[1]) : 0; m.ctxAsked = meshTuneFor(m).ctx; X.mesh.loaded = m.id; m.missing = false; m.ran = /BACKEND cpu\+gpu/.test(out) ? "CPU+GPU" : /BACKEND cpu/.test(out) ? "CPU" : "GPU"; m.note = (out.match(/NOTE ([^\n]*)/) || [])[1] || ""; saveX(); resolve({ ok: true }); return; }
      X.mesh.loaded = ""; saveX();
      if (/MISSING/.test(out) && OLD_BUILTIN.indexOf(m.id) >= 0) { X.mesh.models = X.mesh.models.filter(function (x) { return x !== m; }); saveX(); resolve({ ok: false, missing: true, msg: m.name + " was a built-in example and its file is not on the phone, so it was removed from the list." }); }
      else if (/MISSING/.test(out)) { m.missing = true; saveX(); resolve({ ok: false, missing: true, msg: m.name + tr(": the file is not on the phone (" + meshPath(m.file) + "). Fix the path in Models, or remove it.", ": datoteka nije na mobitelu (" + meshPath(m.file) + "). Ispravi putanju u Modelima ili ga ukloni.") }); }
      else resolve({ ok: false, msg: m.name + tr(" did not start.", " se nije pokrenuo.") + "\n```\n" + (out || tr("(no answer from Termux after 3 minutes)", "(nema odgovora iz Termuxa nakon 3 minute)")).slice(-1500) + "\n```" });
    }, 500);
  });
}
/* ---------- 2.4.5: old built-in entries, real context, prompt fit, errors ---------- */
/* ids of the three models that 2.1-2.4 put in the list by themselves; dropped when their file is not on the phone */
const OLD_BUILTIN = ["q4", "q9", "g4"];
function dropOldBuiltins() {
  if (!X.mesh || X.v245m) return;
  const olds = meshModels().filter(function (m) { return OLD_BUILTIN.indexOf(m.id) >= 0; });
  if (!olds.length) { X.v245m = true; saveX(); return; }
  let linked = false; try { linked = !!MeridianPhone.termuxLinked(); } catch (e) {}
  if (!linked || busy) return;   /* checked again on the next start */
  termuxRun(olds.map(function (m) { return "[ -f " + sq(meshPath(m.file)) + " ] && echo HAVE " + m.id; }).join("\n") + "\ntrue", 60).then(function (r) {
    const have = String(r.out || "");
    if (/did not start/.test(have)) return;
    X.mesh.models = X.mesh.models.filter(function (m) { return OLD_BUILTIN.indexOf(m.id) < 0 || new RegExp("HAVE " + m.id + "\\b").test(have); });
    if (X.mesh.lock && !meshModels().some(function (m) { return m.id === X.mesh.lock; })) X.mesh.lock = "";
    if (X.mesh.loaded && !meshModels().some(function (m) { return m.id === X.mesh.loaded; })) X.mesh.loaded = "";
    X.v245m = true; saveX(); paint();
  });
}
setTimeout(dropOldBuiltins, 2500);
/* a new context only counts after llama-server restarts with it */
function ctxRestart(m) {
  if (!m) return;
  const want = meshTuneFor(m).ctx;
  /* a redraw replaces the toast, so the sheet is drawn first */
  if (X.mesh.loaded !== m.id) { paint(); toast("Saved. Context " + want + " applies when " + m.name + " loads next."); return; }
  if (busy) { X.mesh.loaded = ""; saveX(); paint(); toast("Saved. " + m.name + " restarts with context " + want + " after this answer."); return; }
  toast("Restarting " + m.name + " with context " + want + "…");
  meshLoad(m).then(function (r) { paint(); toast(r.ok ? m.name + " restarted. Real context: " + (m.nctx ? m.nctx + " tokens." : "not reported by llama-server.") : String(r.msg).split("\n")[0]); });
}
function realCtx(m) { return (m && m.nctx) || meshTuneFor(m).ctx; }
/* small: a short system prompt, few cards, short history */
function smallModel(m) { return !!m && (realCtx(m) <= 2048 || paramsOf(m) <= 2); }
/* about 3.2 characters per token; Chat has no tokenizer, so it stays on the safe side */
function estTok(chars) { return Math.ceil(Number(chars) / 3.2); }
function msgChars(list) { return list.reduce(function (n, x) { return n + String(typeof x.content === "string" ? x.content : JSON.stringify(x.content)).length + 8; }, 0); }
/* room for the reply, the native agent's own prompt and tools (m.overhead, learned from real token counts), then the rest */
function fitToContext(messages, m) {
  const tu = meshTuneFor(m), ctx = realCtx(m);
  const reply = /^\d+$/.test(String(tu.n)) && Number(tu.n) > 0 ? Number(tu.n) : Math.min(1024, Math.floor(ctx / 4));
  const over = m.overhead == null ? 600 : m.overhead;
  const room = Math.max(200, ctx - reply - over);
  let cut = false;
  while (estTok(msgChars(messages)) > room) {   /* the oldest history goes first */
    const k = messages.findIndex(function (x, i) { return x.role !== "system" && i < messages.length - 1; });
    if (k < 0) break; messages.splice(k, 1); cut = true;
  }
  const last = messages[messages.length - 1];
  if (estTok(msgChars(messages)) > room && last && typeof last.content === "string") {   /* then the material attached to the message */
    const drop = Math.ceil((estTok(msgChars(messages)) - room) * 3.2) + 60;
    last.content = last.content.slice(0, Math.max(160, last.content.length - drop)) + "\n\n[Material cut to fit the model's context]"; cut = true;
  }
  return { model: m.id, est: estTok(msgChars(messages)), room: room, ctx: ctx, reply: reply, cut: cut };
}
let lastFit = null, lastBrief = "";
function noteOverhead(m, obs) {
  obs = Math.max(0, Math.min(4000, Math.round(obs)));
  m.overhead = m.overhead == null ? obs : Math.round(m.overhead * 0.5 + obs * 0.5); saveX();
}
/* the native agent reports prompt + reply tokens of the turn; the reply's share is counted from its text */
function learnOverhead(m, replyText) {
  const res = window.__lastRes, f = lastFit;
  if (!m || !res || !f || f.model !== m.id || !(Number(res.tokens) > 0)) return;
  /* 2.5.0: an answer through Core carries llama-server's own usage.prompt_tokens (exact); the native agent gives only a total */
  const exact = Number(res.promptTokens) > 0;
  const prompt = exact ? Number(res.promptTokens) : Number(res.tokens) - estTok(String(replyText || "").length);
  if (prompt <= 0 || prompt > 2 * (f.est + (m.overhead == null ? 600 : m.overhead)) + 200) return;   /* several tool rounds: not one prompt */
  m.lastPrompt = { tokens: Math.round(prompt), est: f.est, at: Date.now(), exact: exact };
  noteOverhead(m, prompt - f.est);
}
/* lines at the start of a reply that only repeat the rules */
function stripEcho(reply, brief) {
  const b = String(brief || "").replace(/\s+/g, " ").toLowerCase();
  const lines = String(reply || "").split("\n"); let k = 0, cut = false;
  while (k < lines.length) {
    let l = lines[k].trim();
    if (!l) { k++; continue; }
    const lab = /^\[?instructions? for the whole chat\]?:?\s*/i;
    if (lab.test(l)) { l = l.replace(lab, ""); cut = true; if (!l) { k++; continue; } }
    if (/^\[message\]$/i.test(l)) { k++; cut = true; continue; }
    const n = l.replace(/\s+/g, " ").toLowerCase().replace(/^[#>*\-\s]+/, "");
    if (b && n.length >= 40 && b.indexOf(n.slice(0, 80)) >= 0) { k++; cut = true; continue; }
    if (l !== lines[k].trim()) lines[k] = l;   /* the label went, the rest of the line is the answer */
    break;
  }
  return cut ? lines.slice(k).join("\n").trim() : String(reply || "");
}
const TPL_RX = /roles must alternate|system role|system message|raise_exception|conversation roles|chat template|jinja/i;
function ctxErr(er) {
  if (!/exceed_context_size|exceeds the available context|context size/i.test(er)) return null;
  const n = er.match(/"n_ctx"\s*:\s*(\d+)/) || er.match(/context size \((\d+) tokens\)/i);
  const p = er.match(/"n_prompt_tokens"\s*:\s*(\d+)/) || er.match(/request \((\d+) tokens\)/i);
  return { nctx: n ? Number(n[1]) : 0, prompt: p ? Number(p[1]) : 0 };
}
function errShort(er) {
  const m = String(er).match(/"message"\s*:\s*"([^"]{1,200})"/);
  return (m ? m[1] : String(er).replace(/^[^:\n]{1,40}:\s*/, "").replace(/\{[\s\S]*\}/, "").trim() || "no answer").slice(0, 120);
}
function meshBody() {
  const ms = meshModels().slice().sort(bySize);
  const ch = meshChat(), nOn = ms.filter(modelOn).length;
  let h = '<label class="x-toggle"><span><b>' + esc(tr("Answer with my local models", "Odgovaraj mojim lokalnim modelima")) + '</b><small>' + esc(X.choice === "local" ? tr("On. Nothing loads until you send a message.", "Uključeno. Ništa se ne učitava dok ne pošalješ poruku.") : tr("Off. Chat does not load any model until you switch this on (or pick Online).", "Isključeno. Chat ne učitava nijedan model dok ovo ne uključiš (ili odabereš Online).")) + '</small></span><input type="checkbox" id="xmeshon"' + (X.choice === "local" ? " checked" : "") + '></label>'
    + '<label class="x-muted">' + esc(tr("Who answers", "Tko odgovara")) + '</label><select id="xmeshlock"><option value="">' + esc(tr("Auto: smallest model that does the job", "Auto: najmanji model koji obavlja posao")) + '</option>' + ms.map(function (m) { return '<option value="' + esc(m.id) + '"' + (X.mesh.lock === m.id ? " selected" : "") + '>' + esc(tr("Always ", "Uvijek ") + m.name) + '</option>'; }).join("") + '</select>'
    + '<p class="x-muted">' + esc(tr("Loaded now: ", "Sada učitan: ") + (X.mesh.loaded ? meshName(X.mesh.loaded) : tr("none", "nijedan")) + tr(". Switching models restarts llama-server in Termux.", ". Promjena modela ponovno pokreće llama-server u Termuxu.")) + '</p>'
    + meshTuneBody()
    + '<p class="x-sec2">' + esc(tr("Your models (smallest first)", "Tvoji modeli (najmanji prvi)")) + '</p>'
    /* 2.4.5: models on per conversation */
    + '<p class="x-muted" id="xmeshscope">' + esc(!ch ? tr("Default for new chats", "Zadano za nove razgovore") + " (" + tr(nOn + " on", "uključeno " + nOn) + ")"
        : ch.meshOn ? tr("This chat: its own models (" + nOn + " on)", "Ovaj razgovor: vlastiti modeli (uključeno " + nOn + ")")
        : tr("This chat uses the default (" + nOn + " on)", "Ovaj razgovor koristi zadano (uključeno " + nOn + ")")) + '</p>'
    + (ch && ms.length ? '<div class="x-btns"><button type="button" class="x-btn ghost" id="xmeshdef">' + esc(tr("Make this the default for new chats", "Postavi kao zadano za nove razgovore")) + '</button>'
        + (ch.meshOn ? '<button type="button" class="x-btn ghost" id="xmeshreset">' + esc(tr("Back to the default", "Vrati na zadano")) + '</button>' : '') + '</div>' : '');
  if (!ms.length) h += '<p class="x-muted">' + esc(tr('No models yet. Tap "Find models on this phone" below.', 'Još nema modela. Dodirni "Pronađi modele na ovom mobitelu" ispod.')) + '</p>';
  ms.forEach(function (m) {
    const i = X.mesh.models.indexOf(m), tu = meshTuneFor(m), jb = jobsOf(m), pb = paramsOf(m);
    const sel = function (k, opts) { return '<select class="field" data-xmt="' + i + '|' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(tu[k]) === String(o[0]) ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select>'; };
    const hb = function (k) { return ' <button type="button" class="x-help" data-xhelp="' + k + '|' + i + '" aria-label="' + esc(tr("Help", "Pomoć")) + '">?</button>'; };
    const num = function (k, lab, ph, mode) { return '<label class="x-muted">' + lab + hb(k) + '<input class="field" data-xmt="' + i + '|' + k + '" inputmode="' + (mode || "numeric") + '" autocapitalize="off" value="' + esc(String(tu[k])) + '" placeholder="' + (ph || "") + '"></label>'; };
    h += '<div class="x-card' + (X.mesh.loaded === m.id ? " on" : "") + '"><div class="x-cardh"><b>' + esc(m.name) + '</b><label class="x-muted">' + esc(tr("In mesh", "U mreži")) + ' <input type="checkbox" data-xmon="' + i + '"' + (modelOn(m) ? " checked" : "") + '></label></div>'
      + '<p class="x-muted">' + pb + 'B' + (m.paramSrc ? ' <small style="opacity:.7">(' + esc(srcName(m.paramSrc)) + ')</small>' : (!m.meta && !m.missing && !m.paramsManual ? ' <small style="opacity:.7">(' + esc(tr("reading size…", "čitam veličinu…")) + ')</small>' : '')) + (m.bytes ? " · " + (m.bytes / 1073741824).toFixed(1) + " GB" : "") + (X.mesh.loaded === m.id ? " · " + esc(tr("loaded on ", "učitan na ")) + (m.ran || "GPU") + (m.nctx ? " · context " + m.nctx : "") : "") + (m.missing ? ' · <b style="color:#ff8a6a">' + esc(tr("file not found", "datoteka nije pronađena")) + '</b>' : "") + '<br><small style="word-break:break-all">' + esc(meshPath(m.file)) + (m.mmproj ? " + " + esc(meshPath(m.mmproj)) : "") + '</small></p>'
      + '<p class="x-muted" style="margin:6px 0 2px">' + esc(tr("Answers", "Odgovara na")) + '</p><div class="x-chips">' + [1, 2, 3, 4].map(function (j) { const on = jb.indexOf(j) >= 0; return '<button type="button" class="x-chip ' + (on ? "p" : "f") + '" data-xmjob="' + i + '|' + j + '" title="' + esc(jobHint(j)) + '">' + (on ? "✓ " : "") + esc(jobName(j)) + '</button>'; }).join("") + '</div>'
      + '<details class="x-mset"><summary>' + esc(tr("Settings for this model", "Postavke ovog modela")) + '</summary>'
      + '<label class="x-muted">' + esc(tr("Name", "Naziv")) + '<input class="field" data-xmt="' + i + '|name" value="' + esc(m.name) + '"></label>'
      + '<label class="x-muted">' + esc(tr("Size (billions)", "Veličina (milijardi)")) + '<input class="field" data-xmt="' + i + '|params" inputmode="decimal" value="' + pb + '"></label>'
      + '<label class="x-muted">' + esc(tr("Backend", "Pokretanje")) + hb("backend") + sel("backend", [["gpu", "GPU (Vulkan)"], ["cpu", tr("CPU only", "Samo CPU")], ["hybrid", tr("CPU + GPU (split layers)", "CPU + GPU (podijeljeni slojevi)")], ["auto", tr("Auto (for beginners)", "Auto (za početnike)")]]) + '</label>'
      + '<div class="x-tune">' + num("threads", tr("Threads (-t)", "Niti (-t)")) + num("cores", tr("CPU cores", "CPU jezgre"), tr("all", "sve"), "text") + num("ctx", tr("Context (-c)", "Kontekst (-c)")) + '</div>'
      + '<div class="x-tune">' + num("ngl", tr("GPU layers (-ngl)", "GPU slojevi (-ngl)"), tu.backend === "hybrid" ? String(meshNgl(m, tu)) : "") + '</div>'
      + '<div class="x-tune">' + num("b", tr("Batch (-b)", "Serija (-b)"), tr("default", "zadano")) + num("ub", tr("Micro batch (-ub)", "Mikro serija (-ub)"), tr("default", "zadano")) + num("n", tr("Max reply (-n)", "Najdulji odgovor (-n)"), tr("no limit", "bez ograničenja")) + '</div>'
      + '<label class="x-muted">' + esc(tr("Flash attention (-fa)", "Flash attention (-fa)")) + hb("fa") + sel("fa", [["auto", "Auto"], ["on", tr("On", "Uključeno")], ["off", tr("Off", "Isključeno")]]) + '</label>'
      + '<label class="x-muted">' + esc(tr("KV cache (-ctk/-ctv)", "KV predmemorija (-ctk/-ctv)")) + hb("ctk") + sel("ctk", [["f16", tr("f16 (default)", "f16 (zadano)")], ["q8_0", tr("q8_0: half the RAM", "q8_0: pola RAM-a")], ["q4_0", tr("q4_0: least RAM", "q4_0: najmanje RAM-a")]]) + '</label>'
      + '<label class="x-toggle"><span><b>' + esc(tr("Thinking", "Razmišljanje")) + '</b><small>' + esc(tr("Off is much faster.", "Isključeno je puno brže.")) + '</small></span><input type="checkbox" data-xmthink="' + i + '"' + (tu.think ? " checked" : "") + '></label>'
      + '<label class="x-muted">' + esc(tr("Extra flags", "Dodatne zastavice")) + hb("extra") + '<input class="field" data-xmt="' + i + '|extra" value="' + esc(tu.extra) + '" placeholder="' + esc(tr("e.g. --temp 0.6 --top-k 20", "npr. --temp 0.6 --top-k 20")) + '" autocapitalize="off"></label>'
      + '<label class="x-muted">' + esc(tr("Image projector (mmproj, optional)", "Projektor slike (mmproj, neobavezno)")) + '<input class="field" data-xmt="' + i + '|mmproj" value="' + esc(m.mmproj || "") + '" placeholder="' + esc(tr("full path or file name", "puna putanja ili naziv datoteke")) + '" autocapitalize="off"></label>'
      + (m.note ? '<p class="x-muted">' + esc(m.note) + '</p>' : "")
      + '<p class="x-muted">' + esc(tr("-p is used only by the speed test (prompt tokens). Q8/Q4 KV cache may need flash attention on.", "-p koristi samo brzinski test (tokeni upita). Q8/Q4 KV predmemorija može trebati uključen flash attention.")) + '</p>'
      + '</details>'
      + benchCard(m)
      + '<div class="x-btns"><button type="button" class="x-btn ghost" data-xmload="' + i + '">' + esc(tr("Load now", "Učitaj sada")) + '</button><button type="button" class="x-btn ghost" data-xmbench="' + i + '">' + esc(tr("Speed test", "Brzinski test")) + '</button><button type="button" class="x-btn ghost" data-xmdel="' + i + '">' + esc(tr("Remove", "Ukloni")) + '</button></div>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" data-xmxfer="' + i + '|mv">' + esc(tr("Move to…", "Premjesti u…")) + '</button><button type="button" class="x-btn ghost" data-xmxfer="' + i + '|cp">' + esc(tr("Copy to…", "Kopiraj u…")) + '</button></div>'
      + xferRow(m, i) + '</div>';
  });
  const sc = X.mesh.scan || {};
  h += '<p class="x-sec2">' + esc(tr("Add a model", "Dodaj model")) + '</p><div class="x-btns x-findrow"><button type="button" class="x-btn" id="xmscan"' + (sc.busy ? " disabled" : "") + '>' + esc(sc.busy && !sc.folder ? tr("Looking…", "Tražim…") : tr("Find models on this phone", "Pronađi modele na ovom mobitelu")) + '</button></div>'
    + '<p class="x-muted">' + esc(tr("Looks in Termux ~/models first, then Download, Documents and the rest of the phone.", "Prvo traži u Termux ~/models, zatim u Download, Documents i ostatku mobitela.")) + '</p>'
    + '<div class="x-pathrow"><input class="field" id="xmlook" placeholder="' + esc(tr("any folder: /sdcard/… or ~/…", "bilo koja mapa: /sdcard/… ili ~/…")) + '" autocapitalize="off" value="' + esc(sc.folder || "") + '"><button type="button" class="x-btn ghost" id="xmlookgo"' + (sc.busy ? " disabled" : "") + '>' + esc(sc.busy && sc.folder ? tr("Looking…", "Tražim…") : tr("Look here", "Traži ovdje")) + '</button></div>';
  if (sc.msg) h += '<p class="x-muted">' + esc(sc.msg) + '</p>';
  (sc.list || []).forEach(function (f, k) {
    const inList = meshModels().some(function (m) { return meshPath(m.file) === f.path; }), mm = /mmproj/i.test(f.path);
    h += '<div class="x-memrow"><span><b>' + esc(f.path.replace(/^.*\//, "")) + '</b><small style="word-break:break-all">' + (f.bytes / 1073741824).toFixed(2) + ' GB · ' + esc(f.path.replace(/\/[^\/]*$/, "")) + '</small></span><span class="x-mini">' + (inList ? esc(tr("added", "dodan")) : mm ? esc(tr("image projector", "projektor slike")) : '<button type="button" data-xmaddscan="' + k + '">' + esc(tr("Add", "Dodaj")) + '</button>') + '</span></div>';
  });
  h += '<input class="field" id="xmfile" placeholder="' + esc(tr("or one file: ~/models/model.gguf or /sdcard/…/model.gguf", "ili jedna datoteka: ~/models/model.gguf ili /sdcard/…/model.gguf")) + '" autocapitalize="off"><input class="field" id="xmmm" placeholder="' + esc(tr("mmproj path (optional, for images)", "putanja do mmproj (neobavezno, za slike)")) + '" autocapitalize="off">'
    + '<div class="x-btns"><button type="button" class="x-btn ghost" id="xmadd">' + esc(tr("Add this file", "Dodaj ovu datoteku")) + '</button></div>'
    + '<label class="x-muted">' + esc(tr("Default models folder (Termux ~/models unless you change it; used for file names without a path)", "Zadana mapa modela (Termux ~/models ako je ne promijeniš; koristi se za nazive datoteka bez putanje)")) + '</label><input class="field" id="xmeshdir" value="' + esc(X.mesh.dir) + '">'
    + hfBody();
  h += '<div class="x-btns" style="margin-top:14px"><button type="button" class="x-btn ghost" data-xgo2="fit">' + esc(tr("Fit check: will it run?", "Provjera: hoće li raditi?")) + '</button><button type="button" class="x-btn ghost" data-xgo2="online">' + esc(tr("Online (BYOK)", "Online (vlastiti ključ)")) + '</button></div>';
  return h;
}

/* ---------- how Chat answers: chosen by you, nothing loads before ---------- */
/* 2.5.0: Choose model (top right) only picks which model answers: one of the local models, or online */
function pickBody() {
  const ms = meshModels(), sel = X.choice;
  let h = '<p class="x-sec2">On this phone</p>';
  h += ms.length ? ms.map(function (m, i) {
    const on = sel === "local" && X.mesh && X.mesh.loaded === m.id;
    return '<div class="x-card' + (on ? " on" : "") + '"><div class="x-cardh"><b>' + esc(m.name) + '</b><span>' + (on ? "answering" : X.mesh && X.mesh.loaded === m.id ? "loaded" : "") + '</span></div>'
      + '<div class="x-btns"><button type="button" class="x-btn' + (on ? " ghost" : "") + '" data-xpickl="' + esc(m.id) + '">' + (on ? "In use" : "Use this model") + '</button></div></div>';
  }).join("") : '<p class="x-muted">No local model yet. Add models in Settings, Models.</p>';
  h += '<p class="x-sec2">Online</p><div class="x-card' + (sel === "online" ? " on" : "") + '"><div class="x-cardh"><b>' + esc(cfg.provider || "groq") + '</b><span>' + esc(provModel(cfg.provider || "groq") || "") + '</span></div>'
    + '<div class="x-btns"><button type="button" class="x-btn' + (sel === "online" ? " ghost" : "") + '" data-xpicko="1">' + (sel === "online" ? "In use" : "Answer online") + '</button></div></div>';
  return h + '<p class="x-muted">Loading, several models at once, keys and limits are in Settings (menu, bottom).</p>';
}
/* Settings (bottom of the menu, and the gear top right): models, this phone, the family part (look, feel), data */
function settingsBody() {
  /* the family part (Look, Feel) first, the same in all five apps; then Chat's own groups */
  return '<div class="x-card">' + MfxFamily.html() + '</div>'
    + '<p class="x-sec2">Models</p>'
    + '<div class="x-card"><div class="x-cardh"><b>Local models</b><span>' + meshModels().length + ' in the list</span></div><p class="x-muted">Load models from this phone, more than one at a time, each with its own settings.</p>'
    + '<div class="x-btns"><button type="button" class="x-btn" data-xgo="mesh">Local models</button><button type="button" class="x-btn ghost" data-xgo="online">Online (BYOK)</button><button type="button" class="x-btn ghost" data-xgo="fit">Fit check</button></div></div>'
    + '<p class="x-sec2">This phone</p><div id="xphone">' + phoneBody(readPhone()) + '</div>'
    + '<div class="x-btns"><button type="button" class="x-btn" id="xask">Ask the phone</button><button type="button" class="x-btn ghost" id="xfreeram">Release RAM</button><button type="button" class="x-btn ghost" id="xpausecores">' + (coresPaused ? "Resume cores" : "Pause cores") + '</button><button type="button" class="x-btn ghost" data-xgo="tweaks">Tweaks</button></div>'
    + '<p class="x-muted">Ask the phone sends these live numbers with your question, so the model answers from real readings.</p>'
    + '<p class="x-sec2">Data</p><div class="x-btns">' + (window.MeridianImport ? '<button type="button" class="x-btn ghost" id="ximport">Import from Meridian Family</button>' : '') + '<button type="button" class="x-btn ghost" id="xwipe">Delete all chats</button></div>';
}
function chooseBody() {
  const n = meshModels().length;
  return '<p class="x-muted">Chat does not load anything by itself. Pick how it answers; you can change it any time in the menu under Models.</p>'
    + '<div class="x-card"><div class="x-cardh"><b>Local models</b><span>' + (n ? n + " in the list" : "pick files") + '</span></div><p class="x-muted">Your .gguf files on this phone, through llama-server in Termux. The smallest model that does the job answers; harder questions climb to a bigger one. Every model has its own settings.</p><div class="x-btns"><button type="button" class="x-btn" data-xchoose="local">Use local models</button></div></div>'
    + '<div class="x-card"><div class="x-cardh"><b>Online (BYOK)</b><span>your own key</span></div><p class="x-muted">Groq, OpenRouter, OpenAI-compatible and others, with your own API key, stored encrypted on this phone.</p><div class="x-btns"><button type="button" class="x-btn ghost" data-xchoose="online">Use online</button></div></div>';
}
function onlineBody() {
  refreshKeyFlag();
  const p = provById(cfg.provider);
  let vpn = false; try { vpn = !!(MeridianPhone.vpnActive && MeridianPhone.vpnActive()); } catch (e) {}
  const opt = function (v, label, cur) { return '<option value="' + v + '"' + (String(cur) === v ? " selected" : "") + '>' + label + '</option>'; };
  const tog = function (id, title, sub, on) { return '<label class="x-toggle"><span><b>' + title + '</b><small>' + sub + '</small></span><input type="checkbox" id="' + id + '"' + (on ? " checked" : "") + '></label>'; };
  return tog("xonlineon", "Answer online", X.choice === "online" ? "On. Messages go to the provider below." : "Off. Nothing is sent online until you switch this on.", X.choice === "online")
    + '<div class="x-card"><div class="x-cardh"><b>Provider</b><span>' + esc(p.band || "") + '</span></div>' + provSelect()
    + '<div id="provinfo">' + provInfo(cfg.provider) + '</div>'
    + '<div id="customurl"' + (cfg.provider === "custom" ? "" : " hidden") + '><label class="x-lbl">Base URL (OpenAI-compatible)</label><input id="cfg-url" placeholder="https://api.example.com/v1" value="' + esc(cfg.baseUrl || "") + '" autocapitalize="off"></div>'
    + '<label class="x-lbl">Model id</label><input id="cfg-model" value="' + esc(provModel(cfg.provider)) + '" placeholder="model id" autocapitalize="off">'
    + '<div id="ormodels"' + (cfg.provider === "openrouter" ? "" : " hidden") + '><div class="x-btns"><button type="button" class="x-btn ghost" id="loadmodels">Load OpenRouter models</button></div><select id="cfg-modellist" size="4"><option value="">(models appear here)</option></select></div>'
    + '<label class="x-lbl">API key</label><input id="cfg-key" type="password" autocomplete="off" placeholder="' + (keyPresent ? "Saved (encrypted). Paste to replace" : "Paste key, stored with Android Keystore") + '">'
    + '<p class="x-muted" id="keyline">' + keyLine() + '</p>'
    + '<div class="x-btns"><button type="button" class="x-btn" id="savecfg">Save</button></div></div>'
    + '<p class="x-sec2">Answers</p><div class="x-card">'
    + '<label class="x-lbl">Quality</label><select id="cfg-quality">' + opt("fast", "Fast", cfg.quality || "balanced") + opt("balanced", "Balanced", cfg.quality || "balanced") + opt("max", "Max (review)", cfg.quality || "balanced") + '</select>'
    + '<label class="x-lbl">Step budget (tool rounds)</label><input id="cfg-budget" inputmode="numeric" value="' + esc(String(cfg.stepBudget || 16)) + '">'
    + '<label class="x-lbl">Cost cap per answer (USD, 0 = off)</label><input id="cfg-cap" inputmode="decimal" value="' + esc(String(cfg.maxUsdPerTurn ?? 0.25)) + '">'
    + tog("cfg-icm", "ICM answers", "Inputs, Process, Outputs; unknowns labelled.", cfg.icm !== false) + '</div>'
    + '<p class="x-sec2">Privacy</p><div class="x-card">'
    + tog("cfg-vpn", "Block online without a VPN", vpn ? "A VPN is running now." : "No VPN is running now.", cfg.vpnOnly)
    + '<label class="x-lbl">Your VPN config</label><textarea id="vpn-conf" rows="3" placeholder="Paste a config. It is written to the Termux home as meridian-vpn.conf and not kept in Chat."></textarea>'
    + '<div class="x-btns"><button type="button" class="x-btn ghost" id="vpn-save">Save to Termux home</button><button type="button" class="x-btn ghost" id="vpn-settings">Android VPN settings</button></div></div>'
    + '<p class="x-sec2">Seats</p><p class="x-muted">The chosen seat answers first; each seat marked In answers after it, one call after another.</p>' + seatCards()
    + '<div class="x-addrow"><input id="seat-name" placeholder="Add a seat"><button type="button" class="x-btn" id="seat-add">Add</button></div>'
    + '<p class="x-muted">Keys never leave the phone except to the provider you pick.</p>';
}
function keyLine() { return (keyPresent ? "Key for this provider is on this phone (encrypted)." : "No key saved for this provider yet.") + " Each provider has its own key."; }
function setChoice(c) {
  X.choice = c; X.mesh.on = c === "local";
  if (c === "online") { cfg.mode = "online"; if (cfg.provider === "custom") cfg.provider = "groq"; const w = (cfg.seats || []).find(function (x) { return x.mode === "online" && x.provider !== "custom"; }); if (w) cfg.activeSeat = w.id; try { saveCfg(cfg); } catch (e) {} }
  saveX();
}

/* ---------- Fit check: will this model run here, at this context? Estimated vs tested on this phone ---------- */
const FIT_KEY = "m-fit-tested", CTXS = [2048, 4096, 8192];
function fitStore() { try { return JSON.parse(localStorage.getItem(FIT_KEY) || "[]") || []; } catch (e) { return []; } }
function fitSave(r) { const a = fitStore().filter(function (x) { return !(x.file === r.file && x.ctx === r.ctx && x.ctk === r.ctk && x.backend === r.backend); }); a.unshift(r); try { localStorage.setItem(FIT_KEY, JSON.stringify(a.slice(0, 200))); } catch (e) {} }
const KVB = { f16: 2, q8_0: 34 / 32, q4_0: 18 / 32 };
/* GGUF header: architecture numbers that set the KV cache size */
function ggufMeta(b64) {
  let bin; try { bin = atob(String(b64 || "").replace(/[^A-Za-z0-9+\/=]/g, "")); } catch (e) { return null; }
  const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const dv = new DataView(u.buffer); let o = 0; const meta = {}; let curKey = "";
  const r64 = function () { const lo = dv.getUint32(o, true), hi = dv.getUint32(o + 4, true); o += 8; return hi * 4294967296 + lo; };
  const rstr = function () { const n = r64(); const s2 = new TextDecoder().decode(u.subarray(o, o + n)); o += n; return s2; };
  const SZ = { 0: 1, 1: 1, 2: 2, 3: 2, 4: 4, 5: 4, 6: 4, 7: 1, 10: 8, 11: 8, 12: 8 };
  const rval = function (t) {
    switch (t) {
      case 0: return dv.getUint8(o++); case 1: return dv.getInt8(o++);
      case 2: o += 2; return dv.getUint16(o - 2, true); case 3: o += 2; return dv.getInt16(o - 2, true);
      case 4: o += 4; return dv.getUint32(o - 4, true); case 5: o += 4; return dv.getInt32(o - 4, true);
      case 6: o += 4; return dv.getFloat32(o - 4, true); case 7: return !!dv.getUint8(o++);
      case 8: return rstr();
      case 9: { const et = dv.getUint32(o, true); o += 4; const n = r64(); meta[curKey + "#n"] = n; if (et === 8) { for (let k = 0; k < n; k++) rstr(); } else o += n * (SZ[et] || 0); return null; }
      case 10: return r64(); case 11: return r64(); case 12: o += 8; return dv.getFloat64(o - 8, true);
    }
    throw new Error("type");
  };
  try {
    if (dv.getUint32(0, true) !== 0x46554747) return null;
    o = 8; r64(); const kv = r64();
    for (let k = 0; k < kv; k++) { const key = rstr(); curKey = key; const t = dv.getUint32(o, true); o += 4; const v = rval(t); if (v !== null) meta[key] = v; }
  } catch (e) { /* the read stopped inside the tokenizer: the numbers we need come before it */ }
  const arch = meta["general.architecture"]; if (!arch) return null;
  const g = function (k) { return meta[arch + "." + k]; };
  const nHead = Number(g("attention.head_count")) || 0, nEmb = Number(g("embedding_length")) || 0;
  return { arch: arch, layers: Number(g("block_count")) || 0, nEmb: nEmb, nHead: nHead, nKv: Number(g("attention.head_count_kv")) || nHead,
    kDim: Number(g("attention.key_length")) || (nHead ? nEmb / nHead : 0), vDim: Number(g("attention.value_length")) || (nHead ? nEmb / nHead : 0), trainCtx: Number(g("context_length")) || 0,
    sizeLabel: String(meta["general.size_label"] || ""), ffn: Number(g("feed_forward_length")) || 0, experts: Number(g("expert_count")) || 0, expertsUsed: Number(g("expert_used_count")) || 0,
    vocab: Number(meta["tokenizer.ggml.tokens#n"]) || 0, fname: String(meta["general.name"] || "") };
}
/* parameters in billions: the size label inside the file, else counted from its shapes, else from the file size and quant */
var BPW = [[/IQ1_S/i, 1.6], [/IQ1_M/i, 1.8], [/IQ2_XXS/i, 2.1], [/IQ2_XS/i, 2.3], [/IQ2_S|IQ2_M/i, 2.6], [/Q2_K/i, 3.0], [/IQ3_XXS/i, 3.1], [/IQ3_XS|IQ3_S|IQ3_M/i, 3.5], [/Q3_K_S/i, 3.5], [/Q3_K_M/i, 3.9], [/Q3_K_L/i, 4.3], [/IQ4_XS/i, 4.3], [/IQ4_NL|Q4_0/i, 4.55], [/Q4_K_S|Q4_1/i, 4.6], [/Q4_K_M/i, 4.9], [/Q5_0|Q5_K_S/i, 5.55], [/Q5_K_M|Q5_1/i, 5.7], [/Q6_K/i, 6.6], [/Q8_0/i, 8.5], [/BF16|F16|FP16/i, 16], [/F32/i, 32]];
function bpwOf(name) { for (let i = 0; i < BPW.length; i++) if (BPW[i][0].test(name)) return BPW[i][1]; return 4.9; }
function paramsFromMeta(meta, m) {
  if (meta) {
    const sl = String(meta.sizeLabel || "").match(/^(?:(\d+)x)?(\d+(?:\.\d+)?)\s*([BMK])/i);
    if (sl) { const v = Number(sl[2]) * ({ B: 1, M: .001, K: .000001 }[sl[3].toUpperCase()]) * (sl[1] ? Number(sl[1]) : 1); if (v > 0) return { p: v, src: "from the file" }; }
    if (meta.layers && meta.nEmb) {
      const d = meta.nEmb, hd = meta.kDim || d / Math.max(1, meta.nHead), q = meta.nHead * hd, kv = meta.nKv * hd, ffn = meta.ffn || d * 4;
      const per = d * q * 2 + d * kv * 2 + 3 * d * ffn * Math.max(1, meta.experts || 1);
      const tot = (meta.layers * per + (meta.vocab || 32000) * d * 1.5) / 1e9;
      if (tot > .05) return { p: Math.round(tot * 10) / 10, src: "counted from the file" };
    }
  }
  if (m && m.bytes) return { p: Math.round(m.bytes * 8 / bpwOf(m.file || "") / 1e8) / 10, src: "from the file size" };
  return null;
}
function fitEstimate(m, ctx, ctk) {
  const meta = m.meta, pb = paramsOf(m), w = m.bytes || pb * 0.62e9;
  let perTok;
  if (meta && meta.layers && meta.nKv && meta.kDim) perTok = meta.layers * meta.nKv * (meta.kDim + meta.vDim);
  else { const L = pb <= 1 ? 28 : pb <= 2.5 ? 28 : pb <= 5 ? 36 : pb <= 10 ? 40 : pb <= 35 ? 64 : 80; perTok = L * 8 * 128 * 2; }
  const kv = perTok * ctx * (KVB[ctk] || 2);
  const work = 300e6 + ctx * ((meta && meta.nEmb) || 3072) * 4 * 2;
  return { need: w + kv + work, kv: kv, exact: !!(meta && meta.layers) };
}
function fitBackendName(m) { const tu = meshTuneFor(m), b = tu.backend; return b === "cpu" ? "CPU" : b === "auto" ? "Vulkan, CPU if it fails" : b === "hybrid" ? "CPU+GPU, " + meshNgl(m, tu) + " layers on GPU" : "Vulkan"; }
/* ---- speed test: parse llama-bench into numbers ---- */
function benchParse(o) {
  const r = { pp: 0, tg: 0, backend: "", ngl: "", threads: "", size: "" }; let head = null;
  String(o || "").split("\n").forEach(function (l) {
    if (l.trim().charAt(0) !== "|" || /^\|\s*-/.test(l.trim())) return;
    const c = l.trim().replace(/^\||\|$/g, "").split("|").map(function (x) { return x.trim(); });
    if (c.indexOf("test") >= 0 && c.join(" ").indexOf("t/s") >= 0) { head = c; return; }
    const col = function (n, def) { const k = head ? head.indexOf(n) : -1; return k >= 0 ? c[k] : def; };
    const test = col("test", c.filter(function (x) { return /^(pp|tg)\d+/.test(x); })[0] || ""), ts = parseFloat(col("t/s", c[c.length - 1]));
    if (!/^(pp|tg)\d+/.test(test) || !isFinite(ts)) return;
    if (/^pp/.test(test)) r.pp = ts; else r.tg = ts;
    r.backend = col("backend", c[3] || ""); r.ngl = col("ngl", ""); r.threads = col("threads", ""); r.size = col("size", c[1] || "");
  });
  return r;
}
function benchFmt(v) { return v >= 100 ? String(Math.round(v)) : (Math.round(v * 10) / 10).toFixed(1); }
function benchCfg(r) { return [r.mode === "hybrid" ? "CPU+GPU" : r.mode === "cpu" ? "CPU" : (r.backend || "?"), (r.ngl === "" ? "" : r.ngl + tr(" GPU layers", " GPU slojeva")), (r.threads ? r.threads + tr(" threads", " niti") : ""), (r.cores ? tr("cores ", "jezgre ") + r.cores : tr("all cores", "sve jezgre")), (r.fa ? tr("FA on", "FA uklj.") : "")].filter(Boolean).join(" · "); }
function benchCard(m) {
  const runs = m.benchRuns || [];
  if (!runs.length && !m.bench && !m.benchErr) return "";
  let h = '<div class="x-bench"><div class="x-benchh"><b>' + esc(tr("Speed test", "Brzinski test")) + '</b></div>';
  if (m.benchErr) h += '<p class="x-bencherr">' + esc(m.benchErr) + '</p>';
  if (runs.length) {
    const r = runs[0]; let best = 0; runs.forEach(function (x, k) { if (x.tg > runs[best].tg) best = k; });
    const tps = esc(tr("tokens/s", "tokena/s"));
    h += '<div class="x-benchnums"><div><span>' + esc(tr("Prompt", "Upit")) + '</span><b>' + benchFmt(r.pp) + '</b><small>' + tps + '</small></div><div><span>' + esc(tr("Generation", "Generiranje")) + '</span><b>' + benchFmt(r.tg) + '</b><small>' + tps + '</small></div></div>'
      + '<p class="x-benchcfg">' + esc(benchCfg(r)) + (best === 0 && runs.length > 1 ? ' · <b>' + esc(tr("best so far", "najbolje dosad")) + '</b>' : '') + '</p>';
    if (runs.length > 1) h += '<div class="x-benchhist"><span>' + esc(tr("Earlier runs", "Ranija mjerenja")) + '</span>' + runs.slice(1).map(function (x, k) { return '<div' + (best === k + 1 ? ' class="best"' : '') + '><b>' + benchFmt(x.pp) + ' / ' + benchFmt(x.tg) + '</b><small>' + esc(benchCfg(x)) + (best === k + 1 ? ' · ' + esc(tr("best", "najbolje")) : '') + '</small></div>'; }).join("") + '</div>';
  }
  const raw = runs.length ? runs[0].raw : m.bench;
  if (raw) h += '<details class="x-benchrawd"><summary>' + esc(tr("Raw output", "Sirovi izlaz")) + '</summary><pre class="x-benchraw">' + esc(raw) + '</pre></details>';
  return h + '</div>';
}
/* ---- "?" help windows ---- */
/* 2.5.0: one group per kernel policy, exactly as related_cpus says (MClock, the reader every screen uses); never merged by
   clock and never named by guess. The small line shows only what the kernel says (CPU part, capacity). */
function coreGroups() {
  return (readPhone().clusters || []).filter(function (c) { return c.ids && c.ids.length; }).map(function (c) {
    const a = c.ids[0], b = c.ids[c.ids.length - 1];
    return { from: a, to: b, n: c.ids.length, max: c.hw, range: a === b ? String(a) : a + "-" + b, kind: MClock.facts(c) || MClock.label(c) };
  });
}
function coreLayoutHtml() {
  const g = coreGroups();
  if (!g.length) return '<p class="x-muted">' + esc(tr("Could not read this phone's cores here. In Termux run:", "Ovdje nije moguće pročitati jezgre ovog mobitela. U Termuxu pokreni:")) + ' <code>cat /sys/devices/system/cpu/cpu*/cpufreq/cpuinfo_max_freq</code> ' + esc(tr("(one line per core, cpu0 first).", "(jedan redak po jezgri, prvo cpu0).")) + '</p>';
  const fast = g.slice().sort(function (a, b) { return b.max - a.max; }), top = fast.filter(function (x) { return x.n > 1; })[0] || fast[0], two = fast.slice(0, 2).sort(function (a, b) { return a.from - b.from; });
  const pair = two.length === 2 && two[0].to + 1 === two[1].from ? { range: two[0].from + "-" + two[1].to, n: two[0].n + two[1].n } : null;
  const cores = function (n) { return n + tr(n === 1 ? " core" : " cores", n === 1 ? " jezgra" : n < 5 ? " jezgre" : " jezgri"); };
  return '<p class="x-hsub">' + esc(tr("This phone", "Ovaj mobitel")) + '</p><div class="x-hcores">' + g.map(function (x) { return '<div><b>' + x.range + '</b><span>' + esc(cores(x.n) + tr(" · up to ", " · do ")) + (x.max / 1000).toFixed(2) + ' GHz</span><small>' + esc(x.kind) + '</small></div>'; }).join("") + '</div>'
    + '<p class="x-muted">' + esc(tr("Examples for this phone:", "Primjeri za ovaj mobitel:")) + ' <code>' + top.range + '</code> ' + esc(tr("with threads", "uz niti")) + ' <code>' + top.n + '</code>' + (pair ? ', ' + esc(tr("or", "ili")) + ' <code>' + pair.range + '</code> ' + esc(tr("with threads", "uz niti")) + ' <code>' + pair.n + '</code>' : '') + '.</p>';
}
/* each entry: English and Croatian [title, text]; cores: add this phone's core layout; layers: add the model's layer count */
const HELP = {
  backend: { en: ["Backend", '<p><b>GPU</b>: all layers on the GPU (Vulkan). Usually fastest for small models.</p><p><b>CPU only</b>: no GPU (-ngl 0). Safe when Vulkan crashes.</p><p><b>CPU + GPU</b>: some layers on the GPU, the rest on the CPU. Set how many in <b>GPU layers</b>. Use it when the model does not fit in GPU memory or GPU alone is slow.</p><p><b>Auto</b>: tries GPU, falls back to CPU if it fails. For beginners.</p>'],
    hr: ["Pokretanje", '<p><b>GPU</b>: svi slojevi na GPU-u (Vulkan). Za male modele obično najbrže.</p><p><b>Samo CPU</b>: bez GPU-a (-ngl 0). Sigurno kad se Vulkan ruši.</p><p><b>CPU + GPU</b>: dio slojeva na GPU-u, ostatak na CPU-u. Koliko, postaviš u <b>GPU slojevi</b>. Koristi kad model ne stane u memoriju GPU-a ili je sam GPU spor.</p><p><b>Auto</b>: pokuša GPU, a ako ne uspije, prelazi na CPU. Za početnike.</p>'] },
  threads: { cores: true, en: ["Threads (-t)", '<p>How many CPU threads llama uses. Type one number, e.g. <code>3</code>.</p><p>Rule: use the same number as the cores you pin in <b>CPU cores</b> (6-8 is 3 cores → <code>3</code>). More threads than cores is slower.</p>'],
    hr: ["Niti (-t)", '<p>Koliko CPU niti llama koristi. Upiši jedan broj, npr. <code>3</code>.</p><p>Pravilo: isti broj kao jezgri koje odabereš u <b>CPU jezgre</b> (6-8 su 3 jezgre → <code>3</code>). Više niti nego jezgri je sporije.</p>'] },
  cores: { cores: true, en: ["CPU cores (taskset -c)", '<p>Which cores llama may run on. Empty = all cores.</p><p>Write a range or a list: <code>6-8</code>, <code>4-7</code>, <code>2,3,6</code>. Core numbers start at 0.</p><p>Pin to the fast cores and set <b>Threads</b> to how many you picked. Slow (efficiency) cores pull the speed down.</p><p class="x-muted">Uses <code>taskset</code> (pkg install util-linux). Not every phone is the same: the list below is read from this phone.</p>'],
    hr: ["CPU jezgre (taskset -c)", '<p>Na kojim jezgrama llama smije raditi. Prazno = sve jezgre.</p><p>Upiši raspon ili popis: <code>6-8</code>, <code>4-7</code>, <code>2,3,6</code>. Brojevi jezgri počinju od 0.</p><p>Odaberi brze jezgre i u <b>Niti</b> upiši koliko si ih odabrao. Spore (štedljive) jezgre smanjuju brzinu.</p><p class="x-muted">Koristi <code>taskset</code> (pkg install util-linux). Nije svaki mobitel isti: popis ispod pročitan je s ovog mobitela.</p>'] },
  ngl: { layers: true, en: ["GPU layers (-ngl)", '<p>How many model layers go to the GPU.</p><p><b>GPU</b>: leave 99 (all). <b>CPU only</b>: ignored (0). <b>CPU + GPU</b>: type a part, e.g. <code>14</code> of 28. Empty or 99 there = half.</p><p>More layers on the GPU = less CPU work but more GPU memory. If loading fails, lower it.</p>'],
    hr: ["GPU slojevi (-ngl)", '<p>Koliko slojeva modela ide na GPU.</p><p><b>GPU</b>: ostavi 99 (svi). <b>Samo CPU</b>: zanemaruje se (0). <b>CPU + GPU</b>: upiši dio, npr. <code>14</code> od 28. Prazno ili 99 tamo = pola.</p><p>Više slojeva na GPU-u = manje posla za CPU, ali više memorije GPU-a. Ako se model ne učita, smanji broj.</p>'] },
  ctx: { en: ["Context (-c)", '<p>How many tokens the model keeps in mind (your messages + its answers). E.g. <code>4096</code>, <code>8192</code>.</p><p>Bigger needs more RAM. The Memory check page shows what fits.</p>'],
    hr: ["Kontekst (-c)", '<p>Koliko tokena model pamti (tvoje poruke + njegovi odgovori). Npr. <code>4096</code>, <code>8192</code>.</p><p>Veći treba više RAM-a. Stranica provjere memorije pokazuje što stane.</p>'] },
  b: { en: ["Batch (-b)", '<p>Tokens read per step when the prompt is processed. Empty = llama default (2048). Smaller, e.g. <code>512</code>, saves RAM.</p>'],
    hr: ["Serija (-b)", '<p>Koliko tokena se čita po koraku dok se obrađuje upit. Prazno = zadano u llami (2048). Manje, npr. <code>512</code>, štedi RAM.</p>'] },
  ub: { en: ["Micro batch (-ub)", '<p>Physical batch size, must be ≤ Batch. Empty = default (512). Try <code>256</code> or <code>128</code> if the GPU runs out of memory.</p>'],
    hr: ["Mikro serija (-ub)", '<p>Stvarna veličina serije, mora biti ≤ Serija. Prazno = zadano (512). Probaj <code>256</code> ili <code>128</code> ako GPU-u ponestane memorije.</p>'] },
  n: { en: ["Max reply (-n)", '<p>Longest answer in tokens. Empty = no limit. E.g. <code>512</code> keeps replies short.</p>'],
    hr: ["Najdulji odgovor (-n)", '<p>Najdulji odgovor u tokenima. Prazno = bez ograničenja. Npr. <code>512</code> drži odgovore kratkima.</p>'] },
  fa: { en: ["Flash attention (-fa)", '<p>Faster attention, less memory. <b>Auto</b> lets llama decide. Needed for q8_0/q4_0 KV cache. Turn <b>Off</b> if the model fails to load on the GPU.</p>'],
    hr: ["Flash attention (-fa)", '<p>Brža pažnja, manje memorije. <b>Auto</b> pušta llamu da odluči. Potrebno za q8_0/q4_0 KV predmemoriju. Stavi <b>Isključeno</b> ako se model ne učita na GPU.</p>'] },
  ctk: { en: ["KV cache (-ctk/-ctv)", '<p>How the context memory is stored. <b>f16</b> is default. <b>q8_0</b> halves it, <b>q4_0</b> quarters it, with a small quality loss. Q8/Q4 usually need flash attention on.</p>'],
    hr: ["KV predmemorija (-ctk/-ctv)", '<p>Kako se sprema memorija konteksta. <b>f16</b> je zadano. <b>q8_0</b> je prepolovi, <b>q4_0</b> smanji na četvrtinu, uz mali gubitak kvalitete. Q8/Q4 obično trebaju uključen flash attention.</p>'] },
  extra: { en: ["Extra flags", '<p>Any other llama-server flags, typed as in Termux, e.g. <code>--temp 0.6 --top-k 20</code>.</p><p>For core pinning use the <b>CPU cores</b> field, not here.</p>'],
    hr: ["Dodatne zastavice", '<p>Bilo koje druge llama-server zastavice, upisane kao u Termuxu, npr. <code>--temp 0.6 --top-k 20</code>.</p><p>Za odabir jezgri koristi polje <b>CPU jezgre</b>, ne ovo.</p>'] }
};
function showHelp(key, i) {
  const h = HELP[key]; if (!h) return;
  const d = h[uiLang()] || h.en;
  const m = X.mesh.models[Number(i)], tu = m ? meshTuneFor(m) : null;
  let body = d[1];
  if (h.cores) body += coreLayoutHtml();
  if (h.layers && m) body += '<p class="x-muted">' + esc((m.meta && m.meta.layers ? m.name + tr(" has " + m.meta.layers + " layers.", " ima " + m.meta.layers + " slojeva.") : tr("Layer count unknown: run Memory check on this model to read it.", "Broj slojeva nije poznat: pokreni provjeru memorije za ovaj model da ga pročitaš.")) + (tu && tu.backend === "hybrid" ? tr(" CPU + GPU will use ", " CPU + GPU će koristiti ") + meshNgl(m, tu) + "." : "")) + '</p>';
  if (tu && (key === "cores" || key === "threads")) body += '<p class="x-muted">' + esc(tr("Now: threads " + tu.threads + ", cores " + (tu.cores || "all") + ".", "Sada: niti " + tu.threads + ", jezgre " + (tu.cores || "sve") + ".")) + '</p>';
  closeHelp();
  const w = document.createElement("div"); w.id = "xhelp";
  w.innerHTML = '<div class="x-hdim"></div><div class="x-hpop" role="dialog"><div class="x-hhead"><b>' + esc(d[0]) + '</b><button type="button" class="x-ib sm" id="xhclose" aria-label="' + esc(tr("Close", "Zatvori")) + '">✕</button></div><div class="x-hbody">' + body + '</div></div>';
  document.body.appendChild(w);
  w.querySelector(".x-hdim").onclick = closeHelp; w.querySelector("#xhclose").onclick = closeHelp;
}
function closeHelp() { const w = document.getElementById("xhelp"); if (w) w.remove(); }
document.addEventListener("click", function (e) {
  const b = e.target && e.target.closest && e.target.closest("[data-xhelp]"); if (!b) return;
  e.preventDefault(); e.stopPropagation(); const v = b.getAttribute("data-xhelp").split("|"); showHelp(v[0], v[1]);
}, true);
let fitUi = { ctk: "", busy: "", msg: "" };
function fitBody() {
  const r = readPhone(), avail = (r.memAvail || 0) * 1024, store = fitStore();
  const ms = meshModels().slice().sort(bySize);
  let h = '<p class="x-muted">Will a model run on this phone, and at which context? <b>Estimated</b> comes from the file and this phone\'s free RAM. <b>Tested</b> appears only after the model really ran a prompt of the full length at that context here; it saves speed and peak RAM.</p>'
    + '<div class="x-card"><div class="x-cardh"><b>This phone now</b><span>' + (avail ? (avail / 1073741824).toFixed(1) + " GB free" : "—") + '</span></div><p class="x-muted">' + (r.memTotal ? (r.memTotal / 1048576).toFixed(1) + " GB RAM. " : "") + 'Free RAM changes with what is open; Release RAM in Phone and model frees more.</p>'
    + '<label class="x-muted">KV cache for the estimate<select class="field" id="xfitctk"><option value="">Each model\'s own setting</option><option value="f16">f16</option><option value="q8_0">q8_0</option><option value="q4_0">q4_0</option></select></label></div>';
  if (!ms.length) return h + '<p class="x-muted">No local models yet. Add them in Local models, then come back.</p>';
  ms.forEach(function (m) {
    const i = X.mesh.models.indexOf(m), tu = meshTuneFor(m), ctk = fitUi.ctk || tu.ctk || "f16";
    h += '<div class="x-card"><div class="x-cardh"><b>' + esc(m.name) + '</b><span>' + paramsOf(m) + 'B' + (m.bytes ? " · " + (m.bytes / 1073741824).toFixed(1) + " GB" : "") + '</span></div>'
      + '<p class="x-muted">' + (m.meta ? esc(m.meta.arch) + " · " + m.meta.layers + " layers · " + m.meta.nKv + " KV heads" + (m.meta.trainCtx ? " · trained to " + Math.round(m.meta.trainCtx / 1024) + "k" : "") : "Model details not read yet (estimate uses its size).") + '</p>';
    CTXS.forEach(function (c) {
      const e = fitEstimate(m, c, ctk), be = fitBackendName(m);
      const st2 = !avail ? ["", "—"] : e.need <= avail * 0.85 ? ["ok", "Fits"] : e.need <= avail ? ["warn", "Tight"] : ["bad", "Too big"];
      const tested = store.find(function (x) { return x.file === meshPath(m.file) && x.ctx === c && x.ctk === ctk && x.ok; });
      const fail = !tested && store.find(function (x) { return x.file === meshPath(m.file) && x.ctx === c && x.ctk === ctk && !x.ok; });
      h += '<div class="x-memrow"><span><b>' + (c / 1024) + 'k context · ' + esc(ctk) + ' cache · ' + esc(tested ? tested.backend : be) + '</b><small>' + (e.need / 1073741824).toFixed(2) + ' GB needed (model ' + ((m.bytes || paramsOf(m) * 0.62e9) / 1073741824).toFixed(1) + (m.bytes ? '' : ' est.') + ' + KV ' + (e.kv / 1073741824).toFixed(2) + ')' + (e.exact ? "" : " · rough") + ' · ' + st2[1]
        + (tested ? '<br><b>Tested on this phone</b> ' + esc(tested.date) + ': ' + tested.tg + ' t/s · prompt ' + tested.pp + ' t/s · peak ' + (tested.peakMB / 1024).toFixed(2) + ' GB · ' + tested.promptN + ' tokens' : fail ? '<br>Test did not pass: ' + esc(fail.why || "") : '<br>Estimated') + '</small></span>'
        + '<span class="x-mini"><button type="button" data-xfittest="' + i + '|' + c + '|' + ctk + '"' + (fitUi.busy ? " disabled" : "") + '>' + (fitUi.busy === i + "|" + c ? "Testing…" : tested ? "Test again" : "Test") + '</button></span></div>';
    });
    h += '<div class="x-btns"><button type="button" class="x-btn ghost" data-xfitmeta="' + i + '">' + (m.meta ? "Read details again" : "Read model details") + '</button></div></div>';
  });
  if (fitUi.msg) h += '<p class="x-muted" role="status">' + esc(fitUi.msg) + '</p>';
  h += '<p class="x-muted">A test loads the model with that context, cache and backend, sends a prompt that fills the context, and keeps the result only if llama-server really processed at least 90% of it. The loaded chat model is unloaded during the test.</p>';
  return h;
}
function fitReadMeta(m) {
  if (busy || fitUi.busy) { toast("Wait for the current job"); return; }
  fitUi.busy = "meta"; fitUi.msg = "Reading " + m.name + "…"; paint();
  termuxRun('F=' + sq(meshPath(m.file)) + '\n[ -f "$F" ] || { echo MISSING; exit 3; }\necho "SIZE $(stat -c %s "$F")"\necho -n "B64 "; head -c 49152 "$F" | base64 | tr -d "\\n"; echo', 120).then(function (r) {
    fitUi.busy = "";
    const o = String(r.out || "");
    if (/MISSING/.test(o)) { m.missing = true; fitUi.msg = m.name + ": file not found."; saveX(); paint(); return; }
    const sz = (o.match(/SIZE (\d+)/) || [])[1]; if (sz) m.bytes = Number(sz);
    const meta = ggufMeta((o.match(/B64 ([A-Za-z0-9+\/=]+)/) || [])[1]);
    if (meta) { m.meta = meta; fitUi.msg = m.name + ": " + meta.layers + " layers, " + meta.nKv + " KV heads."; } else fitUi.msg = m.name + ": could not read the details; the estimate uses its size.";
    saveX(); paint();
  });
}
function fitTest(m, ctx, ctk) {
  if (busy || fitUi.busy) { toast("Wait for the current job"); return; }
  const i = X.mesh.models.indexOf(m);
  fitUi.busy = i + "|" + ctx; fitUi.msg = "Testing " + m.name + " at " + (ctx / 1024) + "k (" + ctk + ")…"; paint();
  const tune = Object.assign({}, m.tune || {}, { ctx: ctx, ctk: ctk, n: "" });
  const mm = Object.assign({}, m, { tune: tune });
  const lines = Math.max(16, Math.floor((ctx - 160) / 10.2));
  const script = meshScript(mm).replace("echo READY; echo \"BACKEND $BK\"; exit 0;", "OKSRV=1; break 2;").replace(/echo FAIL; tail -12 \$L; exit 1$/, '[ "$OKSRV" = 1 ] || { echo FAIL; tail -12 $L; exit 1; }')
    + '\n' + 'curl -s -m 2 http://127.0.0.1:8080/health | grep -q ok || { echo "TESTFAIL server did not start"; tail -8 $L; exit 1; }\n'
    + 'P=$(yes "The quick brown fox jumps over the lazy dog near the river bank" | head -n ' + lines + ' | tr "\\n" " ")\n'
    + 'printf \'{"prompt":"%s","n_predict":16,"cache_prompt":false}\' "$P" > ~/.meridian/fit-req.json\n'
    + 'R=$(curl -s -m 600 http://127.0.0.1:8080/completion -H "Content-Type: application/json" -d @$HOME/.meridian/fit-req.json)\n'
    + 'PID=$(pgrep -x llama-server | head -n 1); HWM=$(grep VmHWM /proc/$PID/status 2>/dev/null | tr -dc 0-9)\n'
    + 'BK=CPU; grep -qiE "offloaded [1-9][0-9]*/" $L && { grep -qi opencl $L && BK=OpenCL || BK=Vulkan; }\n'
    + 'echo "TEST|$(echo "$R" | grep -o \'"prompt_n":[0-9]*\' | head -1 | tr -dc 0-9)|$(echo "$R" | grep -o \'"predicted_per_second":[0-9.]*\' | head -1 | cut -d: -f2)|$(echo "$R" | grep -o \'"prompt_per_second":[0-9.]*\' | head -1 | cut -d: -f2)|${HWM:-0}|$BK|$(getprop ro.product.model)"\n'
    + 'echo "$R" | grep -o \'"error"[^}]*\' | head -1\n';
  X.mesh.loaded = ""; saveX();
  termuxRun(script, 1600).then(function (r) {
    fitUi.busy = "";
    const o = String(r.out || ""), t = (o.match(/TEST\|([^\n]*)/) || [])[1];
    if (/MISSING/.test(o)) { fitUi.msg = m.name + ": file not found."; paint(); return; }
    const rec = { file: meshPath(m.file), name: m.name, params: paramsOf(m), ctx: ctx, ctk: ctk, date: new Date().toISOString().slice(0, 10) };
    if (!t) { rec.ok = false; rec.why = (o.match(/TESTFAIL ([^\n]*)/) || [])[1] || o.split("\n").filter(Boolean).slice(-2).join(" ").slice(0, 140) || "no answer"; rec.backend = fitBackendName(m); fitSave(rec); fitUi.msg = m.name + " " + (ctx / 1024) + "k: did not run (" + rec.why + ")."; paint(); return; }
    const f = t.split("|");
    rec.promptN = Number(f[0]) || 0; rec.tg = Math.round((Number(f[1]) || 0) * 10) / 10; rec.pp = Math.round(Number(f[2]) || 0); rec.peakMB = Math.round((Number(f[3]) || 0) / 1024); rec.backend = f[4] || "?"; rec.device = f[5] || "";
    rec.ok = rec.promptN >= ctx * 0.9;
    if (!rec.ok) rec.why = "processed " + rec.promptN + " of " + ctx + " tokens";
    fitSave(rec);
    fitUi.msg = rec.ok ? m.name + " " + (ctx / 1024) + "k: tested on this phone." : m.name + " " + (ctx / 1024) + "k: " + rec.why + ".";
    paint();
  });
}

/* ---------- send ---------- */
async function sendMessage() {
  if (busy) return;
  if (!X.choice) { xsheet = "choose"; paint(); return; }
  if (X.choice === "local" && !meshUsable().length) { toast("Add a model first (Local models)."); xsheet = "mesh"; paint(); return; }
  if (listening) stopVoice();
  if (!view.id || !chats.some(function (x) { return x.id === view.id; })) {
    const c0 = { id: uid(), title: "New chat", updated: Date.now(), messages: [], seat: cfg.activeSeat, project: X.activeProject || "" };
    chats.unshift(c0); view = { name: "room", id: c0.id };
  }
  const c = curChat(); if (!c) return;
  const text = (draft || "").trim();
  if (!text && !pendingAtt.length) return;
  const blocked = contentBlocked(text);
  const att = pendingAtt.slice(); pendingAtt = [];
  // Project files ride along with every message in that project.
  const p = proj();
  const projFiles = p ? (p.files || []).map(function (fid) { return X.files.find(function (f) { return f.id === fid; }); }).filter(Boolean) : [];
  const images = [], texts = [];
  for (const a of att.concat(projFiles.filter(function (f) { return !att.some(function (x) { return x.id === f.id; }); }))) {
    const body = await fget(a.id);
    if (!body) continue;
    if (a.kind === "image") images.push(body);
    else texts.push(body);
  }
  turnPayload = { images: images, text: (pendingFacts ? pendingFacts + (texts.length ? "\n\n" : "") : "") + (texts.length ? "Attached files:\n" + texts.join("\n\n").slice(0, 400000) : "") };
  pendingFacts = "";
  draft = ""; busy = true;
  const shownLabel = xShown; xShown = null;
  c.messages.push({ role: "user", content: text || "(see attachments)", shown: shownLabel || text, tool: !!shownLabel, ts: Date.now(), att: att.map(function (a) { return { name: a.name, size: a.size, kind: a.kind, count: a.count, thumb: a.thumb }; }) });
  if (c.messages.length === 1 && !c.named) c.title = (text || att.map(function (a) { return a.name; }).join(", ")).slice(0, 40);
  c.updated = Date.now(); saveChats(chats); paint();
  if (blocked) {
    live = null; c.messages.push({ role: "assistant", content: blocked, ts: Date.now(), seat: seatName(cfg.activeSeat) });
    c.updated = Date.now(); saveChats(chats); busy = false; turnPayload = null; paint(); return;
  }
  let queue = seatsForTurn();
  let meshPick = null, startFail = [];
  if (X.mesh && X.mesh.on && !shownLabel) meshPick = meshRoute(text, images.length > 0, texts.length > 0, 0);
  else if (X.mesh && X.mesh.on) { const lm = meshModels().find(function (m) { return m.id === X.mesh.loaded; }); if (lm) meshPick = { m: lm, why: "same model", need: 0 }; else meshPick = meshRoute(text, false, false, 0); }
  meshTurnLevel = meshPick ? (meshPick.need || meshLevel(meshPick.m)) : 0;
  if (meshPick) {
    const base = (cfg.seats || []).find(function (x) { return x.id === "localqwen"; }) || { id: "localqwen", name: "Local" };
    const ms = Object.assign({}, base, { id: "localqwen", name: meshPick.m.name, mode: "online", provider: "custom", model: "local" });
    if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(cfg.baseUrl || "")) { cfg.baseUrl = "http://127.0.0.1:8080/v1"; try { saveCfg(cfg); } catch (e) {} }
    queue = [ms].concat(queue.filter(function (x) { return x.stay && x.id !== "localqwen" && x.provider !== "custom" && x.mode !== "local"; }));
    try { if (!MeridianPhone.hasProviderKey("custom")) MeridianPhone.saveProviderKey("custom", "local"); } catch (e) {}
    const tried = [];
    while (meshPick && X.mesh.loaded !== meshPick.m.id) {
      live = { id: "", text: "", status: (tried.length ? tried.map(meshName).join(" → ") + " → " : "") + "Loading " + meshPick.m.name + "…", seat: meshPick.m.name }; turnStart = turnStart || Date.now(); paint();
      const lr0 = await meshLoad(meshPick.m);
      if (lr0.ok) { meshPick.lr = lr0; break; }
      tried.push(meshPick.m.id);
      /* 2.4.5: a model that does not start hands over to the next bigger one */
      const up = lr0.missing ? null : meshNext(meshPick.m, tried);
      const alt = lr0.missing ? meshRoute(text, images.length > 0, texts.length > 0, 0, tried) : up ? { m: up, why: meshPick.why, need: meshPick.need } : null;
      if (!alt) { meshPick.lr = lr0; break; }
      if (!lr0.missing) startFail.push(meshPick.m.name);
      meshPick = alt; meshTurnLevel = meshLevel(alt.m); ms.name = alt.m.name;
    }
    if (meshPick && meshPick.lr && !meshPick.lr.ok) {
      const lr = meshPick.lr;
      if (!lr.ok) { live = null; c.messages.push({ role: "assistant", content: (startFail.length ? startFail.join(" and ") + " did not start. " : "") + lr.msg, ts: Date.now(), seat: meshPick.m.name, mesh: "Mesh · " + meshPick.why }); c.updated = Date.now(); saveChats(chats); busy = false; turnPayload = null; clearInterval(turnTimer); turnStart = 0; paint(); return; }
    }
  }
  let ctx = { text: "", used: [], sources: [] };
  if (!shownLabel) { try { ctx = await gatherContext(text, meshPick && meshPick.m ? paramsOf(meshPick.m) : 0, att.length > 0, !!(meshPick && smallModel(meshPick.m))); } catch (e) {} }
  if (ctx.text) turnPayload.text = ctx.text + (turnPayload.text ? "\n\n" + turnPayload.text : "");
  /* 2.4.5: without web results the first model may ask for one search with a NEED_WEB line */
  let needOk = !shownLabel && !ctx.web && X.web !== "off" && !smallTalk(text) && vpnOk();
  if (needOk) turnPayload.text = (turnPayload.text ? turnPayload.text + "\n\n" : "") + NEED_HINT;
  const escHint = "[If this needs knowledge or reasoning you do not have, reply with only the word ESCALATE.]";
  if (meshPick && meshTune().auto && !X.mesh.lock && meshNext(meshPick.m)) turnPayload.text = (turnPayload.text ? turnPayload.text + "\n\n" : "") + escHint;
  /* 2.4.5: heat stop for local answers: the battery is read every 5 s while the model answers */
  let heat = null, heatT = 0;
  if (meshPick && meshTune().heatC) {
    const lim = meshTune().heatC;
    const watch = function () {
      if (!busy) return;
      let v = -1000; try { v = Number(MeridianPhone.batteryTemp()); } catch (e) {}
      const t = v > 200 ? v / 10 : v;
      if (t >= lim && live && live.id) { heat = { t: t, lim: lim }; cancelTurn(live.id); return; }
      heatT = setTimeout(watch, 5000);
    };
    heatT = setTimeout(watch, 5000);
  }
  let failed = false;
  /* one answer from a seat; an error comes back as text with failed = true; repeated rules are taken out */
  const ask = async function (s2) {
    try {
      const t = await agentTurn(c.messages, s2); failed = false;
      if (!meshPick) return t;
      const cur = meshModels().find(function (m) { return m.id === X.mesh.loaded; });
      learnOverhead(cur, t);
      return stripEcho(t, lastBrief);
    } catch (e) { failed = true; return s2.name + ": " + (e.message || e); }
  };
  for (let i = 0; i < queue.length; i++) {
    let seat = queue[i]; let reply;
    reply = await ask(seat);
    if (meshPick && i === 0 && failed && /Failed to connect|ECONNREFUSED|Connection refused/i.test(String(reply))) {
      live = { id: "", text: "", status: "Starting " + meshPick.m.name + "…", seat: meshPick.m.name }; paint();
      X.mesh.loaded = "";
      const lr = await meshLoad(meshPick.m);
      if (lr.ok) { reply = await ask(seat); } else { reply = lr.msg; failed = false; }
    }
    const path = [meshPick ? meshPick.m.name : ""], notes = [];
    if (i === 0 && startFail.length) notes.push(startFail.join(" and ") + " did not start");
    /* 2.4.5: an error from llama-server is not shown raw. A chat template that refuses the system message gets the rules
       in the first user message (once per model); a context error or another error steps up to the next bigger model. */
    for (let tries = 0; meshPick && i === 0 && failed && !heat && tries < 4; tries++) {
      const m0 = meshPick.m, er = String(reply);
      if (TPL_RX.test(er) && !m0.sysInUser) { m0.sysInUser = true; saveX(); reply = await ask(seat); continue; }
      const cx = ctxErr(er);
      if (cx) {
        if (cx.nctx) m0.nctx = cx.nctx;
        if (cx.prompt && lastFit && lastFit.model === m0.id) { m0.lastPrompt = { tokens: cx.prompt, est: lastFit.est, at: Date.now(), exact: true }; noteOverhead(m0, cx.prompt - lastFit.est); }
        saveX();
      }
      const why = cx ? m0.name + "'s context was too small" + (cx.nctx ? " (" + cx.nctx + " tokens)" : "") : m0.name + " could not answer (" + errShort(er) + ")";
      let nx = meshNext(m0);
      if (!nx) {
        reply = cx ? m0.name + "'s context" + (cx.nctx ? " (" + cx.nctx + " tokens)" : "") + " is too small for this message. Raise Context in Local models, or add a bigger model."
          : m0.name + " could not answer: " + errShort(er) + ".";
        failed = false; break;
      }
      live = { id: "", text: "", status: path.concat([nx.name]).join(" → ") + " · loading…", seat: nx.name }; paint();
      let lr = await meshLoad(nx);
      while (!lr.ok && lr.missing) { const n2 = meshNext(nx); if (!n2) break; nx = n2; lr = await meshLoad(nx); }
      if (!lr.ok) { reply = why + ". " + String(lr.msg).split("\n")[0]; failed = false; break; }
      notes.push(why); path.push(nx.name);
      meshPick = { m: nx, why: meshPick.why.split(" · ")[0] + " · " + path.join(" → "), need: meshPick.need };
      meshTurnLevel = meshLevel(nx);
      seat = Object.assign({}, seat, { name: nx.name });
      reply = await ask(seat);
    }
    if (heat) reply = "Stopped: battery at " + Math.round(heat.t) + " °C (limit " + heat.lim + " °C). Let the phone cool down, then ask again.";
    /* NEED_WEB: one search and one retry, never more; the other seats do not get the hint */
    if (i === 0 && needOk) {
      needOk = false;
      turnPayload.text = String(turnPayload.text || "").replace("\n\n" + NEED_HINT, "").replace(NEED_HINT, "");
      const nm = String(reply).match(NEED_RX);
      if (nm) {
        const q = nm[1].replace(/[<>*`]/g, "").trim().slice(0, 200);
        live = { id: "", text: "", status: "Searching the web: " + q, seat: seat.name }; webBusy = true; paint();
        await new Promise(function (r) { setTimeout(r, 40); });
        const wb = webBlock(q, !!ctx.noCard);
        webBusy = false;
        if (wb.text) {
          turnPayload.text = (turnPayload.text ? turnPayload.text + "\n\n" : "") + wb.text;
          ctx.sources = wb.sources; ctx.web = true; ctx.query = q; ctx.engine = wb.engine;
          reply = await ask(seat);
        } else reply = String(reply).replace(NEED_ALL, "").trim() || ("Web search found nothing for \"" + q + "\" (" + wb.engine + ": " + String(wb.err).slice(0, 80) + ").");
      }
    }
    /* Too hard for this model: load the next stronger one and ask again (at most twice). */
    let hops = 0;
    while (meshPick && i === 0 && !heat && !failed && meshTune().auto && !X.mesh.lock && hops < 3 && meshWeak(reply, meshPick.need)) {
      let nx = meshNext(meshPick.m); if (!nx) break;
      hops++;
      live = { id: "", text: "", status: path.concat([nx.name]).join(" → ") + " · loading…", seat: nx.name }; paint();
      let lr = await meshLoad(nx);
      while (!lr.ok && lr.missing) { const n2 = meshNext(nx); if (!n2) break; nx = n2; live.status = path.concat([nx.name]).join(" → ") + " · loading…"; paint(); lr = await meshLoad(nx); }
      path.push(nx.name);
      meshPick = { m: nx, why: meshPick.why.split(" · ")[0] + " · " + path.join(" → "), need: meshPick.need };
      meshTurnLevel = meshLevel(nx);
      if (!meshNext(nx) && turnPayload && turnPayload.text) turnPayload.text = turnPayload.text.replace(escHint, "");
      if (!lr.ok) { reply = lr.msg; break; }
      seat = Object.assign({}, seat, { name: nx.name });
      reply = await ask(seat);
    }
    if (meshPick && i === 0) reply = String(reply).replace(/^\s*ESCALATE\s*$/m, "").trim() || "(no answer)";
    reply = String(reply).replace(NEED_ALL, "").trim() || "(no answer)";
    live = null;
    const outBlock = contentBlocked(reply); if (outBlock) reply = outBlock;
    reply = String(reply).replace(new RegExp("^\\s*(" + (cfg.seats || []).map(function (x) { return String(x.name).replace(/[^\w ]/g, ""); }).filter(Boolean).join("|") + "):\\s*(?=\\S)"), "");
    if (/No local model yet/i.test(reply)) reply = seat.name + ": no local model yet. Open the menu → Local models and add one.";
    const lessonFree = String(reply).replace(LESSON_RE, "").replace(/\n{3,}/g, "\n\n").trim();
    let shownReply = lessonFree || String(reply).replace(/^\s*[-*]?\s*\**LESSON\b[^:\n]{0,24}:\s*/gmi, "").trim();
    /* 2026-11-12: LEARN_CARD → a learned card (ICM, never proven), OPEN_APP → an Open button under the answer (a tap opens it) */
    const lr = outBlock ? null : learnFromReply(shownReply, ctx, seat.name);
    if (lr) shownReply = lr.clean || shownReply;
    /* 2026-11-13: RUN_COMMAND: <app>: <command> from the model → a Run button (the person taps and confirms); missing apps said plainly */
    let runCmds = [];
    if (!outBlock && window.MeridianRoster) { try { const pr = MeridianRoster.proposals(shownReply); runCmds = pr.cmds; if (pr.cmds.length || pr.refused.length) shownReply = (pr.clean || shownReply) + (pr.refused.length ? "\n\n_" + tr("Not offered", "Nije ponuđeno") + ": " + pr.refused.join("; ") + "._" : ""); } catch (e) {} }
    if (meshPick && i === 0 && notes.length && !failed && !heat) shownReply = "_" + notes.join("; ") + "; " + meshPick.m.name + " answered._\n\n" + shownReply;
    c.messages.push({ role: "assistant", content: shownReply, cmds: runCmds, open: lr ? lr.open.map(function (f) { return f.id; }) : [], learned: lr ? lr.saved.map(function (r) { return r.card.id; }) : [], ts: Date.now(), seat: seat.name, mesh: (meshPick && i === 0) ? "Mesh · " + meshPick.why : "", skills: i === 0 ? ctx.used : [], web: i === 0 ? ctx.sources : [], recipes: i === 0 ? (ctx.recipes || []) : [] });
    if (i === 0) saveLessons(reply, text, (ctx.recipes || []).concat(ctx.used || []).filter(function (x) { return x !== "dictionary"; }));
    if (i === 0 && ctx.web && ctx.noCard && !outBlock) saveWebCard(text, shownReply, ctx, seat.name);
    c.updated = Date.now(); saveChats(chats); paint();
  }
  clearTimeout(heatT);
  turnPayload = null; clearInterval(turnTimer); turnStart = 0;
  busy = false; haptic(); paint();
}

/* ---------- attachments ---------- */
function b64ToBytes(b64) { const s = atob(b64); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
const TEXT_EXT = /\.(txt|md|markdown|json|jsonl|yaml|yml|toml|ini|cfg|conf|log|csv|tsv|xml|html?|css|js|mjs|cjs|ts|tsx|jsx|py|kt|kts|java|c|cc|cpp|h|hpp|rs|go|rb|php|sh|bash|zsh|fish|sql|gradle|properties|swift|dart|lua|r|m|cs|vue|svelte|env|gitignore|dockerfile|makefile|cmake|bat|ps1|smali|aidl|pro)$/i;
function looksText(u8) { const n = Math.min(u8.length, 4096); let bad = 0; for (let i = 0; i < n; i++) { const c = u8[i]; if (c === 0) return false; if (c < 9 || (c > 13 && c < 32)) bad++; } return bad < n * 0.02; }
async function inflateRaw(u8) {
  const ds = new DecompressionStream("deflate-raw");
  const out = await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer();
  return new Uint8Array(out);
}
async function readZip(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) { if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; } }
  if (eocd < 0) throw new Error("Not a zip file");
  const count = dv.getUint16(eocd + 10, true); let off = dv.getUint32(eocd + 16, true);
  const files = []; let total = 0, skipped = 0;
  const dec = new TextDecoder("utf-8");
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    const method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true), usize = dv.getUint32(off + 24, true);
    const nlen = dv.getUint16(off + 28, true), xlen = dv.getUint16(off + 30, true), clen = dv.getUint16(off + 32, true), loff = dv.getUint32(off + 42, true);
    const name = dec.decode(u8.subarray(off + 46, off + 46 + nlen));
    off += 46 + nlen + xlen + clen;
    if (name.endsWith("/")) continue;
    const base = name.split("/").pop();
    if (!TEXT_EXT.test(base) && !/^(dockerfile|makefile|readme|license)$/i.test(base)) { skipped++; continue; }
    if (usize > 300000 || total > 400000) { skipped++; continue; }
    const lnlen = dv.getUint16(loff + 26, true), lxlen = dv.getUint16(loff + 28, true);
    const start = loff + 30 + lnlen + lxlen; const raw = u8.subarray(start, start + csize);
    let data;
    try { data = method === 0 ? raw : method === 8 ? await inflateRaw(raw) : null; } catch (e) { data = null; }
    if (!data || !looksText(data)) { skipped++; continue; }
    const text = dec.decode(data); total += text.length;
    files.push("--- " + name + " ---\n" + text);
  }
  return { text: files.join("\n\n"), count: files.length, skipped: skipped };
}
function shrinkImage(dataUrl, max) {
  return new Promise(function (res) {
    const img = new Image();
    img.onload = function () {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      try { res(c.toDataURL("image/jpeg", 0.85)); } catch (e) { res(dataUrl); }
    };
    img.onerror = function () { res(null); };
    img.src = dataUrl;
  });
}
async function onPicked(ev) {
  if (!ev.ok) { attBusy = false; if (ev.message && ev.message !== "cancel") toast(ev.message); paint(); return; }
  attBusy = true; paint();
  try {
    const id = uid(); const name = ev.name || "file"; const mime = String(ev.mime || ""); const size = Number(ev.size) || 0;
    let meta = { id: id, name: name, size: size, created: Date.now() };
    if (/^image\//.test(mime)) {
      const big = await shrinkImage("data:" + mime + ";base64," + ev.b64, 1600);
      if (!big) throw new Error("Could not read the image");
      meta.kind = "image"; meta.thumb = await shrinkImage(big, 220);
      await fput(id, big);
    } else {
      const u8 = b64ToBytes(ev.b64);
      if (/\.zip$/i.test(name) || /zip/.test(mime)) {
        const z = await readZip(u8);
        if (!z.count) throw new Error("No text files found in " + name + (z.skipped ? " (" + z.skipped + " binary or large files skipped)" : ""));
        meta.kind = "zip"; meta.count = z.count;
        await fput(id, "Archive " + name + " (" + z.count + " text files" + (z.skipped ? ", " + z.skipped + " skipped" : "") + "):\n\n" + z.text);
        if (z.skipped) toast(z.skipped + " binary or large files in the zip were skipped");
      } else if (looksText(u8)) {
        meta.kind = "text";
        await fput(id, "--- " + name + " ---\n" + new TextDecoder("utf-8").decode(u8).slice(0, 400000));
      } else {
        throw new Error(name + " is not text, an image or a .zip");
      }
    }
    X.files.push(meta); if (X.files.length > 200) { const old = X.files.shift(); fdel(old.id); }
    saveX();
    if (xattachTarget) { const p = X.projects.find(function (x) { return x.id === xattachTarget; }); if (p) { p.files = (p.files || []).concat(meta.id); saveX(); } xattachTarget = ""; toast("Added to project"); }
    else pendingAtt.push(meta);
  } catch (e) { toast(e.message || String(e)); }
  attBusy = false; paint();
}
let xattachTarget = "";
let pendingFacts = "";
window.__meridianEvent = function (ev) {
  if (!ev || !ev.type) return;
  if (ev.type === "attach-picked") { onPicked(ev); return; }
  if(ev.type==="agent-status" && live && live.id===ev.id){ live.status=ev.text||""; paintLive(); }
  else if(ev.type==="agent-token" && live && live.id===ev.id){ live.text += ev.text||""; paintLive(); }
  else if(ev.type==="agent-done"){ const p=pending[ev.id]; delete pending[ev.id]; if(p) p.resolve(ev.result||{ok:false,message:"no result"}); }
  else if(ev.type==="hf-search"){ hfUi.busy=false; hfUi.msg=ev.ok?"":(ev.message||"Search failed"); hfUi.repos=ev.ok?(ev.repos||[]):hfUi.repos; hfRepaint(); }
  else if(ev.type==="hf-files"){ hfUi.busy=false; if(ev.ok){ hfUi.repo=ev.repo; hfUi.files=ev.files||[]; hfUi.msg=""; } else hfUi.msg=ev.message||"Could not list files"; hfRepaint(); }
  if (/^local-/.test(ev.type) && !busy) { const m = document.getElementById("xmodel"); if (m) m.textContent = pillText(activeSeat()); }
};
function pick(kind) {
  xsheet = null; paint();
  try { MeridianPhone.pickAttach(kind); } catch (e) { toast("Update the app: file picking needs Chat v17"); }
}

/* ---------- voice ---------- */
window.meridianMesh = window.meridianMesh || {};
let voiceBase = "";
window.meridianMesh.onSpeech = function (text, fin) {
  if (!listening) return;
  const t = String(text || "");
  draft = (voiceBase ? voiceBase + " " : "") + t;
  if (fin) voiceBase = draft;
  const ta = document.getElementById("draft"); if (ta) ta.value = draft;
};
function startVoice() { voiceBase = (draft || "").trim(); listening = true; try { MeridianPhone.startMeshListen(); } catch (e) { listening = false; toast("Voice is not available"); } paint(); }
function stopVoice() { listening = false; try { MeridianPhone.stopMeshListen(); } catch (e) {} paint(); }

function bind() {
  const $ = function (id) { return document.getElementById(id); };
  const on = function (id, fn) { const el = $(id); if (el) el.onclick = fn; };
  document.querySelectorAll("[data-open]").forEach(function (b) {
    const id = b.getAttribute("data-open"); let t = 0;   /* t: the long-press timer; -1 once the press opened the row's menu */
    const menu = function () { clearTimeout(t); t = -1; haptic(); rowMenu = rowMenu === id ? null : id; paint(); };
    b.addEventListener("pointerdown", function () { t = setTimeout(menu, 480); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (e) { b.addEventListener(e, function () { if (t > 0) { clearTimeout(t); t = 0; } }); });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); if (t !== -1) menu(); });
    b.onclick = function () { if (t === -1) { t = 0; return; } drawerOpen = false; rowMenu = null; view = { name: "room", id: id }; draft = ""; paint(); };
  });
  document.querySelectorAll("[data-xren]").forEach(function (b) { b.onclick = function () {
    const c = chats.find(function (x) { return x.id === b.getAttribute("data-xren"); }); if (!c) return;
    mfPrompt("Rename chat", c.title || "").then(function (n) { n = String(n || "").trim(); if (!n) return; c.title = n.slice(0, 60); c.named = true; saveChats(chats); rowMenu = null; paint(); });
  }; });
  document.querySelectorAll("[data-xdel]").forEach(function (b) { b.onclick = function () {
    const id = b.getAttribute("data-xdel"), at = chats.findIndex(function (x) { return x.id === id; }); if (at < 0) return;
    if (busy && id === view.id) { toast("This reply is still running."); return; }
    clearTimeout(undoChat && undoChat.timer);
    undoChat = { chat: chats[at], at: at, open: id === view.id, timer: setTimeout(function () { undoChat = null; paint(); }, 5000) };
    chats.splice(at, 1); saveChats(chats); rowMenu = null;
    if (undoChat.open) view = { name: "room", id: "" };
    paint();
  }; });
  on("xundo", function () {
    if (!undoChat) return; clearTimeout(undoChat.timer);
    chats.splice(Math.min(undoChat.at, chats.length), 0, undoChat.chat); saveChats(chats);
    if (undoChat.open) view = { name: "room", id: undoChat.chat.id };
    undoChat = null; paint();
  });
  document.querySelectorAll("[data-xtwval]").forEach(function (s) { s.onchange = function () { tw.val[s.getAttribute("data-xtwval")] = s.value; if (tw.open) paint(); }; });
  document.querySelectorAll("[data-xtwshow]").forEach(function (b) { b.onclick = function () { tw.open = b.getAttribute("data-xtwshow"); paint(); }; });
  document.querySelectorAll("[data-xtwrun]").forEach(function (b) { b.onclick = function () { twRun(b.getAttribute("data-xtwrun")); }; });
  const twg = document.getElementById("xtwgaming"); if (twg) twg.onclick = function () { openPkg("com.meridian.shell.gaming"); };
  document.querySelectorAll("[data-xdoctor]").forEach(function (b) { b.onclick = function () { doctorSend(Number(b.getAttribute("data-xdoctor"))); }; });
  document.querySelectorAll("[data-xcopymsg]").forEach(function (b) { b.onclick = function () {
    const c = curChat(), m = c && c.messages[Number(b.getAttribute("data-xcopymsg"))]; if (!m) return;
    try { MeridianPhone.clip(m.role === "user" ? (m.shown != null ? m.shown : m.content) : visibleText(m.content)); } catch (e) { toast("Copy did not work"); return; }
    b.classList.add("done"); b.lastChild.textContent = "Copied";
    setTimeout(function () { b.classList.remove("done"); b.lastChild.textContent = "Copy"; }, 1200);
  }; });
  const supportmail=document.getElementById("supportmail");
  if(supportmail) supportmail.onclick=function(){
    try { MeridianPhone.open("mailto:kalyx.solutions@proton.me?subject=Meridian%20Chat%20support"); }
    catch(e) { toast("Mail did not open"); }
  };
  document.querySelectorAll("[data-seat]").forEach(b=> b.onclick=()=>{
    cfg.activeSeat=b.getAttribute("data-seat");
    const s=activeSeat();
    if(s){ cfg.mode=s.mode||cfg.mode; cfg.provider=s.provider||cfg.provider; if(s.mode!=="local" && s.model) cfg.model=s.model; }
    saveCfg(cfg); paint();
  });
  document.querySelectorAll("[data-open-pkg]").forEach(b=> b.onclick=()=> openPkg(b.getAttribute("data-open-pkg")));
  document.querySelectorAll("[data-stay]").forEach(b=> b.onchange=()=>{
    const id=b.getAttribute("data-stay");
    cfg.seats.forEach(function(s){ if(s.id===id) s.stay=!!b.checked; });
    saveCfg(cfg);
  });
  const seatAdd=document.getElementById("seat-add");
  if(seatAdd) seatAdd.onclick=()=>{
    const el=document.getElementById("seat-name");
    const name=(el&&el.value||"").trim();
    if(!name) return;
    const cur=activeSeat()||{};
    cfg.seats.push(normalizeSeat({ id:uid(), name:name.slice(0,32), stay:true, mode:cur.mode||cfg.mode, provider:cur.provider||cfg.provider, model:cur.mode==="local"?"":(cur.model||cfg.model||"") }));
    saveCfg(cfg); paint();
  };
  const txUp=document.getElementById("tx-up");
  if(txUp) txUp.onclick=()=>{
    if(termuxCwd==="$HOME") return;
    const parts=termuxCwd.split("/");
    parts.pop();
    const next=parts.join("/");
    termuxCwd = !next || next==="$HOME" ? "$HOME" : next;
    loadTermux();
  };
  const txRefresh=document.getElementById("tx-refresh");
  if(txRefresh) txRefresh.onclick=()=>{ termuxState.file=null; loadTermux(); };
  const txAllow=document.getElementById("tx-allow");
  if(txAllow) txAllow.onclick=()=>{
    let r="";
    try{ r=String(MeridianPhone.askTermuxPermission()); }catch(e){ r=String(e&&e.message||e); }
    toast(r==="granted"?"Termux allowed":r==="missing"?"Termux is not installed":"Termux: "+r);
  };
  const txBack=document.getElementById("tx-back");
  if(txBack) txBack.onclick=()=>{ termuxState.file=null; termuxState.text=""; paint(); };
  document.querySelectorAll("[data-tx]").forEach(b=> b.onclick=()=>{
    const name=b.getAttribute("data-tx");
    if(!termuxSafe(name)) return;
    if(name.endsWith("/")){ termuxCwd=termuxJoin(name); loadTermux(); return; }
    openTermuxFile(termuxJoin(name));
  });
  document.querySelectorAll("[data-smode]").forEach(b=> b.onclick=()=>{
    const id=b.getAttribute("data-sid");
    const mode=b.getAttribute("data-smode")==="local"?"local":"online";
    cfg.seats.forEach(function(s){ if(s.id===id) s.mode=mode; });
    saveCfg(cfg); paint();
  });
  document.querySelectorAll("[data-sprov]").forEach(el=> el.onchange=()=>{
    const id=el.getAttribute("data-sprov");
    cfg.seats.forEach(function(s){
      if(s.id!==id) return;
      s.provider=el.value;
      if(!s.model) s.model=provById(s.provider).model||"";
    });
    saveCfg(cfg);
  });
  document.querySelectorAll("[data-smodel]").forEach(el=> el.onchange=()=>{
    const id=el.getAttribute("data-smodel");
    cfg.seats.forEach(function(s){ if(s.id===id && s.mode!=="local") s.model=el.value.trim(); });
    saveCfg(cfg);
  });
  const vpnSave=document.getElementById("vpn-save");
  if(vpnSave) vpnSave.onclick=()=>{
    const el=document.getElementById("vpn-conf");
    const text=el?el.value:"";
    if(!text.trim()){ toast("Paste a config first"); return; }
    if(text.length>12000){ toast("That config is too long to send through Termux"); return; }
    if(text.indexOf("\u0000")>=0){ toast("That text is not a config"); return; }
    let raw="";
    try{ raw=String(MeridianPhone.writeFile("$HOME/meridian-vpn.conf", text)); }
    catch(e){ raw=String(e&&e.message||e); }
    if(el) el.value="";
    if(/not installed|outside the Termux home|already running|exit 1/.test(raw)) toast(raw.split("\n")[0]||"Termux did not write the file");
    else toast("Saved in the Termux home. Chat did not start a tunnel.");
  };
  const vpnSet=document.getElementById("vpn-settings");
  if(vpnSet) vpnSet.onclick=()=>{ try{ MeridianPhone.openDeviceSettings(""); }catch(e){ toast("Settings did not open"); } };
  const send=document.getElementById("send");
  const ta=document.getElementById("draft");
  if(ta) ta.oninput=()=>{ draft=ta.value; };
  if(send) send.onclick=()=> doSend();
  const stop=document.getElementById("stop");
  if(stop) stop.onclick=()=>{ if(live){ cancelTurn(live.id); live.status="Stopping…"; paintLive(); } };
  const provSel=document.getElementById("cfg-prov");
  if(provSel) provSel.onchange=()=>{
    const mEl=document.getElementById("cfg-model"); if(mEl && mEl.value.trim()) cfg.models[cfg.provider]=mEl.value.trim();
    cfg.provider=provSel.value;
    const seatNow=activeSeat();
    if(seatNow && seatNow.mode!=="local"){ seatNow.provider=cfg.provider; seatNow.model=provModel(cfg.provider); }
    saveCfg(cfg); refreshKeyFlag(); paint();
  };
  wireProvLinks(document.getElementById("provinfo"));
  ["cfg-url","cfg-model","cfg-modellist","cfg-cap","cfg-quality","cfg-budget","cfg-icm","cfg-vpn"].forEach(function(id){ const el=document.getElementById(id); if(el) el.onchange=function(){ saveOnline(false); }; });
  const sav=document.getElementById("savecfg");
  if(sav) sav.onclick=()=> saveOnline(true);
  const lm=document.getElementById("loadmodels");
  if(lm) lm.onclick=function(){
    let res={}; try{ res=JSON.parse(String(MeridianPhone.openRouterModels()||"{}")); }catch(e){ toast("Model catalog failed"); return; }
    const sel=document.getElementById("cfg-modellist"); if(!sel) return;
    sel.innerHTML=res.ok ? "" : "<option>Could not load models</option>";
    (res.models||[]).forEach(function(m){ const o=document.createElement("option"); o.value=m.id; o.textContent=m.name||m.id; sel.appendChild(o); });
  };
  on("xmenu", function () { drawerOpen = true; haptic(); paint(); });
  on("xdim", function () { drawerOpen = false; paint(); });
  on("xsdim", function () { xsheet = null; paint(); });
  on("xsclose", function () { xsheet = null; paint(); });
  on("xplus", function () { xsheet = "plus"; paint(); });
  on("xmodel", function () { xsheet = "pick"; haptic(); paint(); });   /* 2.5.0: Choose model only chooses; the phone panel is in Settings */
  on("xlibsync", function () { syncLibrary(); });
  on("xlibopen", function () { try { MeridianPhone.openTermux(); } catch (e) {} });
  document.querySelectorAll("[data-xcopycmd]").forEach(function (b) { b.onclick = function () { try { MeridianPhone.clip(b.getAttribute("data-xcopycmd")); toast("Copied. Paste it in Termux"); } catch (e) {} }; });
  on("xwebonce", function () { webOnce = true; xsheet = null; paint(); const ta = $("draft"); if (ta) ta.focus(); });
  const xeng = $("xengine");
  if (xeng) xeng.onchange = function () { document.querySelectorAll("[data-xeng]").forEach(function (d) { d.hidden = d.getAttribute("data-xeng") !== xeng.value; }); };
  on("xwebsave", function () {
    const L = webCopy(); const val = function (id) { return (($(id) || {}).value || "").trim(); };
    const eng = val("xengine") || "ddg"; const gk = val("xgkey"), gcx = val("xgcx"), sx = val("xsearx"), cu = val("xcustom"), bk = val("xbrave");
    if (eng === "google" && !((gk || X.googleKey) && gcx)) { toast(L.needGoogle); return; }
    if (eng === "searx" && !/^https?:\/\//.test(sx)) { toast(L.needSearx); return; }
    if (eng === "custom" && !/^https?:\/\/.*\{q\}/.test(cu)) { toast(L.needUrl); return; }
    X.web = val("xwebmode") || "auto"; X.engine = eng;
    if (gk) X.googleKey = gk;
    if ($("xgcx")) X.googleCx = gcx;
    if ($("xsearx")) X.searxUrl = sx;
    if ($("xcustom")) X.customUrl = cu;
    if (bk) X.braveKey = bk;
    saveX(); xsheet = null; toast(L.savedToast); paint();
  });
  on("xbraveclear", function () { X.braveKey = ""; saveX(); paint(); });
  on("xgclear", function () { X.googleKey = ""; X.googleCx = ""; if (X.engine === "google") X.engine = "ddg"; saveX(); paint(); });
  on("xbraveimport", function () {
    let t = ""; try { t = String(MeridianPhone.readFile("$HOME/.meridian/keys.env")); } catch (e) {}
    const m = t.match(/BRAVE_API_KEY\s*=\s*["']?([A-Za-z0-9_\-]{10,})/);
    if (m) { X.braveKey = m[1]; saveX(); toast("Brave key imported"); paint(); } else toast("No BRAVE_API_KEY in ~/.meridian/keys.env");
  });
  document.querySelectorAll("[data-xrun]").forEach(function (b) { b.onclick = function () { runTermux(b.getAttribute("data-xrun")); }; });
  document.querySelectorAll("[data-xurl]").forEach(function (b) { b.onclick = function () { try { MeridianPhone.open(b.getAttribute("data-xurl")); } catch (e) {} }; });
  on("xtrun", function () {
    const box = $("xtline"); const line = String((box && box.value) || linkLine()).trim(); if (!line) return;
    tc.line = line; let r = "";
    const fc = window.__fcNative || MeridianPhone.firstConnect; try { r = String(fc.call(MeridianPhone, line, "Long-press in Termux, tap Paste, press Enter")); } catch (e) { r = ""; }
    if (r === "missing") { tc.step = "missing"; paint(); return; }
    if (!r) { try { MeridianPhone.clip(line); } catch (e) {} try { MeridianPhone.openTermux(); } catch (e) {} }
    tc.step = "waiting"; paint();
    if (!tc.poll) { let n = 0; tc.poll = setInterval(function () { n++; if (n > 300 || tc.step !== "waiting") { clearInterval(tc.poll); tc.poll = 0; return; } if (tcLinked() && document.visibilityState === "visible" && n % 3 === 0) { const t = tcTestRun(); if (t.ok) tcDone(); } }, 1000); }
  });
  on("xtopen", function () { try { MeridianPhone.openTermux(); } catch (e) {} });
  on("xtcheck", function () { const t = tcTestRun(); if (t.ok) tcDone(); else toast("Not connected yet: " + String(t.raw).split("\n")[0].slice(0, 90)); });
  on("xask", function () {
    pendingFacts = phoneFacts(readPhone());
    if (!(draft || "").trim()) draft = ("How much RAM, CPU and GPU do I have, and which model fits this phone best?");
    xsheet = null; paint(); doSend();
  });
  if ((xsheet === "phone" || xsheet === "settings") && !phoneTimer) phoneTimer = setInterval(function () { if (!document.hidden) phoneTick(); }, 2000);   /* live readings only while on screen */
  document.querySelectorAll("[data-xpickl]").forEach(function (b) { b.onclick = function () {
    const m = meshModels().find(function (x) { return x.id === b.getAttribute("data-xpickl"); }); if (!m) return;
    if (busy) { toast("Wait for the answer to finish"); return; }
    X.choice = "local"; saveX(); xsheet = null; paint();
    if (!(X.mesh && X.mesh.loaded === m.id)) meshLoad(m);
  }; });
  document.querySelectorAll("[data-xpicko]").forEach(function (b) { b.onclick = function () { X.choice = "online"; saveX(); xsheet = null; paint(); }; });
  on("ximport", function () { MeridianPort.banner("import"); });
  on("xwipe", function () { mfConfirm("Delete all chats?", { ok: "Delete", danger: true }).then(function (ok) { if (!ok) return; chats = []; saveChats(chats); xsheet = null; openNewChat(); toast("All chats deleted"); }); });
  on("xtools", function () { xsheet = proj() ? "projects" : "plus"; paint(); });
  on("xfreeram", function () { releaseRam(); });
  on("xpausecores", function () { coresPaused = !coresPaused; const b = $("xpausecores"); if (b) b.textContent = coresPaused ? "Resume cores" : "Pause cores"; phoneTick(); });
  on("xmic", function () { listening ? stopVoice() : startVoice(); });
  const s = $("xsearch"); if (s) { s.oninput = function () { xsearch = s.value; const pos = s.selectionStart; paint(); const s2 = $("xsearch"); if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} } }; }
  document.querySelectorAll("[data-xgo]").forEach(function (b) {
    b.onclick = function () {
      const k = b.getAttribute("data-xgo"); drawerOpen = false;
      if (k === "new") { xsheet = null; openNewChat(); return; }
      if (k === "tfiles") { xsheet = k; loadTermux(); return; }
      if (k === "settings") { xsheet = "settings"; paint(); return; }
      if (k === "cluster") { xsheet = null; paint(); try { MeridianClusterSwitch.open(); } catch (e) {} return; }
      if (k === "kpack") { xsheet = null; paint(); openPack(""); return; }
      if (k === "termux") { tc.step = ""; xsheet = "tconnect"; paint(); return; }
      if (["core", "parallel", "nullcloud"].indexOf(k) >= 0) { xsheet = "connectors"; paint(); return; }
      xsheet = k; paint();
    };
  });
  document.querySelectorAll("[data-xopen]").forEach(function (b) { b.onclick = function () { xsheet = b.getAttribute("data-xopen"); paint(); }; });
  document.querySelectorAll("[data-xrm]").forEach(function (b) { b.onclick = function () { pendingAtt.splice(Number(b.getAttribute("data-xrm")), 1); paint(); }; });
  document.querySelectorAll("[data-xpick]").forEach(function (b) { b.onclick = function () { pick(b.getAttribute("data-xpick")); }; });
  document.querySelectorAll("[data-copy]").forEach(function (b) { b.onclick = function () { try { MeridianPhone.clip(b.getAttribute("data-copy")); toast("Copied"); } catch (e) {} }; });
  document.querySelectorAll("[data-xprompt]").forEach(function (b) { b.onclick = function () { const p = X.prompts.find(function (x) { return x.id === b.getAttribute("data-xprompt"); }); if (!p) return; draft = (draft ? draft + "\n" : "") + p.text; xsheet = null; paint(); const ta = $("draft"); if (ta) ta.focus(); }; });
  // projects
  on("xpnew", function () { mfPrompt("Project name", "").then(function (n) { n = String(n || "").trim(); if (!n) return; const p = { id: uid(), name: n.slice(0, 40), instructions: "", files: [] }; X.projects.push(p); X.activeProject = p.id; saveX(); paint(); }); });
  on("xpnone", function () { X.activeProject = ""; saveX(); paint(); });
  document.querySelectorAll("[data-xpact]").forEach(function (b) { b.onclick = function () { X.activeProject = b.getAttribute("data-xpact"); saveX(); toast("Project active"); paint(); }; });
  document.querySelectorAll("[data-xpdel]").forEach(function (b) { b.onclick = function () { mfConfirm("Delete this project? Its chats stay.", { ok: "Delete", danger: true }).then(function (ok) { if (!ok) return; const id = b.getAttribute("data-xpdel"); X.projects = X.projects.filter(function (p) { return p.id !== id; }); if (X.activeProject === id) X.activeProject = ""; saveX(); paint(); }); }; });
  document.querySelectorAll("[data-xpinst]").forEach(function (t) { t.onchange = function () { const p = X.projects.find(function (x) { return x.id === t.getAttribute("data-xpinst"); }); if (p) { p.instructions = t.value; saveX(); } }; });
  document.querySelectorAll("[data-xpfile]").forEach(function (b) { b.onclick = function () { xattachTarget = b.getAttribute("data-xpfile"); pick("file"); }; });
  document.querySelectorAll("[data-xpunfile]").forEach(function (b) { b.onclick = function () { const v = b.getAttribute("data-xpunfile").split("|"); const p = X.projects.find(function (x) { return x.id === v[0]; }); if (p) { p.files = (p.files || []).filter(function (f) { return f !== v[1]; }); saveX(); paint(); } }; });
  // instructions
  on("xinstsave", function () { X.icm = !!(($("xicm") || {}).checked); X.instructions = ($("xinst") || {}).value || ""; X.tone = ($("xtone") || {}).value || ""; saveX(); xsheet = null; toast("Instructions saved"); paint(); });
  // memory
  on("xmemadd", function () { const v = (($("xmemnew") || {}).value || "").trim(); if (!v) return; X.memory.push(v.slice(0, 300)); saveX(); paint(); });
  document.querySelectorAll("[data-xmemdel]").forEach(function (b) { b.onclick = function () { X.memory.splice(Number(b.getAttribute("data-xmemdel")), 1); saveX(); paint(); }; });
  // files
  document.querySelectorAll("[data-xfatt]").forEach(function (b) { b.onclick = function () { const f = X.files.find(function (x) { return x.id === b.getAttribute("data-xfatt"); }); if (f && !pendingAtt.some(function (a) { return a.id === f.id; })) pendingAtt.push(f); xsheet = null; paint(); }; });
  document.querySelectorAll("[data-xfdel]").forEach(function (b) { b.onclick = function () { const id = b.getAttribute("data-xfdel"); X.files = X.files.filter(function (f) { return f.id !== id; }); X.projects.forEach(function (p) { p.files = (p.files || []).filter(function (f) { return f !== id; }); }); fdel(id); saveX(); paint(); }; });
  // prompts
  on("xpradd", function () { const t = (($("xprt") || {}).value || "").trim(), x = (($("xprx") || {}).value || "").trim(); if (!t || !x) { toast("Add a title and the text"); return; } X.prompts.push({ id: uid(), title: t.slice(0, 60), text: x }); saveX(); paint(); });
  on("xprfromdraft", function () { mfPrompt("Title for this prompt", (draft || "").slice(0, 40)).then(function (t) { t = String(t || "").trim(); if (!t) return; X.prompts.push({ id: uid(), title: t.slice(0, 60), text: draft }); saveX(); paint(); }); });
  document.querySelectorAll("[data-xprdel]").forEach(function (b) { b.onclick = function () { X.prompts = X.prompts.filter(function (p) { return p.id !== b.getAttribute("data-xprdel"); }); saveX(); paint(); }; });
  // mesh
  const mon = $("xmeshon"); if (mon) mon.onchange = function () { setChoice(mon.checked ? "local" : ""); paint(); };
  const oon = $("xonlineon"); if (oon) oon.onchange = function () { setChoice(oon.checked ? "online" : ""); paint(); };

  document.querySelectorAll("[data-xchoose]").forEach(function (b) { b.onclick = function () {
    const c = b.getAttribute("data-xchoose"); setChoice(c);
    if (c === "local") { xsheet = meshUsable().length ? null : "mesh"; paint(); if (!xsheet && (draft || "").trim()) doSend(); }
    else { let key = false; try { key = !!MeridianPhone.hasProviderKey(cfg.provider || "groq"); } catch (e) {} xsheet = key ? null : "online"; paint(); if (!xsheet && (draft || "").trim()) doSend(); }
  }; });
  document.querySelectorAll("[data-xgo2]").forEach(function (b) { b.onclick = function () { xsheet = b.getAttribute("data-xgo2"); paint(); }; });
  const fck = $("xfitctk"); if (fck) { fck.value = fitUi.ctk; fck.onchange = function () { fitUi.ctk = fck.value; paint(); }; }
  document.querySelectorAll("[data-xfitmeta]").forEach(function (b) { b.onclick = function () { const m = X.mesh.models[Number(b.getAttribute("data-xfitmeta"))]; if (m) fitReadMeta(m); }; });
  document.querySelectorAll("[data-xfittest]").forEach(function (b) { b.onclick = function () { const v = b.getAttribute("data-xfittest").split("|"); const m = X.mesh.models[Number(v[0])]; if (m) fitTest(m, Number(v[1]), v[2]); }; });
  const mlk = $("xmeshlock"); if (mlk) mlk.onchange = function () { X.mesh.lock = mlk.value; saveX(); paint(); };
  const mdir = $("xmeshdir"); if (mdir) mdir.onchange = function () { X.mesh.dir = mdir.value.trim().replace(/\/+$/, ""); X.mesh.loaded = ""; saveX(); };
  document.querySelectorAll("[data-xmon]").forEach(function (c) { c.onchange = function () {
    const m = X.mesh.models[Number(c.getAttribute("data-xmon"))]; if (!m) return;
    const ch = meshChat();
    if (ch) { const o = {}; meshModels().forEach(function (x) { o[x.id] = modelOn(x); }); o[m.id] = c.checked; ch.meshOn = o; saveChats(chats); toast(tr("Saved for this chat", "Spremljeno za ovaj razgovor")); }
    else { m.on = c.checked; saveX(); }
    paint();
  }; });
  on("xmeshdef", function () { meshModels().forEach(function (m) { m.on = modelOn(m); }); saveX(); toast(tr("Default saved for new chats", "Zadano spremljeno za nove razgovore")); paint(); });
  on("xmeshreset", function () { const ch = meshChat(); if (ch) { delete ch.meshOn; saveChats(chats); } paint(); });
  document.querySelectorAll("[data-xmdel]").forEach(function (b) { b.onclick = function () { const i = Number(b.getAttribute("data-xmdel")); const m = X.mesh.models[i]; if (!m) return; mfConfirm(tr("Remove " + m.name + " from the mesh? The file stays on the phone.", "Ukloniti " + m.name + " iz mreže? Datoteka ostaje na mobitelu."), { ok: tr("Remove", "Ukloni"), danger: true }).then(function (ok) { if (!ok) return; X.mesh.models.splice(i, 1); if (X.mesh.lock === m.id) X.mesh.lock = ""; if (X.mesh.loaded === m.id) X.mesh.loaded = ""; chats.forEach(function (c) { if (c.meshOn) delete c.meshOn[m.id]; }); saveChats(chats); saveX(); paint(); }); }; });
  document.querySelectorAll("[data-xmload]").forEach(function (b) { b.onclick = function () { if (busy) { toast(tr("Wait for the answer to finish", "Pričekaj da odgovor završi")); return; } const m = X.mesh.models[Number(b.getAttribute("data-xmload"))]; if (!m) return; toast(tr("Loading ", "Učitavam ") + m.name + "…"); meshLoad(m).then(function (r) { paint(); toast(r.ok ? m.name + tr(" is ready", " je spreman") : String(r.msg).split("\n")[0]); }); }; });
  const tuneSet = function (k, v) { X.mesh.tune = Object.assign({}, X.mesh.tune || {}, (function () { const o = {}; o[k] = v; return o; })()); saveX(); };
  const ma = $("xmauto"); if (ma) ma.onchange = function () { tuneSet("auto", ma.checked); };
  const mf = $("xmfree"); if (mf) mf.onchange = function () { tuneSet("freeRam", mf.checked); };
  const mt = $("xmthink"); if (mt) mt.onchange = function () { tuneSet("think", mt.checked); };
  on("xmtunesave", function () {
    tuneSet("threads", Math.max(1, Math.min(12, Number(($("xmthreads") || {}).value) || 2)));
    tuneSet("ngl", Math.max(0, Number(($("xmngl") || {}).value) || 0));
    const ctx0 = meshTune().ctx;
    tuneSet("ctx", Math.max(512, Number(($("xmctx") || {}).value) || 8192));
    const nv = String(($("xmn") || {}).value || "").trim(); tuneSet("n", /^\d+$/.test(nv) && Number(nv) > 0 ? nv : "");
    tuneSet("heatC", (function (v) { v = Number(v); return v ? Math.max(30, Math.min(95, v)) : 0; })(($("xmheat") || {}).value));
    const lm = meshModels().find(function (m) { return m.id === X.mesh.loaded; });
    if (lm && meshTune().ctx !== ctx0 && !(lm.tune && lm.tune.ctx)) { ctxRestart(lm); return; }
    toast(tr("Defaults saved. Models without their own value use them on the next load.", "Zadano spremljeno. Modeli bez vlastite vrijednosti koriste ga pri sljedećem učitavanju."));
  });
  const mSet = function (i, k, v) {
    const m = X.mesh.models[i]; if (!m) return;
    if (k === "name") { m.name = String(v).slice(0, 40) || m.name; }
    else if (k === "params") { const n = Number(String(v).replace(",", ".")); m.params = n > 0 ? n : undefined; m.paramsManual = n > 0; m.paramSrc = n > 0 ? "set by you" : ""; if (!(n > 0)) { m.meta = null; setTimeout(autoSizeNext, 300); } }
    else if (k === "mmproj") { m.mmproj = String(v).trim(); }
    else { m.tune = Object.assign({}, m.tune || {}); m.tune[k] = v; }
    if (X.mesh.loaded === m.id && k !== "name" && k !== "params") m.dirty = true;
    saveX();
    if (k === "ctx") { ctxRestart(m); return true; }
  };
  document.querySelectorAll("[data-xmt]").forEach(function (el) { el.onchange = function () { const v = el.getAttribute("data-xmt").split("|"); if (v[1] === "cores") { const cv = el.value.replace(/\s+/g, ""), nC = (readPhone().cores || []).length, nums = cv.match(/\d+/g) || [];
      if (cv && !/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(cv)) { toast(tr("Write cores like 6-8 or 4,5,6", "Upiši jezgre ovako: 6-8 ili 4,5,6")); return; }
      if (nC && nums.some(function (n) { return Number(n) >= nC; })) { toast(tr("This phone has cores 0-", "Ovaj mobitel ima jezgre 0-") + (nC - 1) + "."); return; }
      el.value = cv; }
    if (mSet(Number(v[0]), v[1], el.value.trim())) return; if (v[1] === "params" || v[1] === "name" || v[1] === "backend") paint(); else toast(tr("Saved. Applies on the next load of this model.", "Spremljeno. Vrijedi od sljedećeg učitavanja ovog modela.")); }; });
  document.querySelectorAll("[data-xmthink]").forEach(function (c) { c.onchange = function () { mSet(Number(c.getAttribute("data-xmthink")), "think", c.checked); toast(tr("Saved. Applies on the next load.", "Spremljeno. Vrijedi od sljedećeg učitavanja.")); }; });
  document.querySelectorAll("[data-xmjob]").forEach(function (b) { b.onclick = function () { const v = b.getAttribute("data-xmjob").split("|"); const m = X.mesh.models[Number(v[0])]; if (!m) return; const j = Number(v[1]); const js = jobsOf(m).slice(); const k = js.indexOf(j); if (k >= 0) js.splice(k, 1); else js.push(j); m.jobs = js.sort(); m.jobsManual = true; saveX(); paint(); }; });
  if (document.querySelector("[data-xmbench]")) setTimeout(autoSizeNext, 800);
  document.querySelectorAll("[data-xmbench]").forEach(function (b) { b.onclick = function () {
    if (busy) { toast(tr("Wait for the answer to finish", "Pričekaj da odgovor završi")); return; }
    const m = X.mesh.models[Number(b.getAttribute("data-xmbench"))]; if (!m) return;
    b.disabled = true; b.textContent = tr("Testing…", "Testiram…"); X.mesh.loaded = ""; saveX();
    termuxRun(benchScript(m), 900).then(function (r) {
      const o = String(r.out || "");
      const tu = meshTuneFor(m), raw = o.split("\n").filter(function (l) { return l.trim() && !/^CFG /.test(l); }).join("\n").slice(-1500);
      m.benchErr = ""; m.bench = "";
      if (/MISSING/.test(o)) m.benchErr = tr("Model file not found.", "Datoteka modela nije pronađena.");
      else if (/NOBENCH/.test(o)) m.benchErr = tr("llama-bench is not installed. In Termux: pkg install llama-cpp", "llama-bench nije instaliran. U Termuxu: pkg install llama-cpp");
      else {
        const p = benchParse(o);
        if (p.pp || p.tg) { p.cores = tu.cores; p.mode = tu.backend; p.fa = tu.fa === "on"; p.at = Date.now(); p.raw = raw; m.benchRuns = [p].concat(m.benchRuns || []).slice(0, 5); }
        else { m.benchErr = tr("The test did not finish. See the raw output.", "Test nije završio. Pogledaj sirovi izlaz.") + (/NOTE ([^\n]*)/.test(o) ? " " + o.match(/NOTE ([^\n]*)/)[1] : ""); m.bench = raw || tr("(no output)", "(nema izlaza)"); }
      }
      saveX(); paint();
    });
  }; });
  on("xmscan", function () { scanModels(""); });
  if (xsheet === "mesh") wireHf();
  on("xmlookgo", function () { scanModels((($("xmlook") || {}).value || "")); });
  document.querySelectorAll("[data-xmxfer]").forEach(function (b) { b.onclick = function () { const q = b.getAttribute("data-xmxfer").split("|"); const x = X.mesh.xfer; if (x && x.busy) { toast(tr("Wait, a file is still being moved", "Pričekaj, datoteka se još premješta")); return; } X.mesh.xfer = { i: Number(q[0]), op: q[1] }; paint(); }; });
  document.querySelectorAll("[data-xmxpick]").forEach(function (b) { b.onclick = function () { const d = $("xmxdest"); if (d) d.value = b.getAttribute("data-xmxpick"); }; });
  on("xmxgo", function () { const x = X.mesh.xfer; if (x) xferModel(x.i, x.op, (($("xmxdest") || {}).value || "")); });
  on("xmxno", function () { X.mesh.xfer = null; paint(); });
  document.querySelectorAll("[data-xmaddscan]").forEach(function (b) { b.onclick = function () { const f = ((X.mesh.scan || {}).list || [])[Number(b.getAttribute("data-xmaddscan"))]; if (f) addModel(f.path, "", f.bytes); }; });
  on("xmadd", function () { addModel((($("xmfile") || {}).value || ""), (($("xmmm") || {}).value || "")); });
  // skills
  document.querySelectorAll("[data-xskill]").forEach(function (c) { c.onchange = function () { X.skills[c.getAttribute("data-xskill")] = c.checked; saveX(); }; });
  // composer: autosize, Enter is a new line (phone keyboards)
  if (ta) { const fit = function () { ta.style.height = "auto"; ta.style.height = Math.min(160, ta.scrollHeight) + "px"; }; ta.addEventListener("input", fit); fit(); }
}

/* ---------- v22: Chat is the family's brain ----------
   Chat runs ONE local model (llama-server on 127.0.0.1:8080) and shares it with the family
   through content://com.meridian.chat.brain. NullCloud then loads no model of its own. */
function brainState() {
  const B = window.MeridianBrain; if (!B) return null;
  let o = { v: 1, url: "", name: "", file: "", mmproj: "", ctx: 8192, mesh: false, at: Date.now() };
  if (X.mesh && X.mesh.on) {
    const ms = meshModels().filter(modelOn);
    const m = ms.find(function (x) { return x.id === X.mesh.lock; }) || ms.find(function (x) { return x.id === X.mesh.loaded; }) || ms[0];
    o.mesh = true; o.url = "http://127.0.0.1:8080/v1";
    if (m) { o.name = m.name; o.file = meshPath(m.file); o.mmproj = m.mmproj ? meshPath(m.mmproj) : ""; }
    /* The model other apps should use for reading work (level 3 or the strongest there is). */
    const byLevel = ms.slice().sort(function (x, y) { return meshLevel(x) - meshLevel(y); });
    const rd = byLevel.find(function (x) { return meshLevel(x) >= 3; }) || byLevel[byLevel.length - 1];
    if (rd) o.reader = { name: rd.name, file: meshPath(rd.file), mmproj: rd.mmproj ? meshPath(rd.mmproj) : "", level: meshLevel(rd) };
    o.tune = meshTune();
  } else if (/^http:\/\/(127\.0\.0\.1|localhost):\d+/.test(cfg.baseUrl || "")) {
    o.url = String(cfg.baseUrl).replace(/\/+$/, ""); if (!/\/v1$/.test(o.url)) o.url += "/v1"; o.name = "Local model";
  }
  return o;
}
let brainLast = "";
function brainSync() {
  const o = brainState(); if (!o) return;
  const s = JSON.stringify(Object.assign({}, o, { at: 0 }));
  if (s === brainLast) return;
  brainLast = s;
  try { MeridianBrain.put(JSON.stringify(o)); } catch (e) {}
  try { if (window.MeridianData) MeridianData.put("brain", "chat", JSON.stringify(o)); } catch (e) {}   /* 2.5.0: shared through Core */
}
setInterval(function () { if (!document.hidden) brainSync(); }, 4000);
setTimeout(brainSync, 300);

/* "open NullCloud", "otvori nullcloud", "nullcloud recept https://…", "spoji me s NullCloudom" … */
const NC_ACTIONS = [
  ["recipe", /recep|recipe/i], ["bullets", /bullet|natuknic/i], ["keypoints", /key ?points?|klju[čc]n/i],
  ["howto", /how.?to|upute|korak/i], ["facts", /fact|[čc]injenic|knowledge|znanj/i], ["about", /what.{0,10}about|o [čc]emu/i],
  ["translate", /translat|prevedi|prijevod/i], ["eli5", /eli5|simple|jednostavn/i], ["claims", /claim|tvrdnj/i], ["summary", /summar|sa[žz]m|sa[žz]etak/i]
];
function nullcloudCommand(text) {
  const t = String(text || "");
  if (!/null\s?cloud/i.test(t)) return null;
  const url = (t.match(/https?:\/\/\S+/i) || [""])[0];
  let action = "";
  const rest = t.replace(url, " ");
  for (let i = 0; i < NC_ACTIONS.length; i++) if (NC_ACTIONS[i][1].test(rest)) { action = NC_ACTIONS[i][0]; break; }
  return { url: url, action: action };
}
/* 2.5.0: commands other apps publish in Meridian Core (MeridianData "commands"). "gaming: list", "gaming: <command> <option>":
   Chat runs the command with its own Core client (MeridianAsync.run, the same elevation call as Gaming's own Apply, so just as
   fast), shows the result and leaves it in Gaming's inbox in Core. No app is opened. */
function appCommand(text) {
  const m = String(text || "").match(/^\s*(gaming|parallel|nullcloud)\s*:\s*(.*)$/i);
  if (!m || !window.MeridianData) return null;
  /* NullCloud publishes no commands: "nullcloud: summary https://…" is a NullCloud request (nullcloudCommand), not a Core command */
  if (m[1].toLowerCase() === "nullcloud" && !(window.MeridianRoster && Object.keys(MeridianRoster.published("nullcloud")).length)) return null;
  const w = m[2].trim().split(/\s+/).filter(Boolean);
  return { app: m[1].toLowerCase(), action: w[0] || "", arg: w.slice(1).join(" ") };
}
function coreRunTimed(script, waitMs) {
  return new Promise(function (done) {
    const t0 = performance.now(); let over = false;
    const fin = function (r) { if (over) return; over = true; clearTimeout(tm); r = r || {}; r.pageMs = Math.round(performance.now() - t0); done(r); };
    /* 2026-11-13: never wait forever for Core: no answer in time is a plain failure, the chat stays usable */
    const tm = setTimeout(function () { fin({ ok: 0, err: tr("No answer from Meridian Core in " + Math.ceil((waitMs || 60000) / 1000) + " s. Nothing else in Chat changed.", "Meridian Core nije odgovorio u " + Math.ceil((waitMs || 60000) / 1000) + " s. Ništa drugo u Chatu nije promijenjeno.") }); }, waitMs || 60000);
    if (!coreAsync("run", script, fin)) fin({ ok: 0, err: "Meridian Core is not running." });
  });
}
async function runAppCommand(c) {
  let cmds = {}; try { cmds = JSON.parse(MeridianData.get("commands", c.app) || "{}"); } catch (e) {}
  const names = Object.keys(cmds), title = c.app.charAt(0).toUpperCase() + c.app.slice(1);
  if (!names.length) return "No commands from " + title + " yet. Open " + title + " once with Meridian Core running, so it can list them.";
  if (!c.action || /^(list|help|\?)$/i.test(c.action)) return title + " commands (" + c.app + ": <command> <option>):\n" + names.map(function (n) { return "- " + n + " — " + (cmds[n].title || n) + (cmds[n].labels ? " (" + cmds[n].labels + ")" : ""); }).join("\n");
  const a = cmds[c.action], script = a ? (a.opts ? a.opts[c.arg] : a.cmd) : "";
  if (!script) return "No command " + c.app + " " + c.action + (c.arg ? " " + c.arg : "") + ". Type " + c.app + ": list.";
  if (!coreUpNow()) return tr("Meridian Core's helper is not running, so " + title + " " + c.action + " did not run. Open Meridian Core and connect it, then try again.", "Pomoćnik Meridian Corea ne radi, pa " + title + " " + c.action + " nije pokrenut. Otvori Meridian Core i spoji ga pa pokušaj ponovo.");
  const r = await coreRunTimed(script), good = !!r.ok && Number(r.code) === 0;
  try { MeridianData.add("inbox." + c.app, JSON.stringify({ kind: "result", from: "chat", action: c.action, arg: c.arg, title: (a.title || c.action) + (c.arg ? " " + c.arg : ""), ok: good, ts: Date.now() })); } catch (e) {}
  const out = String(r.out || "").trim();
  return "_" + title + " · " + c.action + (c.arg ? " " + c.arg : "") + " through Core: " + (good ? "done" : "failed" + (r.code != null ? " (exit " + r.code + ")" : "")) + " in " + r.pageMs + " ms" + (r.ms != null ? " (helper " + r.ms + " ms)" : "") + "._"
    + (out ? "\n\n```\n" + out.slice(-1500) + "\n```" : "") + (!good && r.err ? "\n\n" + String(r.err).slice(-600) : "");
}
/* send: an app command, a NullCloud request, or a message for the model */
function sayHere(text, reply) {
  const c0 = curChat(); draft = "";
  if (c0) { c0.messages.push({ role: "user", content: text, shown: text, ts: Date.now() }); c0.messages.push({ role: "assistant", ts: Date.now(), seat: "Meridian", content: reply }); c0.updated = Date.now(); saveChats(chats); }
  paint();
}
/* a Run button under a reply: show what will run, wait for yes, then the same path as typing it */
async function runProposed(cmd) {
  if (busy) { toast(tr("This reply is still running.", "Odgovor još traje.")); return; }
  const ac = appCommand(cmd);
  let what = cmd;
  if (ac) { try { const cm = JSON.parse(MeridianData.get("commands", ac.app) || "{}")[ac.action]; const sc = cm ? (cm.opts ? cm.opts[ac.arg] : cm.cmd) : ""; if (sc) what = (cm.title || ac.action) + (ac.arg ? " " + ac.arg : "") + "\n\n" + String(sc).slice(0, 400); } catch (e) {} }
  let ok = false; try { ok = window.confirm(tr("Run this through Meridian Core?\n\n", "Pokrenuti ovo kroz Meridian Core?\n\n") + what); } catch (e) {}
  if (!ok) return;
  draft = cmd; await doSend();
}
document.addEventListener("click", function (ev) {
  const b = ev.target && ev.target.closest && ev.target.closest("[data-xruncmd]"); if (!b) return;
  ev.preventDefault(); ev.stopPropagation(); runProposed(b.getAttribute("data-xruncmd"));
}, true);
async function doSend() {
  const text = (draft || "").trim();
  /* 2026-11-13: family: apps / family: commands / core: status, and plain "not installed" / "not commandable yet" answers */
  const fam = (!busy && !pendingAtt.length && text && window.MeridianRoster) ? (function () { try { return MeridianRoster.answer(text); } catch (e) { return null; } })() : null;
  if (fam) { sayHere(text, fam); return; }
  const ac = (!busy && !pendingAtt.length) ? appCommand(text) : null;
  if (ac) {
    const c0 = curChat(); draft = "";
    if (c0) { c0.messages.push({ role: "user", content: text, shown: text, ts: Date.now() }); c0.updated = Date.now(); saveChats(chats); }
    paint();
    let reply;
    try { reply = await runAppCommand(ac); } catch (e) { reply = tr("That command could not run: ", "Naredba se nije mogla pokrenuti: ") + String(e && e.message || e).slice(0, 300); }
    if (c0) { c0.messages.push({ role: "assistant", ts: Date.now(), seat: "Meridian", content: reply }); c0.updated = Date.now(); saveChats(chats); }
    paint(); return;
  }
  const cmd = (!busy && !pendingAtt.length) ? nullcloudCommand(text) : null;
  if (cmd && window.MeridianRoster && !MeridianRoster.has("nullcloud")) { sayHere(text, tr("NullCloud is not installed on this phone, so nothing was sent.", "NullCloud nije instaliran na ovom telefonu, pa ništa nije poslano.")); return; }
  if (!cmd || !(window.MeridianData || window.MeridianBrain)) return sendMessage();
  brainSync();
  let r = "missing";
  if (window.MeridianData && MeridianData.available() === "1") {   /* left in NullCloud's inbox in Core; NullCloud takes it when opened */
    try { r = MeridianData.add("inbox.nullcloud", JSON.stringify({ kind: "note", from: "chat", url: cmd.url, text: cmd.url || text, subject: cmd.action ? "nullcloud:action=" + cmd.action : "nullcloud:from=chat", ts: Date.now() })) ? "sent" : "missing"; } catch (e) {}
  } else {
    try { r = String(MeridianBrain.openNullCloud(cmd.url, cmd.action ? "nullcloud:action=" + cmd.action : "nullcloud:from=chat")); } catch (e) {}
  }
  const c = curChat();
  if (c) {
    c.messages.push({ role: "user", content: text, shown: text, ts: Date.now() });
    c.messages.push({ role: "assistant", ts: Date.now(), seat: "Meridian", content: r === "sent"
      ? "Left for NullCloud" + (cmd.url ? ": " + cmd.url : "") + (cmd.action ? " → " + cmd.action : "") + ". NullCloud picks it up when you open it."
      : r === "ok"
      ? "Opening NullCloud" + (cmd.url ? " with " + cmd.url : "") + (cmd.action ? " → " + cmd.action : "") + ". It uses this chat's model, so nothing else loads."
      : "NullCloud is not installed on this phone." });
    c.updated = Date.now(); saveChats(chats);
  }
  draft = ""; paint();
}

/* ---------- go ---------- */
refreshKeyFlag();
paint();
mFamilyPrefsPull();

/* links from the shared About and Licenses pages open through this app's own bridge */
document.addEventListener("mfam-open", function (e) { try { MeridianPhone.open(String(e.detail.url)); e.preventDefault(); } catch (er) {} });
