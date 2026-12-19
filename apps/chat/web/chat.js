/* Meridian Chat: the whole app in one script (index.html holds the kit, the family shell and the markup root).
   State: prefs (m-prefs), cfg (m-chat-cfg: online provider and seats), chats (m-chat-threads),
   X (mchat-v17: projects, instructions, memory, files, prompts, skills, the local mesh).
   paint() draws everything from state; bind() wires the drawn page. Native calls in: window.__meridianEvent,
   __meridianData, __coreAsync, meridianLinked, meridianMesh, mFamilyPrefsPull.
   Meridian is free software under the GNU GPL v3 (LICENSE). */
const BUILD = { private: false, appName: "Meridian Chat", pkg: "com.meridian.chat" };
const PREFS_KEY = "m-prefs";
const FAMILY_SYNC_KEYS = ["theme", "lang", "motion", "haptics", "notices", "refresh"];   /* family settings sync (Core first, else peers) */
const CFG_KEY = "m-chat-cfg";
/* 3.0.30 the owner's decision: online models are switched off for now (local models only). Chat's own turns (startTurn), the
   teacher (teacherAsk) and the Online choice stop here; the other apps are stopped in Chat's CloudGate with the same words
   (CloudGate.ONLINE_OFF). The provider settings and keys stay as they are, so switching it back on is this one line.
   Test pages only: tests/bridges.js (window.__mf, which no app has) sets onlineOn, so the online features keep their tests
   while they are off; tests/onlineofftest.js checks the switch itself with it unset. */
const ONLINE_OFF = window.__mf && window.__mf.onlineOn ? "" : "Online models are switched off in Meridian for now (local models only).";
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
    {id:"seat2", name:"Seat 2", stay:false, mode:"online", provider:"openai", model:"gpt-6-luna"},
    {id:"seat3", name:"Seat 3", stay:false, mode:"online", provider:"custom", model:"local"}
  ]
};

// Online providers, all through the OpenAI-compatible chat API. Checked on the providers' official pages on 15.11.2026.
// The phone side holds the same base URLs (d0.smali); the page only sends the id.
const PROV_CHECKED = "Checked 15.11.2026";
const PROVIDERS = [
  {id:"groq", band:"Free", name:"Groq", base:"https://api.groq.com/openai/v1", model:"openai/gpt-oss-120b", key:"https://console.groq.com/keys", limits:"https://console.groq.com/docs/rate-limits",
   note:"Free plan, no card. openai/gpt-oss-120b and qwen/qwen3.8-27b: 30 requests a minute, 1,000 a day, 8K tokens a minute and 200K a day, counted per organization; your own limits are on the Limits page of your console. Tools work, parallel tool calls do not. Groq says it keeps no prompts by default."},
  {id:"openrouter", band:"Free", name:"OpenRouter", base:"https://openrouter.ai/api/v1", model:"openai/gpt-oss-120b:free", key:"https://openrouter.ai/settings/keys", limits:"https://openrouter.ai/docs/api-reference/limits",
   note:"Only models ending in :free are free: 20 requests a minute and 50 a day, or 1,000 a day once you have bought 10 USD of credits in total. Training depends on the provider behind each model. A model without :free bills you."},
  {id:"mistral", band:"Free", name:"Mistral", base:"https://api.mistral.ai/v1", model:"mistral-small-2603", key:"https://console.mistral.ai", limits:"https://help.mistral.ai/en/articles/698531-why-am-i-hitting-api-rate-limits-and-how-do-i-increase-them",
   note:"Free mode, no card. Low limits per model, shown in Admin Console, Limits. Mistral's help page says requests on the free plan may be used to train its models; you can opt out in Admin Console, Privacy."},
  {id:"cerebras", band:"Trial, needs a card", name:"Cerebras", base:"https://api.cerebras.ai/v1", model:"gpt-oss-120b", key:"https://cloud.cerebras.ai", limits:"https://inference-docs.cerebras.ai/support/rate-limits",
   note:"Trial only, not free for good. Needs a card: a one-time 5 USD credit after you add a payment method, expiring 30 days later. Trial limits per model: 5 requests a minute and 1M tokens a day (gpt-oss-120b, qwen-3.8-27b). The trial context is smaller than the paid one."},
  {id:"nvidia", band:"Prototyping only", name:"NVIDIA NIM", base:"https://integrate.api.nvidia.com/v1", model:"nvidia/nemotron-3-super-120b-a12b", key:"https://build.nvidia.com/settings", limits:"https://forums.developer.nvidia.com/t/nvidia-nim-faq/300317",
   note:"Prototyping and testing only, not for production. No card. Limits are shown only in your build.nvidia.com account; NVIDIA staff on its forum describe the free limit as 40 requests a minute, not raised for free accounts. OpenRouter lists NVIDIA as a provider that may train on data. Tool calling is not verified here."},
  {id:"openai", band:"Paid", name:"OpenAI", base:"https://api.openai.com/v1", model:"gpt-6-luna", key:"https://platform.openai.com/api-keys", limits:"https://developers.openai.com/api/docs/pricing",
   note:"Paid, no free tier for text models. gpt-6-luna: 0.10 USD per million tokens in, 0.50 out. The address is api.openai.com, not openai.com or chatgpt.com."},
  {id:"xai", band:"Paid", name:"Grok (xAI)", base:"https://api.x.ai/v1", model:"grok-4.3", key:"https://console.x.ai", limits:"https://docs.x.ai/developers/rate-limits",
   note:"Paid: load credits in the xAI Console before the first request. grok-4.3: 1.25 USD per million tokens in, 2.50 out, 1M-token context; prompts of 200K tokens or more cost more. The address is api.x.ai, not grok.com or x.com. xAI (Grok) is not Groq."},
  {id:"custom", band:"Other", name:"Custom", base:"", model:"", key:"", limits:"",
   note:"Any https address that speaks the OpenAI chat API. Write the address, the model and the key yourself."}
];
/* providers the owner removed: a seat or setting that still names one moves to the first free provider */
const RETIRED_PROV = { gemini: "groq" };
function provId(id){ return RETIRED_PROV[id] || id; }
function provById(id){ id = provId(id); return PROVIDERS.find(p=>p.id===id) || PROVIDERS[0]; }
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
  const provider = provId(s.provider || cfg.provider || "groq");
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
function loadCfg(){ let c; try{ c = Object.assign({}, defaultCfg, JSON.parse(localStorage.getItem(CFG_KEY)||"{}")); }catch(e){ c = Object.assign({}, defaultCfg); }
  if (c.provider && RETIRED_PROV[c.provider]) c.provider = RETIRED_PROV[c.provider];
  if (c.models) { Object.keys(RETIRED_PROV).forEach(function (k) { delete c.models[k]; }); if (/^google\//.test(c.models.openrouter || "")) delete c.models.openrouter; }
  return c; }
function saveCfg(c){ try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){} publishSeat(c); }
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
if(cfg.model && !cfg.models[cfg.provider]) cfg.models[cfg.provider]=cfg.model;
let keyPresent = false;

/* 3.0.00: Chat is the family's one home for API platforms. The online seat (the active seat when it is online, else the first
   online one) is told to Chat's CloudGate, so Parallel and NullCloud ask through Chat: they get answers, never a key. */
function familySeat(c){
  const ss = c.seats || [], a = ss.find(x => x.id === c.activeSeat);
  const on = a && a.mode !== "local" && a.provider ? a : ss.find(x => x.mode !== "local" && x.provider);
  const p = provById(on ? on.provider : c.provider), m = (on && on.model) || (c.models || {})[p.id] || p.model;
  return { provider: p.id, name: p.name, base: p.id === "custom" ? String(c.baseUrl || "") : p.base, model: m, vpnOnly: !!c.vpnOnly };
}
function publishSeat(c){ try{ if(window.MeridianCloud) MeridianCloud.setSeat(JSON.stringify(familySeat(c))); }catch(e){} }
function hasKey(p){ try{ return !!(window.MeridianPhone && MeridianPhone.hasProviderKey && MeridianPhone.hasProviderKey(p)); }catch(e){ return false; } }
/* a key another app moved into Chat (Parallel's old API platforms): when Chat's own online seat has no key, it takes that one */
(function takeMovedSeat(){
  let st = null; try{ st = window.MeridianCloud ? JSON.parse(MeridianCloud.seat()) : null; }catch(e){ st = null; }
  const mine = familySeat(cfg);
  if(st && st.provider && st.key && st.provider !== mine.provider && !hasKey(mine.provider) && PROVIDERS.some(p => p.id === st.provider)){
    const ss = cfg.seats || [], a = ss.find(x => x.id === cfg.activeSeat), on = a && a.mode !== "local" && a.provider ? a : ss.find(x => x.mode !== "local" && x.provider);
    if(on){ on.provider = st.provider; on.model = st.model || provById(st.provider).model; }
    cfg.provider = st.provider; cfg.models[st.provider] = st.model || provById(st.provider).model;
    if(st.provider === "custom" && st.base) cfg.baseUrl = st.base;
  }
  saveCfg(cfg);
})();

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
/* 3.0.33 the port parcel the owner works in, in the top bar's corner: a marker the owner switches by hand (8080 Master,
   8081 Worker, 8082 Seat 3, 8085 Embedding). Nothing changes it by itself; a backup answer does not. Tweaks › Ports
   marks that port. */
function workPort() {
  const P = (window.MeridianPorts && MeridianPorts.PORTS) || [];
  return P.some(function (x) { return x.port === Number(X.workPort); }) ? Number(X.workPort) : 8080;
}
function portChip() {
  const P = (window.MeridianPorts && MeridianPorts.PORTS) || []; if (!P.length) return "";
  const w = workPort(), short = function (x) { return x.t.replace(/^Seat \d+ · /, "").replace(/ and backup$/, ""); };
  return '<select class="x-port" id="xport" aria-label="The port I work in">' + P.map(function (x) {
    return '<option value="' + x.port + '"' + (x.port === w ? " selected" : "") + '>' + x.port + ' · ' + esc(short(x)) + '</option>'; }).join("") + '</select>';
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
    + '<div class="x-card"><b>Who else uses it?</b><p class="x-muted">Chat is the one place for API platforms. Parallel and NullCloud ask through Chat with your online seat; they get the answer, never the key.</p></div>'
    + '<div class="x-card"><b>Does the VPN switch start a VPN?</b><p class="x-muted">No. It blocks online answers while Android reports no VPN. A config you paste is written to the Termux home as meridian-vpn.conf; your VPN app has to connect.</p></div>'
    + '<div class="x-card"><b>Where are my files?</b><p class="x-muted">Menu, Storage: the Termux home and the phone storage through Termux, with places (Download, Models, Camera…), Big files, Recent, find, and Read, Attach, Rename, Move, Duplicate and Delete (to Trash, which can restore). It does not install packages.</p></div>'
    + '<p class="x-sec2">Legal</p>'
    + '<div class="x-card"><p class="x-muted">Meridian Chat. Free software under the GNU General Public License version 3: you may use, change and share it; a version passed on stays under the same licence, with its source.</p><p class="x-muted">llama.cpp is MIT, copyright 2023–2026 The ggml authors, commit 33d6135. kryzz-ai is MIT, copyright 2026 Kristofers Kemers, agent loop adapted from commit 867773f. Their licence files ship beside those projects in the source tree.</p><p class="x-muted">The software is provided as is, without warranty.</p></div>'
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
let paintedChat = null, paintedSheet;
function uiSnap(root){
  const s = { boxes:[], open:[], focus:null, win:[scrollX, scrollY], msgs:null,
    /* 2.5.8: what was already on screen, so a repaint does not play its entry animation again (the flicker and the
       sheet sliding in again after every Apply, Load or Add) */
    seen:{ sheet: root.querySelector(".x-sheet") ? paintedSheet : undefined, drawer: !!root.querySelector(".x-drawer"), dim: !!root.querySelector(".x-dim,.x-dim2"), nmsg: root.querySelectorAll(".x-me,.x-ai").length } };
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
  const still = function(el){ el.classList.add("x-still"); };
  if(s.seen.sheet !== undefined && s.seen.sheet === xsheet) root.querySelectorAll(".x-sheet").forEach(still);
  if(s.seen.drawer) root.querySelectorAll(".x-drawer").forEach(still);
  if(s.seen.dim) root.querySelectorAll(".x-dim,.x-dim2").forEach(still);
  Array.prototype.slice.call(root.querySelectorAll(".x-me,.x-ai"), 0, s.seen.nmsg).forEach(still);
  paintedSheet = xsheet;
  const ds = root.querySelectorAll("details");
  s.open.forEach(function(o){ const k=o[0].split("|"), n=Number(k.pop()), txt=k.join("|"); const same=Array.prototype.filter.call(ds, d=>(d.querySelector("summary")||{textContent:""}).textContent===txt); if(same[n]){ still(same[n]); same[n].open=true; } });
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
], skills: {}, drawer: false, online: false };   /* 3.0.00 nothing leaves the phone unless the owner turns it on: online answers are opt-in */
/* Termux's home folder: models live in ~/models unless the person picks another folder */
const TERMUX_HOME = "/data/data/com.termux/files/home", TERMUX_MODELS = TERMUX_HOME + "/models";
const X_FRESH = (function () { try { return !localStorage.getItem(X_KEY); } catch (e) { return false; } })();   /* a new install: nothing saved yet */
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
/* 3.0.18 local first: a new install starts on Local (the Termux mesh); online stays opt-in. A saved choice is kept. */
if (X_FRESH && !X.choice) { X.choice = "local"; if (X.mesh) X.mesh.on = true; try { localStorage.setItem(X_KEY, JSON.stringify(X)); } catch (e) {} }
if (X.mesh) X.mesh.xfer = null;
function saveX() { try { localStorage.setItem(X_KEY, JSON.stringify(Object.assign({}, X, { drawer: false }))); } catch (e) { toast("Storage is full. Delete some files in Files."); } }
let rowMenu = null, undoChat = null;   /* the chat whose Rename / Delete row is open; the chat just deleted (Undo) */
/* 3.0.00: when the finger went down on a chat in the list, and when a long press last opened or closed a row's menu. Kept here,
   not on the button: the menu's paint() draws new buttons, and Android's own long press (contextmenu) and the click that ends the
   press then reach the new button. With the state on the button they closed the menu again ("Rename" flashed and was gone) or
   opened the chat. One press now opens or closes the menu once, and the click that ends it opens nothing. */
let rowDownAt = 0, rowMenuAt = 0;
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
  /* 3.0.32 the drawer's own icons for Tweaks, Model Lab, Adapters and the prompts */
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  plug: '<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>', quote: '<path d="M5 6h14v10H9l-4 3z"/><path d="M9 10h6M9 13h4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', plus: '<path d="M12 5v14M5 12h14"/>', send: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  folder: '<path d="M3 7h6l2 2h10v10H3z"/>', doc: '<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>', mem: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', lib: '<path d="M5 5h14M5 12h14M5 19h9"/>', term: '<path d="M4 6h16v12H4zM7 10l3 2-3 2M12 15h5"/>',
  core: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>', par: '<path d="M7 4v16M17 4v16M4 12h6M14 12h6"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z"/>', star: '<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z"/>',
  chip: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h6v6H9z"/>', desk: '<rect x="4" y="5" width="16" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12a7 7 0 0 0 .1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6A7 7 0 0 0 19 12z"/>',
  img: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>', zip: '<path d="M6 3h12v18H6zM11 5h2M11 8h2M11 11h2M10 14h4v3h-4z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', git: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 8v8M18 10c0 4-6 3-10 6"/>', hf: '<circle cx="12" cy="12" r="8"/><path d="M9 10h.01M15 10h.01M8.5 14c1.8 2 5.2 2 7 0"/>', bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', therm: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/>', shield: '<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/>', bat: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2"/>', gpu: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h4v4H7zM14 10h3M14 14h3"/>', layers: '<path d="M12 4l9 5-9 5-9-5zM3 14l9 5 9-5"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', ram: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><path d="M7 7v10M11 7v10M15 7v10M5 17v2M19 17v2"/>', play: '<path d="M8 5l11 7-11 7z"/>', refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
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
    h += '<div class="x-empty">' + shortcuts() + '</div>';
  }
  const copyBtn = function (i, cls) { return '<div class="x-acts' + cls + '"><button type="button" class="x-act" data-xcopymsg="' + i + '" aria-label="Copy message">' + svg("copy") + '<span>Copy</span></button></div>'; };
  msgs.forEach(function (m, i) {
    if (m.role === "user") {
      const att = (m.att || []).map(function (a) { return a.thumb ? '<img class="x-thumb" src="' + a.thumb + '" alt="">' : '<span class="x-file">' + svg(a.kind === "zip" ? "zip" : "file") + '<span><b>' + esc(a.name) + '</b><small>' + (a.count ? a.count + " files · " : "") + fmtSize(a.size) + '</small></span></span>'; }).join("");
      h += '<div class="x-me' + (m.tool ? " tool" : "") + '">' + (att ? '<div class="x-att">' + att + '</div>' : "") + esc(m.shown != null ? m.shown : m.content).replace(/\n/g, "<br>") + '</div>' + copyBtn(i, " me");
    } else {
      h += '<div class="x-ai"><div class="x-who"><span class="x-dot"></span>' + esc(m.seat || seatName(cfg.activeSeat)) + '</div><div class="x-body">' + md(m.showEn && m.en ? m.en : m.content) + '</div>' + (m.en ? '<div class="x-meta"><button type="button" class="x-chip p" data-xorig="' + i + '"><i></i>' + (m.showEn ? "Show the translation" : "Translated by Core · Show original") + '</button></div>' : '') + doctorBtn(m, i) + openBtns(m) + cmdBtns(m)
        + ((m.aurora || []).length ? '<details class="x-aur"><summary>Aurora checked: ' + esc(m.aurora.map(function (a) { return a.what; }).join(", ")) + '</summary><div>' + m.aurora.map(function (a) { return esc(a.text); }).join("<br>") + '</div></details>' : '')
        + ((m.mesh || m.route || (m.skills || []).length || (m.web || []).length || (m.recipes || []).length) ? '<div class="x-meta">' + (window.ChatMind ? ChatMind.chips(m, i) : '') + (m.mesh ? '<span class="x-chip p"><i></i>' + esc(m.mesh) + '</span>' : '') + (m.recipes || []).map(function (id) { const r = LIB.items.find(function (x) { return x.id === id; }); return '<span class="x-chip p"><i></i>Recipe ' + esc(id + (r ? " " + r.title : "")) + '</span>'; }).join("") + (m.skills || []).map(function (id) { const c = (window.SKILL_CARDS || {})[id] || (/^L-/.test(id) ? learnedAll().find(function (x) { return x.id === id; }) : null); return '<span class="x-chip s"><i></i>' + esc(id + (c ? " " + c.title : "")) + '</span>'; }).join("") + (m.web || []).map(function (w, i) { return '<button type="button" class="x-chip f" data-xurl="' + esc(w.u) + '"><i></i>[' + (i + 1) + '] ' + esc(String(w.t || w.u).slice(0, 40)) + '</button>'; }).join("") + '</div>' : '')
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
    + portChip()
    + (window.MeridianFamilyUi && MeridianFamilyUi.head ? MeridianFamilyUi.head() : '') + '</header>';
  return '<div class="x-bg"><div class="x-orb"></div><div class="x-floor"></div></div>' + head
    + '<div id="main" class="x-main"><div class="x-page">' + body + '</div></div>'
    + drawerHtml() + (xsheet ? xsheetHtml() : "") + toastEl()
    + (undoChat ? '<div class="x-undo" role="status"><span>Chat deleted</span><button type="button" id="xundo">Undo</button></div>' : "");
}
function drawerHtml() {
  if (!drawerOpen) return "";
  const it = function (key, icon, label, tail, on) { return '<button type="button" class="x-it' + (on ? " on" : "") + '" data-xgo="' + key + '">' + svg(icon) + '<span>' + esc(label) + '</span>' + (tail || "") + '</button>'; };
  const dot = function (ok) { return '<i class="x-st' + (ok ? "" : " off") + '"></i>'; };
  const cnt = function (n) { return n ? '<em>' + n + '</em>' : ""; };
  const q = xsearch.toLowerCase();
  const recent = chats.filter(function (c) { return !q || String(c.title || "").toLowerCase().indexOf(q) >= 0 || (c.messages || []).some(function (m) { return String(m.content || "").toLowerCase().indexOf(q) >= 0; }); }).slice(0, q ? 30 : 8);
  const skillsOn = Object.keys(X.skills).filter(function (k) { return X.skills[k]; }).length;
  /* 3.0.32 groups that fold (remembered), Models first with what runs now */
  const fold = X.drawerFold || {};
  const grp = function (key, title, body, note) { const shut = !q && fold[key]; return '<button type="button" class="x-sec x-fold' + (shut ? " shut" : "") + '" data-xfold="' + key + '" aria-expanded="' + !shut + '"><span>' + esc(title) + '</span>' + (note ? '<small>' + note + '</small>' : '') + '<i></i></button>' + (shut ? "" : '<div class="x-grp">' + body + '</div>'); };
  const lm = meshModels().find(function (m) { return m.id === X.mesh.loaded; });
  const runNote = X.choice === "online" ? "online" : lm ? esc(String(lm.name).replace(/[-_.](i?q\d[\w]*|f16|bf16)$/i, "")) + " · " + esc(meshRunsOn(lm).split(" · ").slice(0, 2).join(" · ")) : "";
  return '<div class="x-dim" id="xdim"></div><aside class="x-drawer" id="xdrawer"><div class="x-brand"><span class="x-dot big"></span><b>Meridian Chat</b></div>'
    + '<button type="button" class="x-new" data-xgo="new">' + svg("plus") + 'New chat</button>'
    + '<label class="x-search">' + svg("search") + '<input id="xsearch" placeholder="Search chats" value="' + esc(xsearch) + '"></label>'
    + grp("models", "Models", it("phone", "sliders", "Tweaks", X.choice === "local" ? "on" : cnt(meshModels().length)) + it("lab", "flask", "Model Lab", "") + it("online", "cloud", "Online (BYOK)", X.choice === "online" ? "on" : ""), runNote ? '<i class="x-st"></i>' + runNote : "")
    + grp("work", "Workspace", it("projects", "folder", "Projects", cnt(X.projects.length), !!proj()) + it("instructions", "doc", "Instructions", "") + it("memory", "mem", "Memory", cnt(X.memory.length))
      + it("files", "file", "Files", cnt(X.files.length)) + it("tfiles", "folder", "Storage", "") + it("adapters", "plug", "Adapters", "") + it("prompts", "quote", "Prompt library", cnt(X.prompts.length)))
    + grp("conn", "Connectors", it("gh", "git", "GitHub", dot(!!(X.conn && X.conn.gh && X.conn.gh.token))) + it("hf", "hf", "Hugging Face", dot(!!(X.conn && X.conn.hf && X.conn.hf.token))) + it("web", "search", "Web search", '<em>' + esc(webEngineName()) + '</em>'))
    + grp("plug", "Plugins", it("recipes", "lib", "Recipes", cnt(LIB.items.length)) + it("kpack", "book", "Recipe pack", cnt(packCount())) + it("lessons", "book", "Shared library", cnt((X.kept || []).length)) + it("skills", "star", "Skills", cnt(skillsOn)))
    + '<p class="x-sec">' + (q ? "Results" : "Recent") + '</p>'
    + recent.map(function (c) {   /* long-press a chat: Rename, Delete */
      return '<button type="button" class="x-recent' + (c.id === view.id ? " on" : "") + '" data-open="' + esc(c.id) + '">' + esc(c.title || "New chat") + '</button>'
        + (rowMenu === c.id ? '<div class="x-rowmenu"><button type="button" data-xren="' + esc(c.id) + '">' + svg("pen") + 'Rename</button><button type="button" class="danger" data-xdel="' + esc(c.id) + '">' + svg("trash") + 'Delete</button></div>' : "");
    }).join("")
    + '<p class="x-sec">App</p>'
    + (window.MeridianClusterSwitch ? it("cluster", "chip", "Phone cluster", "") : "")   /* 2.6.58: back (7b582ed dropped it with the CPU clusters, but this is the multi-phone cluster) */
    + it("about", "doc", "About", "")   /* Settings: one entry, the gear in the family header (Phase C) */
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
/* ---------- Termux connect, same flow as Gaming and Parallel ---------- */
const BOND = "mkdir -p ~/.termux && grep -q '^allow-external-apps' ~/.termux/termux.properties 2>/dev/null && sed -i 's/^allow-external-apps.*/allow-external-apps=true/' ~/.termux/termux.properties || echo 'allow-external-apps=true' >> ~/.termux/termux.properties; termux-reload-settings";
function linkLine() {
  let id = ""; try { id = String(MeridianPhone.appId() || ""); } catch (e) {}
  if (!/^[A-Za-z0-9_.]+$/.test(id)) id = "com.meridian.chat";
  return BOND + "; am start -n " + id + "/com.meridian.shell.MainActivity --ez meridian_linked true >/dev/null 2>&1";
}
let tc = { line: "", step: "", poll: 0 };
function tcHtml() {
  const on = tcLinked();
  const note = on ? "Connected. Termux answered a test command." : tc.step === "waiting" ? "Paste in Termux and press Enter. Termux brings you back here." : tc.step === "missing" ? "Termux is not installed. Get it from F-Droid." : "";
  return '<p class="x-muted">One tap copies the setup line and opens Termux. Paste it there and press Enter; it brings you back here connected. You do this once.</p>'
    + '<div class="x-btns"><button type="button" class="x-btn" id="xtrun">' + (on ? "Check the link" : tc.step === "waiting" ? "Copy and open Termux again" : "Connect Termux") + '</button></div>'
    + (note ? '<p class="x-muted" role="status">' + esc(note) + '</p>' : "")
    + '<details class="x-mset"><summary>The setup line</summary><p class="x-muted">It turns on allow-external-apps in ~/.termux/termux.properties, reloads Termux settings and reopens Meridian Chat. You can edit it before you connect.</p>'
    + '<textarea id="xtline" rows="5" spellcheck="false" class="x-mono">' + esc(tc.line || linkLine()) + '</textarea></details>';
}
/* Chat opens like any app; the Connect Termux sheet comes up the first time something needs Termux and it is not there */
function needTermux() { if (xsheet === "tconnect" || document.hidden) return; tc.step = ""; xsheet = "tconnect"; paint(); }
/* connected = Termux really answered a job (the shared shell measures it); the old "linked" flag alone says nothing */
function tcLinked() { try { return window.MeridianFamilyUi && MeridianFamilyUi.termux ? MeridianFamilyUi.termux() === "on" : String(MeridianPhone.termuxLinked()) === "1"; } catch (e) { return false; } }
function tcDone() {
  if (tc.poll) { clearInterval(tc.poll); tc.poll = 0; }
  tc.step = "done";
  if (xsheet === "tconnect") { xsheet = null; toast("Termux connected"); }
  paint();
}
window.meridianLinked = function () { if (xsheet === "tconnect" || tc.step === "waiting") { if (tcLinked()) tcDone(); else { tc.step = "waiting"; paint(); } } };
document.addEventListener("mshell-termux", function (e) { if (e.detail && e.detail.state === "on" && (xsheet === "tconnect" || tc.step === "waiting")) tcDone(); else paint(); });

/* ---------- sheets ---------- */
function sheetWrap(title, inner) { return '<div class="x-dim2" id="xsdim"></div><div class="x-sheet"><div class="x-grab"></div><div class="x-sheeth"><b>' + esc(title) + '</b><button type="button" class="x-ib sm" id="xsclose">' + svg("x") + '</button></div>' + inner + '</div>'; }
function xsheetHtml() {
  if (xsheet === "mesh") { xsheet = "phone"; if (window.PhonePage) { PhonePage.open("models"); return PhonePage.page(); } }   /* Local models live in Tweaks */
  if (xsheet === "online") return sheetWrap("Online (BYOK)", onlineBody());
  if (xsheet === "fit") return window.PhonePage ? PhonePage.fitPage() : sheetWrap("Fit check", fitBody());
  if (xsheet === "lab" && window.ModelLab) return sheetWrap("Model Lab", ModelLab.body());   /* 3.0.00: speed, tests and the Store */
  if (xsheet === "plus") return sheetWrap("Add to this message",
    '<div class="x-grid"><button type="button" data-xpick="image">' + svg("img") + 'Image</button><button type="button" data-xpick="file">' + svg("zip") + 'File or .zip</button>'
    + '<button type="button" data-xgo="files">' + svg("file") + 'From Files</button><button type="button" data-xgo="prompts">' + svg("lib") + 'Prompt</button><button type="button" id="xwebonce">' + svg("search") + 'Search the web</button><button type="button" data-xgo="web">' + svg("cloud") + 'Web settings</button><button type="button" data-xgo="gh">' + svg("git") + 'From GitHub</button></div>'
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
    + '<label class="x-toggle"><span><b>Me mode</b><small>Your message is your permission: termux commands that only read (ls, cat, grep, git status, df …) run at once. Everything that changes something waits for one tap. Off when web results or files are in the turn.</small></span><input type="checkbox" id="xme"' + (X.me ? " checked" : "") + '></label>'
    + '<label class="x-toggle"><span><b>Online when local fails</b><small>Off: your messages never leave this phone. On: when no local model can answer, the turn goes to your online seat (said above the answer). Online seats you pick yourself always go online.</small></span><input type="checkbox" id="xonline"' + (X.online ? " checked" : "") + '></label>'
    + (function () {
      const ts = teacherSeats(), n = trainAll().filter(function (r) { return r.teacher; }).length;
      return '<label class="x-toggle"><span><b>Teacher</b><small>' + (ts.length ? "When a Me mode command or file check fails, the online seat tries the same turn; its fix runs the same way, and when it passes, it becomes a training example for that adapter." : "Needs an online seat with a key (Settings › Seats).") + '</small></span><input type="checkbox" id="xteach"' + (X.teacher ? " checked" : "") + (ts.length ? "" : " disabled") + '></label>'
        + (ts.length ? '<label class="x-muted">Teacher seat</label><select id="xteachseat"><option value="">First online seat with a key</option>' + ts.map(function (s) { return '<option value="' + esc(s.id) + '"' + (X.teacherSeat === s.id ? " selected" : "") + '>' + esc(s.name + " · " + (s.model || provModel(s.provider))) + '</option>'; }).join("") + '</select>'
          + '<label class="x-toggle"><span><b>Teacher in the background</b><small>After each local answer, one request to the teacher (it costs): when its own answer is better, that answer is saved for the adapter. Nothing is shown in the chat.</small></span><input type="checkbox" id="xteachbg"' + (X.teacherBg ? " checked" : "") + '></label>' : "")
        + (n ? '<p class="x-muted">' + n + " training example" + (n === 1 ? "" : "s") + " from the teacher so far.</p>" : "");
    })()
    + '<div class="x-btns"><button type="button" class="x-btn ghost" id="xtrainexp">Export training data (' + trainAll().length + ')</button></div>'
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
  if (xsheet === "settings") return sheetWrap("Settings", settingsBody());
  if (xsheet === "adapters" && window.MeridianAdapterPage) return sheetWrap("Adapters", MeridianAdapterPage.body()).replace('class="x-sheet"', 'class="x-sheet st-tall"');
  if (xsheet === "tfiles") return window.MeridianStorage ? sheetWrap("Storage", MeridianStorage.body()).replace('class="x-sheet"', 'class="x-sheet st-tall"') : sheetWrap("Termux files", termuxBody());
  if (xsheet === "about") return sheetWrap("About", aboutBody());
  if (xsheet === "phone" && window.PhonePage) return PhonePage.page();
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
      + '<label class="x-muted">' + esc(L.engine) + '</label><select id="xengine">' + opt([["ddg", "DuckDuckGo"], ["brave", "Brave"], ["searx", "SearXNG"], ["custom", L.custom]], eng) + '</select>'
      + part("searx", '<label class="x-muted">' + esc(L.searx) + '</label><input id="xsearx" type="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://searx.example.org" value="' + esc(X.searxUrl || "") + '"><p class="x-muted">' + esc(L.searxHint) + '</p>')
      + part("custom", '<label class="x-muted">' + esc(L.customUrl) + '</label><input id="xcustom" type="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://example.org/search?q={q}" value="' + esc(X.customUrl || "") + '">')
      + '<label class="x-muted">Brave Search API key ' + esc(X.braveKey ? L.saved : L.optional) + '</label>' + keyIn("xbrave", X.braveKey, "BSA...")
      + '<p class="x-muted">' + esc(L.fallback) + '</p>'
      + '<div class="x-btns"><button type="button" class="x-btn" id="xwebsave">' + esc(L.save) + '</button><button type="button" class="x-btn ghost" id="xbraveimport">' + esc(L.importEnv) + '</button>' + (X.braveKey ? '<button type="button" class="x-btn ghost danger" id="xbraveclear">' + esc(L.removeBrave) + '</button>' : '') + '</div>');
  }
  if (xsheet === "gh" && window.MeridianConnectors) return sheetWrap("GitHub", MeridianConnectors.ghBody());
  if (xsheet === "hf" && window.MeridianConnectors) return sheetWrap("Hugging Face", MeridianConnectors.hfBody());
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
    LES.list = list; if (!r.ok) LES.msg = r.out || "Termux did not answer."; paint();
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
      own ? "The user's own rules: " + own : "",
      X.me ? "A command alone in a ```termux code block runs on the phone at once; use ```bash for examples. A program to write and test goes in a ```build <language> block that says what it must do." : ""].filter(Boolean).join("\n");
  }
  /* 2026-11-12: the Meridian agent layer (meridian-knowledge.js agent(): the user's language, library, memory and LEARN_CARD,
     the five apps and OPEN_APP), sized to the loaded model; the same layer the other model apps send */
  const lm0 = local ? meshModels().find(function (m) { return m.id === X.mesh.loaded; }) : null, lmB = lm0 ? Number(paramsOf(lm0)) || 0 : 0;
  lines.push(agentLine(lmB && lmB <= SMALL_B ? "small" : "full") + (local && seat && seat.name ? "\nYou run fully offline on the phone as the local model " + seat.name + "." : ""));
  /* 2026-11-13: which of the five apps are really on this phone, and the commands that are ready (meridian-family.js) */
  const famLine = familyLine(lmB && lmB <= SMALL_B ? "small" : "full"); if (famLine) lines.push(famLine);
  lines.push("HOW TO TALK: talk like a friendly, natural person and match your reply to the message. A greeting gets a greeting back and a short question about what the user wants to do. Example: User: Hi -> You: Hi! What would you like to do today? Thanks gets a short, warm reply. Small talk gets one or two sentences. Use the method of the tree below only for real tasks and questions. Never start a reply with a label such as LESSON:, Answer: or your own name. If you do not know a fact, say so in a few words and still help with the rest.");
  const inTurn = (cfg.seats || []).filter(function (x) { return x.stay || x.id === cfg.activeSeat; });
  if (seat && inTurn.length > 1) lines.push("Your seat is " + seat.name + ". Answer only as " + seat.name + ". If another seat already answered above, check its answer and add only what is missing or wrong.");
  if (!local && seat && seat.mode !== "local") lines.push("You are the online seat. When web results or skill cards are attached, turn them into short step-by-step recipes the local models can follow.");
  /* 3.0.00: the long APEX method goes to online seats only; a local model reads it on every turn for nothing */
  const apex = local ? "" : window.APEX_PROMPT;
  if (apex) lines.push(apex);
  lines.push("TREE PROTOCOL. Read: decide which branch of the One Knowledge Tree the task belongs to (for example 5.4 Edge AI, 7.4 Languages). Use: when skill cards or lessons from the shared library are attached, name the card ID, follow its method step by step and check the result against its proof line; a dictionary entry, when attached, is the source for word meanings. Save: only when the message asks for a lesson, end your answer with one line in this form: LESSON [branch]: the reusable rule in one sentence. Example: LESSON [5.4]: a q8_0 KV cache needs flash attention on.");
  lines.push("Tools: when tools are offered, use them (calculate for arithmetic, fetch_url only for links you were given, remember_fact and recall_memories for the user's facts, update_plan for multi-step work).");
  lines.push(X.me
    ? "Phone commands (Me mode, the owner's own authority): a command alone in a ```termux code block runs on the phone at once, as the owner, and its output comes back to you in the next message. Use ```bash for examples you do not want run. Only commands that only read (ls, cat, grep, find without -delete, git status/log/diff, df, du, ps, pkg list-installed, curl without saving) run at once; anything that writes, deletes, installs, pushes or reboots waits for the owner's tap, so say exactly what it changes. To create or change a file, give its whole content in a ```file <path> block (one file per block): Chat writes it to a sandbox, checks it (Python compiles, shell parses, JavaScript and JSON parse), keeps a backup of the old file in ~/.meridian/backup, and writes it only when the check passes; a failed check comes back to you to fix. Then run its tests in a ```termux block. To get a whole program written, tested and delivered, say what it must do in a ```build <language> block (python, bash, javascript, typescript, c, cpp, go, rust, or web for an app with a screen): Meridian Core opens Parallel, which writes it with its tests, runs them in its Sandbox, repairs what fails, saves the working program in Termux and sends you the result."
    : "Phone commands: to run a shell command on the phone, put it alone in a ```termux code block. The user taps Run, and the output comes back to you in the next message. Never propose destructive commands (rm -rf, dd, mkfs, reboot) without saying exactly what they delete. A ```build <language> block that says what a program must do asks Parallel to write and test it (the user confirms first).");
  lines.push("Web: when web results are attached, answer from them and cite the URLs as [1], [2]. Without them, do not claim live information.");
  if (X.icm) lines.push("ICM: answer under the headings Inputs, Process, and Outputs.");
  const p = proj();
  if ((X.instructions || "").trim()) lines.push("User instructions: " + X.instructions.trim());
  if (X.tone) lines.push("Tone: " + X.tone + ".");
  if (p && (p.instructions || "").trim()) lines.push("Project \"" + p.name + "\" instructions: " + p.instructions.trim());
  if (X.memory.length) lines.push("Facts about the user: " + X.memory.join("; ") + ".");
  return lines.filter(Boolean).join("\n\n");
}

/* Optional small-role protocols: 8081 classifies routing hints; 8082 formats only when the user explicitly requests a format.
   Deterministic routing remains authoritative and both roles are fail-open. */
const ROLE_CLASSIFY_TIMEOUT_MS = 2500, ROLE_FORMAT_TIMEOUT_MS = 12000, ROLE_CALL_MAX_CHARS = 1800;
function classifyRoleModel() { const m = roleModel("helper"); return m && pipeState().up.helper === m.id ? m : null; }
function formatRoleModel() { const m = roleModel("judge"); return m && pipeState().up.judge === m.id ? m : null; }
function roleCompletion(port, model, system, user, maxTokens, timeoutMs) {
  if (!model || !window.MeridianWork || !window.MeridianBus) return Promise.resolve(null);
  const id = "role" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const url = "http://127.0.0.1:" + port + "/v1/chat/completions";
  const body = { model: model.name || "local", messages: [{ role: "system", content: system }, { role: "user", content: String(user || "").slice(0, ROLE_CALL_MAX_CHARS) }], stream: false, temperature: 0, max_tokens: maxTokens || 160, reasoning_effort: "none", chat_template_kwargs: { enable_thinking: false } };
  let started = "";
  try { started = String(MeridianWork.start("http", id, JSON.stringify({ url: url, body: JSON.stringify(body) }))); } catch (e) { started = ""; }
  if (started !== "ok") return Promise.resolve(null);
  return new Promise(function (resolve) {
    let elapsed = 0, finished = false;
    const timer = setInterval(function () {
      elapsed += 250; let ev = null; try { ev = MeridianBus.read("tlm.work.chat", id); } catch (e) {}
      const rec = ev && ev.data;
      if (rec && /^(done|error|cancelled)$/.test(String(rec.state || ""))) {
        clearInterval(timer); if (finished) return; finished = true;
        if (rec.state !== "done" || Number(rec.code || 200) >= 400) { resolve(null); return; }
        try { const j = JSON.parse(rec.text || "{}"), msg = ((j.choices || [])[0] || {}).message || {}; const content = String(msg.content || "").trim(); resolve(content.slice(0, 4000) || null); } catch (e) { resolve(null); }
      } else if (elapsed >= (timeoutMs || ROLE_FORMAT_TIMEOUT_MS)) {
        clearInterval(timer); if (finished) return; finished = true; try { MeridianWork.cancel(id); } catch (e) {} resolve(null);
      }
    }, 250);
  });
}
const CLASSIFY_SYSTEM = "Classify the user's message for routing only. Return strict JSON: {\"intent\":\"smalltalk|question|task|code|diagnose|creative|research\",\"needs_card\":boolean,\"needs_web\":boolean,\"format\":\"none|steps|code|table|json\"}. Do not answer the user, invent details, or include markdown.";
const FORMAT_SYSTEM = "Reformat the supplied response only into the format explicitly requested by the user. Preserve all facts, caveats, commands, and uncertainty. Do not add, remove, correct, or invent content. Return only the reformatted response.";
const EXPLICIT_FORMAT_RX = /\b(format|formatted|formatting|as json|json format|as a table|in a table|bullet points|checklist|step[- ]by[- ]step|in steps|u tablicu|tablica|u json|u koracima|kao popis|lista)\b/i;
async function classifySmallRole(text) {
  const model = classifyRoleModel(); if (!model || smallTalk(text)) return null;
  const raw = await roleCompletion(8081, model, CLASSIFY_SYSTEM, text, 128, ROLE_CLASSIFY_TIMEOUT_MS);
  if (!raw) return null;
  try { const m = raw.match(/\{[\s\S]*\}/), v = m && JSON.parse(m[0]); if (!v || !/^(smalltalk|question|task|code|diagnose|creative|research)$/.test(v.intent) || typeof v.needs_card !== "boolean" || typeof v.needs_web !== "boolean" || !/^(none|steps|code|table|json)$/.test(v.format)) return null; return v; } catch (e) { return null; }
}
async function formatSmallRole(text, reply) {
  if (!EXPLICIT_FORMAT_RX.test(text) || contentBlocked(reply)) return null;
  const model = formatRoleModel(); if (!model) return null;
  const raw = await roleCompletion(8082, model, FORMAT_SYSTEM, "User request: " + String(text).slice(0, 1200) + "\n\nResponse to reformat:\n" + String(reply || "").slice(0, ROLE_CALL_MAX_CHARS), 512, ROLE_FORMAT_TIMEOUT_MS);
  if (!raw || raw.length < 10 || raw.length > Math.max(ROLE_CALL_MAX_CHARS * 2, String(reply || "").length * 2) || /(?:I cannot|I can't|I am unable) (?:reformat|format)/i.test(raw)) return null;
  const blocks = function (v) { return (String(v || "").match(/```[\s\S]*?```/g) || []).map(function (x) { return x.replace(/\r/g, "").trim(); }); };
  const inlineCode = function (v) { return (String(v || "").match(/(?<!`)`[^`\n]+`(?!`)/g) || []).map(function (x) { return x.trim(); }); };
  if (JSON.stringify(blocks(reply)) !== JSON.stringify(blocks(raw)) || JSON.stringify(inlineCode(reply)) !== JSON.stringify(inlineCode(raw))) return null;
  if (/<tool_call>|LEARN_CARD|OPEN_APP|NEED_WEB:/i.test(raw)) return null;
  return raw;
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
/* 3.0.00 privacy: a turn that stays on the phone (a local model) never searches the web by itself. Only the owner's own
   words ("search", "look up", "google", "pretraži") or Web: on / Online when local fails send anything out. */
const WEB_ASKED = /\b(search|google|look ?up|on the web|online|internet|pretra[žz]i|potra[žz]i|guglaj|na webu|na internetu)\b/i;
function webMayLeave(local, text) { return !local || X.web === "on" || !!X.online || webOnce || WEB_ASKED.test(String(text || "")); }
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
function webGet(url, h, v) { const off = window.MeridianOffline ? MeridianOffline(url) : ""; if (off) return "ERR " + off; try { return String(MeridianPhone.webGet(url, h || "", v || "")); } catch (e) { return "ERR " + (e.message || e); } }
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
    engine: "Search engine", custom: "Custom URL", searx: "SearXNG address", searxHint: "The instance must allow JSON results (format=json).", customUrl: "Search URL, {q} marks the question",
    saved: "(saved)", needed: "(needed)", optional: "(optional)", savedPaste: "Saved. Paste to replace", fallback: "If the chosen engine fails or finds nothing, Chat tries Brave (when a key is saved), then DuckDuckGo.",
    save: "Save", importEnv: "Import from Termux keys.env", removeBrave: "Remove Brave key", savedToast: "Web search saved",
    needUrl: "The custom URL must start with http and contain {q}", needSearx: "The SearXNG address must start with http" }
};
function uiLang() { return "en"; }   /* English only for now */
/* 3.0.00 the language of one message, the same rule as Core's LangText.looksCroatian: Croatian letters, or more Croatian
   words than English ones (at least 2); "i" and "u" count only in lower case, so English "I" is never Croatian */
const HR_WORDS_RX = /(^|[^\p{L}])(je|nije|ili|kako|što|sta|šta|može|moze|treba|kad|kada|samo|još|jos|ako|da|ne|na|za|sa|se|mi|ti|ovo|ono|imam|nemam|hoću|hocu|možeš|mozes|zašto|zasto|gdje|koji|koja|koje|daj|ajde|molim|hvala|kaj|sam|si|smo|ste|su|mogu|želim|zelim)(?=$|[^\p{L}])/giu;
const EN_WORDS_RX = /(^|[^\p{L}])(the|is|are|and|or|what|how|why|can|you|with|this|that|it|of|to|in|for|my|do|does|not|please|thanks|i|i'm|im|a|an|have|has|need|want|get|got|on|at|be|was|will|would|if|but|so|me|your|use|when|where|which|there|just|from|run|work|working|doesn't|don't|can't)(?=$|[^\p{L}'])/giu;
function replyLang(text) {
  const t = String(text || "").replace(/```[\s\S]*?```|`[^`]*`/g, " ");
  if (/[čćšđžČĆŠĐŽ]/.test(t)) return "hr";
  const hr = (t.match(HR_WORDS_RX) || []).length + (t.match(/(^|[^\p{L}])[iu](?=$|[^\p{L}'’])/gu) || []).length, en = (t.match(EN_WORDS_RX) || []).length;
  return hr > en && hr >= 2 ? "hr" : "en";
}
function webCopy() { return WEB_COPY[uiLang()] || WEB_COPY.en; }
function webEngine() { return (X.engine && ENGINES[X.engine] ? X.engine : "") || (X.braveKey ? "brave" : "ddg"); }   /* an engine the owner removed falls back */
function webEngineName() { const e = ENGINES[webEngine()]; return e ? e.name : webEngine(); }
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
          method: text, sources: [], category: "branch-" + br, grade: "E0", from: "lesson",
          /* 2.6.58: a lesson is the same card whatever question brought it up: its branch and its text are its fingerprint
             (title + intent made every new question a duplicate of the same lesson) */
          fp: "lesson|" + br + "|" + text.toLowerCase().replace(/\s+/g, " ").trim().slice(0, 300) }, LEARN_IO);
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
/* 3.0.00 a phone-sized model: 8B or less (budgets for cards, learned cards, the router, Core's knowledge and examples) */
const SMALL_B = 8;
/* the words of a message that carry its meaning (filler and stop words out), for a web search */
function webKeywords(text) {
  const t = String(text || "").replace(/\b(please|search( the web)?( for)?|google|look ?up|can you|could you|tell me|i want to know|molim te|pretra[žz]i|na[đd]i)\b/gi, " ");
  const w = t.split(/\s+/).map(function (x) { return x.replace(/^[^\w#+.-]+|[^\w#+.-]+$/g, ""); }).filter(function (x) { return x && (x.length > 2 || /\d/.test(x)) && !STOP.has(x.toLowerCase()); });
  return (w.slice(0, 12).join(" ") || String(text || "").trim()).slice(0, 200);
}
async function gatherContext(text, modelB, hasAtt, tiny, local) {
  const parts = []; const used = []; let sources = []; const recipes = [];
  /* 3.0.00: the Intelligence Router (cognitive.js) reads the message first, with no model: what kind of message it is decides
     how much of Core's knowledge comes along, whether the web is searched, and which model slots fit (a suggestion only) */
  const CM = window.ChatMind; const route = CM ? CM.route(text) : null;
  let roleClass = null; try { roleClass = await classifySmallRole(text); } catch (e) { roleClass = null; }
  /* small talk (hi, how are you, kako si, thanks) is answered directly: no research, no web, no cards */
  if (smallTalk(text)) return { text: "", used: [], sources: [], recipes: [], web: false, noCard: false, small: true, query: "", engine: "", route: route, mind: [], examples: [] };
  /* 3.0.00 exact arithmetic: worked out by ChatMind.calc, given to the model as a fact; a sum with almost no words gets
     nothing else (no cards, no web): a small model reads the result instead of guessing it */
  const calc = CM && CM.calc ? CM.calc(text) : null;
  if (calc) {
    const ctext = "Calculator (exact, worked out by Meridian, use this result): " + calc.expr + " = " + calc.value;
    if ((String(text).match(/\p{L}{3,}/gu) || []).length <= 4) return { text: ctext, used: ["calculator"], sources: [], recipes: [], web: false, noCard: false, small: false, query: "", engine: "", route: route, mind: [], examples: [] };
  }
  /* research goes to the web only when the router is fairly sure (0.5) or the message asks for the web in words */
  if (route && route.plan.web === true && route.conf >= 0.5 && X.web !== "off" && webMayLeave(local, text)) webOnce = true;
  /* 2.4.3: your recipe library first (proven > inbox > APEX method), sized to the model */
  const KN = window.MeridianKnowledge; let kHit = false, kNo = "", cards = 0;
  /* tiny (2.4.5): a small context or a model of 2B or less gets one short card, no skill cards or recipes; 3.0.00: a model of
     8B or less is small (one card of at most 1800 characters) */
  const smallM = tiny || (Number(modelB) > 0 && Number(modelB) <= SMALL_B);
  if (KN && KN.isTask(text)) {
    try {
      /* brief: false: the agent layer is already the system message (roomBrief) */
      /* 3.0.00: the room goes to the engine (chars), which gives a small model the card's short form (intent, context, method
         with its check) or cuts at a line end; the old slice here cut cards mid-command, before their Steps and Verify */
      const fopt = smallM ? { k: 1, methods: false, brief: false, chars: tiny ? 700 : 1800 } : { methods: true, brief: false };
      /* Embeddings are opt-in by readiness: the engine falls back to the exact keyword path when no vector index exists. */
      const fm = KN.forModelAsync ? await KN.forModelAsync(text, tiny ? 1 : (Number(modelB) || 0), fopt) : KN.forModel(text, tiny ? 1 : (Number(modelB) || 0), fopt);
      if (fm.used.length) { parts.push(fm.text); fm.used.forEach(function (id) { used.push(id); }); kHit = true; cards += (fm.statuses || []).filter(function (s) { return s === "proven" || s === "inbox"; }).length; }
      else kNo = tiny ? String(fm.text).slice(0, 300) : fm.text;
    } catch (e) {}
  }
  /* 2.4.5: learned cards (saved by the models from web answers and fixes) come after the pack cards */
  const ML = window.MeridianLearn;
  if (ML && !smallTalk(text)) {
    try { const lc = ML.forModel(text, tiny ? 500 : smallM ? 1200 : 3000); if (lc.used.length) { parts.push(lc.text); lc.used.forEach(function (id) { used.push(id); }); cards += lc.used.length; } } catch (e) {}
  }
  /* 3.0.10: Aurora, what this phone says now about the question (setup, Health, the phone, running tasks, the screen);
     read-only and current, so the model answers from facts, not guesses. Shown under the answer as "Aurora checked". */
  let aurora = [];
  try { const AU = window.MeridianAurora; if (AU && AU.facts && !smallTalk(text)) { const af = AU.facts(text); if (af.lines.length) { parts.push("What Aurora sees on this phone now (true now, read-only; use it, do not contradict it):\n" + af.lines.map(function (l) { return "- " + l; }).join("\n")); aurora = af.lines.map(function (l, k) { return { what: af.what[k], text: l }; }); } } } catch (e) {}
  /* 2026-11-17: skill cards and shared-library recipes go through the ICM router (meridian-router.js, kind "chat"): only
     cards above its relevance bar are attached, and nothing for small talk (a small model made an answer up from loosely
     related recipe cards). Without the router file, the older pick below still works. */
  const RT = window.MeridianRouter;
  if (RT && RT.route) {
    if (!tiny && !(smallM && kHit) && !smallTalk(text)) {
      try {
        const rt = await RT.route(text, { kind: "chat", pool: LIB.items, filter: function (id) { return X.skills[cardBranch(id)] !== false; }, budgetTokens: smallM ? 900 : 2400 });
        if (rt && !rt.empty) {
          parts.push(rt.text);
          rt.recipes.forEach(function (r) { recipes.push(r.id); });
          rt.skills.forEach(function (c) { used.push(c.id); });
        }
      } catch (e) {}
    }
  } else {
    if (!tiny && !(smallM && kHit)) pickRecipes(text, 1).forEach(function (r) {
      parts.push("Recipe from the shared library (" + r.id + ", made from the skill card; follow it):\n\n" + String(r.body).slice(0, 3600));
      recipes.push(r.id);
    });
    const sk = (tiny || (smallM && kHit)) ? [] : pickSkills(text, recipes.length ? 1 : 2).filter(function (id) { return recipes.indexOf(id) < 0; });
    if (sk.length) {
      parts.push("Skill cards for this message (follow them):\n\n" + sk.map(function (id) { return window.SKILL_CARDS[id].body.slice(0, 2600); }).join("\n\n---\n\n"));
      sk.forEach(function (id) { used.push(id); });
    }
  }
  const kp = tiny ? [] : pickKept(text, used);
  if (kp.length) parts.push("Lessons from the shared library (kept by the user; follow them):\n" + kp.map(function (k) { return "- [" + k.br + "] " + k.text; }).join("\n"));
  const dw = dictWord(text);
  if (dw && X.dict) { try { const d = await dictLookup(dw); if (d) { parts.push(dictText(d)); used.push("dictionary"); } } catch (e) {} }
  /* a phone problem: the Meridian Doctor skill (recipe ids Parallel can run; the reply gets a Run in Parallel button) */
  if (window.MeridianDoctor && MeridianDoctor.isProblem(text)) { parts.push(MeridianDoctor.skill()); used.push("doctor"); }
  /* 3.0.00: Core's knowledge (the mirror's cards, Core's documents when the route needs them), each with its trust label */
  let mind = [];
  if (CM && route) {
    try { const mc = CM.context(text, route, tiny ? 600 : smallM ? 1200 : 3000, parts.join("\n")); if (mc.text) { parts.push(mc.text); mind = mc.used; cards += mc.used.length; } } catch (e) {}
  }
  /* 3.0.00 worked examples: the most similar work any app ran on this phone and verified (Core's episodes), for this turn's
     adapter slot first. Every model, local or online, learns from what passed here before; a verified example is knowledge,
     so it counts like a card (no web search needed for it). */
  let examples = [];
  const MM = window.MeridianMind;
  if (MM && typeof MM.examples === "function" && !smallTalk(text)) {
    try { const ex = MM.examples(text, { slot: curRole, n: tiny || smallM ? 1 : 2, chars: tiny ? 700 : smallM ? 1500 : 3000 }); if (ex.text) { parts.push(ex.text); examples = ex.used; cards += ex.used.length; } } catch (e) {}
  }
  /* no card = no pack card (proven or inbox), shared-library recipe or learned card. Skill cards and APEX method cards are
     guidance only: they still go to the model, but the search runs. Then a task or a real question goes to the web
     (not small talk, not a message with attachments, and not when the dictionary already answered) */
  const noCard = !cards && !recipes.length;
  /* 3.0.00: a local model does not search for every question it has no card for (it read pages for minutes); online seats do */
  const autoWeb = !local && noCard && X.web !== "off" && !hasAtt && used.indexOf("dictionary") < 0 && webAsk(text);
  let web = false, query = "", engine = "";
  if ((webWanted(text) || autoWeb) && webMayLeave(local, text) && vpnOk()) {
    webBusy = true; paint(); await new Promise(function (r) { setTimeout(r, 40); });
    const q = webKeywords(text);
    /* a local model gets the results' snippets only (no page reads) */
    const wb = webBlock(q, noCard, tiny || !!local);
    if (wb.text) { parts.push(wb.text); sources = wb.sources; web = true; query = q; engine = wb.engine; }
    else toast("Web search: " + String(wb.err).slice(0, 80));
    webBusy = false; webOnce = false;
  }
  /* no card and no web results: the model is told NO CARD (discovery only) */
  if (kNo && noCard && !web) parts.unshift(kNo);
  if (calc) { parts.unshift("Calculator (exact, worked out by Meridian, use this result): " + calc.expr + " = " + calc.value); used.push("calculator"); }
  if (roleClass) parts.push("Optional 8081 classification (advisory only; deterministic routing above is authoritative): " + JSON.stringify(roleClass));
  return { text: parts.join("\n\n"), used: used, sources: sources, recipes: recipes, web: web, noCard: noCard, query: query, engine: engine, route: route, mind: mind, examples: examples, aurora: aurora };
}

/* 3.0.00 the calculator's result against the answer: the value written the usual ways (36, 36.0, 1,234.5 / 1.234,5,
   1234.5 / 1234,5) counts as present; otherwise the exact result is added under the answer */
function calcCheck(reply, ctx) {
  const m = ctx && ctx.used && ctx.used.indexOf("calculator") >= 0 ? String(ctx.text || "").match(/Calculator \(exact[^)]*\): (.+?) = (-?[\d.e+-]+)/) : null;
  if (!m) return reply;
  const v = Number(m[2]); if (!isFinite(v)) return reply;
  const r0 = String(reply).replace(/(\d)[\s '](?=\d{3}\b)/g, "$1");
  /* every reading of the numbers: as written (1234.5 or 1234,5), with "," as thousands (1,234.5), with "." as thousands (1.234,5) */
  const reads = [r0, r0.replace(/(\d),(?=\d{3}\b)/g, "$1"), r0.replace(/(\d)\.(?=\d{3}\b)/g, "$1")];
  const nums = [];
  reads.forEach(function (t) { (t.match(/-?\d+(?:[.,]\d+)?/g) || []).forEach(function (s) { nums.push(Number(s.replace(",", "."))); }); });
  if (nums.some(function (n) { return Math.abs(n - v) <= Math.max(1e-9, Math.abs(v) * 1e-9); })) return reply;
  return String(reply).trim() + "\n\n_Checked by Meridian's calculator: " + m[1] + " = **" + m[2] + "** (the answer above does not have this result)._";
}
/* 3.0.00: a new mirror version (Core learned something) redraws the screen when Chat is idle */
if (window.MeridianMind) MeridianMind.onChange(function () { if (!busy) { try { paint(); } catch (e) {} } });

/* 3.0.00: Core's Mind at the gate: what the suite knows right now, read from the mirror (no wait, no copy) */
/* 3.0.38 the empty chat: no welcome text and no sample prompts; four ways into the system, each with what it is now */
function coreSays() {
  if (!window.MeridianMind) return "not here";
  let hl = null; try { hl = MeridianMind.health(); } catch (e) { hl = null; }
  if (!hl || hl.state === "OFFLINE") return "standalone · not running";
  let m = null; try { m = MeridianMind.mirror(); } catch (e) { m = null; }
  const n = m ? [].concat(m.cards || [], m.fixes || [], m.lessons || [], m.learned || []).length : 0;
  return (hl.state === "ONLINE" ? "online" : String(hl.state || "").replace("_", " ").toLowerCase()) + (n ? " · " + n + " known" : "");
}
function shortcuts() {
  const PW = window.MeridianPortWin, m = PW ? PW.modelOf(MAIN_PORT) : null, up = !!(PW && m && PW.state(MAIN_PORT).k === "up"), pj = proj();
  const model = X.choice === "online" ? "online · " + seatName(cfg.activeSeat) : m ? m.name + (up ? " · running" : " · stopped") : "none on " + MAIN_PORT;
  const tile = function (go, name, line, on) { return '<button type="button" class="x-go' + (on ? " on" : "") + '" data-xshort="' + go + '"><b>' + esc(name) + '</b><span>' + esc(line) + '</span></button>'; };
  return '<div class="x-gos">' + tile("models", "Model", model, up || X.choice === "online") + tile("llama", "llama.cpp", "how " + MAIN_PORT + " runs") + tile("pipe", "Core", coreSays(), /^online/.test(coreSays()))
    + tile("projects", "Project", pj ? pj.name : "none", !!pj) + '</div>';
}

/* 3.0.00: correcting the Intelligence Router: a small sheet of the seven kinds; the pick trains Chat's router */
function routePick(i) {
  const c = curChat(); const m = c && c.messages[i]; if (!m || !m.route || !window.ChatMind) return;
  let u = null; for (let j = i - 1; j >= 0; j--) if (c.messages[j].role === "user") { u = c.messages[j]; break; }
  const old = document.getElementById("xroutesheet"); if (old) old.remove();
  const box = document.createElement("div"); box.id = "xroutesheet"; box.className = "x-routesheet";
  box.innerHTML = '<p>What was this message?</p>' + ChatMind.INTENTS.map(function (k) { return '<button type="button" class="x-chip' + (k === m.route.intent ? ' p' : '') + '" data-rk="' + k + '">' + esc(ChatMind.LABEL[k]) + '</button>'; }).join("") + '<button type="button" class="x-chip" data-rk="">Cancel</button>';
  document.body.appendChild(box);
  box.querySelectorAll("[data-rk]").forEach(function (b) { b.onclick = function () {
    const k = b.getAttribute("data-rk"); box.remove(); if (!k || k === m.route.intent) return;
    ChatMind.correct(u ? u.content : "", m.route.intent, k);
    m.route = Object.assign({}, m.route, { intent: k, corrected: true, settled: true, plan: ChatMind.PLAN[k] });
    saveChats(chats); paint(); toast("Chat will remember: " + ChatMind.LABEL[k]);
  }; });
}

/* ---------- the last step when no local model can answer (3.0.00) ---------- */
/* an online seat with a key on this phone, if there is one */
function rescueSeat() {
  return (cfg.seats || []).find(function (s) {
    if (!s || !s.provider || s.provider === "custom" || s.mode === "local") return false;
    try { return !!MeridianPhone.hasProviderKey(s.provider); } catch (e) { return false; }
  }) || null;
}
/* the reason, then the closest library card (any status, said as it is), or exactly what is missing */
function rescueCard(text, why) {
  let card = "";
  try { const KN = window.MeridianKnowledge; if (KN && KN.isTask(text)) { const fm = KN.forModel(text, 0, { k: 1, methods: false, brief: false }); if (fm.used.length) card = String(fm.text).replace(/^INDEX SEARCH[^\n]*\n+/, "").replace(/^--- CARD (\S+) \[([^\]]+)\] ---\s*\n/m, function (_, id, st) { return "(" + st.toLowerCase() + ", card " + id + ")\n"; }).trim(); } } catch (e) { }
  return String(why || "").trim() + "\n\n" + (card
    ? "No model could answer, so here is the closest card from Meridian's library:\n\n" + (card.length > 1800 ? card.slice(0, 1800) + "…" : card)
    : "No card in Meridian's library covers this either. The system remains available in model-free mode; add a local model or optional online key only if you want model answers.");
}
/* what failed and what took over, kept for the learning loop (last 200) */
function rescueLog(model, why, took) {
  try { const k = "meridian-chat-rescues", a = JSON.parse(localStorage.getItem(k) || "[]"); a.push({ t: Date.now(), model: model, why: String(why).split("\n")[0].slice(0, 300), took: took }); localStorage.setItem(k, JSON.stringify(a.slice(-200))); } catch (e) { }
}

/* ---------- 3.0.00 Teacher: the online seat teaches the local adapters (Instructions › Teacher) ----------
   1. On failure (on with Teacher): a Me-mode command or file check of a fixer-shell or code-* turn failed. The teacher
      gets the same turn, its command runs through the same path, and when it passes, the turn's prompt with the
      teacher's answer is a training row for that slot (outcome "pass", teacher: the seat). It counts toward Me mode's 6.
   2. In the background (its own switch, off): after a local answer, one request asks the teacher for its own answer and
      a verdict; when the teacher's is better it is saved for that slot (outcome "teacher"). Never shown in the chat.
   3. Items for a slot (Adapters page): the teacher writes Q&A items in the library's form, saved to Download/meridian-qa;
      tools/qa_review.py collect and verify check them like the reviewer's (a source that does not hold the quote is rejected).
   Every request carries Settings' cost limit per turn (maxUsdPerTurn); nothing runs without an online seat with a key. */
function teacherSeat() {
  const s = X.teacherSeat ? (cfg.seats || []).find(function (x) { return x.id === X.teacherSeat; }) : null;
  if (s && s.provider && s.provider !== "custom" && s.mode !== "local") { try { if (MeridianPhone.hasProviderKey(s.provider)) return s; } catch (e) { } }
  return rescueSeat();
}
function teacherSeats() {
  return (cfg.seats || []).filter(function (s) {
    if (!s || !s.provider || s.provider === "custom" || s.mode === "local") return false;
    try { return !!MeridianPhone.hasProviderKey(s.provider); } catch (e) { return false; }
  });
}
/* one quiet request to an online seat: no bubble, no streaming into the chat (its id is not live.id) */
function teacherAsk(seat, system, user, steps, onStart) {
  if (ONLINE_OFF) return Promise.resolve({ ok: false, msg: ONLINE_OFF });
  const off = window.MeridianOffline ? MeridianOffline("https://api.invalid/") : "";
  if (off) return Promise.resolve({ ok: false, msg: off });
  const req = { mode: "online", provider: seat.provider, baseUrl: "", model: seat.model || provModel(seat.provider), vpnOnly: !!cfg.vpnOnly,
    maxUsdPerTurn: Number(cfg.maxUsdPerTurn) || 0, quality: cfg.quality || "balanced", stepBudget: steps || 4,
    messages: [{ role: "system", content: system }].concat(Array.isArray(user) ? user : [{ role: "user", content: user }]) };
  let id; try { id = String(MeridianPhone.agentStart(JSON.stringify(req))); } catch (e) { return Promise.resolve({ ok: false, msg: "Agent bridge unavailable" }); }
  if (onStart) onStart(id);
  return new Promise(function (resolve) {
    const timer = setTimeout(function () { if (pending[id]) { delete pending[id]; try { MeridianPhone.agentCancel(id); } catch (e) { } resolve({ ok: false, msg: "the teacher did not answer in 4 minutes" }); } }, 240000);
    pending[id] = { resolve: function (res) { clearTimeout(timer); const t = res && res.ok ? String(res.content || "").trim() : ""; resolve(t ? { ok: true, text: t } : { ok: false, msg: (res && (res.message || res.error)) || "no answer" }); } };
  });
}
/* a Termux job with its exit code (runTermux's own path sends the output on to the model; the teacher's does not) */
function jobRun(cmd, polls) {
  return new Promise(function (resolve) {
    const j = jobStart(cmd);
    if (!j.id) { resolve({ done: false, out: termuxWhy(j.r), code: "?" }); return; }
    let n = 0;
    const t = setInterval(function () {
      n++; const st = jobStatusOf(j.id);
      if ((!st || !st.done) && n < (polls || 240)) return;
      clearInterval(t);
      if (!st || !st.done) jobCancel(j.id);
      resolve({ done: !!(st && st.done), out: st && st.done ? String(st.out || "").slice(-6000) : "(no answer from Termux after 2 minutes)", code: st && st.code != null ? st.code : "?" });
    }, 500);
  });
}
function jobPassed(code, out) { return String(code) === "0" && !/CHECK FAILED/.test(String(out || "")); }
/* what the answer that proposed a job holds of it: a file's path, or a command's first line */
function jobTrace(J) {
  const w = String(J && J.label || "").match(/^write (\S+)/);
  return w ? w[1] : String(J && J.cmd || "").trim().split("\n")[0].slice(0, 80);
}
const TEACHER_RULES = "You are the teacher of a small local model on this phone. Answer the request below yourself, exactly as this assistant should have: "
  + "one ```termux block or one ```file block that does the job, and one or two short sentences. Your answer becomes a training example for the local "
  + "model, so do not mention the failed attempt, the teacher or these instructions in it.";
/* 1: the failed turn goes to the teacher; true when the teacher's fix ran and passed (it then continues the chain) */
async function teacherRescue(row, label, out, code) {
  const seat = teacherSeat(); if (!seat || !row) return false;
  busy = true; live = { id: "", text: "", status: "Teacher · " + seat.name + " is trying the same turn…", seat: seat.name }; paint();
  const user = String(row.prompt || "") + "\n\n[For the teacher only, never mention it: the local model answered with `" + String(label).slice(0, 300) + "`, which failed (exit " + code + "):\n"
    + String(out || "").trim().split("\n").slice(-25).join("\n").slice(-2500) + "]";
  /* the conversation before the failed turn (last 6 messages, each cut to 1500 characters), so a chained step keeps its goal */
  const c0 = curChat(), past = (c0 ? c0.messages : []).filter(function (m) { return (m.role === "user" || m.role === "assistant") && m.content; }).slice(-8, -2)
    .map(function (m) { return { role: m.role, content: String(m.content).slice(-1500) }; });
  if (past.length && past[0].role === "assistant") past.shift();
  const res = await teacherAsk(seat, roomBrief(seat, false) + "\n\n" + TEACHER_RULES, past.concat([{ role: "user", content: user }]), 4, function (id) { if (live) live.id = id; });   /* Stop cancels it */
  const job0 = res.ok ? meAutoCmd(res.text, null, null) : null;
  const job = job0 && job0.build ? null : job0;   /* the teacher fixes a failed command or file with one; a build is not a fix */
  const J = job && typeof job === "object" ? job : job ? { cmd: job, label: job } : null;
  const why = !res.ok ? res.msg : !J ? "its answer had no command or file" : (J.hold != null ? J.hold : meHold(J.cmd)) ? "its fix needs your tap (" + (J.why || "it cannot be undone") + ")" : "";
  if (why) { live = null; busy = false; meLog("teacher " + seat.name + ": " + why, "teacher"); paint(); return { ok: false, why: why }; }
  live = { id: "", text: "", status: "Teacher · " + seat.name + " · running its fix…", seat: seat.name }; paint();
  const r = await jobRun(J.cmd), label2 = J.label || J.cmd;
  meLog(label2, "teacher " + seat.name + " · exit " + r.code);
  const passed = jobPassed(r.code, r.out);
  live = null; busy = false;
  if (!passed) { paint(); return { ok: false, why: "its fix failed too (`" + String(label2).slice(0, 120) + "`, exit " + r.code + ")" }; }
  trainLog({ t: Date.now(), role: row.role, model: seat.name, teacher: seat.name, prompt: row.prompt, reply: String(res.text).slice(0, 6000), outcome: "pass", ev: "termux exit " + r.code + " · " + String(label2).slice(0, 150) });
  if (window.MeridianAdapters) MeridianAdapters.outcome(row.role, true, "teacher");
  const c = curChat();
  if (c) { c.messages.push({ role: "assistant", content: "_Teacher (" + seat.name + ") fixed it._\n\n" + res.text, ts: Date.now(), seat: seat.name, teacher: true }); c.updated = Date.now(); saveChats(chats); }
  paint();
  if (++meChain > 6) { toast("Me mode: 6 commands in a row, tap Run to go on"); return { ok: true }; }
  draft = "Output of `" + label2 + "` (exit " + r.code + "):\n```\n" + r.out + "\n```\nContinue with this output.";
  meFromRun = true; xShown = "Teacher ran: " + label2 + " (exit " + r.code + ")";
  doSend();
  return { ok: true };
}
/* 2: in the background after a local answer; one request, nothing shown, a better answer kept for the slot */
let teacherBgBusy = false;
function teacherBackground(role, prompt, reply) {
  const seat = X.teacherBg ? teacherSeat() : null;
  if (!seat || teacherBgBusy || !String(prompt || "").trim() || !String(reply || "").trim()) return;
  teacherBgBusy = true;
  const sys = roomBrief(seat, false) + "\n\nYou check answers from a small local model on this phone and teach it. Reply in exactly this form:\n"
    + "VERDICT: BETTER (your answer would be clearly better: more correct, more complete or more useful) or VERDICT: SAME\n---\n"
    + "your own complete answer to the request, written as this assistant answers (it becomes a training example: never mention the local answer or this check).";
  teacherAsk(seat, sys, "Request:\n" + String(prompt).slice(0, 4000) + "\n\nThe local model's answer:\n" + String(reply).slice(0, 4000)).then(function (res) {
    teacherBgBusy = false;
    if (!res.ok) return;
    const m = res.text.match(/VERDICT:\s*(BETTER|SAME)\b[\s\S]*?\n-{3,}\s*\n([\s\S]+)$/i);
    if (!m || m[1].toUpperCase() !== "BETTER" || !m[2].trim()) return;
    trainLog({ t: Date.now(), role: role, model: seat.name, teacher: seat.name, prompt: String(prompt).slice(0, 4000), reply: m[2].trim().slice(0, 6000), outcome: "teacher" });
    if (window.MeridianAdapters) MeridianAdapters.note(role, "teacher", "background");
  });
}
/* 3: Q&A items for one slot, in the library's form (knowledge/qa/qa_spec_v2.md), 10 per request */
const TEACHER_BRANCHES = { android: "5.6 Termux and Android Linux; 5.10 hardware diagnostics", llm: "5.4 edge AI and local LLMs (llama.cpp, GGUF, quantization)",
  net: "5.7 networking; 5.11 web, HTTP and REST APIs", "code-py": "5.1 or 5.3, every question about Python", "code-sh": "5.1 or 5.3, every question about shell and Bash",
  "code-web": "5.1 or 5.3, every question about JavaScript, TypeScript, HTML or CSS", "code-c": "5.1 or 5.3, every question about C or C++",
  "code-jvm": "5.1 or 5.3, every question about Kotlin or Java", "code-rust-go": "5.1 or 5.3, every question about Rust or Go",
  chat: "any branch of general knowledge (science, history, everyday how-to)" };
const TEACHER_ITEM_RULES = "Write question-and-answer items for an offline knowledge library, one JSON object per line, nothing else. Fields, all required:\n"
  + '{"id": "<the id prefix you are given>-<1 to 10>", "branch": "<branch number and name>", "kind": "fact|concept|howto|calc|trap", "question": "...", "also_asked": ["...", "..."], '
  + '"answer": "1-3 sentences", "answer_type": "exact|number|list|text", "key_facts": ["2 to 5 short facts (1 for exact)"], "wrong_answers": ["a common wrong answer"], '
  + '"number": null or {"value": n, "tolerance": t, "unit": "..."}, "source": {"url": "https://...", "title": "...", "quote": "1 to 25 words copied word for word from that page"}, '
  + '"card": {"title": "...", "steps": ["..."], "verify": "how to check it"}, "difficulty": 1-3, "time_sensitive": false, "as_of": "YYYY-MM", "card_id": null, "card_source": null}\n'
  + "Rules: every key fact must be supported by the source; cite only pages you actually opened and read, and copy the quote exactly (a checker opens the URL and "
  + "rejects the item when the quote is not on the page). If you cannot open pages, write fewer items, only those you are sure of, from official documentation. "
  + "One clear correct answer per question; real questions a person would ask; card under 800 characters; never write about an app called Meridian.";
async function teacherItems(slot) {
  const seat = teacherSeat(), br = TEACHER_BRANCHES[slot];
  if (!seat) { toast("The teacher needs an online seat with a key (Settings)"); return; }
  if (!br) { toast(slot + " learns from runs, not from Q&A items"); return; }
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, ""), files = [], asked = [];
  for (let part = 1; part <= 5; part++) {
    toast("Teacher · " + seat.name + " · " + slot + " · items " + ((part - 1) * 10 + 1) + "-" + part * 10 + "…");
    const res = await teacherAsk(seat, TEACHER_ITEM_RULES, "Write 10 items for these branches: " + br + ". Id prefix: teacher-" + slot + "-" + day + "-" + part + "." + (/^code-/.test(slot) ? " Every question names its programming language (the library sorts code items by it)." : "") + (asked.length ? " Already written, do not repeat: " + asked.join(" | ").slice(0, 1500) : ""), 12);
    if (!res.ok) { toast("Teacher stopped: " + String(res.msg).slice(0, 120)); break; }
    const name = "teacher_" + slot + "_" + day + "_part" + String(part).padStart(2, "0") + ".txt";
    let b64 = ""; try { b64 = btoa(unescape(encodeURIComponent(res.text))); } catch (e) { break; }
    const w = await termuxRun('D="$HOME/storage/downloads/meridian-qa"; [ -d "$HOME/storage/downloads" ] || D="$HOME/meridian-qa"; mkdir -p "$D" && printf %s \'' + b64 + '\' | base64 -d > "$D/' + name + '" && echo "SAVED $D/' + name + '"', 60);
    if (!/SAVED /.test(String(w.out || ""))) { toast("Could not save " + name); break; }
    files.push(name); res.text.split("\n").forEach(function (l) { const q = (l.match(/"question":\s*"([^"]{0,80})/) || [])[1]; if (q) asked.push(q); });
  }
  const n = files.length;
  if (n) toast(n + " part(s) saved to Download/meridian-qa: check them with tools/qa_review.py collect, then verify");
}
window.teacherItems = teacherItems;
window.teacherItemSlots = Object.keys(TEACHER_BRANCHES);
window.teacherReady = function () { return !!teacherSeat(); };

/* ---------- Termux commands proposed by the model ---------- */
let meAuto = null, meChain = 0, meFromRun = false, buildAsk = null, meTainted = false;
/* 3.0.00: a command that reads the internet brings in text nobody checked; the command the model writes after it waits for a tap */
const ME_NET = /\b(curl|wget|git\s+(clone|pull|fetch)|pip3?\s+(install|download)|npm\s+(i|install)|pkg\s+(install|upgrade)|apt(-get)?\s+(install|upgrade)|lynx|w3m|aria2c|ssh|scp|nc)\b/i;
/* 3.0.00: files that hold keys, the shell's start-up, Termux's settings and the daily push script wait for a tap */
const ME_SENSITIVE = /(^|\/)\.[^\/]+(\/|$)|key|token|secret|passw|credential|learn_daily\.sh$/i;   /* at most 6 commands run one after another before the owner speaks again */
/* Me mode: the first ```termux block of an answer to the owner's own message. Not when web results or attached files
   were in that turn: text from a page or a file must never start a command by itself. */
function meAutoCmd(reply, ctx, att) {
  if (!X.me || (ctx && ctx.web) || (att && att.length)) return null;
  const bj = buildJob(reply); if (bj) return bj;
  const taint = meTainted ? "the last output came from the internet" : "";
  const f = String(reply || "").match(/```file[ \t]+([^\s`]+)[ \t]*\n([\s\S]*?)```/i);
  if (f) { const j = meFileJob(f[1], f[2]); if (j && taint) { j.hold = true; j.why = taint; } return j; }
  const m = String(reply || "").match(/```termux[ \t]*\n([\s\S]*?)```/i);
  if (!(m && m[1].trim())) return null;
  return taint ? { cmd: m[1].trim(), hold: true, why: taint } : m[1].trim();
}
/* 3.0.00 a ```file block: written to ~/.meridian/sandbox/<time>/, checked by its type, and copied over the target only if
   the check passes, after the old file is copied to ~/.meridian/backup/<time>/ (that copy is the undo). The content goes as
   base64, so no quoting in it can break the shell. A target outside the home folder waits for the owner's tap. */
const ME_CHECKS = {
  py: 'python3 -m py_compile "$F"', sh: 'bash -n "$F" && { command -v shellcheck >/dev/null 2>&1 && shellcheck -S error "$F" || true; }', bash: 'bash -n "$F"',
  js: 'node --check "$F"', mjs: 'node --check "$F"', json: 'python3 -m json.tool "$F" >/dev/null',
  c: 'clang -fsyntax-only "$F"', cpp: 'clang++ -fsyntax-only "$F"', kt: '', html: '', md: '', txt: ''
};
function meFileJob(target, content) {
  target = String(target || "").trim(); content = String(content || "");
  if (content.length > 200000) return { cmd: "echo 'File too big for one block (over 200 KB): split it'; exit 2", label: "write " + target + " (refused: over 200 KB)", hold: false };
  const home = /^(~\/|\$HOME\/|\/data\/data\/com\.termux\/files\/home\/)/.test(target) || !/^\//.test(target);
  const tgt = target.replace(/^~\//, "$HOME/").replace(/^(?![\/$])/, "$HOME/");
  const ext = (target.match(/\.([a-z0-9]+)$/i) || [])[1] || "", chk = ME_CHECKS[ext.toLowerCase()] || "";
  const name = target.split("/").pop().replace(/[^\w.\-]/g, "_") || "file";
  const tool = (chk.match(/^(\w[\w+]*)/) || [])[1] || "";
  let b64 = ""; try { b64 = btoa(unescape(encodeURIComponent(content))); } catch (e) { return null; }
  const q = function (s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; };
  const cmd = [
    'S="$HOME/.meridian/sandbox/$(date +%Y%m%d-%H%M%S)-$$"; B="$HOME/.meridian/backup/$(date +%Y%m%d-%H%M%S)"; T=' + q(tgt).replace(/^'\$HOME\//, '"$HOME"\'/') + '; F="$S/' + name + '"',
    'mkdir -p "$S" && printf %s ' + q(b64) + ' | base64 -d > "$F" || { echo "WRITE FAILED"; exit 3; }',
    chk ? 'if ! command -v ' + tool + ' >/dev/null 2>&1; then echo "NOT CHECKED: ' + tool + ' is not installed (pkg install ' + ({ python3: "python", node: "nodejs", clang: "clang", "clang++": "clang", bash: "bash" }[tool] || tool) + ')"; elif ! OUT=$( ' + chk + ' 2>&1 ); then echo "CHECK FAILED (' + ext + '): $T"; echo "$OUT" | tail -40; echo "The file was not written. Fix it and send the whole file again."; exit 1; fi' : 'echo "No checker for .' + (ext || "(none)") + ': not checked"',
    'mkdir -p "$(dirname "$T")"; if [ -e "$T" ]; then mkdir -p "$B" && cp -p "$T" "$B/" && echo "Backup: $B/$(basename "$T")"; fi',
    'cp "$F" "$T" && echo "' + (chk ? "CHECK OK" : "WRITTEN") + ': $T ($(wc -c < "$T") bytes)"'
  ].join("\n");
  const sens = ME_SENSITIVE.test(target.replace(/^(~|\$HOME|\/data\/data\/com\.termux\/files\/home)\//, ""));
  return { cmd: cmd, label: "write " + target + (chk ? " (checked in the sandbox)" : " (no checker for this type)"), hold: !home || sens, why: !home ? "outside the home folder" : sens ? "a hidden, key or start-up file" : "" };
}
let xShown = null;
/* 3.0.00: "Ask a model" under a knowledge answer sends the same question once more, to a model this time */
let xForceModel = false;
/* 3.0.00 Me mode: the owner's message is the owner's permission. A ```termux block runs without a tap, except what
   cannot be undone (deleting, flashing, wiping, rebooting, force or main pushes, piping a download into a shell). */
const ME_HOLD = /(^|\n|[;&|(]|\b(then|do|else|xargs|exec|sudo|su\s+-c)\s)\s*(rm|rmdir|unlink|shred|truncate)(\s|$)|\bfind\b[^\n]*\s-(delete|exec\s+rm)\b|\bmv\b[^\n]*\/dev\/null|\bgit\s+(push|reset\s+--hard|clean\s+-\w*f)\b|\b(mkfs|fastboot|flash\w*|wipe|reboot|shutdown|poweroff)\b|\bdd\s+\S*of=|>\s*\/dev\/(block|sd)|\bgit\s+push\b[^\n]*(\s-f\b|--force|\bmain\b|\bmaster\b)|\b(curl|wget)\b[^|\n]*\|\s*(ba|z)?sh\b|\bchmod\s+-R\s+777\s+\/|\bpm\s+(uninstall|clear)\b|\bsu\b/i;
/* 3.0.32 Me mode runs by itself only commands that read: every simple command of the line must be on this list (with
   its own limits), and the line may not write anywhere (no > or >> except to /dev/null, no tee, no $( ) or backticks,
   no subshells). Anything else, including what the old hold list missed (\rm, /system/bin/rm, env rm, busybox rm,
   python -c, : > file, rsync --delete, git checkout -- .), waits for one tap. A denylist can never be complete. */
const ME_READ = { ls: 1, cat: 1, head: 1, tail: 1, wc: 1, grep: 1, egrep: 1, fgrep: 1, rg: 1, echo: 1, printf: 1, pwd: 1, cd: 1, which: 1, type: 1,
  file: 1, stat: 1, du: 1, df: 1, free: 1, uptime: 1, uname: 1, date: 1, whoami: 1, id: 1, ps: 1, pgrep: 1, nproc: 1, lscpu: 1,
  getprop: 1, sort: 1, uniq: 1, cut: 1, tr: 1, jq: 1, tree: 1, realpath: 1, readlink: 1, dirname: 1, basename: 1, md5sum: 1,
  sha1sum: 1, sha256sum: 1, cmp: 1, diff: 1, seq: 1, true: 1, sleep: 1, test: 1, "[": 1, mkdir: 1, ping: 1, nslookup: 1,
  "termux-info": 1, "termux-battery-status": 1, "termux-wifi-connectioninfo": 1, find: 1, git: 1, pkg: 1, apt: 1,
  dpkg: 1, pip: 1, pip3: 1, npm: 1, curl: 1, ip: 1, ss: 1, netstat: 1 };
const ME_SUB = {
  find: function (a) { return !a.some(function (x) { return /^-(delete|exec|execdir|ok|okdir|fprint0?|fprintf|fls)$/.test(x); }); },
  git: function (a) { return /^(status|log|diff|show|rev-parse|ls-files|blame|describe|shortlog|reflog)$/.test(a[0] || "") || (a[0] === "branch" && a.slice(1).every(function (x) { return /^(-a|-r|-v|-vv|--list|--show-current)$/.test(x); })) || (a[0] === "remote" && /^(-v)?$/.test(a.slice(1).join(" "))); },
  pkg: function (a) { return /^(list-installed|list-all|show|search|files)$/.test(a[0] || ""); },
  apt: function (a) { return /^(list|show|search|policy)$/.test(a[0] || ""); },
  dpkg: function (a) { return /^(-l|-L|-s|--list|--listfiles|--status)$/.test(a[0] || ""); },
  pip: function (a) { return /^(list|show|freeze|--version|-V)$/.test(a[0] || ""); },
  pip3: function (a) { return /^(list|show|freeze|--version|-V)$/.test(a[0] || ""); },
  npm: function (a) { return /^(ls|list|view|-v|--version)$/.test(a[0] || ""); },
  curl: function (a) { return !a.some(function (x) { return /^(-[a-zA-Z]*[oOTdFKu][a-zA-Z]*|--output|--remote-name\S*|--upload-file|--data\S*|--form\S*|--json|--config|--user|-X|--request)$/.test(x) || /^--?(output|data|form|upload|json|config)=/.test(x); }); },
  ip: function (a) { return /^(a|addr|address|r|route|link|-br|-4|-6)$/.test(a[0] || "") && !a.some(function (x) { return /^(add|del|delete|set|flush|change|replace)$/.test(x); }); },
  mkdir: function (a) { return a.length > 0; },
  ping: function (a) { return a.indexOf("-c") >= 0; },
  sleep: function (a) { return a.length === 1 && Number(a[0]) <= 30; }
};
/* the line split into simple commands, each a list of words; null when it uses something that is never read-only */
function meWords(line) {
  const out = []; let cmd = [], w = "", has = false, q = "";
  const end = function () { if (has) cmd.push(w); w = ""; has = false; };
  const next = function () { end(); if (cmd.length) out.push(cmd); cmd = []; };
  const s = String(line || "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i], d = s[i + 1];
    if (q === "'") { if (c === "'") q = ""; else w += c; continue; }
    if (c === "`" || (c === "$" && (d === "(" || d === "{"))) return null;   /* a command or a variable inside: not known */
    if (q === '"') { if (c === '"') q = ""; else if (c === "\\" && d != null) { w += d; i++; } else w += c; continue; }
    if (c === "'" || c === '"') { q = c; has = true; continue; }
    if (c === "\\") { if (d === "\n") { i++; continue; } return null; }       /* \rm and other escapes: held */
    if (c === "#" && !has) { while (i < s.length && s[i] !== "\n") i++; next(); continue; }
    if (c === " " || c === "\t") { end(); continue; }
    if (c === "\n" || c === ";" || c === "|" || c === "&") {
      if (c === "&" && (s.slice(i - 1, i + 3) === "2>&1" || s.slice(i - 2, i + 2) === "2>&1")) { w += c; has = true; continue; }
      next(); continue;
    }
    if (c === ">" || c === "<") {
      /* only output thrown away: >/dev/null, 2>/dev/null, &>/dev/null, 2>&1 */
      const rest = s.slice(i).match(/^(>>?|<)\s*(\S*)/);
      const pre = (w === "2" || w === "&") ? (w = "", has = false, true) : false;
      if (c === ">" && rest && (rest[2] === "/dev/null" || (pre && rest[2] === "&1"))) { i += rest[0].length - 1; continue; }
      return null;
    }
    if ((c === "(" || c === ")" || c === "{" || c === "}") && !has) return null;
    w += c; has = true;
  }
  if (q) return null;
  next();
  return out;
}
function meSafe(cmd) {
  const cmds = meWords(cmd);
  if (!cmds || !cmds.length) return false;
  return cmds.every(function (words) {
    let i = 0; while (i < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i])) i++;   /* VAR=x before the program */
    const prog = words[i], args = words.slice(i + 1);
    if (!prog || prog.indexOf("/") >= 0) return false;
    if (args.length === 1 && args[0] === "--version" && /^[a-z][a-z0-9.+-]*$/.test(prog) && !/^(reboot|shutdown|poweroff|halt|init|fastboot|su|sudo)$/.test(prog)) return true;   /* python3 --version */
    if (!ME_READ.hasOwnProperty(prog)) return false;
    return ME_SUB[prog] ? ME_SUB[prog](args) : true;
  });
}
function meHold(cmd) { return ME_HOLD.test(String(cmd || "")) || !meSafe(cmd); }
function meLog(cmd, how) {
  try { const k = "meridian-chat-melog", a = JSON.parse(localStorage.getItem(k) || "[]"); a.push({ t: Date.now(), cmd: String(cmd).slice(0, 2000), how: how }); localStorage.setItem(k, JSON.stringify(a.slice(-300))); } catch (e) { }
}
/* job: a ```termux command, or { cmd, label, hold } from meFileJob (the label is what the owner, the log and the model see) */
function runTermux(job, auto) {
  const J = typeof job === "object" && job ? job : { cmd: String(job || "") };
  const cmd = String(J.cmd || "").trim(), label = J.label || cmd; if (!cmd) return;
  if (busy) { toast("Wait for the answer to finish"); return; }
  const free = !!(X.me && !(J.hold != null ? J.hold : meHold(cmd)));
  (free ? Promise.resolve(true) : mfConfirm((X.me ? "Me mode holds this one" + (J.why ? " (" + J.why + ")" : ", it cannot be undone") + ":" : "Run this in Termux?") + "\n\n" + label, { ok: "Run", danger: !!X.me })).then(function (ok) {
    meLog(label, !ok ? "declined" : free ? (auto ? "auto" : "tap, me mode") : "confirmed");
    if (!ok) return;
    const j = jobStart(cmd);
    if (!j.id) { toast(termuxWhy(j.r)); return; }
    toast("Running in Termux…"); let n = 0;
    const t = setInterval(function () {
      n++; const st = jobStatusOf(j.id);
      if ((!st || !st.done) && n < 240) return;
      clearInterval(t);
      if (!st || !st.done) jobCancel(j.id);
      const out = st && st.done ? String(st.out || "").slice(-6000) : "(no answer from Termux after 2 minutes)";
      const code = st && st.code != null ? st.code : "?", passed = jobPassed(code, out);
      const row = trainOutcome(passed, String(out).trim().split("\n").filter(Boolean).slice(-2).join(" | ").slice(0, 200), jobTrace(J), "termux exit " + code + " · " + String(label).slice(0, 150));
      const normal = function (note) {
        draft = "Output of `" + label + "` (exit " + code + "):\n```\n" + out + "\n```\nContinue with this output.";
        meFromRun = true; meTainted = meTainted || (!J.label && ME_NET.test(cmd));   /* a file job's own text is Meridian's, not the internet's */
        xShown = "Ran in Termux: " + label + " (exit " + code + ")" + (note ? " · teacher: " + note : "");
        doSend();
      };
      /* Teacher on failure: only in Me mode (its fix runs without a tap, under the same holds) and for an answer that is a row */
      if (!passed && row && X.me && X.teacher && teacherSeat()) teacherRescue(row, label, out, code).then(function (r) { if (!r || !r.ok) normal(r && r.why); });
      else normal("");
    }, 500);
  });
}


/* ---------- 3.0.00 builds: a ```build <language> block asks Parallel to write, test and deliver a program, through Core ----------
   Any model (local or online) writes the block; Chat sends {kind: "codegen"} to Parallel's cmd port with MeridianBus.work
   (Core opens Parallel; the apps stay closed to keep memory free). Parallel answers on Chat's cmd port: codegen-progress as
   it moves, codegen-result with wake (Core brings Chat back) and release (Core closes Parallel again). The result comes back
   to the model like a command's output, and the answer that asked for the build gets its outcome (pass when the Sandbox ran
   the tests with exit 0). Me mode: the owner's message is the permission; otherwise the owner confirms. */
const BUILD_LANG = { python: "python", py: "python", bash: "bash", sh: "bash", shell: "bash", javascript: "javascript", js: "javascript", node: "javascript",
  typescript: "typescript", ts: "typescript", c: "c", cpp: "cpp", "c++": "cpp", go: "go", golang: "go", rust: "rust", rs: "rust", lua: "lua", ruby: "ruby", web: "web", webapp: "web", html: "web", app: "web" };
function buildJob(reply) {
  const m = String(reply || "").match(/```build[ \t]+([a-z+#]+)[ \t]*\n([\s\S]*?)```/i);
  if (!m || !m[2].trim()) return null;
  const lang = BUILD_LANG[m[1].toLowerCase()] || "", request = m[2].trim();
  return { build: true, lang: lang, request: request, label: "build " + (lang || m[1]) + ": " + request.split("\n")[0].slice(0, 80), hold: false };
}
const BUILDS_KEY = "meridian-chat-builds";
function builds() { try { return JSON.parse(localStorage.getItem(BUILDS_KEY) || "{}"); } catch (e) { return {}; } }
function buildsSave(b) { try { const k = Object.keys(b); if (k.length > 30) k.slice(0, k.length - 30).forEach(function (x) { delete b[x]; }); localStorage.setItem(BUILDS_KEY, JSON.stringify(b)); } catch (e) { } }
function runBuild(job, auto) {
  if (!job || !job.build) return;
  if (busy) { toast("Wait for the answer to finish"); return; }
  if (!job.lang) { toast("Parallel builds Python, Bash, JavaScript, TypeScript, C, C++, Go, Rust, Lua or Ruby"); return; }
  const go = X.me && auto ? Promise.resolve(true) : mfConfirm("Ask Parallel to write and test this program (" + job.lang + ")?\n\n" + job.request.slice(0, 500), { ok: "Build" });
  go.then(function (ok) {
    meLog(job.label, !ok ? "declined" : X.me && auto ? "auto" : "confirmed");
    if (!ok) return;
    if (!window.MeridianBus || typeof MeridianBus.work !== "function") { toast("Building in Parallel needs Meridian Core"); return; }
    const c = curChat(), id = "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const r = MeridianBus.work("parallel", { kind: "codegen", id: id, from: "chat", request: job.request.slice(0, 8000), lang: job.lang, ts: Date.now() });
    if (!r || !r.ok) { toast("Core did not take the build" + (r && (r.why || r.err) ? ": " + String(r.why || r.err).slice(0, 120) : "")); return; }
    const b = builds(); b[id] = { chat: c ? c.id : "", label: job.label, lang: job.lang, request: job.request.slice(0, 2000), at: Date.now(), auto: !!auto }; buildsSave(b);
    if (c) { c.messages.push({ role: "assistant", seat: "Parallel", build: id, ts: Date.now(), content: "_Parallel · writing and testing it…_" }); c.updated = Date.now(); saveChats(chats); }
    paint();
  });
}
/* Parallel's answers on Chat's cmd port: progress updates the build's line, the result replaces it and goes on to the model */
function buildInbox() {
  if (!window.MeridianBus) return;
  let list = [];
  try { MeridianBus.inbox("cmd.chat").forEach(function (e) { if (e.data && (e.data.kind === "codegen-progress" || e.data.kind === "codegen-result")) { list.push(e.data); MeridianBus.take("cmd.chat", e.key); } }); } catch (e) { return; }
  if (!list.length) return;
  const b = builds(); let go = null;
  list.forEach(function (m) {
    const p = b[m.id]; if (!p) return;
    const c = chats.find(function (x) { return x.id === p.chat; }); if (!c) return;
    const line = c.messages.find(function (x) { return x.build === m.id; });
    if (m.kind === "codegen-progress") { if (line && !line.done) line.content = "_Parallel · " + String(m.text || "working").slice(0, 300) + "_"; return; }
    const head = m.ok ? "**Parallel built it:** the Sandbox ran its tests with exit 0" + (m.rounds ? " (" + m.rounds + " run" + (m.rounds === 1 ? "" : "s") + ")" : "") + "."
      : "**Parallel could not make it work yet**" + (m.rounds ? " after " + m.rounds + " Sandbox run" + (m.rounds === 1 ? "" : "s") : "") + ".";
    const where = m.saved ? "\n\nSaved in Termux: `" + m.saved + "` (" + (m.paths || []).length + " file" + ((m.paths || []).length === 1 ? "" : "s") + ")." : m.saveErr ? "\n\nNot saved: " + m.saveErr : "";
    const why = !m.ok ? "\n\n" + [m.note].concat(m.failures || []).filter(Boolean).join("\n\n").slice(0, 2500) : "";
    if (line) { line.content = head + where + why; line.done = true; line.ok = !!m.ok; }
    else c.messages.push({ role: "assistant", seat: "Parallel", build: m.id, done: true, ok: !!m.ok, ts: Date.now(), content: head + where + why });
    c.updated = Date.now();
    trainOutcome(!!m.ok, m.ok ? "" : String((m.failures || [])[0] || m.note || "").slice(0, 200), p.request.split("\n")[0].slice(0, 80), "parallel sandbox " + m.id + ": " + (m.ok ? "tests passed" : "failed"));
    delete b[m.id];
    /* the model goes on with the result, in the chat that asked, like a command's output */
    const shown = (m.files || []).map(function (f) { return f.path + "\n```" + (m.lang || "") + "\n" + String(f.text).replace(/\n+$/, "") + "\n```"; }).join("\n\n");
    go = { chat: c.id, auto: p.auto, label: p.label, text: "Result of building `" + (m.lang || p.lang) + "` in Parallel (" + (m.ok ? "works: its tests passed in the Sandbox" : "does not work yet") + (m.saved ? ", saved in " + m.saved : "") + "):\n"
      + (m.ok ? "" : why.trim() + "\n") + (shown ? shown.slice(0, 12000) + (shown.length > 12000 ? "\n(more in the folder)" : "") + "\n" : "") + "Continue with this result." };
  });
  buildsSave(b); saveChats(chats); paint();
  const cur = curChat();
  if (go && cur && cur.id === go.chat && !busy && X.me && go.auto) {
    if (++meChain > 6) { toast("Me mode: 6 steps in a row, tap Send to go on"); return; }
    draft = go.text; meFromRun = true; xShown = "Built in Parallel: " + go.label; doSend();
  }
}
try { if (window.MeridianBus) MeridianBus.subscribe("cmd.chat", buildInbox); } catch (e) { }
/* 3.0.00: a question from any app's Deck ("Ask Chat"): asked here, in a new turn of the open chat, through Chat's own
   system (Router, Context Engine, cards, the model); left waiting while Chat is busy */
/* 3.0.00: Meridian's voice (shared/web/meridian-voice.js). With "Speak answers" on, an answer is read once it is
   finished (nothing streaming, Chat not busy). Only answers that come after this page opened, each once; status lines
   (in italics, like "Parallel · writing and testing it…") are not read. */
let spokeAt = Date.now();
function speakAnswers() {
  try {
    if (!window.MeridianVoice || live || busy || !MeridianVoice.ready() || !MeridianVoice.speaks()) return;
    const c = curChat(); if (!c || !c.messages || !c.messages.length) return;
    const m = c.messages[c.messages.length - 1];
    if (!m || m.role !== "assistant" || !(m.ts > spokeAt)) return;
    spokeAt = m.ts;
    const t = String(m.content || "");
    if (/^_[^_]+_\s*$/.test(t.trim())) return;
    MeridianVoice.say(t);
  } catch (e) { }
}
setInterval(function () { if (!document.hidden) speakAnswers(); }, 900);

function askInbox() {
  if (busy || !window.MeridianBus) return;
  let q = null;
  try { MeridianBus.inbox("cmd.chat").forEach(function (e) { if (!q && e.data && e.data.kind === "ask" && e.data.text) { q = e.data; MeridianBus.take("cmd.chat", e.key); } }); } catch (e) { }
  if (!q) return;
  draft = String(q.text).slice(0, 4000); paint(); doSend();
}
try { if (window.MeridianBus) MeridianBus.subscribe("cmd.chat", askInbox); } catch (e) { }
document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(askInbox, 600); });
setTimeout(askInbox, 1500);
document.addEventListener("visibilitychange", function () { if (!document.hidden) buildInbox(); });
setTimeout(buildInbox, 1200);


let turnPayload = null; // {images:[dataURL], text:""} for the newest user message only
let meshTurnLevel = 0;
function startTurn(history, seat) {
  turnSteps = []; turnStart = Date.now(); clearInterval(turnTimer); turnTimer = setInterval(function () { if (!document.hidden) tickTimer(); }, 1000);   /* the answer's clock: only while on screen */
  let who = seat || activeSeat();
  if (who && (who.id === "localqwen" || who.mode === "local")) who = Object.assign({}, who, { mode: "online", provider: "custom", model: who.model || "local" });   /* local = the Termux mesh */
  const mode = (who && who.mode) || cfg.mode || "online";
  const provider = (who && who.provider) || cfg.provider || "openrouter";
  const model = mode === "local" ? "" : ((who && who.model) || provModel(provider));
  const lm = turnLine2 || meshModels().find(function (m) { return m.id === X.mesh.loaded; });
  const isLocalSeat = !!(who && (who.provider === "custom" || who.mode === "local"));
  const small = isLocalSeat && smallModel(lm);
  const messages = [];
  history.filter(function (m) { return m.role === "user" || m.role === "assistant"; }).slice(small ? -6 : -20).forEach(function (m) {
    let body = String(m.en != null ? m.en : m.content || "");   /* 3.0.00: the English a local model gets through Core · Translator */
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
  const learn = (isLocalSeat ? (!lm || (paramsOf(lm) >= 4 && !small)) : true) && turnPayload && /Skill cards for this message|ICM router:|Web results \(|Recipe from the shared library|Dictionary entry/.test(turnPayload.text || "");   /* 2.6.58: cards picked by the router (a41020e) count too */
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role !== "user") continue;
    let text = messages[i].content;
    const tp = turnPayload;
    /* this turn's material (cards, web results, files) rides on the new question, the same place Open WebUI puts its RAG
       context by default (design reference only, no code taken: https://github.com/open-webui/open-webui, RAG_SYSTEM_CONTEXT
       off, add_or_update_user_message). Everything before the new question is the same text as the last turn, so
       llama-server reuses that prefix from its cache (cache_prompt); a separate material message gains nothing. */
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
  const req = { mode: mode, provider: provider, baseUrl: provider === "custom" ? (turnLine2 && isLocal ? "http://127.0.0.1:" + ROLES.helper.port + "/v1" : (cfg.baseUrl || "")) : "", model: model, vpnOnly: !!cfg.vpnOnly,
    maxUsdPerTurn: Number(cfg.maxUsdPerTurn) || 0, quality: quick ? "fast" : (cfg.quality || "balanced"), stepBudget: quick ? 3 : (Number(cfg.stepBudget) || 16), messages: messages };
  if (isLocal && window.MeridianWork && window.MeridianData && MeridianWork.available() === "1") return coreAnswer(req, who, cfg, lm);
  if (!isLocal && ONLINE_OFF) return Promise.resolve({ ok: false, message: ONLINE_OFF });
  /* 3.0.00: an online model is the internet; the owner's switches decide (Settings › Internet, Core's master switch) */
  const off = !isLocal && window.MeridianOffline ? MeridianOffline(provider === "custom" && cfg.baseUrl ? cfg.baseUrl : "https://api.invalid/") : "";
  if (off) return Promise.resolve({ ok: false, message: off });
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
/* Core's work for Chat: the tlm.work.chat port, one entry per job id (docs/ports.json) */
function coreRecord(id) { try { const e = MeridianBus.read("tlm.work.chat", id); return e ? e.data : null; } catch (e) { return null; } }
function coreResult(rec) {
  if (!rec) return { ok: false, message: "No answer from Meridian Core." };
  if (rec.state === "cancelled") return { ok: false, stopped: true, message: userStop ? "Stopped by you." : "Stopped." };
  if (rec.state !== "done") return { ok: false, message: rec.text && rec.code >= 400 ? "HTTP " + rec.code + ": " + String(rec.text).slice(0, 600) : (rec.err || "The model did not answer.") };
  try {
    const j = JSON.parse(rec.text || "{}");
    if (!window.MeridianOpenAIContract || !MeridianOpenAIContract.available) return { ok: false, message: "The response contract validator is unavailable; malformed model output was not accepted." };
    const contract = MeridianOpenAIContract.validate(j);
    if (!contract.ok) return { ok: false, message: "The local model returned a malformed completion envelope. No tool actions were accepted." };
    const u = j.usage || {}, msg = ((j.choices || [])[0] || {}).message || {};
    /* 3.0.00 a tool call (Meridian's tools) becomes the block it stands for, so it runs the one way commands, files and
       builds run (holds, sandbox check, Core); a call that is not one of Meridian's tools is said, not dropped */
    let content = String(msg.content || "");
    if (Array.isArray(msg.tool_calls) && msg.tool_calls.length) {
      const blocks = window.MeridianTools ? MeridianTools.toBlocks(msg.tool_calls) : "";
      const other = msg.tool_calls.map(function (t) { return (t && t.function && t.function.name) || ""; }).filter(function (n) { return n && !(window.MeridianTools && MeridianTools.names.indexOf(n) >= 0); });
      content = (content.trim() ? content.trim() + "\n\n" : "") + blocks + (other.length ? (blocks ? "\n\n" : "") + "_The model asked for a tool Meridian does not have: " + other.join(", ") + "._" : "");
    }
    /* 3.0.00: only thinking came back (the reply ran out inside the thinking) */
    if (!content.trim() && String(msg.reasoning_content || "").trim()) return { ok: false, thinkingOnly: true, message: "The model spent its reply tokens thinking and wrote no answer." };
    return { ok: true, content: content, tokens: Number(u.total_tokens) || 0, promptTokens: Number(u.prompt_tokens) || 0, viaCore: true, ms: rec.ms };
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
try { if (window.MeridianBus) MeridianBus.subscribe("tlm.work.chat", function () { Object.keys(coreWaits).forEach(coreCheck); }); } catch (e) {}
try { if (window.MeridianBus) MeridianBus.subscribe("cmd.chat", function () { doctorResults(); }); } catch (e) {}   /* Chat's requests port */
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
      + (names.length ? '<p class="x-muted">' + esc(names.join(", ") + " " + (names.length > 1 ? "are not installed on this phone." : "is not installed on this phone.")) + '</p>' : "");
  } catch (e) { return ""; }
}
function cmdBtns(m) {
  if (!(m.cmds || []).length) return "";
  return '<div class="x-btns">' + m.cmds.map(function (c) { return '<button type="button" class="x-btn ghost" data-xruncmd="' + esc(c) + '">' + esc("Run " + c) + '</button>'; }).join("") + '</div>';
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
/* 3.0.00 which local models get Meridian's tools as real tool calls: those that picked the right tool with exact arguments in
   at least 80% of the Model Lab's tool test with 10 tools (Meridian's list has 3). Unmeasured or weaker models keep writing the
   blocks (```termux, ```file, ```build), which run the same way. */
const TOOLS_MIN = 80;
function toolsFor(lm) {
  if (!lm || !window.MeridianTools || !window.ModelLab || typeof ModelLab.toolScore !== "function") return null;
  const t = ModelLab.toolScore(lm.name);
  return t && t.s10 >= TOOLS_MIN ? MeridianTools.list() : null;
}
/* 3.0.00 chats kept on disk (--slot-save-path): the chat in the server's slot is saved to a file before the server stops
   (the start script, slotSaveBeforeKill), and the first answer after a restart restores it, so a long chat is not read again
   from the start. One file per model file and chat; llama-server drops a cache that does not fit the model. */
function slotFile(m, chatId) { return String((m && m.file) || "").replace(/^.*\//, "").replace(/\.gguf$/i, "").replace(/[^A-Za-z0-9._-]/g, "").slice(0, 80) + "__" + String(chatId || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40) + ".bin"; }
function slotSaveBeforeKill() {
  const lm = X.mesh && X.mesh.loaded ? meshModels().find(function (x) { return x.id === X.mesh.loaded; }) : null;
  if (!lm || !X.slotChat || !slotsOn(meshTuneFor(lm))) { X.slotPending = ""; return ""; }
  X.slotPending = slotFile(lm, X.slotChat);
  return 'curl -s -m 30 -X POST -H "Content-Type: application/json" -d ' + sq(JSON.stringify({ filename: X.slotPending })) + ' "http://127.0.0.1:' + MAIN_PORT + '/slots/0?action=save" 2>/dev/null | grep -q n_saved && echo SLOT_SAVED\n';
}
function slotCall(lm, action, chatId) {
  const tu = lm && meshTuneFor(lm);
  if (!tu || !slotsOn(tu) || !window.MeridianWork) return Promise.resolve(false);
  const id = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), file = slotFile(lm, chatId);
  let r = ""; try { r = String(MeridianWork.start("http", id, JSON.stringify({ url: "http://127.0.0.1:" + MAIN_PORT + "/slots/0?action=" + action, body: JSON.stringify({ filename: file }) }))); } catch (e) { r = ""; }
  if (r !== "ok") return Promise.resolve(false);
  return new Promise(function (res) {
    let n = 0;
    const t = setInterval(function () {
      n++; const rec = coreRecord(id);
      if (rec && rec.state === "running" && n < 120) return;
      if (!rec && n < 120) return;
      clearInterval(t); res(!!(rec && rec.state === "done"));
    }, 250);
  });
}
function coreAnswer(req, who, cfg, lm) {
  const chatId = view.id, tu = lm ? meshTuneFor(lm) : null, l2 = !!turnLine2 && lm === turnLine2;
  let pre = Promise.resolve(false);
  /* the server was restarted (no chat in its slot) and this chat was saved before: restore it first (line 1 only: the saved
     slots are 8080's; a line 2 turn leaves them alone) */
  if (!l2 && lm && tu && slotsOn(tu) && !X.slotChat && X.slotSaved && X.slotSaved[slotFile(lm, chatId)]) pre = slotCall(lm, "restore", chatId);
  return pre.then(function () { if (lm && !l2) { X.slotChat = chatId; saveX(); } return coreAnswerNow(req, who, cfg, lm); }).then(function (res) {
    /* 3.0.00: a reply that is all thinking and no answer is asked once more with thinking off */
    if (!(res && res.thinkingOnly)) return res;
    return coreAnswerNow(Object.assign({}, req, { noThink: true }), who, cfg, lm).then(function (r2) {
      return r2 && r2.thinkingOnly ? { ok: false, message: "The model spent all its reply tokens thinking and wrote no answer. Raise Max reply in Tweaks, or turn Thinking off for this model." } : r2;
    });
  });
}
/* 3.0.00 this turn's route (the Intelligence Router) and whether the owner pressed Stop */
var turnRoute = null, userStop = false;   /* var: read by coreResult, which can run before this line during start-up */
/* 3.0.00 a maths or logic problem in words (numbers and a question of quantity, or "solve", "prove") thinks too: model cards
   recommend thinking mode for reasoning tasks, and a word problem is where a small model guesses without it */
const THINK_MATH_RX = /\b(solve|prove|equation|probability|how many|how much|how long|how far|average|ratio|percent(age)?|riješi|dokaži|jednadžb|vjerojatnost|koliko|prosjek|omjer|postot)/i;
function turnThinks(lm, q) {
  if (!lm) return false;
  const r = turnRoute, t = String(q || "");
  if (!meshTuneFor(lm).think) return false;
  if (r && (r.intent === "code" || r.intent === "diagnose") && Number(r.conf) >= 0.6) return true;
  return THINK_MATH_RX.test(t) && /\d/.test(t);
}
/* 3.0.00 the sampling the model's makers recommend, per request (Chat sent none, so llama-server's generic defaults ran:
   temperature 0.8, top-k 40, min-p 0.05, no presence penalty). The values per family are in model-cards.js. Every value
   the owner typed in Tweaks (Sampling) wins: a request value would override the server flag, so that key is left out. */
function samplingFor(lm, think) {
  const want = lm && window.MeridianModelCards ? MeridianModelCards.sampling(String(lm.file || lm.name || ""), think) : {};
  if (!Object.keys(want).length) return {};
  const tu = meshTuneFor(lm), a = tu.adv || {}, out = {};
  const own = { temperature: "temp", top_p: "topp", top_k: "topk", min_p: "minp" };
  Object.keys(want).forEach(function (k) { const v = a[own[k]]; if (v === undefined || v === null || String(v).trim() === "") out[k] = want[k]; });
  return out;
}
/* 3.0.33 Seat 2 is Seat 1's backup (docs/ports.json models: chat is a chain 8080 -> 8081): when the Master on 8080 does
   not take the connection, the same turn goes once to Seat 2's model on 8081 with that model's own adapters and settings,
   and Chat says so. A server that answered with an error, or a turn the owner stopped, is not retried. */
const SEAT1_DOWN = /refused|failed to connect|couldn.t connect|unable to connect|no route to host|connection reset|ECONNREFUSED|not reachable/i;
function coreAnswerNow(req, who, cfg, lm) {
  return coreAnswerOnce(req, who, cfg, lm).then(function (res) {
    const base = String(req.baseUrl || "http://127.0.0.1:8080/v1");
    if (res.ok || res.stopped || req.noBackup || !/^http:\/\/(127\.0\.0\.1|localhost):8080\b/.test(base) || !SEAT1_DOWN.test(String(res.message || ""))) return res;
    const h = roleModel("helper"); if (!h || !pipeState().up.helper) return res;
    toast("Seat 1 is not answering; Seat 2 (" + h.name + ") answers.");
    return coreAnswerOnce(Object.assign({}, req, { baseUrl: "http://127.0.0.1:" + ROLES.helper.port + "/v1", model: h.name, noBackup: true }), who, cfg, h).then(function (r2) {
      if (r2.ok) r2.backup = h.name; return r2;
    });
  });
}
function coreAnswerOnce(req, who, cfg, lm) {
  const id = "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const base = /^http:\/\/(127\.0\.0\.1|localhost):\d+/.test(req.baseUrl || "") ? String(req.baseUrl).replace(/\/+$/, "") : "http://127.0.0.1:8080/v1";
  const n = lm ? Number(meshTuneFor(lm).n) || 0 : 0;
  const body = { model: req.model || "local", messages: req.messages, stream: false, cache_prompt: true };
  const lora = loraFor(lm, curRole); if (lora) body.lora = lora;
  if (lm && lm.loraIds && window.MeridianAdapters) MeridianAdapters.note(curRole, lora && lora.some(function (x) { return x.scale === 1; }) ? "used" : "missing", "chat");
  /* 3.0.00: thinking per request, the way llama-server documents it (tools/server/README.md, MIT:
     chat_template_kwargs {"enable_thinking": false}, reasoning_effort "none" disables reasoning, server-common.cpp checks the
     template's levels first so "none" never 400s) and Ollama's per-request "think" switch (docs/api.md, MIT).
     Plain chat never thinks (it spent its whole reply on thinking and answered nothing);
     the model thinks only when its Thinking switch is on and the router is fairly sure (0.6) this is code or a diagnosis.
     A reply always has a cap: the owner's Max reply, else 1024 tokens (2048 when thinking). */
  const lastQ = (function () { for (let i = (req.messages || []).length - 1; i >= 0; i--) { const mm = req.messages[i]; if (mm.role === "user") return String(typeof mm.content === "string" ? mm.content : (mm.content && mm.content[0] && mm.content[0].text) || "").split("\n\n")[0].slice(0, 600); } return ""; })();
  const think = !req.noThink && turnThinks(lm, lastQ);
  body.chat_template_kwargs = { enable_thinking: think };
  if (!think) body.reasoning_effort = "none";
  body.max_tokens = n > 0 ? n : (think ? 2048 : 1024);
  Object.assign(body, samplingFor(lm, think));
  /* 3.0.00 Meridian's tools (meridian-tools.js) for a local model this phone measured as good with tools (Model Lab) */
  const tl = toolsFor(lm); if (tl) { body.tools = tl; body.tool_choice = "auto"; }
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
const JOB_NAMES = { en: { 1: "Talk", 2: "Quick questions", 3: "Code and reasoning", 4: "Hard thinking" } };
const JOB_HINT = { en: { 1: "hi, thanks, short chat", 2: "facts, short answers", 3: "code, files, explanations", 4: "long or complex work" } };
function jobName(j) { return (JOB_NAMES[uiLang()] || JOB_NAMES.en)[j]; }
function jobHint(j) { return (JOB_HINT[uiLang()] || JOB_HINT.en)[j]; }
/* where a model's size came from (stored in English, shown in the page's language) */
function srcName(s) { return (s); }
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
/* the Hugging Face connector's token, for gated and private models (only hf_ followed by letters and digits is used) */
function hfAuth() { const t = String((X.conn && X.conn.hf && X.conn.hf.token) || ""); return /^hf_[A-Za-z0-9]+$/.test(t) ? "-H " + sq("Authorization: Bearer " + t) + " " : ""; }
function hfUrl(repo, path) { return "https://huggingface.co/" + repo + "/resolve/main/" + String(path).split("/").map(encodeURIComponent).join("/"); }
function hfParts(path) {   /* a split GGUF (name-00001-of-00003.gguf) is all of its parts */
  const m = String(path).match(/^(.*-)(\d{5})-of-(\d{5})(\.gguf)$/i); if (!m) return [path];
  const out = []; for (let k = 1; k <= Number(m[3]); k++) out.push(m[1] + String(k).padStart(5, "0") + "-of-" + m[3] + m[4]);
  return out;
}
function hfDir() { return String(X.mesh.dir || TERMUX_MODELS).replace(/\/+$/, ""); }
function hfCmd(f) {   /* the same download, to run by hand in Termux */
  return "mkdir -p " + sq(hfDir()) + " && cd " + sq(hfDir()) + " && " + hfParts(f.path).map(function (p) { return "curl -L --fail -C - " + hfAuth() + "-o " + sq(p.replace(/^.*\//, "")) + " " + sq(hfUrl(f.repo, p)); }).join(" && ");
}
function hfScript(f) {
  const lines = hfParts(f.path).map(function (p) { const n = p.replace(/^.*\//, ""); return "curl -L --fail -C - " + hfAuth() + "-o " + sq(n + ".part") + " " + sq(hfUrl(f.repo, p)) + " && mv " + sq(n + ".part") + " " + sq(n) + " || { echo FAIL " + sq(n) + "; exit 1; }"; });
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
  let h = (window.MeridianLinks ? '<p class="x-sec2">Browse</p>' + MeridianLinks.row("models") : '') + '<p class="x-sec2">Get a model from Hugging Face</p>'
    + '<p class="x-muted">Search here, pick a file, it downloads straight into ' + esc(hfDir().replace(TERMUX_HOME, "~")) + ' and joins your list. A huggingface.co link pasted in the box works too.' + esc(vpnTxt) + '</p>'
    + '<div class="x-pathrow"><input class="field" id="hf-q" placeholder="e.g. 1b instruct, or a huggingface.co link" autocapitalize="off" value="' + esc(hfUi.q) + '"><button type="button" class="x-btn ghost" id="hf-search"' + (hfUi.busy ? " disabled" : "") + '>' + (hfUi.busy ? "Searching…" : "Search") + '</button></div>';
  const d = X.mesh.hfdl;
  if (d) h += '<div class="x-card"><div class="x-cardh"><b>' + esc(d.name) + '</b><span>' + (d.bytes ? (d.bytes / 1073741824).toFixed(1) + " GB" : "") + '</span></div><p class="x-muted">' + esc(d.msg || "Downloading in Termux. Keep Termux running.") + '</p>'
    + '<div class="x-btns"><button type="button" class="x-btn ghost" id="hfcheck">Check download</button><button type="button" class="x-btn ghost" id="hfclear">Forget</button></div></div>';
  if (hfUi.msg) h += '<p class="x-muted">' + esc(hfUi.msg) + '</p>';
  if (hfUi.files && hfUi.repo) {
    h += '<p class="x-sec2">' + esc(hfUi.repo) + '</p><div class="x-btns"><button type="button" class="x-btn ghost" id="hfback">Back to results</button></div>';
    if (!hfUi.files.length) h += '<p class="x-muted">No GGUF files in this repository.</p>';
    hfUi.files.forEach(function (f, i) {
      h += '<div class="x-card"><div class="x-cardh"><b style="word-break:break-all">' + esc(f.name) + '</b><span>' + (f.bytes ? (f.bytes / 1073741824).toFixed(1) + " GB" : "") + '</span></div>'
        + '<p class="x-muted">' + esc([f.quant, f.fit === "too_big" ? "too big for this phone" : f.fit === "tight" ? "tight: may be slow" : f.fit === "fits" ? "fits this phone" : "", f.split ? hfParts(f.path).length + " parts" : "", window.ModelLab ? ModelLab.badge(f.name) : ""].filter(Boolean).join(" · ")) + '</p>'
        + '<div class="x-btns"><button type="button" class="x-btn ghost" data-hfget="' + i + '"' + (d ? " disabled" : "") + '>Download to Termux</button><button type="button" class="x-btn ghost" data-hfcopy="' + i + '">Copy command</button></div></div>';
    });
  } else if (hfUi.repos) {
    if (!hfUi.repos.length) h += '<p class="x-muted">No GGUF repositories found.</p>';
    hfUi.repos.forEach(function (r, i) {
      h += '<div class="x-card"><div class="x-cardh"><b style="word-break:break-all">' + esc(r.id) + '</b><span>' + Number(r.downloads || 0).toLocaleString() + '</span></div>'
        + (r.gated ? '<p class="x-muted">Gated: download it in the browser, then Look here: /sdcard/Download.</p>' : '')
        + (window.ModelLab && ModelLab.badge(r.id) ? '<p class="x-muted">' + esc(ModelLab.badge(r.id)) + '</p>' : '')
        + '<div class="x-btns"><button type="button" class="x-btn ghost" data-hfrepo="' + i + '">Show files</button></div></div>';
    });
  }
  return h;
}
/* a huggingface.co link: a repository, or one file in it (blob or resolve) */
function hfLink(q) {
  const m = String(q).trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:huggingface\.co|hf\.co)\/([\w.-]+\/[\w.-]+)(?:\/(?:blob|resolve)\/[^\/]+\/(.+?\.gguf))?(?:[?#].*)?\/?$/i);
  if (!m || /^(models|datasets|spaces|docs)\//i.test(m[1])) return null;
  return { repo: m[1], path: m[2] ? decodeURIComponent(m[2]) : "" };
}
function wireHf() {
  const $ = function (id) { return document.getElementById(id); };
  const on = function (id, fn) { const el = $(id); if (el) el.onclick = fn; };
  const vpn = !!cfg.vpnOnly;
  const go = function () {
    const q = $("hf-q"); hfUi.q = (q && q.value || "").trim(); if (!hfUi.q) return;
    const ln = hfLink(hfUi.q);
    if (ln && ln.path) { hfUi.repo = ln.repo; hfUi.files = [{ name: ln.path.replace(/^.*\//, ""), path: ln.path, repo: ln.repo, bytes: 0, quant: "", split: hfParts(ln.path).length > 1 }]; hfUi.msg = ""; paint(); return; }
    hfUi.busy = true; hfUi.files = null; hfUi.repo = ""; hfUi.msg = ""; paint();
    const off = window.MeridianOffline ? MeridianOffline("https://huggingface.co/") : "";
    if (off) { hfUi.busy = false; hfUi.msg = off; paint(); return; }
    try { if (ln) MeridianPhone.hfFiles(ln.repo, vpn); else MeridianPhone.hfSearch(hfUi.q, vpn); } catch (e) { hfUi.busy = false; hfUi.msg = "Search is not available in this build"; paint(); }
  };
  on("hf-search", go);
  const q = $("hf-q"); if (q) q.onkeydown = function (e) { if (e.key === "Enter") go(); };
  on("hfback", function () { hfUi.files = null; hfUi.repo = ""; paint(); });
  on("hfcheck", hfCheck);
  on("hfclear", function () { X.mesh.hfdl = null; saveX(); paint(); });
  document.querySelectorAll("[data-hfrepo]").forEach(function (b) { b.onclick = function () { const r = hfUi.repos[Number(b.getAttribute("data-hfrepo"))]; if (!r) return; hfUi.busy = true; hfUi.msg = "Loading files…"; paint(); try { MeridianPhone.hfFiles(r.id, vpn); } catch (e) { hfUi.busy = false; } }; });
  document.querySelectorAll("[data-hfcopy]").forEach(function (b) { b.onclick = function () { const f = hfUi.files[Number(b.getAttribute("data-hfcopy"))]; if (!f) return; const cmd = hfCmd(f); try { MeridianPhone.clip(cmd); toast("Copied. Paste it in Termux, then tap Find models."); } catch (e) { toast(cmd); } }; });
  document.querySelectorAll("[data-hfget]").forEach(function (b) { b.onclick = function () {
    const f = hfUi.files[Number(b.getAttribute("data-hfget"))]; if (!f || X.mesh.hfdl) return;
    const off = window.MeridianOffline ? MeridianOffline("https://huggingface.co/") : ""; if (off) { toast(off); return; }
    termuxRun(hfScript(f), 60).then(function (r) {
      if (!/STARTED/.test(String(r.out || ""))) { toast(String(r.out || "Termux did not start the download").split("\n")[0]); return; }
      X.mesh.hfdl = { name: f.name, file: String(f.path).replace(/^.*\//, ""), bytes: f.bytes || 0, msg: "" }; saveX();
      paint(); toast("Downloading " + f.name + " in Termux");
    });
  }; });
}
/* index.html calls this when search results arrive; Settings opens this sheet with the Local models… button */
function hfRepaint() { if (xsheet === "phone" || xsheet === "lab") paint(); }
function xferRow(m, i) {
  const x = X.mesh.xfer; if (!x || x.i !== i) return "";
  const mv = x.op === "mv", here = meshPath(m.file).replace(/\/[^\/]*$/, "");
  if (x.busy) return '<p class="x-muted">' + esc((mv ? "Moving to " : "Copying to ") + x.dest + "… big files take a few minutes. Keep Chat open.") + '</p>';
  const picks = [["Termux ~/models", TERMUX_MODELS], ["Download", "/sdcard/Download"], ["Documents", "/sdcard/Documents"]].filter(function (p) { return p[1] !== here; });
  const dest = x.dest && x.dest !== here ? x.dest : picks[0][1];
  return '<div class="x-xfer"><label class="x-muted">' + esc((mv ? "Move " : "Copy ") + m.name + (m.mmproj ? " and its image projector" : "") + " to") + '</label>'
    + '<input class="field" id="xmxdest" value="' + esc(dest) + '" autocapitalize="off">'
    + '<div class="x-chips">' + picks.map(function (p) { return '<button type="button" class="x-chip" data-xmxpick="' + esc(p[1]) + '">' + esc(p[0]) + '</button>'; }).join("") + '</div>'
    + (x.msg ? '<p class="x-muted">' + esc(x.msg) + '</p>' : "")
    + '<div class="x-btns"><button type="button" class="x-btn" id="xmxgo">' + esc(mv ? "Move here" : "Copy here") + '</button><button type="button" class="x-btn ghost" id="xmxno">' + esc("Cancel") + '</button></div></div>';
}
function meshPath(f) { f = String(f || "").trim().replace(/^~(?=\/|$)/, TERMUX_HOME); return f.charAt(0) === "/" ? f : String(X.mesh.dir || "").replace(/\/+$/, "") + "/" + f; }
/* 3.0.32 the owner's measured S26 set (github.com/kukirin-ui/s26-llamacpp-tuning, RESULTS.md sections 5, 6, 7 and 10): on
   an Xclipse GPU (Samsung's Vulkan driver) flash attention cuts prompt reading about ten times once the chat holds 4K
   tokens (two small models measured: ~80 vs ~800 tok/s), whatever the ubatch, threads, llama.cpp version or KV place;
   with it off generation is about 24 % lower at 4K and the same with an empty chat. So on Xclipse, with the GPU in use, a
   model that has no flash attention setting of its own starts with it off, and its KV cache stays f16 (a quantized V cache
   needs flash attention; a quantized K alone was 3 to 6 times slower there). GPU layers, threads and cores are the
   owner's own and are never set from here. Any phone's GPU name: the speed test's vulkaninfo, else the WebView's WebGL. */
let GPU_NAME = null;
function gpuName() {
  if (GPU_NAME) return GPU_NAME;
  try { GPU_NAME = localStorage.getItem("m-gpu") || ""; } catch (e) { GPU_NAME = ""; }
  if (!GPU_NAME) {
    try {
      const c = document.createElement("canvas"), g = c.getContext("webgl");
      if (g) { const x = g.getExtension("WEBGL_debug_renderer_info"); GPU_NAME = String((x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)) || ""); const l = g.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); }
    } catch (e) { }
    try { if (GPU_NAME) localStorage.setItem("m-gpu", GPU_NAME); } catch (e) { }
  }
  return GPU_NAME || "";
}
function xclipse() { return /xclipse/i.test(gpuName()); }
function meshTuneFor(m) {
  const d = meshTune(), t = tuneMigrate((m && m.tune) || {});
  const v = function (k, def) { return t[k] === undefined || t[k] === "" ? def : t[k]; };
  const be = v("backend", "gpu"), s26 = be !== "cpu" && xclipse();
  return { backend: be, threads: Number(v("threads", d.threads)) || 2, ngl: Number(v("ngl", d.ngl)), ctx: Number(v("ctx", d.ctx)) || 8192,
    b: v("b", ""), ub: v("ub", ""), fa: v("fa", s26 ? "off" : "auto"), ctk: v("ctk", "f16"), bin: v("bin", ""), s26: s26 && (t.fa === undefined || t.fa === ""), n: v("n", d.n), think: v("think", d.think) === true || v("think", d.think) === "true", extra: v("extra", ""), sme: smeMode(v("sme", "")), adv: ADV_KEYS.reduce(function (o, k) { o[k] = String(v(k, "")); return o; }, {}), cores: (String(v("cores", "")).replace(/\s+/g, "").match(/^\d+(-\d+)?(,\d+(-\d+)?)*/) || [""])[0] };
}
/* GPU layers for the chosen backend. CPU+GPU: the number typed; if none (or 99), half of the model's layers. */
function meshNgl(m, tu) {
  tu = tu || meshTuneFor(m);
  if (tu.backend === "cpu") return 0;
  /* 3.0.32 CPU + GPU is the owner's own number of layers: no silent half any more. A number at or above the model's layers
     puts every layer on the GPU (meshSplit says so); only an empty or 0 field takes half, and says that too */
  if (tu.backend === "hybrid") { const L = m && m.meta && m.meta.layers; if (isFinite(tu.ngl) && tu.ngl > 0) return L ? Math.min(tu.ngl, L) : tu.ngl; return L ? Math.max(1, Math.floor(L / 2)) : 16; }
  return isFinite(tu.ngl) ? tu.ngl : 99;
}
/* 3.0.32 the split, in words: where each part of the model runs.
   hybrid    -ngl N: the last N layers on the GPU, the first ones on the CPU
   gpu-ffn   GPU + CPU: every layer on the GPU, its feed-forward weights on the CPU (-ot ffn_=CPU)
   gpu-attn  the reverse: every layer on the GPU, its attention weights on the CPU (-ot attn_=CPU) */
function meshSplit(m, tu) {
  tu = tu || meshTuneFor(m); const L = (m && m.meta && m.meta.layers) || 0, n = meshNgl(m, tu), b = tu.backend;
  if (b === "cpu") return { ot: "", text: "Everything on the CPU" };
  if (b === "gpu-ffn") return { ot: "-ot ffn_=CPU", text: "Attention on the GPU, feed-forward on the CPU, in every layer" };
  if (b === "gpu-attn") return { ot: "-ot attn_=CPU", text: "Feed-forward on the GPU, attention on the CPU, in every layer" };
  if (b === "hybrid") {
    if (!(isFinite(tu.ngl) && tu.ngl > 0)) return { ot: "", warn: true, text: "No GPU layer count set: half (" + n + (L ? " of " + L : "") + ") go to the GPU until you set one" };
    if (L && tu.ngl >= L) return { ot: "", warn: true, text: "All " + L + " layers on the GPU: that is GPU, not a split. Set fewer than " + L + " to split" };
    return { ot: "", text: n + (L ? " of " + L : "") + " layers on the GPU, " + (L ? (L - n) + " on the CPU" : "the rest on the CPU") };
  }
  return { ot: "", text: L ? "All " + L + " layers on the GPU" : "All layers on the GPU" };
}
/* pin llama to the cores typed, e.g. "6-8" or "4,5,6" (taskset -c) */
function meshTs(tu) {
  if (!tu.cores) return 'TS=""\n';
  return 'TS=""; if command -v taskset >/dev/null 2>&1; then TS="taskset -c ' + tu.cores + '"; else echo "NOTE taskset is missing (pkg install util-linux); running on all cores"; fi\n';
}
/* 3.0.36 embedding models and rerankers never chat: they sit on their own ports (8085 embedding, started by Core with search; 8089 reranker, woken by 8086) */
function isEmbeddingModel(m) { return /embedding|rerank/i.test(String((m && m.file) || "") + " " + String((m && m.name) || "")); }
function meshModels() { return ((X.mesh && X.mesh.models) || []).filter(function (m) { return !isEmbeddingModel(m); }); }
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
  /* 3.0.32 the Master (moe.js): it answers while active; when it is off, the model on line 1 does */
  if (window.MeridianMoE) { const ms = MeridianMoE.route(on); if (ms) return ms; }
  const need = Math.min(4, Math.max(minLevel || 0, meshNeed(text, hasImg, hasFiles)));
  const sorted = on.slice().sort(bySize);
  const fit = sorted.filter(function (m) { return jobsOf(m).indexOf(need) >= 0; });
  let pick = fit.find(function (m) { return m.id === X.mesh.loaded; })      /* already loaded and does this job: no reload, fastest */
    || fit[0]
    || sorted.find(function (m) { return Math.max.apply(null, jobsOf(m)) >= need; })
    || sorted[sorted.length - 1];
  return { m: pick, why: jobName(need) ? jobName(need).toLowerCase() : "level " + need, need: need };
}
/* Meridian model servers (docs/ports.json models, 3.0.30): 8080 primary Seat (Chat's main model); 8081 helper (classify and
   help); 8082 judge (format and judge); 8083 NullCloud's own model. Every server takes a model of any size (the owner's
   choice). The primary Seat on 8080 is model-agnostic and remains optional; 8081/8082 stay optional as well.
   Other apps never name these ports: they send a job and Core's ModelGate picks the server.
   The local pipeline routing: line 1 (primary on 8080) answers, line 2 (8081) handles its existing auxiliary turn.
   Hard-turn text: code, long or step-by-step messages and files (meshNeed 3
   or more). Line 2 is started once and stays up beside line 1, so a hard turn never swaps a model in and out of 8080 (a
   reload costs seconds to minutes). No line 2 picked, or line 2 not bigger than line 1: everything stays on line 1, as before.
   No line 3 in Chat. */
let turnLine2 = null, turnLine1 = null;
function line2For(pick, text, hasImg, hasFiles) {
  if (!pick || !pick.m || hasImg) return null;
  const l2 = roleModel("helper"); if (!l2 || l2.missing || l2.id === pick.m.id) return null;
  /* by size, not by number: the bigger of the two takes hard turns, the smaller one easy turns. Line 1 is Parallel's fixer
     and should be the primary answer model, so a smaller auxiliary model handles lightweight turns while the primary stays loaded */
  const n = meshNeed(text, hasImg, hasFiles), p2 = paramsOf(l2), p1 = paramsOf(pick.m);
  if (p2 > p1) return n >= 3 ? l2 : null;
  if (p2 < p1) return n <= 1 && !hasFiles ? l2 : null;
  return null;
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
/* llama-server's own options beyond the usual ones (Tweaks page, "Advanced"): each key is checked against its pattern and
   turned into exactly one flag; anything else is ignored */
/* 3.0.37 Tweaks › llama.cpp › Advanced: the options merged by what they do (about 18 in all). Keep in RAM is mlock + mmap,
   MoE experts is moe + ncmoe, Chats on disk is slots + slotcap, Scheduling is prio + poll + cpustrict, Sampling is a
   profile over temp, top-k, top-p and min-p, Longer context is one YaRN factor. The rest went: Extra flags takes any
   llama-server option; the cores are Cores (taskset), never a second CPU mask. */
const ADV_KEYS = ["mlock", "mmap", "ncmoe", "moe", "prio", "poll", "cpustrict", "cram", "slots", "slotcap", "temp", "topk", "topp", "minp",
  "tb", "ropes", "spec", "dmax"];
const SPEC_KEYS = ["spec", "dmax"], MEM_KEYS = ["cram", "slots", "slotcap", "moe"];
const ADV_FLAGS = {
  /* mlock and mmap are one flag upstream now (-lm/--load-mode, common/arg.cpp); meshOpts builds it (loadMode) */
  mlock: [/^on$/, function () { return ""; }], mmap: [/^off$/, function () { return ""; }],
  ncmoe: [/^\d{1,3}$/, function (v) { return "--n-cpu-moe " + v; }], prio: [/^[0-3]$/, function (v) { return "--prio " + v; }],
  poll: [/^\d{1,3}$/, function (v) { return "--poll " + Math.min(100, Number(v)); }], cpustrict: [/^on$/, function () { return "--cpu-strict 1"; }],
  temp: [/^\d(\.\d{1,2})?$/, function (v) { return "--temp " + v; }], topk: [/^\d{1,3}$/, function (v) { return "--top-k " + v; }],
  topp: [/^(0(\.\d{1,3})?|1(\.0+)?)$/, function (v) { return "--top-p " + v; }], minp: [/^(0(\.\d{1,3})?|1(\.0+)?)$/, function (v) { return "--min-p " + v; }],
  /* upstream renamed --draft-max to --spec-draft-n-max (the old name now stops the server); specOpts builds both */
  dmax: [/^\d{1,2}$/, function (v) { return "--spec-draft-n-max " + v; }], spec: [/^(auto|mtp|ngram|draft|off)$/, function (v) { return v; }],
  cram: [/^-?\d{1,5}$/, function (v) { return "--cache-ram " + v; }], slots: [/^(on|off)$/, function (v) { return v; }],
  slotcap: [/^\d{2,5}$/, function (v) { return v; }], moe: [/^(auto|off)$/, function (v) { return v; }],
  tb: [/^\d{1,2}$/, function (v) { return "-tb " + v; }],
  /* Longer context: YaRN stretches the model's trained context 2 or 4 times */
  ropes: [/^[24]$/, function (v) { return "--rope-scaling yarn --rope-scale " + v; }]
};
/* 3.0.37 a CPU mask (0x3C0) as cores (6-9); settings saved before 3.0.37 move into the merged options once */
function maskCores(mask) {
  let n = parseInt(String(mask || "").replace(/^0x/i, ""), 16); if (!n) return "";
  const on = []; for (let c = 0; n; c++, n = Math.floor(n / 2)) if (n & 1) on.push(c);
  const r = []; on.forEach(function (c) { const l = r[r.length - 1]; if (l && l[1] === c - 1) l[1] = c; else r.push([c, c]); });
  return r.map(function (x) { return x[0] === x[1] ? String(x[0]) : x[0] + "-" + x[1]; }).join(",");
}
const ADV_GONE = ["creuse", "nkvo", "rep", "pres", "freq", "seed", "miro", "typ", "xtc", "dry", "thttp", "dev", "nopoff", "ot", "kvu", "swafull", "ropefb", "ropefs", "ngn", "ngm", "draft", "cpumask"];
function tuneMigrate(t) {
  if (!t || t.v37) return t;
  if (t.cpumask && !t.cores) t.cores = maskCores(t.cpumask);
  if (t.ropes && !/^[24]$/.test(String(t.ropes))) delete t.ropes;
  ADV_GONE.forEach(function (k) { delete t[k]; });
  t.v37 = 1; return t;
}
/* 3.0.00: what every llama.cpp program in Termux starts with: your own build when you chose it (Tweaks › Build), the
   Vulkan driver and runtime switches you chose (Tweaks › Drivers: ~/.meridian/vk_icd, ~/.meridian/env), SME2 kernels when
   the model asks (KleidiAI builds), and no filename globbing for the options */
function llamaEnv(tu, port) {   /* port (optional): that port's own pod, Tweaks › Ports (ports-page.js), comes last and wins */
  /* 3.0.32 ~/.meridian/use_build says where the build runs: empty or "all" everywhere, "cpu" or "gpu" only there (the build's
     comparison writes it, tweaks-pro.js compare: on the S26 the owner's build won on the CPU and lost on the GPU) */
  /* a model's own choice wins (tu.bin, set by Auto-tweak's Use this or by hand): "build" or "package" */
  const side = tu && tu.backend === "cpu" ? "cpu" : "gpu";
  const pick = tu && (tu.bin === "build" || tu.bin === "package") ? 'UB=' + (tu.bin === "build" ? "yes" : "no") + '\n'
    : 'UB=""; [ -f $HOME/.meridian/use_build ] && UB=$(cat $HOME/.meridian/use_build) && case "$UB" in ""|all|' + side + ') UB=yes;; *) UB="";; esac\n';
  return 'set -f\n' + pick
    + '[ "$UB" = yes ] && [ -x $HOME/.meridian/bin/llama-server ] && export PATH="$HOME/.meridian/bin:$PATH" LD_LIBRARY_PATH="$HOME/.meridian/bin${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"\n'
    + '[ -s $HOME/.meridian/vk_icd ] && export VK_ICD_FILENAMES="$(cat $HOME/.meridian/vk_icd)"\n'
    + '[ -f $HOME/.meridian/env ] && . $HOME/.meridian/env\n'
    + smeEnv(tu)
    + (port && window.MeridianPorts ? MeridianPorts.env(port) : '');
}
/* 3.0.00 SME2: llama.cpp reads GGML_KLEIDIAI_SME as a thread cap (unset = auto-detect, 0 = off, N = at most N threads).
   The old switch wrote 1, which held SME2 to one thread: Auto leaves it unset (and drops a stale 1 from Drivers' env). */
function smeMode(v) { v = String(v == null ? "" : v); return v === "off" ? "off" : /^[1-8]$/.test(v) ? v : "auto"; }
function smeEnv(tu) {
  const s = tu ? smeMode(tu.sme) : "auto";
  return s === "off" ? 'export GGML_KLEIDIAI_SME=0\n' : s === "auto" ? '[ "$GGML_KLEIDIAI_SME" = 1 ] && unset GGML_KLEIDIAI_SME\n' : 'export GGML_KLEIDIAI_SME=' + s + '\n';
}
const advOk = function (tu, k) { const v = tu.adv && tu.adv[k]; return !!(v && ADV_FLAGS[k] && ADV_FLAGS[k][0].test(v)); };
/* 3.0.00 a draft model for speculative decoding: the smallest model of the same family on the phone
   (the same name with a size of 1.5B or less, e.g. <family>-0.8B for <family>-4B). llama-server refuses a draft whose
   vocabulary differs by more than 128 tokens, so when both files were read the vocabularies must match. */
function familyOf(file) { const k = adapterBaseKey(file), s = k.match(/[-_.](\d+(?:\.\d+)?)b$/); return s ? { fam: k.slice(0, s.index), size: Number(s[1]) } : null; }
function draftFor(m, tu) {
  tu = tu || meshTuneFor(m);
  const me = familyOf(m && m.file);
  if (!me || me.size <= 1.5) return null;
  const vocab = m.meta && m.meta.vocab;
  const fits = function (path, meta) { const o = familyOf(path); return !!o && o.fam === me.fam && o.size <= 1.5 && o.size < me.size && !/\.lora\.gguf$/i.test(path) && !/mmproj/i.test(path) && !(vocab && meta && meta.vocab && Math.abs(meta.vocab - vocab) > 128); };
  const inList = meshModels().filter(function (d) { return d !== m && fits(String(d.file || ""), d.meta); }).sort(function (a, b) { return (a.bytes || 9e9) - (b.bytes || 9e9); })[0];
  if (inList) return { file: meshPath(inList.file), bytes: inList.bytes || 0, meta: inList.meta };
  const found = ((X.mesh.scan && X.mesh.scan.list) || []).filter(function (s) { return fits(String(s.path || "")); }).sort(function (a, b) { return (a.bytes || 9e9) - (b.bytes || 9e9); })[0];
  if (found) return { file: found.path, bytes: found.bytes || 0 };
  /* found on the phone by the start script or Auto-tweak (draftFind) without being added to Chat */
  const seen = m && m.draftSeen; return seen && seen.file && fits(String(seen.file)) ? { file: seen.file, bytes: seen.bytes || 0 } : null;
}
/* 3.0.00 a draft model that was never added to Chat (only with Method: Draft model only): the start script looks for the
   smallest same-family file of 1.5B or less in ~/models and the models folder (e.g. <family>-0.8B next to <family>-4B). llama-server checks the vocabulary itself and refuses a draft that does not match; the
   start script then steps down (below), so a wrong guess never keeps the model from starting. */
function draftFind(m) {
  const me = familyOf(m && m.file); if (!me || me.size <= 1.5) return "";
  const rx = "^" + me.fam.replace(/[.\\[\]()*+?^$|{}]/g, "\\$&") + "[-_.](0(\\.[0-9]+)?|1(\\.[0-5])?)b([-_.][^/]*)?\\.gguf";   /* no "$" before the closing quote: "$'" is special to String.replace, which builds these scripts */
  const dirs = [TERMUX_MODELS].concat(X.mesh && X.mesh.dir && X.mesh.dir !== TERMUX_MODELS ? [X.mesh.dir] : []).map(sq).join(" ");
  return 'if [ -z "$DR" ]; then for d in ' + dirs + '; do [ -d "$d" ] || continue; c=$(ls -1Sr "$d" 2>/dev/null | grep -iE ' + sq(rx) + ' | grep -iE "[.]gguf$" | grep -viE "lora|mmproj" | head -n 1); [ -n "$c" ] && { DR="$d/$c"; echo "NOTE draft model found in $d: $c"; break; }; done; fi\n';
}
/* 3.0.00 the draft model's own settings (docs/speculative.md, common/arg.cpp): it runs where the main model runs (all
   layers on the GPU with it, none on CPU only: -ngld), on the same threads and cores (-td, -tbd, -Cd), with the same KV
   cache type (-ctkd/-ctvd, never lower), and stops a draft at the first token it is less than 75% sure of
   (--spec-draft-p-min 0.75, llama.cpp's own default in common/common.h, e.g. b6000, before the refactor in PR #22397;
   upstream's default is now 0, which drafts the full --spec-draft-n-max every step and wastes CPU on a phone). */
const DRAFT_PMIN = "0.75";
function draftFlags(tu) {
  const f = ["-ngld " + (tu.backend === "cpu" ? 0 : 99), "-td " + tu.threads];
  if (advOk(tu, "tb")) f.push("-tbd " + tu.adv.tb);
  if (tu.ctk && tu.ctk !== "f16") f.push("-ctkd " + tu.ctk + " -ctvd " + tu.ctk);
  f.push("--spec-draft-p-min " + DRAFT_PMIN);
  return f.join(" ");
}
/* the speculative part of the start script: SPEC (current llama.cpp names, with the draft model's own settings), SPECMIN
   (the same without those settings), SPECOLD (builds before the rename: a draft model and --draft-max only); each one that
   llama-server refuses steps down to the next, then off. Auto (the default): the MTP head when the model file carries one
   (found in the script), plus n-gram drafting on top; nothing for this is left on when the owner picks Off.
   A second draft model is used ONLY when the owner picks "Draft model only": on a phone it runs on the same Vulkan GPU in
   shared memory, where llama.cpp serialises it behind the main model (issue #23126: the draft step ~100,000x slower,
   no gain), and a 0.8B same-family draft gave only regressions in public tests (discussion #22473); it also takes the RAM the
   pipeline's second model needs. */
function specOpts(m, tu) {
  tu = tu || meshTuneFor(m);
  const mode = advOk(tu, "spec") ? tu.adv.spec : "auto";
  if (mode === "off") return { mode: mode, sh: 'SPEC=""; SPECMIN=""; SPECOLD=""; SPECT=off\n' };
  const useDraft = mode === "draft", d = useDraft ? draftFor(m, tu) : null;
  const nmax = advOk(tu, "dmax") ? tu.adv.dmax : "3";
  return { mode: mode, draft: d, sh: 'SPEC=""; SPECMIN=""; SPECOLD=""; SPECT=""; MD=""; DX=""; DR=' + sq(d ? d.file : "") + '\n'
    + (mode === "auto" || mode === "mtp" ? '[ "$MTPN" -gt 0 ] 2>/dev/null && SPECT=draft-mtp\n' : '')
    + (mode === "mtp" ? '[ -z "$SPECT" ] && echo "NOTE this model file has no MTP head; speculative decoding is off for it"\n' : '')
    + (useDraft && draftFind(m) ? '[ -z "$SPECT" ] && { ' + draftFind(m).replace(/\n$/, "") + '; }\n' : '')
    + (useDraft ? '[ -z "$SPECT" ] && [ -n "$DR" ] && [ -f "$DR" ] && { SPECT=draft-simple; MD="-md $DR"; DX=' + sq(" " + draftFlags(tu)) + '; SPECOLD="-md $DR --draft-max ' + nmax + '"; }\n' : '')
    + (mode === "auto" || mode === "ngram" ? 'SPECT="${SPECT:+$SPECT,}ngram-simple"\n' : '')
    + '[ -n "$SPECT" ] && SPEC="--spec-type $SPECT $MD"; case "$SPECT" in *draft-*) SPEC="$SPEC --spec-draft-n-max ' + nmax + '";; esac\n'
    + 'SPECMIN="$SPEC"; [ -n "$DX" ] && SPEC="$SPEC$DX"\n' };
}
/* memory: the prompt cache in RAM (--cache-ram, a phone-sized 2048 MiB unless the owner sets it), chats kept on disk
   (--slot-save-path, oldest dropped past the disk cap), and MoE experts left in mapped memory that can stream from storage
   (--cpu-moe) when a MoE model runs on the GPU and no expert placement was set by hand */
function slotsOn(tu) { return !(tu && tu.adv && tu.adv.slots === "off"); }
function memOpts(m, tu) {
  tu = tu || meshTuneFor(m);
  /* 3.0.33 a MoE keeps 256 MB of prompt cache in RAM unless the owner set one: the 2 GB default sits next to its mapped
     experts and the KV on a 12 GB phone, and Android ends Termux first */
  const moe = !!(m && m.meta && Number(m.meta.experts) > 1);
  const cram = advOk(tu, "cram") ? tu.adv.cram : moe ? "256" : "2048", cap = advOk(tu, "slotcap") ? Number(tu.adv.slotcap) : 2048;
  const moeAuto = !(tu.adv && tu.adv.moe === "off") && !advOk(tu, "ncmoe");
  return 'MEM="--cache-ram ' + cram + '"\n'
    + (slotsOn(tu) ? 'S="$HOME/.meridian/slots"; mkdir -p "$S"; MEM="$MEM --slot-save-path $S"; ls -1t "$S" 2>/dev/null | { T=0; while IFS= read -r f; do z=$(stat -c %s "$S/$f" 2>/dev/null || echo 0); T=$((T+z)); [ $T -gt ' + (cap * 1048576) + ' ] && rm -f "$S/$f"; done; }\n' : '')
    + (moeAuto ? '[ "$MOEN" -gt 0 ] 2>/dev/null && [ "$NGL" != 0 ] && { MEM="$MEM --cpu-moe"; echo "MOE experts in mapped memory (--cpu-moe)"; }\n' : '');
}
/* 3.0.00 llama.cpp replaced --mlock and --no-mmap with -lm/--load-mode (auto, none, mmap, mlock, mmap+mlock; common/arg.cpp,
   MIT). now: the new flag; old: the same choice for a build from before the rename (the start script swaps it in). */
function loadMode(tu, m) {
  const ml = advOk(tu, "mlock"), nm = advOk(tu, "mmap");
  /* 3.0.33 a MoE model maps its file unless the owner chose otherwise: llama.cpp 1.1.x on Android picks load_mode none
     by itself (Vulkan's pinned host memory), which reads all 8.5 GB of a 15B MoE into RAM and Android ends Termux.
     Mapped, the experts stay in the file and are read as needed (measured on the S26: MiniCPM5-15B-A2.5B listening
     in 22 s with -lm mmap, killed at once without it). Older builds map by default: nothing to swap in for them. */
  if (!ml && !nm) return m && m.meta && Number(m.meta.experts) > 1 ? { now: "-lm mmap", old: "" } : { now: "", old: "" };
  return { now: "-lm " + (ml && nm ? "mlock" : ml ? "mmap+mlock" : "none"), old: (ml ? "--mlock" : "") + (ml && nm ? " " : "") + (nm ? "--no-mmap" : "") };
}
/* 3.0.00 the thinking flags of the start script, newest first; the script steps down only when the server names the flag.
   Off: -rea off (the current switch), else --reasoning-budget 0 (immediate end), else the template switch. On: a budget,
   so a thinking turn ends (llama-server: --reasoning-budget N, N>0 is a token budget); an older build gets no flag (the
   request's max_tokens still caps it). tools/server/README.md and common/arg.cpp, llama.cpp (MIT). */
const THINK_BUDGET = 1024;
function thinkFlags(tu) {
  return tu.think ? ["--reasoning-budget " + THINK_BUDGET] : ["-rea off", "--reasoning-budget 0", "--chat-template-kwargs {\"enable_thinking\":false}"];
}
function meshOpts(tu, m) {
  const o = ["-np 1"];
  const okAdv = function (k) { return advOk(tu, k); };
  ADV_KEYS.forEach(function (k) { if (okAdv(k) && SPEC_KEYS.indexOf(k) < 0 && MEM_KEYS.indexOf(k) < 0) { const f = ADV_FLAGS[k][1](tu.adv[k]); if (f) o.push(f); } });
  const lmo = loadMode(tu, m); if (lmo.now) o.push(lmo.now);
  if (/^\d+$/.test(String(tu.b))) o.push("-b " + tu.b);
  if (/^\d+$/.test(String(tu.ub))) o.push("-ub " + tu.ub);
  const qkv = tu.ctk && tu.ctk !== "f16";
  if (qkv) o.push("-fa on");   /* quantized V cache requires flash attention */
  else if (tu.fa === "on" || tu.fa === "off") o.push("-fa " + tu.fa);
  if (qkv) o.push("-ctk " + tu.ctk + " -ctv " + tu.ctk);
  if (/^\d+$/.test(String(tu.n))) o.push("-n " + tu.n);
  if (String(tu.extra || "").trim()) o.push(String(tu.extra).replace(/[;&|`$<>\\\n\r]/g, " ").trim());   /* 3.0.34 a backslash and line breaks go; before, every letter n went too ("--no-mmap" became "--o-mmap") */
  if (tu.backend === "gpu-ffn") o.splice(o.length - (String(tu.extra || "").trim() ? 1 : 0), 0, "-ot ffn_=CPU"); else if (tu.backend === "gpu-attn") o.splice(o.length - (String(tu.extra || "").trim() ? 1 : 0), 0, "-ot attn_=CPU");   /* 3.0.32 meshSplit */
  return o.join(" ");
}
/* 2.6.7: the model that answers (and fixes) listens on 8080; the pipeline's reader is a second llama-server on 8081 */
const MAIN_PORT = 8080;
/* stop only the llama-server on one port: pgrep -x matches the process name, so this job's own shell is never hit, and the
   command line names the port (it is the last argument of every start, hence the trailing space after tr) */
/* 3.0.34 loading on 8080 stops what runs on 8080 and any llama-server on a port Chat does not know (a stray one holding
   RAM); every other port (8081, 8082, the search model, ports the owner added) keeps running: each port is its own */
function killMain() {
  const keep = ((window.MeridianPorts && MeridianPorts.syncExtra) ? MeridianPorts.syncExtra() : []).map(function (x) { return x.port; }).filter(function (p) { return p !== MAIN_PORT; });
  return 'for p in $(pgrep -x llama-server); do C=$(tr "\\0" " " < /proc/$p/cmdline); case "$C" in ' + (keep.length ? keep.map(function (p) { return '*"--port ' + p + ' "*'; }).join("|") + ') ;; ' : '') + '*) kill $p;; esac; done; ';
}
function killPort(port, sig) { return 'for p in $(pgrep -x llama-server); do tr "\\0" " " < /proc/$p/cmdline | grep -q -- "--port ' + port + ' " && kill ' + (sig ? sig + " " : "") + '$p; done\n'; }
/* o (optional): { port, tu, log, kill, noMm } - the reader passes its own port, settings and log; the main model keeps
   the old behaviour (stop every llama-server first) unless a reader is running, then only the one on 8080 stops */
/* ---------- 3.0.00 LoRA adapters: one base model, an adapter per job, picked per request ----------
   A file named <base file name without .gguf and quant>.<slot>.lora.gguf in the models folders belongs to that base.
   llama-server loads every adapter of the base with --lora-init-without-apply (all at scale 0, so a request without a
   "lora" field is the plain base) and each request names the one it wants. If the adapters do not load (wrong base, bad
   file), the server starts without them and says so: the model never stays down because of an adapter. */
/* the 14 slots (one job or one or two subjects each) live in shared/web/meridian-adapters.js */
const ADAPTER_SLOTS = (window.MeridianAdapters && MeridianAdapters.SLOTS) || {};
/* 3.0.00: an uploader's prefix is dropped too (an <org>_ before the model name marks the same base as the file without it),
   so the same adapters load whichever copy of the base is picked */
/* 3.0.00: an "-MTP" in the name (the same base with its multi-token-prediction head kept) is the same base too */
function adapterBaseKey(file) { return String(file || "").replace(/^.*\//, "").replace(/\.gguf$/i, "").replace(/[-_.](i?q\d[\w]*|f16|bf16|f32)$/i, "").toLowerCase().replace(/^[a-z0-9-]+_(?=[a-z])/, "").replace(/[-_.]mtp$/, ""); }
/* the base part of an adapter file: <base>.<slot>.lora.gguf -> <base> */
function adapterOwner(file) { return String(file || "").replace(/^.*\//, "").replace(/\.[a-z][a-z-]*\.lora\.gguf$/i, ""); }
/* the adapters found by the last full scan for this base, in a fixed order (the order the server gets them) */
function meshAdapters(m) {
  const key = adapterBaseKey(m && m.file); if (!key) return [];
  return (X.mesh.adapters || []).filter(function (a) { return a.file && adapterBaseKey(a.base || adapterOwner(a.file)) === key; })
    .sort(function (a, b) { return a.file < b.file ? -1 : 1; });
}
/* 3.0.00 the working set: llama-server cannot add an adapter to a running server (POST /lora-adapters only sets scales),
   and one turn uses one adapter, so a start loads at most ADAPTER_MAX of the base's adapters, not all 14 (13 f16 files
   were about 1 GB next to two models). Which ones: Chat's own "chat" adapter, then the slots used most recently by any
   app: Chat's turns (X.mesh.adUse) and the other apps' requests logged in Core (evr.adapter). When Parallel is the one at
   work its code and shell slots are the recent ones; when only Chat is, Chat's. A slot a turn needs but the server does
   not have is swapped in when the model is idle (adapterSwapLater), never in the middle of an answer. */
const ADAPTER_MAX = 4;
function adapterRecency() {
  const r = Object.assign({}, X.mesh.adUse || {});
  try { (window.MeridianBus ? MeridianBus.inbox("evr.adapter") : []).forEach(function (e) { const d = e && e.data; if (d && d.slot && (d.kind === "used" || d.kind === "missing" || d.kind === "pass" || d.kind === "fail")) r[d.slot] = Math.max(r[d.slot] || 0, Number(d.at || e.at) || 0); }); } catch (e) { }
  return r;
}
function meshAdapterSet(m) {
  const all = meshAdapters(m); if (all.length <= ADAPTER_MAX) return all;
  const rec = adapterRecency(), pin = m && m.adPin ? m.adPin : "";
  const rank = function (a) { return a.slot === pin ? 3e15 : a.slot === "chat" ? 2e15 : (rec[a.slot] || 0); };
  return all.slice().sort(function (a, b) { return rank(b) - rank(a); }).slice(0, ADAPTER_MAX).sort(function (a, b) { return a.file < b.file ? -1 : 1; });
}
let adSwapAt = 0;
function adapterSwapLater(m, slot) {
  if (Date.now() - adSwapAt < 120000) return;
  adSwapAt = Date.now();
  const go = function (tries) {
    if (X.mesh.loaded !== m.id || (m.loraIds && Object.keys(m.loraIds).some(function (f) { return adapterOwner(f) && f.indexOf("." + slot + ".lora.gguf") > 0; }))) return;
    if (busy || !termuxFree()) { if (tries < 20) setTimeout(function () { go(tries + 1); }, 15000); return; }
    m.adPin = slot; toast("Loading the " + slot + " adapter (the least used one goes out)…");
    meshLoad(m).then(function (r) { m.adPin = ""; saveX(); if (!r.ok) toast("The " + slot + " adapter did not load: " + String(r.msg || "").split("\n")[0].slice(0, 120)); });
  };
  setTimeout(function () { go(0); }, 8000);
}
/* the "lora" field for one request: the role's adapter at scale 1, the others 0; null = the plain base */
function loraFor(m, role) {
  /* llama-server keeps every loaded adapter at scale 1 for a request without "lora" (the init flag does not hold on
     this build), so with adapters loaded a request always names all of them: the one for the role at 1, the rest 0 */
  if (!m) return null;
  const a = role ? meshAdapters(m).find(function (x) { return x.slot === role; }) : null;
  if (a) { X.mesh.adUse = X.mesh.adUse || {}; X.mesh.adUse[role] = Date.now(); }
  if (!m.loraIds) return null;   /* the server runs without adapters (none for this base, or they did not load): no swap loop */
  const on = a && m.loraIds[a.file] != null ? a.file : "";
  if (a && !on) adapterSwapLater(m, role);
  return Object.keys(m.loraIds).map(function (f) { return { id: m.loraIds[f], scale: f === on ? 1 : 0 }; });
}
/* which adapter this turn wants: a file written in the sandbox → its language's code adapter; other command output →
   fixer-shell when it failed, worker-shell when it ran; a message → its subject (code language, android, llm, net) or chat */
function turnRole(text) {
  const t = String(text || ""), A = window.MeridianAdapters;
  const w = t.match(/^Output of `write (\S+)/);
  if (w && A && A.codeSlot(w[1])) return A.codeSlot(w[1]);
  const bl = t.match(/^Result of building `([a-z+]+)`/);
  if (bl && A && A.codeSlot(bl[1])) return A.codeSlot(bl[1]);
  if (/^Output of `/.test(t)) return /CHECK FAILED|\(exit [1-9]\d*\)/.test(t) ? "fixer-shell" : "worker-shell";
  return (A && A.topicSlot(t)) || "chat";
}
let curRole = "chat";
/* training data: every answer with its job and, for commands and files, how it ended (pass = exit 0 or check passed).
   Last 500 kept; Instructions › Export training data writes them as chat-format JSONL per job to Download/meridian-train. */
const TRAIN_KEY = "meridian-train";
function trainAll() { try { return JSON.parse(localStorage.getItem(TRAIN_KEY) || "[]"); } catch (e) { return []; } }
function trainLog(row) { try { const a = trainAll(); a.push(row); localStorage.setItem(TRAIN_KEY, JSON.stringify(a.slice(-500))); } catch (e) { } trainSync(); }
/* the outcome goes to the answer that holds the job (its command's first line or the file's path), newest of the last 20,
   still open (null, or "unknown" when the job was run with a tap); returns that row, or null when no answer holds it */
function trainOutcome(pass, err, hint, evidence) {
  try {
    const a = trainAll(), h = String(hint || "").trim();
    for (let i = a.length - 1; i >= 0 && i >= a.length - 20; i--) {
      const r = a[i];
      if (r.outcome != null && r.outcome !== "unknown") continue;
      if (h ? String(r.reply || "").indexOf(h) < 0 : r.outcome != null) continue;
      r.outcome = pass ? "pass" : "fail"; if (evidence) r.ev = String(evidence).slice(0, 200);
      if (window.MeridianAdapters) MeridianAdapters.outcome(r.role, pass, "chat", err);
      localStorage.setItem(TRAIN_KEY, JSON.stringify(a));
      trainSync();
      return r;
    }
  } catch (e) { }
  return null;
}
/* 3.0.00 the record is Core's: every row is an episode in Core's Mind (MeridianMind.episode), where every app and every model
   reads it (examples before a task, the training export). This list is only the copy kept while Core cannot take it
   (standalone, Survival Mode): rows without Core's id, or with a result Core has not had, are sent again on the next write.
   reward: pass 1 (with the run as evidence: VERIFIED in Core), fail 0, the teacher's judged answer 0.8, an answer unknown. */
function trainReward(r) { return r.outcome === "pass" ? 1 : r.outcome === "fail" ? 0 : r.outcome === "teacher" ? 0.8 : null; }
function trainSync() {
  const M = window.MeridianMind; if (!M || typeof M.episode !== "function" || !window.MeridianData) return 0;
  let a; try { a = trainAll(); } catch (e) { return 0; }
  let changed = 0;
  /* Core away, busy or older than 3.0.00 episodes (unknown Mind method): the row waits for it, it is not refused */
  const away = function (res) { return !res || /Survival Mode|did not answer|not installed|bad answer|unknown Mind method/.test(String(res.why || "")); };
  let gone = false;   /* Core away: stop at the first sign, every later row would only wait for the same answer (one call, not 500) */
  a.forEach(function (r) {
    if (r.bad || gone) return;
    const rw = trainReward(r);
    let res = null;
    if (!r.eid) {
      const e = { slot: r.role || "chat", prompt: String(r.prompt || ""), reply: String(r.reply || ""), model: r.model || "", teacher: r.teacher || "" };
      if (rw != null) { e.reward = rw; if (r.ev) e.evidence = r.ev; }
      res = M.episode(e);
      if (res && res.ok) { r.eid = res.id; r.sent = rw; changed++; }
    } else if (rw != null && r.sent !== rw) {
      res = M.episode({ id: r.eid, reward: rw, evidence: r.ev || "" });
      if (res && res.ok) { r.sent = rw; changed++; }
    }
    if (res && !res.ok && !away(res)) { r.bad = String(res.why || "refused").slice(0, 160); changed++; }   /* Core refused it for what it is: not sent again */
    else if (res && !res.ok) gone = true;
  });
  if (changed) try { localStorage.setItem(TRAIN_KEY, JSON.stringify(a)); } catch (e) { }
  return changed;
}
/* the training export: every app's episodes from Core (Chat's, the teacher's, Parallel's repairs and builds), one JSONL per
   adapter slot in Download/meridian-train; failed work is left out. Without Core, Chat's own copy. Written in parts, so any
   number of episodes fits through Termux. */
async function trainExport() {
  trainSync();
  const by = {}, M = window.MeridianMind;
  const line = function (slot, prompt, reply, extra) { (by[slot] = by[slot] || []).push(JSON.stringify(Object.assign({ messages: [{ role: "user", content: prompt }, { role: "assistant", content: reply }], role: slot }, extra))); };
  let core = false;
  if (M && typeof M.episodes === "function" && window.MeridianData) {
    let since = 0, pages = 0, res = null;
    do {
      res = M.episodes({ since: since, limit: 500 });
      if (!res || !res.ok) break;
      core = true;
      (res.rows || []).forEach(function (e) {
        if (e.reward === 0) return;
        line(e.slot, e.prompt, e.reply, { outcome: e.reward >= 0.999 ? "pass" : e.reward >= 0.5 ? "teacher" : "unknown", trust: e.trust, model: e.model || "", teacher: e.teacher || undefined, app: e.app, evidence: e.evidence || undefined, t: e.at });
      });
      since = res.next;
    } while (res.more && ++pages < 2000);
  }
  if (!core) trainAll().forEach(function (r) {
    if (r.outcome === "fail" || r.outcome == null) return;   /* only what worked teaches (commands and files: passed; answers: unknown) */
    line(r.role, r.prompt, r.reply, { outcome: r.outcome || "unknown", model: r.model || "", teacher: r.teacher || undefined, t: r.t });
  });
  const roles = Object.keys(by); if (!roles.length) { toast("No training data yet"); return; }
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, ""), CH = 120000, done = [];
  const dir = 'D="$HOME/storage/downloads/meridian-train"; [ -d "$HOME/storage/downloads" ] || D="$HOME/meridian-train"; mkdir -p "$D"; ';
  toast("Exporting " + roles.length + " slot" + (roles.length === 1 ? "" : "s") + (core ? " from Core" : " (Core not reachable: Chat's own copy)") + "…");
  for (const r of roles) {
    const b64 = btoa(unescape(encodeURIComponent(by[r].join("\n") + "\n")));   /* parts of a multiple of 4 characters decode on their own */
    for (let at = 0; at < b64.length; at += CH) {
      const w = await termuxRun(dir + "printf %s '" + b64.slice(at, at + CH) + "' | base64 -d " + (at ? ">>" : ">") + ' "$D/train_' + r + '_' + d + '.jsonl" && echo PART_OK', 60);
      if (!/PART_OK/.test(String(w.out || ""))) { toast("Export failed at " + r + ": " + String(w.out || "").slice(0, 120)); return; }
    }
    done.push(r + " " + by[r].length);
  }
  toast("Training data saved" + (core ? " from Core" : "") + ": " + done.join(", ") + " → Download/meridian-train");
}

/* 3.0.33 a seat's role preset (ports-page.js ROLE) on a 10-core Xclipse phone: cores and threads only where the model's own
   settings are empty */
function portTune(tu, m, port) {
  const big = xclipse() && (Number(navigator.hardwareConcurrency) || 0) >= 10;
  const r = window.MeridianPorts && MeridianPorts.role ? MeridianPorts.role(port, (m && m.tune) || {}, big) : {};
  return Object.keys(r).length ? Object.assign({}, tu, r) : tu;
}
function meshScript(m, o) {
  o = o || {};
  const port = o.port || MAIN_PORT, tu = o.tu || portTune(meshTuneFor(m), m, port);
  const ngl = meshNgl(m, tu);
  const kill = o.kill || killMain();
  return 'F=' + sq(meshPath(m.file)) + '\n'
    + '[ -f "$F" ] || { echo "MISSING $F"; exit 3; }\n'
    /* 3.0.00 the file itself says what it can do: an MTP head (nextn tensors) and MoE experts (*_exps tensors) */
    + 'HD=$(head -c 64000000 "$F" 2>/dev/null | grep -a -o -E "nextn\\.eh_proj|ffn_(gate|up)_exps" | sort -u | tr "\\n" " "); case "$HD" in *nextn*) MTPN=1;; *) MTPN=0;; esac; case "$HD" in *_exps*) MOEN=1;; *) MOEN=0;; esac\n'
    + (port === MAIN_PORT && !o.kill ? slotSaveBeforeKill() : '')
    + meshTs(tu)
    /* 3.0.30 no image projector: a local turn never carries images (startTurn says so to the model), so a --mmproj only
       took memory; a projector set on a model before is kept in its settings and not loaded */
    + 'MMF=""\n'
    + 'termux-wake-lock 2>/dev/null; ' + kill + 'sleep 1; mkdir -p ~/.meridian; L=' + (o.log || '~/.meridian/llama-server.log') + '\n'
    + llamaEnv(tu, port)
    /* 3.0.33 before the start: the llama-server that will run must know the file's architecture (general.architecture in the
       GGUF header); one that does not exits at once with "unknown model architecture", so say which build to use instead */
    + 'ARCH=$(head -c 1048576 "$F" 2>/dev/null | tr -c "a-z0-9_." "\\n" | awk \'f&&NF{print;exit} $0=="general.architecture"{f=1}\'); LB=$(command -v llama-server); AK=1\n'
    + 'if [ -n "$ARCH" ] && [ -n "$LB" ]; then AK=0; for f in "$LB" "$(dirname "$LB")/libllama.so" "$(dirname "$LB")/../lib/libllama.so"; do [ -f "$f" ] && grep -qaF "$ARCH" "$f" && AK=1; done; fi\n'
    + '[ "$AK" = 1 ] || { echo "ARCH_UNKNOWN $ARCH $LB"; exit 4; }\n'
    + (function () { const ad = o.noLora ? [] : meshAdapterSet(m); return ad.length
      ? 'LORA=""; for A in ' + ad.map(function (a) { return sq(a.file); }).join(" ") + '; do [ -f "$A" ] && LORA="${LORA:+$LORA,}$A" || echo "LORA_ABSENT $A"; done; LF=""; [ -n "$LORA" ] && LF="--lora-init-without-apply --lora $LORA"\n'
      : 'LF=""\n'; })()
    + 'NGL=' + ngl + '; BK=' + (ngl === 0 ? "cpu" : tu.backend === "hybrid" ? "cpu+gpu" : tu.backend === "gpu-ffn" ? "gpu+cpu(ffn)" : tu.backend === "gpu-attn" ? "gpu+cpu(attn)" : "gpu") + '; AUTO=' + (tu.backend === "auto" ? 1 : 0) + '; ' + (function () { const tf = thinkFlags(tu); return 'THINK=' + sq(tf[0]) + '; THINK2=' + sq(tf[1] || "") + '; THINK3=' + sq(tf[2] || ""); })() + '; LMOLD=' + sq(loadMode(tu, m).old) + '; OPT="' + meshOpts(tu, m).replace(/"/g, "") + '"\n'
    + specOpts(m, tu).sh + memOpts(m, tu)
    + 'start() { setsid nohup $TS llama-server -m "$F" $MMF $LF -ngl $NGL -t ' + tu.threads + ' -c ' + tu.ctx + ' --jinja $THINK $OPT $SPEC $MEM --host 127.0.0.1 --port ' + port + ' > $L 2>&1 < /dev/null & P=$!; }\n'
    /* every loaded adapter at global scale 0 right after the start (ids are the load order 0..n-1): some llama-server
       builds ignore --lora-init-without-apply, and a request without "lora" (Chat restarted while the server ran, so it
       has no ids) would run them all at 1. A request's own "lora" still overrides this. */
    + 'zl() { N=$(echo "$LORA" | tr "," "\\n" | grep -c .); J=""; k=0; while [ $k -lt $N ]; do J="${J:+$J,}{\\"id\\":$k,\\"scale\\":0}"; k=$((k+1)); done; curl -s -m 3 -X POST -H "Content-Type: application/json" -d "[$J]" http://127.0.0.1:' + port + '/lora-adapters >/dev/null 2>&1; }\n'
    + 'while :; do\n'
    + '  start; i=0\n'
    + '  while [ $i -lt 170 ]; do\n'
    + '    curl -s -m 2 http://127.0.0.1:' + port + '/health 2>/dev/null | grep -q ok && { echo READY; [ -n "$LF" ] && zl; [ -n "$LF" ] && echo "LORA_IDS $(curl -s -m 3 http://127.0.0.1:' + port + '/lora-adapters 2>/dev/null | tr -d "\\n")"; echo "BACKEND $BK"; echo "SPEC ${SPECT:-off}"; echo "MTP $MTPN"; V=$(grep -m1 -i "matrix cores" $L | sed "s/.*matrix cores/matrix cores/"); [ -n "$V" ] && echo "VKINFO $V"; N=$(curl -s -m 3 http://127.0.0.1:' + port + '/props 2>/dev/null | grep -o "n_ctx.:[0-9]*" | head -1 | grep -o "[0-9]*$"); [ -n "$N" ] && echo "NCTX $N"; ' + fwWatch(port) + 'exit 0; }\n'
    + '    kill -0 $P 2>/dev/null || break\n'
    + '    sleep 1; i=$((i+1))\n'
    + '  done\n'
    + '  [ $i -ge 170 ] && break\n'
    /* 3.0.00 optional groups go first, one at a time, before the adapters are blamed: speculative decoding (a build from
       before the rename gets its old draft flags), then the cache and disk options; the rest of the options stay */
    /* the flag llama-server refused, by name (see below); a group is blamed only when the flag is its own or none is named */
    + '  BAD=$(grep -m1 -oE "invalid argument: [^ ]+|handling argument .[^ ]+" $L | grep -oE -- "-[-A-Za-z0-9]+" | tail -1); OWN=0; case " $THINK $OPT " in *" $BAD "*) [ -n "$BAD" ] && OWN=1;; esac; case "$BAD" in -lm|--load-mode) OWN=1;; esac\n'
    + '  if [ -n "$SPEC" ] && [ "$OWN" = 0 ] && grep -qiE "unknown argument|invalid argument|unrecognized|invalid value|error while handling argument|has been removed|speculative|draft|mtp|ngram" $L; then\n'
    + '    if [ -n "$SPECMIN" ] && [ "$SPEC" != "$SPECMIN" ] && [ "$SPEC" != "$SPECOLD" ]; then SPEC="$SPECMIN"; echo "NOTE this llama-server refused the draft model settings (-ngld, -td, -Cd, -ctkd, --spec-draft-p-min); started with the draft model on its defaults"\n'
    + '    elif [ -n "$SPECOLD" ] && [ "$SPEC" != "$SPECOLD" ]; then SPEC="$SPECOLD"; echo "NOTE this llama-server is older than the speculative options; used its draft-model flags"; else SPEC=""; SPECT=off; echo "NOTE speculative decoding did not start with this llama-server or model; started without it (newer llama.cpp: Tweaks, Build)"; fi\n'
    + '    continue\n'
    + '  fi\n'
    + '  if [ -n "$MEM" ] && [ "$OWN" = 0 ] && grep -qiE "unknown argument|invalid argument|unrecognized|error while handling argument|cache-ram|slot-save|cpu-moe" $L; then MEM=""; echo "NOTE this llama-server does not know the cache or disk options; started without them"; continue; fi\n'
    /* 3.0.00 llama.cpp names the flag it refuses ("error: invalid argument: --x", "error while handling argument \"--x\"",
       common/arg.cpp): only that flag goes (or steps down to its older name), never the whole set, and before the adapters
       are blamed. Thinking steps down -rea off -> --reasoning-budget 0 -> the template switch, each with a NOTE. */
    + '  if [ -n "$BAD" ]; then\n'
    + '    case " $THINK " in *" $BAD "*) if [ -n "$THINK2" ]; then echo "NOTE this llama-server does not know $BAD; thinking set with $THINK2"; THINK="$THINK2"; THINK2="$THINK3"; THINK3=""; else THINK=""; echo "NOTE this llama-server does not know $BAD; started without a thinking flag (each answer still has a token cap)"; fi; continue;; esac\n'
    + '    case "$BAD" in -lm|--load-mode) OPT=$(echo " $OPT " | sed -E "s/ -lm [a-z+]+ / $LMOLD /"); echo "NOTE this llama-server is older than --load-mode; used $LMOLD"; continue;; esac\n'
    + '    case " $OPT " in *" $BAD "*) OPT=$(echo " $OPT " | sed -E "s/ $BAD( [^- ][^ ]*)? / /; s/^ +| +$//g"); echo "NOTE this llama-server does not know $BAD; started without it (the other options stay)"; continue;; esac\n'
    + '  fi\n'
    + '  if [ -n "$LF" ]; then LF=""; echo "NOTE the adapters did not load (another base or a bad file); started without them"; continue; fi\n'
    + '  if grep -q "requires flash_attn" $L; then\n'
    + '    case "$OPT" in *"-fa on"*) OPT=$(echo "$OPT" | sed -E "s/-ct[kv] [a-z0-9_]+//g"); echo "NOTE flash attention did not help; started with the f16 KV cache";; *) OPT="$(echo "$OPT" | sed -E "s/-fa [a-z]+//") -fa on"; echo "NOTE the quantized KV cache needs flash attention; turned it on";; esac\n'
    + '    continue\n'
    + '  fi\n'
    + '  if grep -qiE "unknown argument|invalid argument|unrecognized|invalid value|error while handling argument|has been removed" $L; then\n'

    + '    if [ -n "$OPT" ]; then OPT=""; echo "NOTE this llama-server does not know some options; started without them"; continue; fi\n'
    + '  fi\n'
    + '  if [ "$AUTO" = 1 ] && [ "$NGL" != 0 ]; then NGL=0; BK=cpu; echo "NOTE GPU did not start this model; using CPU"; continue; fi\n'
    + '  break\n'
    + 'done\n'
    + 'echo FAIL; tail -12 $L; exit 1';
}
function benchScript(m, tu) {   /* tu: the settings to test with (the reader passes its own) */
  tu = tu || meshTuneFor(m); const ngl = meshNgl(m, tu);
  return 'F=' + sq(meshPath(m.file)) + '\n[ -f "$F" ] || { echo "MISSING $F"; exit 3; }\n'
    + llamaEnv(tu)
    + 'command -v llama-bench >/dev/null 2>&1 || { echo "NOBENCH"; exit 4; }\npkill -x llama-server; sleep 1\n'
    + meshTs(tu)
    + 'echo "CFG ngl=' + ngl + ' t=' + tu.threads + ' cores=' + (tu.cores || "all") + '"\n'
    /* 3.0.32 each row as it finishes (the live window reads them); llama.cpp's errors after the table */
    + 'E=$HOME/.meridian/speed.err; mkdir -p $HOME/.meridian\n'
    + 'timeout 400 $TS llama-bench -m "$F" -ngl ' + ngl + ' -t ' + tu.threads + ' -p 128 -n 32 -r 1' + (tu.fa === "on" ? " -fa 1" : "") + ' 2>"$E" | while IFS= read -r l; do echo "$l"; done\n'
    + 'grep -iE "error|fail|abort|unable|not supported|out of memory" "$E" | tail -n 3; true';
}
/* Why Termux did not take a job, in words that say what to do. Only a link problem opens Connect. */
function termuxWhy(r) {
  r = String(r || "");
  if (r === "missing") return "Termux is not installed. Get it from F-Droid.";
  if (r === "busy") return "Termux is still running another job. Try again when it finishes.";
  if (r === "setup" || r === "refused" || r === "permission" || r === "asked") { needTermux(); return "Termux is not connected. Tap Connect at the top right."; }
  if (r === "asleep") return "Termux was asleep. Open Termux once, then try again.";
  return "Termux did not take the job (" + (r || "no answer") + ").";
}
/* 3.0.34 a short read job is in flight (the live window, a port window): a job that meets it waits for it */
function jobReading() { return startReads > 0 || !!((window.MeridianLive && MeridianLive.polling()) || (window.MeridianPortWin && MeridianPortWin.polling())); }
/* 3.0.39 fix: one Termux slot, many callers: every job gets a number and a caller reads and stops only its own.
   Before, a caller waiting for its job read whatever job was in the slot. When its own job had ended and another caller's
   had started, it waited on that one and at its own time limit stopped it: SIGTERM, "exit 143" on loads, the search model
   and builds, and "Termux is still running another job" while the slot was taken by short reads. The bridge's startJob is
   wrapped once (like the Watch does) so that every start is counted, whoever makes it; a job's answer is kept by its
   number from the moment it ends until its caller reads it. */
const JOBS = { seq: 0, cur: 0, done: {}, label: {}, t0: {}, quiet: {} };
/* the models loading in the background now: {port, t0} (the pill shows them) */
const starting = [];
function jobKeep(id, st) { if (!id || JOBS.done[id]) return; JOBS.done[id] = st; const ks = Object.keys(JOBS.done); if (ks.length > 40) delete JOBS.done[ks[0]]; jobShow(); }
function jobPeek() {
  let st = null; try { st = JSON.parse(MeridianPhone.jobStatus() || "{}"); } catch (e) { }
  if (st && st.done && JOBS.cur && !JOBS.done[JOBS.cur]) jobKeep(JOBS.cur, st);
  return st;
}
(function armJobs() {
  /* the mark is on the page, not on the bridge: a bridge answers any property (as mshell.js keeps its own) */
  const P = window.MeridianPhone; if (!P || window.__meridianJobsArmed === P || typeof P.startJob !== "function") return;
  const start = P.startJob.bind(P); window.__meridianJobsArmed = P;
  P.startJob = function (script) {
    if (JOBS.cur && !JOBS.done[JOBS.cur]) jobPeek();   /* the last job's answer is kept before a new job replaces it */
    const r = start.apply(null, arguments);
    if (String(r) === "ok" || String(r) === "open") { JOBS.cur = ++JOBS.seq; JOBS.t0[JOBS.cur] = Date.now(); JOBS.label[JOBS.cur] = jobLabel(script); jobShow(); }
    return r;
  };
})();
/* start a job; {r, id}: id 0 when Termux did not take it */
function jobStart(script, quiet) {
  let r = ""; try { r = String(MeridianPhone.startJob(script)); } catch (e) { r = "error"; }
  const ok = r === "ok" || r === "open";
  if (ok && quiet) { JOBS.quiet[JOBS.cur] = true; jobShow(); }
  return { r: r, id: ok ? JOBS.cur : 0 };
}
/* this job's status: its kept answer once it ended; a job replaced before its answer was kept is reported as lost */
function jobStatusOf(id) {
  if (JOBS.done[id]) return JOBS.done[id];
  if (id !== JOBS.cur) return { done: true, out: "", code: "?", lost: true };
  const st = jobPeek();
  return JOBS.done[id] || st;
}
/* stop this job, only if it is still the one in the slot */
function jobCancel(id) {
  if (!id || id !== JOBS.cur || JOBS.done[id]) return;
  try { MeridianPhone.cancelJob(); } catch (e) { }
  jobKeep(id, { done: true, out: "", code: 143, stopped: true });
}
/* the owner pressed Stop: whatever runs now */
function jobGiveUp() { if (JOBS.cur && !JOBS.done[JOBS.cur]) jobCancel(JOBS.cur); else { try { MeridianPhone.cancelJob(); } catch (e) { } } }
/* what a job is, in a few words, from its script (the pill at the bottom says it while it runs) */
function jobLabel(sc) {
  sc = String(sc || "");
  if (/cat start\.end|@@LOG|@@BLD|@@ST/.test(sc)) return "";
  if (/start\.sh/.test(sc)) { const p = sc.match(/\.meridian\/ports\/(\d+)/); return "starting the model" + (p ? " on " + p[1] : ""); }
  if (/search-up\.sh/.test(sc)) return "starting the search model";
  if (/llama-bench/.test(sc)) return "speed test";
  if (/\.gguf/.test(sc) && /find /.test(sc)) return "finding models";
  if (/cmake|ninja|make /.test(sc)) return "building llama.cpp";
  if (/pkill|kill /.test(sc) && sc.length < 400) return "stopping";
  return "a Termux job";
}
/* the pill: what Termux is doing now and for how long, so a tap that has to wait is never silent */
let jobPillT = 0;
function jobShow() {
  let el = document.getElementById("mjobpill");
  const id = JOBS.cur, running = id && !JOBS.done[id], label = running && !JOBS.quiet[id] ? JOBS.label[id] : "";
  if (!label && !starting.length) { if (el) el.style.display = "none"; clearInterval(jobPillT); jobPillT = 0; return; }
  if (!el) {
    el = document.createElement("div"); el.id = "mjobpill"; el.setAttribute("role", "status");
    el.style.cssText = "position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 64px);transform:translateX(-50%);z-index:9998;"
      + "padding:7px 14px;border-radius:999px;background:rgba(14,18,32,.92);border:1px solid rgba(120,200,255,.35);color:#cfe8ff;"
      + "font:500 13px/1.2 system-ui,sans-serif;pointer-events:none;white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis";
    document.body.appendChild(el);
  }
  const paintPill = function () {
    const i = JOBS.cur, run = i && !JOBS.done[i] && !JOBS.quiet[i] && JOBS.label[i];
    if (!run && !starting.length) { jobShow(); return; }
    /* a model that loads in the background (startDetached) is shown for as long as it loads, not only while its launch runs */
    const s0 = starting[0];
    el.textContent = run ? "Termux: " + JOBS.label[i] + " · " + Math.round((Date.now() - JOBS.t0[i]) / 1000) + " s"
      : "Loading the model on " + s0.port + " · " + Math.round((Date.now() - s0.t0) / 1000) + " s" + (starting.length > 1 ? " (+" + (starting.length - 1) + ")" : "");
    el.style.display = "";
  };
  paintPill(); if (!jobPillT) jobPillT = setInterval(paintPill, 1000);
}
/* run a Termux job and wait for its output (one job at a time, like loading a model). A job that meets a short read in
   the slot waits for it (up to 30 s) instead of failing; a job that runs past maxPolls is stopped, only if it is ours. */
function termuxRun(script, maxPolls, tries, quiet) {
  return new Promise(function (resolve) {
    const j = jobStart(script, quiet);
    if (j.r === "busy" && (tries || 0) < 60 && jobReading()) { setTimeout(function () { termuxRun(script, maxPolls, (tries || 0) + 1, quiet).then(resolve); }, 500); return; }
    if (!j.id) { resolve({ ok: false, out: termuxWhy(j.r) }); return; }
    let n = 0;
    const t = setInterval(function () {
      n++; const st = jobStatusOf(j.id);
      if ((!st || !st.done) && n < (maxPolls || 400)) return;
      clearInterval(t);
      if (!st || !st.done) jobCancel(j.id);
      resolve({ ok: !!(st && st.done && !st.lost), out: st && st.done ? String(st.out || "") : "" });
    }, 500);
  });
}
/* folder: look only there (any folder on the phone); no folder: Termux ~/models first, then the usual places */
function scanModels(folder) {
  if (busy) { toast("Wait for the answer to finish"); return; }
  folder = typeof folder === "string" ? folder.trim().replace(/^~(?=\/|$)/, TERMUX_HOME).replace(/\/+$/, "") : "";
  if (folder && folder.charAt(0) !== "/") { toast("Type a full folder path, like /sdcard/Download or ~/models"); return; }
  X.mesh.scan = { busy: true, list: [], folder: folder }; paint();
  /* 2.6.18: the whole phone. Termux's home, all of shared storage (/sdcard) and any SD card or USB drive under /storage,
     every folder depth; Android/data and Android/obb (closed to other apps) and hidden caches are skipped, links are
     followed once (Termux's ~/storage/shared points into /sdcard). NOSTORAGE: Termux has no storage permission yet. */
  const want = folder ? [folder] : [TERMUX_HOME, "/sdcard"].concat(X.mesh.dir ? [X.mesh.dir] : []);
  const dirs = want.filter(function (d, k) { return d && want.indexOf(d) === k; }).map(sq).join(" ");
  /* 3.0.00: a typed folder has no extra drives; "true" keeps the { ...; ext; } group valid (an empty ext left "; ;", a shell
     syntax error, so "Find models" in a typed folder silently found nothing) */
  const ext = folder ? "true" : 'for v in /storage/*; do case "$v" in /storage/emulated|/storage/self) continue;; esac; [ -d "$v" ] && [ -r "$v" ] && echo "$v"; done';
  termuxRun('mkdir -p ' + sq(TERMUX_MODELS) + ' 2>/dev/null\n[ -r /sdcard/ ] && ls /sdcard/ >/dev/null 2>&1 || echo NOSTORAGE\n'
    + '{ for d in ' + dirs + '; do echo "$d"; done; ' + ext + '; } | while IFS= read -r d; do [ -d "$d" ] && find "$d" \\( -path "*/Android/data" -o -path "*/Android/obb" -o -path "*/.cache" -o -path "*/.git" -o -path "*/node_modules" -o -path "$HOME/storage" \\) -prune -o -type f -iname "*.gguf" \\( -iname "*.lora.gguf" -size +1M -o -size +20M \\) -print 2>/dev/null; done'
    + ' | while IFS= read -r f; do echo "GGUF|$(stat -c %s "$f" 2>/dev/null)|$(readlink -f "$f" 2>/dev/null || echo "$f")"; done | sort -u -t"|" -k3,3; echo SCAN_END', 400).then(function (r) {
    let list = String(r.out || "").split("\n").filter(function (l) { return l.indexOf("GGUF|") === 0; }).map(function (l) { const q = l.split("|"); return { bytes: Number(q[1]) || 0, path: q.slice(2).join("|") }; })
      .filter(function (f, i, a) { return a.findIndex(function (g) { return g.path === f.path; }) === i; });
    /* adapters (*.<slot>.lora.gguf) are not models: they go to X.mesh.adapters (full scans only) */
    const isAd = function (f) { return /\.lora\.gguf$/i.test(f.path); };
    /* Embedding GGUFs and rerankers are never chat/mesh candidates: they belong to 8085 (embedding) and 8089 (reranker), 3.0.37 */
    if (!folder && r.ok) X.mesh.semantic = list.filter(function (f) { return /embed|rerank/i.test(f.path) && !/\.lora\.gguf$|mmproj/i.test(f.path); });
    list = list.filter(function (f) { return !/embedding|rerank/i.test(f.path); });
    const ads = list.filter(isAd); list = list.filter(function (f) { return !isAd(f); });
    if (!folder && r.ok) X.mesh.adapters = ads.map(function (f) { const sl = (f.path.match(/\.([a-z][a-z-]*)\.lora\.gguf$/i) || [])[1] || ""; return { file: f.path, slot: sl.toLowerCase(), bytes: f.bytes }; }).filter(function (a) { return ADAPTER_SLOTS[a.slot]; });
    const noStore = /NOSTORAGE/.test(String(r.out || ""));
    const none = folder ? ("No .gguf files in " + folder + ".") : "No .gguf files found on the phone." + (noStore ? " Termux cannot read phone storage yet: in Termux run termux-setup-storage and allow it, then scan again." : "");
    X.mesh.scan = { busy: false, list: list, folder: folder, msg: r.ok ? (list.length ? (noStore && !folder ? "Only Termux's own folders were searched: run termux-setup-storage in Termux to include phone storage." : "") : none) : r.out };
    /* a full look also re-links a listed model whose file moved (same file name, found elsewhere) and only then calls
       it missing */
    /* 2.6.58: only a scan that ran to its end (SCAN_END) may call a model missing: a cut or empty answer from Termux
       (no storage permission yet, a killed job) used to mark every model missing at once */
    const complete = /(^|\n)SCAN_END\s*$/.test(String(r.out || "").replace(/\s+$/, "") + "\n");
    if (!folder && r.ok && complete) meshModels().forEach(function (m) {
      const at = meshPath(m.file);
      if (list.some(function (f) { return f.path === at; })) { m.missing = false; return; }
      const base = at.replace(/^.*\//, ""), moved = list.filter(function (f) { return f.path.replace(/^.*\//, "") === base; })[0];
      if (moved) { m.file = moved.path; m.missing = false; if (X.mesh.loaded === m.id) X.mesh.loaded = ""; }
      else m.missing = true;
    });
    saveX(); paint();
  });
}
function addModel(path, mmproj, bytes) {
  path = meshPath(path); if (!/\.gguf$/i.test(path)) { toast("Pick a .gguf file"); return; }
  if (/embedding|rerank/i.test(path)) { toast("Embedding models belong to 8085, rerankers to 8089 (Tweaks › llama.cpp)."); return; }
  mmproj = String(mmproj || "").trim() ? meshPath(mmproj) : "";
  if (meshModels().some(function (m) { return meshPath(m.file) === path; })) { toast("Already in the list"); return; }
  const base = path.replace(/^.*\//, "").replace(/\.gguf$/i, "");
  const m = { id: uid(), name: base.replace(/[-_](Q\d.*|IQ\d.*|f16|bf16|fp16)$/i, "").replace(/^([A-Za-z]+)_(?=\1)/, "").replace(/_/g, " ").slice(0, 40), file: path, mmproj: String(mmproj || "").trim(), bytes: bytes || 0, tags: [], on: true };
  m.params = paramsOf(m); m.jobs = defaultJobs(m.params);
  X.mesh.models.push(m); saveX(); toast(m.name + " added · reading its size…"); paint();
  setTimeout(autoSizeNext, 400);
}
function xferModel(i, op, dest) {
  const m = X.mesh.models[i]; if (!m) return;
  if (busy) { toast("Wait for the answer to finish"); return; }
  dest = String(dest || "").trim().replace(/^~(?=\/|$)/, TERMUX_HOME).replace(/\/+$/, "");
  if (dest.charAt(0) !== "/") { toast("Type a full folder path, like ~/models or /sdcard/Download"); return; }
  const files = [meshPath(m.file)].concat(m.mmproj ? [meshPath(m.mmproj)] : []);
  if (files[0].replace(/\/[^\/]*$/, "") === dest) { toast(m.name + " is already in that folder"); return; }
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
      toast(op === "mv" ? m.name + " moved to " + dest : m.name + " copied to " + dest + ". Chat uses the copy; the original stays.");
    } else {
      const why = out.replace(/[\s\S]*XFER_FAIL ?/, "").trim() || (r.ok ? "Termux stopped." : "Still working or Termux stopped. Tap Find models in a minute.");
      X.mesh.xfer = { i: i, op: op, dest: dest, busy: false, msg: why + (/denied/i.test(out) ? " Run termux-setup-storage in Termux once, then try again." : "") };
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
/* 3.0.32 Free RAM: background apps are stopped one by one, but never the Meridian family (its pages and Core's work keep
   running), Termux (the models) or the keyboard. "am kill-all" also ended the family's own pages in the background. */
const FREE_RAM_CMD = "K=$(settings get secure default_input_method 2>/dev/null | cut -d/ -f1); for p in $(pm list packages -3 2>/dev/null | cut -d: -f2); do case \"$p\" in com.meridian.*|com.termux*|\"$K\") ;; *) am kill \"$p\" 2>/dev/null;; esac; done; echo ok";
/* Free RAM before a model loads: Core's shell helper asks Android to stop cached background apps. */
function meshFreeRam() {
  if (!meshTune().freeRam || !MeridianCap.has("shell")) return false;
  MeridianExec.run(FREE_RAM_CMD, "shell", function () { });
  return true;
}
/* Release RAM: Core's shell helper stops cached background apps; the card shows how much came back. */
function releaseRam() {
  const before = readPhone().memAvail;
  if (!MeridianCap.has("shell")) { toast("Release RAM needs Meridian Core running (open Core, start the helper)."); return; }
  toast("Releasing RAM…"); haptic();
  MeridianExec.run(FREE_RAM_CMD, "shell", function (r) {
    setTimeout(function () {
      const after = readPhone().memAvail, gain = Math.max(0, after - before);
      toast(r.ok ? "Released " + (gain / 1048576).toFixed(2) + " GB · " + (after / 1048576).toFixed(1) + " GB free" : "Core did not run the command" + (r.why ? ": " + r.why : "."));
      if (xsheet === "phone") paint();
    }, 1200);
  });
}
/* 3.0.32: what the family status shows (meridian-watch.js) */
function watchSay(what, level) { try { if (window.MeridianWatch) MeridianWatch.say(what, level); } catch (e) { } }
/* 3.0.37 Guard › Quiet the phone: when it is on, the apps a model does not need stop before any model loads */
function quietFirst() { return window.PhoneFocus && PhoneFocus.auto() ? PhoneFocus.run().then(function (r) { if (r && r.ok && r.msg) toast(r.msg); }, function () { }) : Promise.resolve(); }
function meshLoad(m) { return quietFirst().then(function () { return meshLoadNow(m); }); }
function meshLoadNow(m) {
  return new Promise(function (resolve) {
    if (live) { live.status = "Freeing RAM, then loading " + m.name + "…"; paint(); }
    meshFreeRam();
    startDetached(MAIN_PORT, meshScript(m), 900).then(function (res) {
      if (res.why) { resolve({ ok: false, msg: termuxWhy(res.why) || res.why }); return; }
      const out = String(res.out || "");
      if (/READY/.test(out)) { m.loraIds = null; const li = out.match(/LORA_IDS (\[.*\])/); if (li) { try { const ids = {}; JSON.parse(li[1]).forEach(function (a) { if (a && a.path != null) ids[a.path] = a.id; }); m.loraIds = Object.keys(ids).length ? ids : null; } catch (e) { } }
        /* 3.0.00: what the server runs with: speculative decoding (method or off), the file's MTP head, the GPU's matrix cores;
           a chat saved before the restart can come back from disk, the new server's slot is empty */
        const sp = out.match(/SPEC (\S+)/), mt = out.match(/MTP (\d)/), vk = out.match(/VKINFO ([^\n]*)/);
        m.specOn = sp ? sp[1] : ""; m.mtp = mt ? Number(mt[1]) : -1; m.vkinfo = vk ? vk[1].slice(0, 120) : (m.vkinfo || ""); m.moeOn = /MOE experts/.test(out);
        if (/SLOT_SAVED/.test(out) && X.slotPending) { X.slotSaved = X.slotSaved || {}; X.slotSaved[X.slotPending] = Date.now(); const ks = Object.keys(X.slotSaved).sort(function (a, b) { return X.slotSaved[b] - X.slotSaved[a]; }); ks.slice(50).forEach(function (k) { delete X.slotSaved[k]; }); }
        X.slotChat = ""; X.slotPending = "";
        const nc = out.match(/NCTX (\d+)/); m.nctx = nc ? Number(nc[1]) : 0; m.ctxAsked = meshTuneFor(m).ctx; m.sig = tuneSig(meshTuneFor(m)); X.mesh.loaded = m.id; m.missing = false; m.ran = /BACKEND cpu\+gpu/.test(out) ? "CPU+GPU" : /BACKEND cpu/.test(out) ? "CPU" : "GPU"; m.note = (out.match(/NOTE ([^\n]*)/) || [])[1] || ""; saveX(); watchSay(m.name + " is running" + (m.ran ? " (" + m.ran + ")" : ""), "info"); resolve({ ok: true }); return; }
      X.mesh.loaded = ""; saveX();
      if (/MISSING/.test(out) && OLD_BUILTIN.indexOf(m.id) >= 0) { X.mesh.models = X.mesh.models.filter(function (x) { return x !== m; }); saveX(); resolve({ ok: false, missing: true, msg: m.name + " was a built-in example and its file is not on the phone, so it was removed from the list." }); }
      else if (/MISSING/.test(out)) { m.missing = true; saveX(); resolve({ ok: false, missing: true, msg: m.name + (": the file is not on the phone (" + meshPath(m.file) + "). Fix the path in Models, or remove it.") }); }
      else if (/ARCH_UNKNOWN/.test(out)) { const a = out.match(/ARCH_UNKNOWN (\S+) ?(\S*)/) || []; resolve({ ok: false, msg: m.name + ": the llama.cpp that would run it (" + (a[2] || "llama-server") + ") does not know its architecture, " + (a[1] || "?") + ". In Tweaks › Ports give this port a build preset (GPU or CPU build) and press Build now: a build from today's llama.cpp knows it." }); }
      else { watchSay(m.name + " did not start", "error"); if (window.MeridianMoE) MeridianMoE.failed(m.id); resolve({ ok: false, msg: m.name + " did not start." + "\n```\n" + (out || "(no answer from the start script)").slice(-1500) + "\n```" }); }
    });
  });
}
/* ---------- 2.6.13: the fix ladder (its seats in Tweaks › Ports, kept by Tweaks › Framework) ----------
   Parallel's Diagnose fixes in up to three steps, a model of its own for each on its own llama-server:
     FIXER   8080  the model that answers, or the one picked: three candidates
     HELPER  8081  any model picked: the fixer's failed attempts plus the debugger's view; it looks at the problem anew
     JUDGE   8082  any model picked: both attempts, what each did, the debugger's view; it writes the last fix
   A step runs only when the one before failed the Sandbox (f_k = F(x,e); h = H(x,e,f*,D); j = J(x,e,f*,h,D)).
   Every model runs with its own full llama.cpp settings (its card in Tweaks). 3.0.37: Core starts a line a job needs
   (the Framework below), from ~/.meridian/ports/<port>/start.sh, which Chat writes with every model job. */
/* 3.0.30 the servers come from the one table (docs/ports.json models, MeridianBus.models()): Chat starts its helper and judge
   on the ports named there; any model size (the owner's choice, no limit) */
function rolePort(name, fallback) { try { const m = window.MeridianBus && MeridianBus.models(); const p = m && Object.keys(m.servers).find(function (k) { return m.servers[k].owner === "chat" && m.servers[k].name === name; }); return p ? Number(p) : fallback; } catch (e) { return fallback; } }
const ROLES = { helper: { port: rolePort("helper", 8081), log: "~/.meridian/llama-helper.log", title: "Helper · classify and help · any size", n: 2 }, judge: { port: rolePort("judge", 8082), log: "~/.meridian/llama-judge.log", title: "Judge · format and judge · any size", n: 3 } };
const ROLE_KEYS = ["helper", "judge"];
function pipeState() {
  if (!X.pipe || typeof X.pipe !== "object") X.pipe = {};
  const p = X.pipe;
  if (p.v !== 2) { delete p.reader; delete p.rt; p.helper = ""; p.judge = ""; p.up = {}; p.sig = {}; p.nctx = {}; p.ran = {}; p.v = 2; }
  ["up", "sig", "nctx", "ran"].forEach(function (k) { if (!p[k] || typeof p[k] !== "object") p[k] = {}; });
  if (typeof p.fixer !== "string") p.fixer = "";
  return p;
}
function pipeModel(id) { return id ? meshModels().find(function (m) { return m.id === id; }) || null : null; }
/* the fixer: the one picked, else the model chosen to answer (locked), else the one loaded */
function fixerModel() { const p = pipeState(); return pipeModel(p.fixer) || pipeModel(X.mesh.lock) || pipeModel(X.mesh.loaded) || null; }
/* a helper or judge: picked, its file there, and not the fixer itself (the fixer looks again on its own then) */
function roleModel(r) { const m = pipeModel(pipeState()[r]), f = fixerModel(), spec = ROLES[r]; return m && !m.missing && spec && !(f && f.id === m.id) ? m : null; }
function anyRoleUp() { const p = pipeState(); return ROLE_KEYS.some(function (r) { return !!p.up[r]; }); }
/* what a server was started with: a running model whose settings changed since shows "Restart with the new settings" */
function tuneSig(tu) { return JSON.stringify([tu.ctx, tu.threads, tu.backend, tu.ngl, tu.cores, tu.ctk, tu.fa, tu.b, tu.ub, tu.n, tu.think, tu.extra, tu.adv]); }
/* no record at all (started by an older Chat) counts as old too: one restart and it is known */
function fixerStale(m) { return !!(m && X.mesh.loaded === m.id && m.sig !== tuneSig(meshTuneFor(m))); }
function roleScript(r, m) { return meshScript(m, { port: ROLES[r].port, log: ROLES[r].log, kill: killPort(ROLES[r].port), noMm: true }); }
/* something else stopped every llama-server (speed test, Fit check): no helper or judge runs any more */
function rolesDown() { const p = pipeState(); ROLE_KEYS.forEach(function (r) { p.up[r] = ""; p.nctx[r] = 0; }); }
/* ---------- 3.0.37 the Framework (Tweaks › Framework; docs/ports.json models: keep, idle, processes) ----------
   Each Chat port is kept always (never sleeps), on demand (Core starts it when a job needs it; it sleeps after its idle
   minutes) or by hand (only the owner starts and stops it). The table gives the defaults; the owner's choice is X.framework
   and reaches Core in prm.engine "framework". Chat writes how each port starts (~/.meridian/ports/<port>/start.sh, the exact
   script it runs, with its current settings) with every model job, and each server it starts launches
   ~/.meridian/ports/idle-watch.sh, which stops it after its idle minutes (ports/<port>/idle) without a request. */
function fwTable() { try { return (window.MeridianBus && MeridianBus.models && MeridianBus.models()) || null; } catch (e) { return null; } }
function fwPorts() { const t = fwTable(); return t ? Object.keys(t.servers).filter(function (p) { return t.servers[p].owner === "chat"; }).map(Number).sort() : [8080, 8081, 8082, 8089]; }
function fwOf(port) {
  const t = fwTable(), s = (t && t.servers[String(port)]) || {}, own = (X.framework || {})[String(port)] || {};
  const keep = /^(always|demand|manual)$/.test(own.keep) ? own.keep : /^(always|demand|manual)$/.test(s.keep) ? s.keep : "manual";
  let idle = /^\d{1,3}$/.test(String(own.idle)) ? Number(own.idle) : Number(s.idle) || 0;
  if (Number(port) === 8089 && window.MeridianPortWin) idle = Number(MeridianPortWin.semCfg(8089).idle) || 0;   /* 8086 puts the reranker to sleep */
  return { keep: keep, idle: keep === "demand" ? Math.min(720, idle) : 0 };
}
function fwState() { const o = {}; fwPorts().forEach(function (p) { o[p] = fwOf(p); }); return o; }
function fwSet(port, k, v) {
  if (!X.framework || typeof X.framework !== "object") X.framework = {};
  const o = X.framework[String(port)] = Object.assign({}, X.framework[String(port)]);
  if (k === "keep" && /^(always|demand|manual)$/.test(v)) o.keep = v;
  if (k === "idle" && /^\d{1,3}$/.test(String(v))) { o.idle = Math.min(720, Number(v)); if (Number(port) === 8089 && window.MeridianPortWin) MeridianPortWin.semCfg(8089).idle = String(o.idle); }
  saveX(); brainSync();
  if (termuxFree()) termuxRun(fwIdleScript() + "echo OK", 40);
}
/* each port's idle minutes, read by its watcher every minute (0 = never); 8089's by 8086 */
function fwIdleScript() { const fw = fwState(); return Object.keys(fw).map(function (p) { return 'mkdir -p "$HOME/.meridian/ports/' + p + '"; echo ' + fw[p].idle + ' > "$HOME/.meridian/ports/' + p + '/idle"\n'; }).join(""); }
const IDLE_WATCH = '#!/data/data/com.termux/files/usr/bin/sh\n'
  + '# written by Meridian Chat (Tweaks › Framework): stops the llama-server on port $1 after its idle minutes without a request\n'
  + '# (~/.meridian/ports/$1/idle, read every minute; 0 = never). $2 is its log: every request is a "POST /" line there.\n'
  + 'P="$1"; L="$2"; D="$HOME/.meridian/ports/$P"; mkdir -p "$D"\n'
  + 'O=$(cat "$D/watch.pid" 2>/dev/null); [ -n "$O" ] && [ "$O" != "$$" ] && kill -0 "$O" 2>/dev/null && exit 0\n'
  + 'echo $$ > "$D/watch.pid"; last=-1; quiet=0\n'
  + 'while sleep "${MERIDIAN_WATCH_S:-60}"; do\n'
  + '  S=""; for p in $(pgrep -x llama-server); do tr "\\0" " " < /proc/$p/cmdline 2>/dev/null | grep -q -- "--port $P " && S=$p; done\n'
  + '  [ -z "$S" ] && break\n'
  + '  I=$(cat "$D/idle" 2>/dev/null); case "$I" in ""|*[!0-9]*) I=0;; esac\n'
  + '  n=$(grep -c "POST /" "$L" 2>/dev/null); [ -n "$n" ] || n=0\n'
  + '  if [ "$I" = 0 ] || [ "$n" != "$last" ]; then last=$n; quiet=0; continue; fi\n'
  + '  curl -s -m 2 "http://127.0.0.1:$P/slots" 2>/dev/null | grep -q \'"is_processing":true\' && { quiet=0; continue; }\n'
  + '  quiet=$((quiet + 1))\n'
  + '  [ "$quiet" -ge "$I" ] && { kill "$S"; echo "$(date "+%F %T") port $P slept after $I idle minutes" >> "$D/sleep.log"; break; }\n'
  + 'done\n'
  + 'rm -f "$D/watch.pid"\n';
/* the line every start of a Chat server ends with when it is up: its watcher, detached, one per port */
function fwWatch(port) { return 'W=$HOME/.meridian/ports/idle-watch.sh; [ -f "$W" ] && (setsid nohup sh "$W" ' + port + ' "$L" >/dev/null 2>&1 < /dev/null &); '; }
/* the Lab measures one model alone (docs/ports.json processes: lab, exclusive): the other on-demand Chat ports stop first */
function fwAlone() { let c = Promise.resolve(); ROLE_KEYS.forEach(function (r) { if (fwOf(ROLES[r].port).keep === "demand") c = c.then(function () { return roleStop(r); }); }); return c; }
/* what every job writes first: the idle watcher and each port's minutes (small). The start scripts are written per port,
   by the start itself (startDetached) and after a change (fwSyncSoon): writing all of them into every job made a load
   longer than the 100,000 characters Termux takes (3.0.38: "That command is too long to run from here"). */
function wakeWrite() {
  const D = "$HOME/.meridian/ports";
  return 'rm -rf "$HOME/.meridian/engine"; mkdir -p "' + D + '"; printf %s ' + sq(btoa(unescape(encodeURIComponent(IDLE_WATCH)))) + ' | base64 -d > "' + D + '/idle-watch.sh"\n' + fwIdleScript();
}
/* one port's start script, the file Core runs to wake that port */
function startFile(port, sc) {
  const text = "#!/data/data/com.termux/files/usr/bin/sh\n# written by Meridian Chat: how port " + port + " starts; Chat runs it detached and Core runs it when a job needs this port (Tweaks › Framework)\n" + sc + "\n";
  return 'mkdir -p "$HOME/.meridian/ports/' + port + '"; printf %s ' + sq(btoa(unescape(encodeURIComponent(text)))) + ' | base64 -d > "$HOME/.meridian/ports/' + port + '/start.sh"\n';
}
/* 3.0.39 a model starts detached: start.sh runs in the background and writes start.out, so the one Termux job slot stays
   free and the port's window reads the server's log live while the model loads (like a build). Short reads follow
   start.out until the script ends; the result is the script's whole output, as a job's was. */
let startReads = 0;
function startDetached(port, sc, maxSec) {
  const D = '"$HOME/.meridian/ports/' + port + '"';
  const launch = wakeWrite() + startFile(port, sc) + 'cd ' + D + ' && rm -f start.out start.end && (setsid nohup sh -c \'sh start.sh > start.out 2>&1; echo "EXIT $?" > start.end\' > /dev/null 2>&1 < /dev/null &) && echo STARTED';
  return termuxRun(launch, 60).then(function (r) {
    if (!/STARTED/.test(String(r.out || ""))) { const why = String(r.out || "").trim() || "Termux did not take the start"; return { ok: false, out: why, why: why }; }
    startReads++;
    const t0 = Date.now(), max = (maxSec || 900) * 1000, me = { port: port, t0: t0 };
    starting.push(me); jobShow();
    let shown = 0;
    return new Promise(function (resolve) {
      const end = function (res) { startReads = Math.max(0, startReads - 1); const k = starting.indexOf(me); if (k >= 0) starting.splice(k, 1); jobShow(); resolve(res); };
      const step = function () {
        termuxRun('cd ' + D + ' 2>/dev/null || exit 0; cat start.end 2>/dev/null; echo ---OUT; tail -c 60000 start.out 2>/dev/null', 40, 0, true).then(function (q) {
          const t = String(q.out || ""), k = t.indexOf("---OUT\n"), st = k >= 0 ? t.slice(0, k).trim() : "", out = k >= 0 ? t.slice(k + 7) : "";
          const lines = out.split("\n"); if (/[^\n]$/.test(out) && !/^EXIT/.test(st)) lines.pop();
          if (lines.length > shown && window.MeridianPortWin && MeridianPortWin.say) MeridianPortWin.say(port, lines.slice(shown).filter(Boolean).join("\n"));
          shown = Math.max(shown, lines.length);
          if (/^EXIT/.test(st)) { end({ ok: true, out: out + "\n" + st.toLowerCase() }); return; }
          if (Date.now() - t0 > max) { end({ ok: false, out: out + "\nstill starting after " + Math.round(max / 1000) + " s" }); return; }
          setTimeout(step, 2000);
        });
      };
      setTimeout(step, 800);
    });
  });
}
/* after a seat or a setting changed: each port's start.sh is written again (one short job per port, when Termux is free),
   so Core wakes it with what the owner set now */
let fwSyncT = 0;
function fwSyncSoon() {
  clearTimeout(fwSyncT);
  fwSyncT = setTimeout(function () {
    if (!termuxFree()) { fwSyncSoon(); return; }
    const f = fixerModel(), jobs = [];
    try {
      jobs.push(f && !f.missing ? startFile(MAIN_PORT, meshScript(f, { kill: killPort(MAIN_PORT) })) : 'rm -f "$HOME/.meridian/ports/' + MAIN_PORT + '/start.sh"\n');
      ROLE_KEYS.forEach(function (r) { const m = roleModel(r); jobs.push(m ? startFile(ROLES[r].port, roleScript(r, m)) : 'rm -f "$HOME/.meridian/ports/' + ROLES[r].port + '/start.sh"\n'); });
    } catch (e) { return; }
    jobs.reduce(function (c, j) { return c.then(function () { return termuxRun(j + "echo OK", 40); }); }, termuxRun(wakeWrite() + "echo OK", 40));
  }, 2000);
}
let roleBusy = "";
function termuxFree() { return !busy && !roleBusy && !benchBusy && !autoSizing && !(typeof fitUi === "object" && fitUi.busy); }
/* start (or restart with another model or settings) one of them; one Termux job, like loading the main model */
function roleStart(r) {
  const m = roleModel(r);
  if (!m) return Promise.resolve({ ok: true });
  if (roleBusy) return Promise.resolve({ ok: false, msg: "Another model is starting." });
  roleBusy = r; meshFreeRam();
  return quietFirst().then(function () { return startDetached(ROLES[r].port, roleScript(r, m)); }).then(function (res) {
    roleBusy = "";
    const out = String(res.out || ""), p = pipeState();
    if (/READY/.test(out)) {
      const nc = out.match(/NCTX (\d+)/);
      p.up[r] = m.id; p.nctx[r] = nc ? Number(nc[1]) : 0; p.sig[r] = tuneSig(meshTuneFor(m)); p.ran[r] = /BACKEND cpu\+gpu/.test(out) ? "CPU+GPU" : /BACKEND cpu/.test(out) ? "CPU" : "GPU";
      /* its adapters' ids, so a line 2 turn in Chat names its adapter the way a line 1 turn does */
      m.loraIds = null; const li = out.match(/LORA_IDS (\[.*\])/); if (li) { try { const ids = {}; JSON.parse(li[1]).forEach(function (a) { if (a && a.path != null) ids[a.path] = a.id; }); m.loraIds = Object.keys(ids).length ? ids : null; } catch (e) { } }
      p.note = (out.match(/NOTE ([^\n]*)/) || [])[1] || ""; saveX(); brainSync();
      return { ok: true };
    }
    p.up[r] = ""; p.nctx[r] = 0;
    if (/MISSING/.test(out)) { m.missing = true; p.note = m.name + ": the file is not on the phone."; }
    else p.note = m.name + " did not start as " + ROLES[r].title + ". " + (out.split("\n").filter(Boolean).slice(-2).join(" ").slice(0, 200) || res.out || "");
    saveX(); brainSync();
    return { ok: false, msg: p.note };
  });
}
function roleStop(r) {
  const p = pipeState(); if (!p.up[r]) return Promise.resolve(true);
  p.up[r] = ""; p.nctx[r] = 0; saveX(); brainSync();
  return termuxRun(killPort(ROLES[r].port) + "echo STOPPED", 40).then(function (res) { return /STOPPED/.test(String(res.out || "")); });
}
/* after a seat changed in Ports: stop what is no longer picked; the rest starts when it is loaded or when Core starts it
   for a job (the Framework) */
function pipeSync() {
  const p = pipeState();
  let chain = Promise.resolve();
  ROLE_KEYS.forEach(function (r) {
    const m = roleModel(r);
    if (p.up[r] && (!m || p.up[r] !== m.id)) chain = chain.then(function () { return roleStop(r); });
  });
  chain.then(function () { brainSync(); fwSyncSoon(); });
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
/* the Models part of the Tweaks page (phone-page.js): the list, the mesh choices per chat, adding and downloading.
   Which model answers and its llama.cpp settings are on the Tweaks page itself. */
/* 3.0.32 where a model runs and on which llama.cpp, so the owner sees which models prefer which: "GPU · your build" */
function meshRunsOn(m) {
  const tu = meshTuneFor(m), ngl = Number(meshNgl(m, tu)), L = (m.meta && m.meta.layers) || 0;
  const side = tu.backend === "cpu" || ngl === 0 ? "CPU" : tu.backend === "gpu-ffn" ? "GPU+CPU (ffn on CPU)" : tu.backend === "gpu-attn" ? "GPU+CPU (attn on CPU)" : L && ngl < L ? "CPU+GPU" : "GPU";
  const bin = tu.bin === "build" ? "your build" : tu.bin === "package" ? "Termux package" : "";
  const at = X.autotune && X.autotune.last && X.autotune.last[m.id];
  return side + (bin ? " · " + bin : "") + (at && at.tg ? " · " + Number(at.tg).toFixed(1) + " t/s measured" : "");
}
let meshTileOpen = "";   /* 3.0.32 the model whose card is open over the tiles */
function meshListBody() {
  const ms = meshModels().slice().sort(bySize);
  const ch = meshChat(), nOn = ms.filter(modelOn).length;
  let h = '<p class="x-muted" id="xmeshscope">' + esc(!ch ? "Default for new chats" + " (" + (nOn + " on") + ")"
        : ch.meshOn ? ("This chat: its own models (" + nOn + " on)")
        : ("This chat uses the default (" + nOn + " on)")) + '</p>'
    + (ch && ms.length ? '<div class="x-btns"><button type="button" class="x-btn ghost" id="xmeshdef">' + esc("Make this the default for new chats") + '</button>'
        + (ch.meshOn ? '<button type="button" class="x-btn ghost" id="xmeshreset">' + esc("Back to the default") + '</button>' : '') + '</div>' : '');
  if (!ms.length) h += '<p class="x-muted">' + esc('No models yet. Tap "Find models on this phone" below.') + '</p>';
  /* 3.0.32 the models as small tiles, two in a row; a tap opens the model's whole card over them */
  if (ms.length) h += '<div class="x-tiles">' + ms.map(function (m) {
    const i = X.mesh.models.indexOf(m), jb = jobsOf(m), on = X.mesh.loaded === m.id, last = X.autotune && X.autotune.last && X.autotune.last[m.id];
    const q = (String(m.file || "").match(/[-_.](i?q\d[\w]*|f16|bf16)\.gguf$/i) || [])[1] || "";
    return '<button type="button" class="x-tile' + (on ? " on" : "") + (modelOn(m) ? "" : " off") + '" data-xmtile="' + esc(m.id) + '" title="' + esc(m.name) + '">'
      + '<b>' + esc(String(m.name).replace(/[-_.](i?q\d[\w]*|f16|bf16)$/i, "")) + '</b>'
      + '<small>' + paramsOf(m) + 'B' + (q ? " · " + esc(q.toUpperCase()) : "") + (m.bytes ? " · " + (m.bytes / 1073741824).toFixed(1) + " GB" : "") + '</small>'
      + '<span class="x-runs">' + esc(meshRunsOn(m).replace(/ · [\d.]+ t\/s measured$/, "")) + '</span>'
      + '<span class="x-tl2">' + (on ? '<i class="up"></i>running' : modelOn(m) ? "in mesh" : "off") + (last && last.tg ? ' · ' + Number(last.tg).toFixed(1) + ' t/s' : '') + '</span>'
      + '<span class="x-tj">' + jb.map(function (j) { return esc(jobName(j)); }).join(" · ") + '</span></button>';
  }).join("") + '</div>';
  const openTile = ms.filter(function (m) { return m.id === meshTileOpen; })[0];
  (openTile ? [openTile] : []).forEach(function (m) {
    const i = X.mesh.models.indexOf(m), tu = meshTuneFor(m), jb = jobsOf(m), pb = paramsOf(m);
    const sel = function (k, opts) { return '<select class="field" data-xmt="' + i + '|' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(tu[k]) === String(o[0]) ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select>'; };
    const hb = function (k) { return ' <button type="button" class="x-help" data-xhelp="' + k + '|' + i + '" aria-label="' + esc("Help") + '">?</button>'; };
    const num = function (k, lab, ph, mode) { return '<label class="x-muted"><span class="x-tl">' + lab + hb(k) + '</span><input class="field" data-xmt="' + i + '|' + k + '" inputmode="' + (mode || "numeric") + '" autocapitalize="off" value="' + esc(String(tu[k])) + '" placeholder="' + (ph || "") + '"></label>'; };
    h += '<div class="x-tilesheet" role="dialog" aria-label="' + esc(m.name) + '"><div class="x-card' + (X.mesh.loaded === m.id ? " on" : "") + '"><button type="button" class="x-tileback" data-xmtileclose="1" aria-label="' + esc("Back to the models") + '">‹ ' + esc("Models") + '</button><div class="x-cardh"><b>' + esc(m.name) + '</b><label class="x-muted">' + esc("In mesh") + ' <input type="checkbox" data-xmon="' + i + '"' + (modelOn(m) ? " checked" : "") + '></label></div>'
      + '<p class="x-runs" data-runs="' + esc(m.id) + '">' + esc(meshRunsOn(m)) + '</p>'
      /* 3.0.32 the model at a glance: how it is set, what it measured, its Index */
      + (function () {
        const at = X.autotune && X.autotune.last && X.autotune.last[m.id], ix = X.lab && X.lab.index && X.lab.index[m.name], br = (m.benchRuns || [])[0];
        const cell = function (k, v) { return '<div><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>'; };
        return '<div class="x-glance">' + cell("Context", (tu.ctx >= 1024 ? Math.round(tu.ctx / 1024) + "K" : tu.ctx) + " · KV " + tu.ctk)
          + cell("Threads", tu.threads + (tu.cores ? " · cores " + tu.cores : ""))
          + cell("Writing", at && at.tg ? Number(at.tg).toFixed(1) + " t/s" : br && br.tg ? benchFmt(br.tg) + " t/s" : "not measured")
          + cell("Reading", at && at.pp ? Math.round(at.pp) + " t/s" : br && br.pp ? benchFmt(br.pp) + " t/s" : "not measured")
          + cell("Meridian Index", ix ? ix.bare + " → " + ix.meridian : "not run")
          + cell("Placement", meshSplit(m, tu).text.replace(/^All (\d+) layers on the GPU$/, "all $1 layers on GPU")) + '</div>'
          + '<div class="x-btns"><button type="button" class="x-btn" data-xmtune="' + esc(m.id) + '">' + esc("Auto-tweak this model") + '</button></div>';
      })()
      + '<p class="x-muted">' + pb + 'B' + (m.paramSrc ? ' <small style="opacity:.7">(' + esc(srcName(m.paramSrc)) + ')</small>' : (!m.meta && !m.missing && !m.paramsManual ? ' <small style="opacity:.7">(' + esc("reading size…") + ')</small>' : '')) + (m.bytes ? " · " + (m.bytes / 1073741824).toFixed(1) + " GB" : "") + (X.mesh.loaded === m.id ? " · " + esc("loaded on ") + (m.ran || "GPU") + (m.nctx ? " · context " + m.nctx : "") : "") + (m.missing ? ' · <b style="color:#ff8a6a">' + esc("file not found") + '</b>' : "") + '<br><small style="word-break:break-all">' + esc(meshPath(m.file)) + (m.mmproj ? " + " + esc(meshPath(m.mmproj)) : "") + '</small></p>'
      + '<p class="x-muted" style="margin:6px 0 2px">' + esc("Answers") + '</p><div class="x-chips">' + [1, 2, 3, 4].map(function (j) { const on = jb.indexOf(j) >= 0; return '<button type="button" class="x-chip ' + (on ? "p" : "f") + '" data-xmjob="' + i + '|' + j + '" title="' + esc(jobHint(j)) + '">' + (on ? "✓ " : "") + esc(jobName(j)) + '</button>'; }).join("") + '</div>'
      + '<details class="x-mset"><summary>' + esc("Name and size") + '</summary>'
      + '<label class="x-muted">' + esc("Name") + '<input class="field" data-xmt="' + i + '|name" value="' + esc(m.name) + '"></label>'
      + '<label class="x-muted">' + esc("Size (billions)") + '<input class="field" data-xmt="' + i + '|params" inputmode="decimal" value="' + pb + '"></label>'
      + (m.note ? '<p class="x-muted">' + esc(m.note) + '</p>' : "")
      + '</details>'
      + benchCard(m)
      + '<div class="x-btns"><button type="button" class="x-btn ghost" data-xmload="' + i + '">' + esc("Load now") + '</button><button type="button" class="x-btn ghost" data-xmbench="' + i + '">' + esc("Speed test") + '</button><button type="button" class="x-btn ghost" data-xmdel="' + i + '">' + esc("Remove") + '</button></div>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" data-xmxfer="' + i + '|mv">' + esc("Move to…") + '</button><button type="button" class="x-btn ghost" data-xmxfer="' + i + '|cp">' + esc("Copy to…") + '</button></div>'
      + xferRow(m, i) + '</div></div>';
  });
  const sc = X.mesh.scan || {};
  h += '<p class="x-sec2">' + esc("Add a model") + '</p><div class="x-btns x-findrow"><button type="button" class="x-btn" id="xmscan"' + (sc.busy ? " disabled" : "") + '>' + esc(sc.busy && !sc.folder ? "Looking…" : "Find models on this phone") + '</button></div>'
    + '<p class="x-muted">' + esc("Looks in Termux ~/models first, then Download, Documents and the rest of the phone.") + '</p>'
    + '<div class="x-pathrow"><input class="field" id="xmlook" placeholder="' + esc("any folder: /sdcard/… or ~/…") + '" autocapitalize="off" value="' + esc(sc.folder || "") + '"><button type="button" class="x-btn ghost" id="xmlookgo"' + (sc.busy ? " disabled" : "") + '>' + esc(sc.busy && sc.folder ? "Looking…" : "Look here") + '</button></div>';
  if (sc.msg) h += '<p class="x-muted">' + esc(sc.msg) + '</p>';
  (sc.list || []).forEach(function (f, k) {
    const inList = meshModels().some(function (m) { return meshPath(m.file) === f.path; }), mm = /mmproj/i.test(f.path);
    h += '<div class="x-memrow"><span><b>' + esc(f.path.replace(/^.*\//, "")) + '</b><small style="word-break:break-all">' + (f.bytes / 1073741824).toFixed(2) + ' GB · ' + esc(f.path.replace(/\/[^\/]*$/, "")) + '</small></span><span class="x-mini">' + (inList ? esc("added") : mm ? esc("image projector") : '<button type="button" data-xmaddscan="' + k + '">' + esc("Add") + '</button>') + '</span></div>';
  });
  h += '<details class="x-mset"><summary>' + esc("Add one file by its path") + '</summary><input class="field" id="xmfile" placeholder="' + esc("~/models/model.gguf or /sdcard/…/model.gguf") + '" autocapitalize="off">'
    + '<div class="x-btns"><button type="button" class="x-btn ghost" id="xmadd">' + esc("Add this file") + '</button></div>'
    + '<label class="x-muted">' + esc("Default models folder (used for file names without a path)") + '</label><input class="field" id="xmeshdir" value="' + esc(X.mesh.dir) + '"></details>'
    + hfBody();
  return h;
}

/* ---------- how Chat answers: chosen by you on the Phone page (phone-page.js), nothing loads before ---------- */
let pickSend = false;   /* Send was pressed with no model: the message goes out once a model is picked */
/* Settings (the gear top right): the family part (look, feel), the same in all five apps */
/* 2.6.58: Models and Data are back under the family part (45ce482 had dropped them, and with them Import from Meridian
   Family and Delete all chats, which lived nowhere else). The models themselves are still chosen on the Phone page. */
function settingsBody() {
  return '<div class="x-card">' + MfxFamily.html() + '</div>'
    + '<p class="x-sec2">Models</p>'
    + '<div class="x-card"><div class="x-cardh"><b>Local models</b><span>' + meshModels().length + ' in the list</span></div><p class="x-muted">Load models from this phone, more than one at a time, each with its own settings. The model that answers is picked on the Phone page.</p>'
    + '<div class="x-btns"><button type="button" class="x-btn" data-xgo="mesh">Local models</button><button type="button" class="x-btn ghost" data-xgo="online">Online (BYOK)</button><button type="button" class="x-btn ghost" data-xgo="fit">Fit check</button></div></div>'
    + '<p class="x-sec2">Data</p><div class="x-btns">' + (window.MeridianImport ? '<button type="button" class="x-btn ghost" id="ximport">Import from Meridian Family</button>' : '') + '<button type="button" class="x-btn ghost" id="xwipe">Delete all chats</button></div>';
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
  if (c === "online" && ONLINE_OFF) { toast(ONLINE_OFF); return; }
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
    sizeLabel: String(meta["general.size_label"] || ""), ffn: Number(g("feed_forward_length")) || 0, experts: Number(g("expert_count")) || 0, expertsUsed: Number(g("expert_used_count")) || 0, expFfn: Number(g("expert_feed_forward_length")) || 0,
    vocab: Number(meta["tokenizer.ggml.tokens#n"]) || 0, fname: String(meta["general.name"] || ""),
    /* 3.0.00 (v 2): hybrid models keep a KV cache only on every Nth layer and a fixed recurrent state on the rest;
       nextn = the MTP head (multi-token prediction) the file carries, 0 = none */
    v: 2, fullAttn: Number(g("full_attention_interval")) || 0, nextn: Number(g("nextn_predict_layers")) || 0,
    ssmConv: Number(g("ssm.conv_kernel")) || 0, ssmState: Number(g("ssm.state_size")) || 0, ssmGroups: Number(g("ssm.group_count")) || 0,
    ssmInner: Number(g("ssm.inner_size")) || 0, ssmRank: Number(g("ssm.time_step_rank")) || 0 };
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
/* 3.0.00 layers that keep a KV cache: a hybrid model (full attention on every Nth layer, a recurrent state on the rest) only
   those; 2.x counted every layer, about 4x too much for such a model with N = 4 */
function kvLayers(meta) { return meta.fullAttn > 1 ? Math.ceil(meta.layers / meta.fullAttn) : meta.layers; }
/* the fixed recurrent state of the other layers (f32): the delta-rule state plus the short convolution's state */
function recurrentBytes(meta) {
  if (!(meta && meta.fullAttn > 1 && meta.ssmInner && meta.ssmState)) return 0;
  const n = meta.layers - kvLayers(meta), conv = Math.max(0, (meta.ssmConv || 4) - 1) * (meta.ssmInner + 2 * (meta.ssmGroups || 1) * meta.ssmState);
  return n * (meta.ssmInner * meta.ssmState + conv) * 4;
}
function fitEstimate(m, ctx, ctk) {
  const meta = m.meta, pb = paramsOf(m), w = m.bytes || pb * 0.62e9, kb = KVB[ctk] || 2;
  let perTok;
  if (meta && meta.layers && meta.nKv && meta.kDim) perTok = kvLayers(meta) * meta.nKv * (meta.kDim + meta.vDim);
  else { const L = pb <= 1 ? 28 : pb <= 2.5 ? 28 : pb <= 5 ? 36 : pb <= 10 ? 40 : pb <= 35 ? 64 : 80; perTok = L * 8 * 128 * 2; }
  const kv = perTok * ctx * kb, rec = recurrentBytes(meta);
  const work = 300e6 + ctx * ((meta && meta.nEmb) || 3072) * 4 * 2;
  /* speculative decoding: the MTP head's own KV layer and buffer, or a draft model (its file and its KV) */
  const tu = meshTuneFor(m), sp = advOk(tu, "spec") ? tu.adv.spec : "auto";
  let extra = 0;
  if (sp !== "off" && sp !== "ngram") {
    if ((m.mtp > 0 || (meta && meta.nextn > 0)) && sp !== "draft") extra = (meta && meta.nKv ? meta.nKv * (meta.kDim + meta.vDim) : 2048) * ctx * kb + 64e6;
    else { const d = sp === "draft" ? draftFor(m, tu) : null; if (d) { const dm = d.meta; extra = (d.bytes || 0.53e9) + (dm && dm.layers && dm.nKv ? kvLayers(dm) * dm.nKv * (dm.kDim + dm.vDim) : 6 * 2 * 512) * ctx * kb + 64e6; } }
  }
  /* 3.0.00 a mixture-of-experts model bigger than free RAM can still run: llama.cpp maps the file (mmap), so only what a
     token touches has to be in RAM and the rest stays in storage until the router picks it (Magnitude's "expert streaming",
     design/icn/performance-estimation.md). Resident then: the shared weights plus a working set of experts (4x the active
     ones). Not with mmap off or mlock on (the whole file is read into RAM then). */
  let stream = 0;
  const mm = advOk(tu, "mmap") ? tu.adv.mmap : "", ml = advOk(tu, "mlock") ? tu.adv.mlock : "";
  if (meta && meta.experts > 1 && meta.expertsUsed > 0 && mm !== "off" && mm !== "0" && !(ml === "on" || ml === "1") && window.MeridianSpeed) {
    const per = MeridianSpeed.bytesPerToken(m), sh = 1 - meta.expertsUsed / meta.experts;   /* per = shared + active experts */
    const expertsAll = sh > 0 ? (w - per) / sh : 0, shared = Math.max(0, w - expertsAll);
    stream = shared + Math.min(expertsAll, expertsAll * 4 * meta.expertsUsed / meta.experts) + kv + rec + work + extra;
  }
  return { need: w + kv + rec + work + extra, stream: stream, kv: kv, rec: rec, spec: extra, exact: !!(meta && meta.layers) };
}
function fitBackendName(m) { const tu = meshTuneFor(m), b = tu.backend; return b === "cpu" ? "CPU" : b === "auto" ? "Vulkan, CPU if it fails" : b === "hybrid" || b === "gpu-ffn" || b === "gpu-attn" ? meshSplit(m, tu).text : "Vulkan"; }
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
function benchCfg(r) { return [r.mode === "hybrid" ? "CPU+GPU" : r.mode === "cpu" ? "CPU" : (r.backend || "?"), (r.ngl === "" ? "" : r.ngl + " GPU layers"), (r.threads ? r.threads + " threads" : ""), (r.cores ? "cores " + r.cores : "all cores"), (r.fa ? "FA on" : "")].filter(Boolean).join(" · "); }
function benchCard(m) {
  const runs = m.benchRuns || [];
  if (!runs.length && !m.bench && !m.benchErr) return "";
  let h = '<div class="x-bench"><div class="x-benchh"><b>' + esc("Speed test") + '</b></div>';
  if (m.benchErr) h += '<p class="x-bencherr">' + esc(m.benchErr) + '</p>';
  if (runs.length) {
    const r = runs[0]; let best = 0; runs.forEach(function (x, k) { if (x.tg > runs[best].tg) best = k; });
    const tps = esc("tokens/s");
    h += '<div class="x-benchnums"><div><span>' + esc("Prompt") + '</span><b>' + benchFmt(r.pp) + '</b><small>' + tps + '</small></div><div><span>' + esc("Generation") + '</span><b>' + benchFmt(r.tg) + '</b><small>' + tps + '</small></div></div>'
      + '<p class="x-benchcfg">' + esc(benchCfg(r)) + (best === 0 && runs.length > 1 ? ' · <b>' + esc("best so far") + '</b>' : '') + '</p>';
    if (runs.length > 1) h += '<div class="x-benchhist"><span>' + esc("Earlier runs") + '</span>' + runs.slice(1).map(function (x, k) { return '<div' + (best === k + 1 ? ' class="best"' : '') + '><b>' + benchFmt(x.pp) + ' / ' + benchFmt(x.tg) + '</b><small>' + esc(benchCfg(x)) + (best === k + 1 ? ' · ' + esc("best") : '') + '</small></div>'; }).join("") + '</div>';
  }
  const raw = runs.length ? runs[0].raw : m.bench;
  if (raw) h += '<details class="x-benchrawd"><summary>' + esc("Raw output") + '</summary><pre class="x-benchraw">' + esc(raw) + '</pre></details>';
  return h + '</div>';
}
/* ---- speed test run: one at a time (llama-bench needs the whole phone, so every llama-server stops first, the reader
   too). tu: the settings to test with, role "reader" when the reader's own settings are tested. Resolves when stored. */
let benchBusy = "";
function benchRun(m, tu, role) {
  if (benchBusy) return Promise.resolve(false);
  tu = tu || meshTuneFor(m); benchBusy = m.id;
  X.mesh.loaded = ""; rolesDown(); saveX();
  const side = tu.backend === "cpu" ? "CPU" : tu.backend === "hybrid" ? "CPU+GPU" : "GPU", bin = tu.bin === "build" ? "your build" : tu.bin === "package" ? "Termux's package" : "";
  const lv = window.MeridianLive;
  if (lv) { lv.open({ title: "Speed test", model: m.name }); lv.test({ label: (role === "reader" ? "Reader · " : "") + "llama-bench pp128 / tg32 · " + tu.threads + " threads", side: side, bin: bin, n: 1, tot: 1 }); }
  return (lv ? lv.run(wakeWrite() + benchScript(m, tu), { max: 450 }) : termuxRun(wakeWrite() + benchScript(m, tu), 900)).then(function (r) {
    benchBusy = "";
    const o = String(r.out || "");
    const raw = o.split("\n").filter(function (l) { return l.trim() && !/^CFG /.test(l); }).join("\n").slice(-1500);
    m.benchErr = ""; m.bench = "";
    if (r.stopped) m.benchErr = "Stopped.";
    else if (r.crashed) { m.benchErr = "The model crashed: " + String(r.crashed).slice(0, 160); m.bench = raw; }
    else if (/MISSING/.test(o)) m.benchErr = "Model file not found.";
    else if (/NOBENCH/.test(o)) m.benchErr = "llama-bench is not installed. In Termux: pkg install llama-cpp";
    else {
      const p = benchParse(o);
      if (p.pp || p.tg) { p.cores = tu.cores; p.mode = tu.backend; p.fa = tu.fa === "on"; p.at = Date.now(); p.raw = raw; if (role) p.role = role; m.benchRuns = [p].concat(m.benchRuns || []).slice(0, 5); }
      else { m.benchErr = "The test did not finish. See the raw output." + (/NOTE ([^\n]*)/.test(o) ? " " + o.match(/NOTE ([^\n]*)/)[1] : ""); m.bench = raw || "(no output)"; }
    }
    if (lv) { const b0 = (m.benchRuns || [])[0]; if (b0 && b0.at > Date.now() - 5000) lv.result({ label: "llama-bench pp128 / tg32", side: side, bin: bin, pp: b0.pp || 0, tg: b0.tg || 0 }); lv.done(m.benchErr || (b0 ? "Writing " + benchFmt(b0.tg) + " tok/s · reading " + benchFmt(b0.pp) + " tok/s" : "")); }
    saveX(); return true;
  });
}
/* the last run of one model, for one role (reader runs are marked; any other run counts for the model that answers) */
function benchLast(m, role) {
  const runs = (m && m.benchRuns) || [];
  return runs.find(function (r) { return role === "reader" ? r.role === "reader" : r.role !== "reader"; }) || null;
}
/* one line: writing and reading speed, then the settings it ran with */
function benchLine(r) { return r ? "Writing " + benchFmt(r.tg) + " tok/s · reading " + benchFmt(r.pp) + " tok/s · " + benchCfg(r) : ""; }
/* ---- "?" help windows ---- */
/* 2.5.0: one group per kernel policy, exactly as related_cpus says (MClock, the reader every screen uses); never merged by
   clock and never named by guess. */
function coreGroups() {
  return (readPhone().clusters || []).filter(function (c) { return c.ids && c.ids.length; }).map(function (c) {
    const a = c.ids[0], b = c.ids[c.ids.length - 1];
    return { from: a, to: b, n: c.ids.length, max: c.hw, range: a === b ? String(a) : a + "-" + b, };
  });
}
function coreLayoutHtml() {
  const g = coreGroups();
  if (!g.length) return '<p class="x-muted">' + esc("Could not read this phone's cores here. In Termux run:") + ' <code>cat /sys/devices/system/cpu/cpu*/cpufreq/cpuinfo_max_freq</code> ' + esc("(one line per core, cpu0 first).") + '</p>';
  const fast = g.slice().sort(function (a, b) { return b.max - a.max; }), top = fast.filter(function (x) { return x.n > 1; })[0] || fast[0], two = fast.slice(0, 2).sort(function (a, b) { return a.from - b.from; });
  const pair = two.length === 2 && two[0].to + 1 === two[1].from ? { range: two[0].from + "-" + two[1].to, n: two[0].n + two[1].n } : null;
  const cores = function (n) { return n + (n === 1 ? " core" : " cores"); };
  return '<p class="x-hsub">' + esc("This phone") + '</p><div class="x-hcores">' + g.map(function (x) { return '<div><b>' + x.range + '</b><span>' + esc(cores(x.n) + " · up to ") + (x.max / 1000).toFixed(2) + ' GHz</span></div>'; }).join("") + '</div>'
    + '<p class="x-muted">' + esc("Examples for this phone:") + ' <code>' + top.range + '</code> ' + esc("with threads") + ' <code>' + top.n + '</code>' + (pair ? ', ' + esc("or") + ' <code>' + pair.range + '</code> ' + esc("with threads") + ' <code>' + pair.n + '</code>' : '') + '.</p>';
}
/* each entry: English and Croatian [title, text]; cores: add this phone's core layout; layers: add the model's layer count */
const HELP = {
  backend: { en: ["Backend", '<p><b>GPU</b>: all layers on the GPU (Vulkan). Usually fastest for small models.</p><p><b>CPU only</b>: no GPU (-ngl 0). Safe when Vulkan crashes.</p><p><b>CPU + GPU</b>: whole layers split. The last N layers (your <b>GPU layers</b>) run on the GPU, the first ones on the CPU. The card says how many of the model&#39;s layers go where.</p><p><b>GPU + CPU (feed-forward on CPU)</b>: every layer runs on the GPU, but each layer&#39;s feed-forward weights (most of the file) stay on the CPU (<code>-ot ffn_=CPU</code>). The GPU does attention, the part that grows with a long chat.</p><p><b>GPU + CPU (attention on CPU)</b>: the reverse (<code>-ot attn_=CPU</code>): feed-forward on the GPU, attention on the CPU. Try both with Speed test: which wins depends on the model and the phone.</p><p><b>Auto</b>: tries GPU, falls back to CPU if it fails. For beginners.</p>'] },
  threads: { cores: true, en: ["Threads (-t)", '<p>How many CPU threads llama uses. Type one number, e.g. <code>3</code>.</p><p>Rule: use the same number as the cores you pin in <b>CPU cores</b> (6-8 is 3 cores → <code>3</code>). More threads than cores is slower.</p>'] },
  cores: { cores: true, en: ["CPU cores (taskset -c)", '<p>Which cores llama may run on. Empty = all cores.</p><p>Write a range or a list: <code>6-8</code>, <code>4-7</code>, <code>2,3,6</code>. Core numbers start at 0.</p><p>Pin to the fast cores and set <b>Threads</b> to how many you picked. Slow (efficiency) cores pull the speed down.</p><p class="x-muted">Uses <code>taskset</code> (pkg install util-linux). Not every phone is the same: the list below is read from this phone.</p>'] },
  ngl: { layers: true, en: ["GPU layers (-ngl)", '<p>How many model layers go to the GPU.</p><p><b>GPU</b>: leave 99 (all). <b>CPU only</b>: ignored (0). <b>CPU + GPU</b>: type a part, e.g. <code>14</code> of 28. Empty or 99 there = half.</p><p>More layers on the GPU = less CPU work but more GPU memory. If loading fails, lower it.</p>'] },
  ctx: { en: ["Context (-c)", '<p>How many tokens the model keeps in mind (your messages + its answers). E.g. <code>4096</code>, <code>8192</code>.</p><p>Bigger needs more RAM. The Memory check page shows what fits.</p>'] },
  b: { en: ["Batch (-b)", '<p>Tokens read per step when the prompt is processed. Empty = llama default (2048). Smaller, e.g. <code>512</code>, saves RAM.</p>'] },
  ub: { en: ["Micro batch (-ub)", '<p>Physical batch size, must be ≤ Batch. Empty = default (512). Try <code>256</code> or <code>128</code> if the GPU runs out of memory.</p>'] },
  n: { en: ["Max reply (-n)", '<p>Longest answer in tokens. Empty = no limit. E.g. <code>512</code> keeps replies short.</p>'] },
  fa: { en: ["Flash attention (-fa)", '<p>Faster attention, less memory. <b>Auto</b> lets llama decide. Needed for q8_0/q4_0 KV cache. Turn <b>Off</b> if the model fails to load on the GPU.</p><p>On an Xclipse GPU (Galaxy S26 and its family) it starts <b>Off</b> unless you choose: measured on the S26, with 4K tokens in the chat it read the prompt about ten times slower with it on, for about a quarter more generation speed.</p>'] },
  ctk: { en: ["KV cache (-ctk/-ctv)", '<p>How the context memory is stored. <b>f16</b> is default. <b>q8_0</b> halves it, <b>q4_0</b> quarters it, with a small quality loss. Q8/Q4 usually need flash attention on.</p>'] },
  extra: { en: ["Extra flags", '<p>Any other llama-server flags, typed as in Termux, e.g. <code>--temp 0.6 --top-k 20</code>.</p><p>For core pinning use the <b>CPU cores</b> field, not here.</p>'] }
};
function showHelp(key, i) {
  const h = HELP[key]; if (!h) return;
  const d = h[uiLang()] || h.en;
  const m = X.mesh.models[Number(i)], tu = m ? meshTuneFor(m) : null;
  let body = d[1];
  if (h.cores) body += coreLayoutHtml();
  if (h.layers && m) body += '<p class="x-muted">' + esc((m.meta && m.meta.layers ? m.name + (" has " + m.meta.layers + " layers.") : "Layer count unknown: run Memory check on this model to read it.") + (tu && tu.backend === "hybrid" ? " CPU + GPU will use " + meshNgl(m, tu) + "." : "")) + '</p>';
  if (tu && (key === "cores" || key === "threads")) body += '<p class="x-muted">' + esc(("Now: threads " + tu.threads + ", cores " + (tu.cores || "all") + ".")) + '</p>';
  closeHelp();
  const w = document.createElement("div"); w.id = "xhelp";
  w.innerHTML = '<div class="x-hdim"></div><div class="x-hpop" role="dialog"><div class="x-hhead"><b>' + esc(d[0]) + '</b><button type="button" class="x-ib sm" id="xhclose" aria-label="' + esc("Close") + '">✕</button></div><div class="x-hbody">' + body + '</div></div>';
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
      const st2 = !avail ? ["", "—"] : e.need <= avail * 0.85 ? ["ok", "Fits"] : e.need <= avail ? ["warn", "Tight"]
        : e.stream && e.stream <= avail * 0.85 ? ["warn", "Runs by streaming experts from storage (" + (e.stream / 1073741824).toFixed(1) + " GB in RAM; slower, most at the start)"] : ["bad", "Too big"];
      const tested = store.find(function (x) { return x.file === meshPath(m.file) && x.ctx === c && x.ctk === ctk && x.ok; });
      const fail = !tested && store.find(function (x) { return x.file === meshPath(m.file) && x.ctx === c && x.ctk === ctk && !x.ok; });
      h += '<div class="x-memrow"><span><b>' + (c / 1024) + 'k context · ' + esc(ctk) + ' cache · ' + esc(tested ? tested.backend : be) + '</b><small>' + (e.need / 1073741824).toFixed(2) + ' GB needed (model ' + ((m.bytes || paramsOf(m) * 0.62e9) / 1073741824).toFixed(1) + (m.bytes ? '' : ' est.') + ' + KV ' + (e.kv / 1073741824).toFixed(2) + (e.rec ? ' + state ' + (e.rec / 1073741824).toFixed(2) : '') + (e.spec ? ' + speculative ' + (e.spec / 1073741824).toFixed(2) : '') + ')' + (e.exact ? (m.meta && !m.meta.v ? " · read the details again for this model type" : "") : " · rough") + ' · ' + st2[1]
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
/* a start script that goes on after the server is up (tests): the ready line, whatever it prints (adapters, speculative,
   context), becomes "carry on". 3.0.00: 2.x matched only the old ready line, so after the adapters came the tests stopped
   at READY and never ran their request. */
function srvThen(sc) { return sc.replace(/echo READY;.*?exit 0;/, "OKSRV=1; break 2;").replace(/echo FAIL; tail -12 \$L; exit 1$/, '[ "$OKSRV" = 1 ] || { echo FAIL; tail -12 $L; exit 1; }'); }
/* 3.0.00 speculative decoding, measured on this phone: the same prompt with it (the chosen method) and without, writing speed
   and how many drafted tokens the model kept. Slower with it: Chat says so with the numbers; the test never turns it off itself (Auto-tweak does, with Undo). */
function specParse(o) {
  const r = {};
  String(o || "").split("\n").forEach(function (l) {
    const q = l.match(/^SPT\|(on|off)\|([\d.]*)\|(\d*)\|(\d*)\|(\S*)/); if (!q) return;
    r[q[1]] = { tps: Math.round((Number(q[2]) || 0) * 10) / 10, dn: Number(q[3]) || 0, da: Number(q[4]) || 0, how: q[5] || "" };
  });
  return r.on && r.off && r.on.tps && r.off.tps ? r : null;
}
function specVerdict(t) {
  if (!t) return "";
  const acc = t.on.dn ? Math.round(100 * t.on.da / t.on.dn) : 0, x = t.off.tps ? t.on.tps / t.off.tps : 0;
  return "With " + (t.on.how || "speculative decoding") + ": " + t.on.tps + " tok/s, without: " + t.off.tps + " tok/s (" + x.toFixed(2) + "x" + (t.on.dn ? ", " + acc + "% of drafted tokens kept" : "") + ")."
    + (x < 0.97 ? " Slower on this phone: Off is recommended (Method, Off)." : x > 1.03 ? " Faster on this phone." : " About the same on this phone.");
}
let specBusy = false;
function specTest(m) {
  if (busy || specBusy || fitUi.busy || benchBusy) { toast("Wait for the current job"); return Promise.resolve(false); }
  specBusy = true; paint();
  const tu = meshTuneFor(m), on = Object.assign({}, m.tune || {}, { spec: advOk(tu, "spec") && tu.adv.spec !== "off" ? tu.adv.spec : "auto", n: "" }), off = Object.assign({}, m.tune || {}, { spec: "off", n: "" });
  const req = 'P="Write a Python function that reads a CSV file of orders with the columns id, customer, amount and date, groups the orders by customer, and returns a list of customers sorted by their total amount. Then explain each step of the function."\n'
    + 'printf \'{"prompt":"%s","n_predict":160,"cache_prompt":false,"temperature":0}\' "$P" > ~/.meridian/spec-req.json\n'
    + 'R=$(curl -s -m 400 http://127.0.0.1:8080/completion -H "Content-Type: application/json" -d @$HOME/.meridian/spec-req.json)\n';
  const line = function (tag) { return 'echo "SPT|' + tag + '|$(echo "$R" | grep -o \'"predicted_per_second":[0-9.]*\' | head -1 | cut -d: -f2)|$(echo "$R" | grep -o \'"draft_n":[0-9]*\' | head -1 | tr -dc 0-9)|$(echo "$R" | grep -o \'"draft_n_accepted":[0-9]*\' | head -1 | tr -dc 0-9)|${SPECT:-off}"\n'; };
  const run = function (t, tag) { return '(\n' + srvThen(meshScript(Object.assign({}, m, { tune: t }), { kill: 'pkill -x llama-server; ' })) + '\n' + req + line(tag) + ')\n'; };
  X.mesh.loaded = ""; rolesDown(); saveX();
  return termuxRun(wakeWrite() + run(on, "on") + run(off, "off") + 'pkill -x llama-server; true', 1800).then(function (r) {
    specBusy = false;
    const t = specParse(r.out);
    m.specTest = t ? Object.assign(t, { at: Date.now() }) : { err: "The test did not finish: " + String(r.out || "").split("\n").filter(Boolean).slice(-2).join(" ").slice(0, 160) };
    saveX(); paint(); return !!t;
  });
}
/* 3.0.00 the thread count that writes fastest and the one that reads the prompt fastest, measured once with llama-bench on
   this phone (writing often peaks at fewer threads than reading); fills Threads (-t) and Prompt threads (-tb) */
function sweepThreads(nCores) { const n = Math.max(1, Number(nCores) || 8); return [1, 2, 3, 4, 6, 8, 10, 12].filter(function (t) { return t <= n; }).join(","); }
function sweepParse(o) {
  const rows = {}; let head = null;
  String(o || "").split("\n").forEach(function (l) {
    if (l.trim().charAt(0) !== "|" || /^\|\s*-/.test(l.trim())) return;
    const c = l.trim().replace(/^\||\|$/g, "").split("|").map(function (x) { return x.trim(); });
    if (c.indexOf("test") >= 0 && c.join(" ").indexOf("t/s") >= 0) { head = c; return; }
    if (!head) return;
    const t = Number(c[head.indexOf("threads")]), test = c[head.indexOf("test")], ts = parseFloat(c[head.indexOf("t/s")]);
    if (!t || !/^(pp|tg)\d+/.test(test || "") || !isFinite(ts)) return;
    const r = rows[t] = rows[t] || { t: t, pp: 0, tg: 0 }; if (/^pp/.test(test)) r.pp = ts; else r.tg = ts;
  });
  const list = Object.keys(rows).map(function (k) { return rows[k]; }).sort(function (a, b) { return a.t - b.t; });
  if (!list.length) return null;
  const best = function (k) { return list.reduce(function (a, b) { return b[k] > a[k] ? b : a; }); };
  return { rows: list, tg: best("tg").t, pp: best("pp").t };
}
let sweepBusy = false;
function sweepRun(m) {
  if (busy || sweepBusy || benchBusy || specBusy) { toast("Wait for the current job"); return Promise.resolve(false); }
  const tu = meshTuneFor(m), ngl = meshNgl(m, tu), ts = sweepThreads((readPhone().cores || []).length);
  sweepBusy = true; X.mesh.loaded = ""; rolesDown(); saveX(); paint();
  const sc = 'F=' + sq(meshPath(m.file)) + '\n[ -f "$F" ] || { echo "MISSING $F"; exit 3; }\n' + llamaEnv(tu)
    + 'command -v llama-bench >/dev/null 2>&1 || { echo "NOBENCH"; exit 4; }\npkill -x llama-server; sleep 1\n'
    + 'timeout 900 llama-bench -m "$F" -ngl ' + ngl + ' -t ' + ts + ' -p 64 -n 32 -r 1' + (tu.fa === "on" ? " -fa 1" : "") + ' 2>&1 | grep "|"; true';
  return termuxRun(wakeWrite() + sc, 2000).then(function (r) {
    sweepBusy = false;
    const o = String(r.out || ""), s = sweepParse(o);
    if (/NOBENCH/.test(o)) m.sweep = { err: "llama-bench is not installed. In Termux: pkg install llama-cpp" };
    else if (/MISSING/.test(o)) m.sweep = { err: "Model file not found." };
    else if (!s) m.sweep = { err: "The sweep did not finish." };
    else {
      m.sweep = Object.assign(s, { at: Date.now() });
      mSet(X.mesh.models.indexOf(m), "threads", String(s.tg));
      mSet(X.mesh.models.indexOf(m), "tb", String(s.pp));
    }
    saveX(); paint(); return !!s;
  });
}
function fitTest(m, ctx, ctk) {
  if (busy || fitUi.busy) { toast("Wait for the current job"); return; }
  const i = X.mesh.models.indexOf(m);
  fitUi.busy = i + "|" + ctx; fitUi.msg = "Testing " + m.name + " at " + (ctx / 1024) + "k (" + ctk + ")…"; paint();
  const tune = Object.assign({}, m.tune || {}, { ctx: ctx, ctk: ctk, n: "" });
  const mm = Object.assign({}, m, { tune: tune });
  const lines = Math.max(16, Math.floor((ctx - 160) / 10.2));
  const script = srvThen(meshScript(mm, { kill: 'pkill -x llama-server; ' }))
    + '\n' + 'curl -s -m 2 http://127.0.0.1:8080/health | grep -q ok || { echo "TESTFAIL server did not start"; tail -8 $L; exit 1; }\n'
    + 'P=$(yes "The quick brown fox jumps over the lazy dog near the river bank" | head -n ' + lines + ' | tr "\\n" " ")\n'
    + 'printf \'{"prompt":"%s","n_predict":16,"cache_prompt":false}\' "$P" > ~/.meridian/fit-req.json\n'
    + 'R=$(curl -s -m 600 http://127.0.0.1:8080/completion -H "Content-Type: application/json" -d @$HOME/.meridian/fit-req.json)\n'
    + 'PID=$(pgrep -x llama-server | head -n 1); HWM=$(grep VmHWM /proc/$PID/status 2>/dev/null | tr -dc 0-9)\n'
    + 'BK=CPU; grep -qiE "offloaded [1-9][0-9]*/" $L && { grep -qi opencl $L && BK=OpenCL || BK=Vulkan; }\n'
    + 'echo "TEST|$(echo "$R" | grep -o \'"prompt_n":[0-9]*\' | head -1 | tr -dc 0-9)|$(echo "$R" | grep -o \'"predicted_per_second":[0-9.]*\' | head -1 | cut -d: -f2)|$(echo "$R" | grep -o \'"prompt_per_second":[0-9.]*\' | head -1 | cut -d: -f2)|${HWM:-0}|$BK|$(getprop ro.product.model)"\n'
    + 'echo "$R" | grep -o \'"error"[^}]*\' | head -1\n';
  X.mesh.loaded = ""; rolesDown(); saveX();   /* the test stops every llama-server, the helper and judge too */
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
  if (!X.choice) { pickSend = true; xsheet = "phone"; paint(); toast("Choose a model first"); return; }
  if (X.choice === "local" && !meshUsable().length) { toast("Add a model first (Local models)."); xsheet = "mesh"; paint(); return; }
  if (listening) stopVoice();
  if (!view.id || !chats.some(function (x) { return x.id === view.id; })) {
    const c0 = { id: uid(), title: "New chat", updated: Date.now(), messages: [], seat: cfg.activeSeat, project: X.activeProject || "" };
    chats.unshift(c0); view = { name: "room", id: c0.id };
  }
  const c = curChat(); if (!c) return;
  const text = (draft || "").trim();
  if (!text && !pendingAtt.length) return;
  if (!meFromRun) { meChain = 0; meTainted = false; } meFromRun = false;
  curRole = turnRole(text);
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
  draft = ""; busy = true; userStop = false; turnRoute = null;
  const shownLabel = xShown; xShown = null;
  const forceModel = xForceModel; xForceModel = false;
  /* 3.0.00: the previous answer's route was not corrected before this message: it counts as half a confirmation.
     A knowledge answer the owner moved on from was enough (1); the same question asked again was not (0). */
  if (window.ChatMind) { for (let j = c.messages.length - 1; j >= 0; j--) { const pm = c.messages[j]; if (pm.role !== "assistant") continue; if (pm.route && !pm.route.settled) { ChatMind.settled(pm.route); pm.route.settled = true; }
    if (pm.kanswer && !pm.kanswerDone) { const q = c.messages[j - 1]; ChatMind.knowledgeResult(pm.kanswer, q && ChatMind.sameQuestion(q.content, text) ? 0 : 1); pm.kanswerDone = true; }
    break; } }
  c.messages.push({ role: "user", content: text || "(see attachments)", shown: shownLabel || text, tool: !!shownLabel, ts: Date.now(), att: att.map(function (a) { return { name: a.name, size: a.size, kind: a.kind, count: a.count, thumb: a.thumb }; }) });
  if (c.messages.length === 1 && !c.named) c.title = (text || att.map(function (a) { return a.name; }).join(", ")).slice(0, 40);
  c.updated = Date.now(); saveChats(chats); paint();
  if (blocked) {
    live = null; c.messages.push({ role: "assistant", content: blocked, ts: Date.now(), seat: seatName(cfg.activeSeat) });
    c.updated = Date.now(); saveChats(chats); busy = false; turnPayload = null; paint(); return;
  }
  /* 3.0.00 the Concierge: a question this phone already has a tested answer for is answered from Core's knowledge and no
     model loads (cognitive.js decides and learns when that is enough; "Ask a model" under the answer overrides it) */
  const ka = !shownLabel && !forceModel && !att.length && !projFiles.length && window.ChatMind && ChatMind.answerFromKnowledge ? ChatMind.answerFromKnowledge(text) : null;
  if (ka) {
    live = null; c.messages.push({ role: "assistant", content: ka.text, ts: Date.now(), seat: "Concierge · no model", route: ka.route, mind: ka.used, kanswer: ka.key });
    c.updated = Date.now(); saveChats(chats); busy = false; turnPayload = null; paint(); return;
  }
  /* Model-independent path: no model selected means never block behind the model picker. Use a card-only response,
     and make clear when attached files/images cannot be interpreted without inference. Online BYOK is not activated implicitly. */
  if (!X.choice && !forceModel && !shownLabel) {
    const why = att.length || projFiles.length ? "No model is selected. Meridian can still use its knowledge cards, but attached files/images cannot be interpreted without a model." : "No model is selected; Meridian is continuing in model-free mode.";
    const cardOnly = rescueCard(text, why);
    live = null; c.messages.push({ role: "assistant", content: cardOnly, ts: Date.now(), seat: "Knowledge · model-free" });
    c.updated = Date.now(); saveChats(chats); busy = false; turnPayload = null; paint(); return;
  }
  let queue = seatsForTurn();
  let meshPick = null, startFail = [], rescueNote = "";
  if (X.mesh && X.mesh.on && !shownLabel) meshPick = meshRoute(text, images.length > 0, texts.length > 0, 0);
  else if (X.mesh && X.mesh.on) { const lm = meshModels().find(function (m) { return m.id === X.mesh.loaded; }); if (lm) meshPick = { m: lm, why: "same model", need: 0 }; else meshPick = meshRoute(text, false, false, 0); }
  meshTurnLevel = meshPick ? (meshPick.need || meshLevel(meshPick.m)) : 0;
  /* line 2 for a hard turn (line2For): started when it is not up yet, else the turn stays on line 1 */
  turnLine2 = null; turnLine1 = null;
  if (meshPick && !shownLabel) {
    const l2 = line2For(meshPick, text, images.length > 0, texts.length > 0);
    if (l2) {
      let up = pipeState().up.helper === l2.id;
      if (!up) { live = { id: "", text: "", status: "Starting line 2 (" + l2.name + ") for this harder question…", seat: l2.name }; turnStart = turnStart || Date.now(); paint(); const rs = await roleStart("helper"); up = !!(rs && rs.ok) && pipeState().up.helper === l2.id; if (!up) toast("Line 2 did not start, line 1 answers: " + String((rs && rs.msg) || "").slice(0, 100)); }
      if (up) { turnLine1 = meshPick; turnLine2 = l2; meshPick = { m: l2, why: "line 2 · " + (paramsOf(l2) > paramsOf(turnLine1.m) ? (jobName(meshNeed(text, false, texts.length > 0)) || "harder").toLowerCase() : "quick"), need: meshNeed(text, false, texts.length > 0) }; meshTurnLevel = meshPick.need; }
    }
  }
  if (meshPick) {
    const base = (cfg.seats || []).find(function (x) { return x.id === "localqwen"; }) || { id: "localqwen", name: "Local" };
    const ms = Object.assign({}, base, { id: "localqwen", name: meshPick.m.name, mode: "online", provider: "custom", model: "local" });
    if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(cfg.baseUrl || "")) { cfg.baseUrl = "http://127.0.0.1:8080/v1"; try { saveCfg(cfg); } catch (e) {} }
    queue = [ms].concat(queue.filter(function (x) { return x.stay && x.id !== "localqwen" && x.provider !== "custom" && x.mode !== "local"; }));
    try { if (!MeridianPhone.hasProviderKey("custom")) MeridianPhone.saveProviderKey("custom", "local"); } catch (e) {}
    const tried = [];
    while (meshPick && !turnLine2 && X.mesh.loaded !== meshPick.m.id) {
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
      const os0 = X.online ? rescueSeat() : null, why0 = (startFail.length ? startFail.join(" and ") + " did not start. " : "") + String(lr.msg).split("\n")[0];
      if (!lr.ok) rescueLog(meshPick.m.name, why0, os0 ? "online " + os0.name : "card");
      if (!lr.ok && os0) { meshPick = null; queue = [os0]; rescueNote = why0; }
      else if (!lr.ok) { live = null; c.messages.push({ role: "assistant", content: rescueCard(text, (startFail.length ? startFail.join(" and ") + " did not start. " : "") + lr.msg), ts: Date.now(), seat: meshPick.m.name, mesh: "Mesh · " + meshPick.why }); c.updated = Date.now(); saveChats(chats); busy = false; turnPayload = null; clearInterval(turnTimer); turnStart = 0; paint(); return; }
    }
  }
  /* 3.0.00 Core · Translator: a local model speaks English. With the Translator on and its pack on the phone, a Croatian
     message goes to the model in English and the answer comes back in Croatian; the original stays one tap away. If the
     translation fails, the model gets the message as written. */
  let langFrom = "", askText = text;
  if (meshPick && !shownLabel && text && window.MeridianLang && MeridianLang.ready()) {
    live = { id: "", text: "", status: "Translating for the model…", seat: meshPick.m.name }; paint();
    const fm = await MeridianLang.forModel(text);
    const um = c.messages[c.messages.length - 1];
    if (fm.ok && fm.from && fm.from !== "en" && um && um.role === "user") { um.en = fm.text; langFrom = fm.from; askText = fm.text; }
  }
  let ctx = { text: "", used: [], sources: [] };
  if (!shownLabel) { try { ctx = await gatherContext(askText, meshPick && meshPick.m ? paramsOf(meshPick.m) : 0, att.length > 0, !!(meshPick && smallModel(meshPick.m)), !!meshPick); } catch (e) {} }
  /* 3.0.00 the route decides per request whether the model may think (turnThinks) */
  turnRoute = ctx.route || null;
  if (ctx.text) turnPayload.text = ctx.text + (turnPayload.text ? "\n\n" + turnPayload.text : "");
  /* 3.0.00 the reply's language, said per turn: a small model drifted into Croatian on an English message (Croatian cards,
     memory or adapter data in its material). The model got the message in English when the Translator ran (langFrom), so
     it answers in English and the Translator brings it back. */
  if (meshPick && !shownLabel && text) {
    const rl = langFrom ? "en" : replyLang(text);
    turnPayload.text = (turnPayload.text ? turnPayload.text + "\n\n" : "") + (rl === "hr" ? "[Reply in Croatian: the user wrote in Croatian.]" : "[Reply in English: the user wrote in English.]");
  }
  /* 2.4.5: without web results the first model may ask for one search with a NEED_WEB line */
  let needOk = !shownLabel && !ctx.web && X.web !== "off" && !smallTalk(text) && webMayLeave(!!meshPick, text) && vpnOk();
  if (needOk) turnPayload.text = (turnPayload.text ? turnPayload.text + "\n\n" : "") + NEED_HINT;
  const escHint = "[If this needs knowledge or reasoning you do not have, reply with only the word ESCALATE.]";
  if (meshPick && meshTune().auto && !X.mesh.lock && meshNext(meshPick.m) && !ctx.small) turnPayload.text = (turnPayload.text ? turnPayload.text + "\n\n" : "") + escHint;
  /* Heat Guard (Phone page): while a local model answers, Core's readings are checked every 5 s; at a limit the model
     pauses (or stops, with Safeguard off) and resumes once every reading is at or below Safeguard. */
  let heat = null;
  if (meshPick && window.PhonePage) PhonePage.guardStart(function (info) { heat = info; if (live && live.id) cancelTurn(live.id); }, function (msg) { if (live) { live.status = msg; paint(); } });
  let failed = false;
  /* one answer from a seat; an error comes back as text with failed = true; repeated rules are taken out */
  let dead = false;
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
    if (userStop && i > 0) break;   /* the owner stopped the turn: the other seats do not answer */
    reply = await ask(seat);
    /* 3.0.00 Stop pressed by the owner: the turn ends here, said plainly (no bigger model, no library card) */
    if (userStop) { reply = "Stopped by you."; failed = false; }
    if (meshPick && i === 0 && failed && /Failed to connect|ECONNREFUSED|Connection refused/i.test(String(reply))) {
      watchSay(meshPick.m.name + " stopped answering (Android may have closed it); starting it again", "warn");
      live = { id: "", text: "", status: "Starting " + meshPick.m.name + "…", seat: meshPick.m.name }; paint();
      X.mesh.loaded = "";
      const lr = await meshLoad(meshPick.m);
      if (lr.ok) { reply = await ask(seat); } else { reply = lr.msg; failed = false; dead = true; }
    }
    const path = [meshPick ? meshPick.m.name : ""], notes = [];
    if (i === 0 && startFail.length) notes.push(startFail.join(" and ") + " did not start");
    /* 2.4.5: an error from llama-server is not shown raw. A chat template that refuses the system message gets the rules
       in the first user message (once per model); a context error or another error steps up to the next bigger model. */
    let grown = false;
    for (let tries = 0; meshPick && i === 0 && failed && !heat && tries < 4; tries++) {
      const m0 = meshPick.m, er = String(reply);
      if (TPL_RX.test(er) && !m0.sysInUser) { m0.sysInUser = true; saveX(); reply = await ask(seat); continue; }
      const cx = ctxErr(er);
      if (cx) {
        if (cx.nctx) m0.nctx = cx.nctx;
        if (cx.prompt && lastFit && lastFit.model === m0.id) { m0.lastPrompt = { tokens: cx.prompt, est: lastFit.est, at: Date.now(), exact: true }; noteOverhead(m0, cx.prompt - lastFit.est); }
        saveX();
      }
      if (X.mesh.lock === m0.id) {
        const tu0 = meshTuneFor(m0), cap = Math.min(131072, (m0.meta && m0.meta.trainCtx) || 32768), have = cx && cx.nctx ? cx.nctx : tu0.ctx;
        const want = cx ? Math.ceil(Math.min(cap, Math.max(have * 2, (cx.prompt || 0) * 1.5)) / 1024) * 1024 : 0;
        if (cx && !grown && want > have) {
          grown = true; m0.tune = Object.assign({}, m0.tune || {}, { ctx: want }); saveX();
          live = { id: "", text: "", status: m0.name + " · context " + have + " → " + want + " · reloading…", seat: m0.name }; paint();
          X.mesh.loaded = ""; const lr = await meshLoad(m0);
          if (lr.ok) { notes.push(m0.name + "'s context was raised to " + want + " tokens"); reply = await ask(seat); continue; }
        }
        reply = cx ? m0.name + "'s context (" + have + " tokens) is too small for this message" + (want > have ? "" : " and cannot grow further") + ". Lower it in Tweaks or start a new chat; Chat stays on the model you chose."
          : m0.name + " could not answer: " + errShort(er) + ".";
        failed = false; dead = true; break;
      }
      const why = cx ? m0.name + "'s context was too small" + (cx.nctx ? " (" + cx.nctx + " tokens)" : "") : m0.name + " could not answer (" + errShort(er) + ")";
      let nx = meshNext(m0);
      if (!nx) {
        reply = cx ? m0.name + "'s context" + (cx.nctx ? " (" + cx.nctx + " tokens)" : "") + " is too small for this message. Raise Context in Tweaks, or add a bigger model."
          : m0.name + " could not answer: " + errShort(er) + ".";
        failed = false; dead = true; break;
      }
      live = { id: "", text: "", status: path.concat([nx.name]).join(" → ") + " · loading…", seat: nx.name }; paint();
      let lr = await meshLoad(nx);
      while (!lr.ok && lr.missing) { const n2 = meshNext(nx); if (!n2) break; nx = n2; lr = await meshLoad(nx); }
      if (!lr.ok) { reply = why + ". " + String(lr.msg).split("\n")[0]; failed = false; dead = true; break; }
      notes.push(why); path.push(nx.name);
      meshPick = { m: nx, why: meshPick.why.split(" · ")[0] + " · " + path.join(" → "), need: meshPick.need };
      meshTurnLevel = meshLevel(nx);
      seat = Object.assign({}, seat, { name: nx.name });
      reply = await ask(seat);
    }
    /* 3.0.00 the last step of the chain: no local model could answer. An online seat with a key answers (said so above
       the answer); without one, the closest card from the library comes with the reason. The turn never ends empty. */
    if (dead && i === 0 && !heat && !userStop) {
      const os = X.online ? rescueSeat() : null;
      rescueLog(meshPick ? meshPick.m.name : "", reply, os ? "online " + os.name : "card");
      if (os) {
        live = { id: "", text: "", status: "Local models could not answer · asking " + os.name + " online…", seat: os.name }; paint();
        const why0 = String(reply).split("\n")[0]; meshPick = null; seat = os;
        const t = await ask(os);
        reply = failed ? why0 + "\n\n" + rescueCard(askText, os.name + " could not answer either: " + String(t).split("\n")[0]) : "_" + why0 + " · answered online by " + os.name + "._\n\n" + t;
        failed = false;
      } else reply = rescueCard(askText, String(reply));
    }
    if (rescueNote && i === 0) { reply = "_" + rescueNote + " · answered online by " + seat.name + "._\n\n" + reply; rescueNote = ""; }
    if (heat) reply = "Stopped: " + heat.what + " at " + Math.round(heat.t) + " °C (Heat Guard limit " + heat.lim + " °C). Let the phone cool down, then ask again.";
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
    /* 3.0.00 the small line 2 took an easy turn and was not sure: the big line 1 answers it (it is already loaded on 8080) */
    if (turnLine2 && turnLine1 && i === 0 && !heat && !failed && !userStop && paramsOf(turnLine2) < paramsOf(turnLine1.m) && meshWeak(reply, meshPick.need)) {
      const small = turnLine2; turnLine2 = null; path.push(turnLine1.m.name);
      notes.push(small.name + " was not sure, so line 1 answered");
      meshPick = { m: turnLine1.m, why: "line 2 not sure → line 1", need: meshPick.need }; seat = Object.assign({}, seat, { name: turnLine1.m.name });
      live = { id: "", text: "", status: path.join(" → ") + " · answering…", seat: turnLine1.m.name }; paint();
      let ready = X.mesh.loaded === turnLine1.m.id;
      if (!ready) { live.status = "Loading " + turnLine1.m.name + "…"; paint(); const lr = await meshLoad(turnLine1.m); ready = !!(lr && lr.ok); }
      if (ready) reply = await ask(seat);
    }
    /* 3.0.00 line 1 was not sure (meshWeak: "I don't know", empty, too short for a hard question): line 2 answers, on its own
       server, no model swapped. This works with an answerer picked (locked), where the hops below never run. */
    if (meshPick && i === 0 && !heat && !failed && !userStop && !turnLine2 && meshWeak(reply, meshPick.need)) {
      const l2 = roleModel("helper");
      if (l2 && !l2.missing && l2.id !== meshPick.m.id && paramsOf(l2) > paramsOf(meshPick.m)) {
        let up = pipeState().up.helper === l2.id;
        if (!up) { live = { id: "", text: "", status: meshPick.m.name + " was not sure · starting line 2 (" + l2.name + ")…", seat: l2.name }; paint(); const rs = await roleStart("helper"); up = !!(rs && rs.ok) && pipeState().up.helper === l2.id; }
        if (up) {
          turnLine2 = l2; path.push(l2.name);
          notes.push(meshPick.m.name + " was not sure, so line 2 answered");
          meshPick = { m: l2, why: meshPick.why.split(" · ")[0] + " · line 1 not sure → line 2", need: meshPick.need }; meshTurnLevel = meshPick.need || meshLevel(l2);
          seat = Object.assign({}, seat, { name: l2.name });
          live = { id: "", text: "", status: path.join(" → ") + " · answering…", seat: l2.name }; paint();
          reply = await ask(seat);
        }
      }
    }
    /* Too hard for this model: load the next stronger one and ask again (at most twice). */
    let hops = 0;
    while (meshPick && i === 0 && !heat && !failed && !userStop && meshTune().auto && !X.mesh.lock && hops < 3 && meshWeak(reply, meshPick.need)) {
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
    /* 3.0.00 Chat checks the model's arithmetic: the calculator's exact result was in the material; an answer that does not
       contain it got the sum wrong (or skipped it), so the exact result is put under it, said plainly */
    reply = calcCheck(reply, ctx);
    if (i === 0 && !failed && !userStop && !heat) { try { const formatted = await formatSmallRole(text, reply); if (formatted) reply = formatted; } catch (e) {} }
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
    if (!outBlock && window.MeridianRoster) { try { const pr = MeridianRoster.proposals(shownReply); runCmds = pr.cmds; if (pr.cmds.length || pr.refused.length) shownReply = (pr.clean || shownReply) + (pr.refused.length ? "\n\n_" + "Not offered" + ": " + pr.refused.join("; ") + "._" : ""); } catch (e) {} }
    let enReply = null;
    if (langFrom && i === 0 && !failed && !outBlock && window.MeridianLang) {
      live = { id: "", text: "", status: "Translating the answer…", seat: seat.name }; paint();
      const fo = await MeridianLang.forOwner(shownReply, langFrom);
      live = null;
      if (fo.ok) { enReply = shownReply; shownReply = fo.text; }
    }
    const trainReply = String(enReply || shownReply).slice(0, 6000);   /* the answer as the model wrote it, before the mesh note */
    if (meshPick && i === 0 && notes.length && !failed && !heat) shownReply = "_" + notes.join("; ") + "; " + meshPick.m.name + " answered._\n\n" + shownReply;
    c.messages.push({ role: "assistant", content: shownReply, cmds: runCmds, open: lr ? lr.open.map(function (f) { return f.id; }) : [], learned: lr ? lr.saved.map(function (r) { return r.card.id; }) : [], ts: Date.now(), seat: seat.name, mesh: (meshPick && i === 0) ? "Mesh · " + meshPick.why : "", skills: i === 0 ? ctx.used : [], web: i === 0 ? ctx.sources : [], recipes: i === 0 ? (ctx.recipes || []) : [], route: i === 0 ? (ctx.route || null) : null, mind: i === 0 ? (ctx.mind || []) : [], examples: i === 0 ? (ctx.examples || []) : [], aurora: i === 0 ? (ctx.aurora || []) : [] });
    if (i === 0) saveLessons(reply, text, (ctx.recipes || []).concat(ctx.used || []).filter(function (x) { return x !== "dictionary"; }));
    if (enReply) c.messages[c.messages.length - 1].en = enReply;
    if (i === 0 && ctx.web && ctx.noCard && !outBlock) saveWebCard(askText, enReply || shownReply, ctx, seat.name);
    c.updated = Date.now(); saveChats(chats); paint();
    if (i === 0 && !failed && !outBlock) meAuto = meAutoCmd(enReply || shownReply, ctx, att);
    /* without Me mode a ```build block is offered (the owner confirms); text from a page or a file never starts one */
    if (i === 0 && !failed && !outBlock && !X.me && !(ctx && ctx.web) && !(att && att.length)) buildAsk = buildJob(enReply || shownReply);
    if (i === 0 && !failed && !outBlock && !heat) trainLog({ t: Date.now(), role: curRole, model: meshPick ? meshPick.m.name : seat.name, prompt: String(askText).slice(0, 4000), reply: trainReply, outcome: (/^Output of `/.test(askText) || meAuto ? null : "unknown") });
    /* Teacher in the background: a local answer to the owner's own question (runs judge commands, so not those) */
    if (i === 0 && !failed && !outBlock && !heat && !meAuto && !/^Output of `/.test(askText) && (meshPick || seat.mode === "local" || seat.id === "localqwen")) teacherBackground(curRole, String(askText).slice(0, 4000), trainReply);
  }
  if (window.PhonePage) PhonePage.guardStop();
  turnPayload = null; clearInterval(turnTimer); turnStart = 0;
  busy = false; haptic(); paint();
  if (meAuto) { const m = meAuto; meAuto = null; if (++meChain <= 6) (m.build ? runBuild(m, true) : runTermux(m, true)); else { meLog(m.label || m, "stopped after 6 in a row"); toast("Me mode: 6 commands in a row, tap Run to go on"); } }
  else if (buildAsk) { const bq = buildAsk; buildAsk = null; runBuild(bq, false); }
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
};
function pick(kind) {
  xsheet = null; paint();
  try { MeridianPhone.pickAttach(kind); } catch (e) { toast("Update the app: file picking needs Chat v17"); }
}

/* ---------- voice ---------- */
window.meridianMesh = window.meridianMesh || {};
let voiceBase = "";
/* 3.0.15: the phone's speech service (Android's SpeechRecognizer) is tried first, as before; when it gives no word within
   6 s (none on the phone, turned off, or it ended silently: then the button only showed "Listening…"), Chat hands the
   microphone to Aurora's ears in Core (MeridianVoice: one engine for the family), and says so. */
let voiceHeard = false, voiceT = 0, voiceCore = false;
function coreEars() { return !!(window.MeridianVoice && MeridianVoice.listen && window.MeridianData && typeof MeridianData.auralis === "function"); }
function coreHeard(text, err) {
  voiceCore = false; listening = false;
  if (text) { draft = (voiceBase ? voiceBase + " " : "") + text; voiceBase = draft; }
  else toast(err ? "Not heard: " + String(err).slice(0, 90) : "Nothing heard");
  paint();
}
function toCoreEars() {
  if (!listening || voiceHeard || voiceCore || !coreEars()) return;
  try { MeridianPhone.stopMeshListen(); } catch (e) { }
  voiceCore = true; toast("Listening with Aurora's ears (Meridian Core): speak, then pause");
  const st = MeridianVoice.listen(coreHeard);
  if (st === "idle") voiceCore = false;
  paint();
}
window.meridianMesh.onSpeech = function (text, fin) {
  if (!listening || voiceCore) return;
  voiceHeard = true;
  const t = String(text || "");
  draft = (voiceBase ? voiceBase + " " : "") + t;
  if (fin) voiceBase = draft;
  const ta = document.getElementById("draft"); if (ta) ta.value = draft;
};
function startVoice() {
  voiceBase = (draft || "").trim(); listening = true; voiceHeard = false; voiceCore = false; clearTimeout(voiceT);
  try { MeridianPhone.startMeshListen(); voiceT = setTimeout(toCoreEars, 6000); }
  catch (e) { if (coreEars()) { voiceT = 0; toCoreEars(); } else { listening = false; toast("Voice is not available"); } }
  paint();
}
function stopVoice() {
  clearTimeout(voiceT);
  if (voiceCore) { MeridianVoice.listen(coreHeard); return; }   /* Core's ears: this tap ends the sentence, coreHeard takes it */
  listening = false; try { MeridianPhone.stopMeshListen(); } catch (e) {} paint();
}

function bind() {
  const $ = function (id) { return document.getElementById(id); };
  const on = function (id, fn) { const el = $(id); if (el) el.onclick = fn; };
  document.querySelectorAll("[data-open]").forEach(function (b) {
    const id = b.getAttribute("data-open"); let t = 0;   /* t: the long-press timer of this button */
    const pressed = function () { return rowMenuAt >= rowDownAt && rowDownAt > 0; };   /* this press already opened or closed a menu */
    const menu = function () { clearTimeout(t); t = 0; if (pressed()) return; rowMenuAt = Date.now(); haptic(); rowMenu = rowMenu === id ? null : id; paint(); };
    b.addEventListener("pointerdown", function () { rowDownAt = Date.now(); clearTimeout(t); t = setTimeout(menu, 480); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (e) { b.addEventListener(e, function () { clearTimeout(t); t = 0; }); });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); menu(); });
    b.onclick = function () { if (pressed()) { rowDownAt = 0; return; } drawerOpen = false; rowMenu = null; view = { name: "room", id: id }; draft = ""; paint(); };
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
    if(!name) { toast("Type a name for the seat first"); if (el) el.focus(); return; }   /* 2.6.58: an empty Add says why (pagesweep) */
    const cur=activeSeat()||{};
    cfg.seats.push(normalizeSeat({ id:uid(), name:name.slice(0,32), stay:true, mode:cur.mode||cfg.mode, provider:cur.provider||cfg.provider, model:cur.mode==="local"?"":(cur.model||cfg.model||"") }));
    saveCfg(cfg); paint();
  };
  if (xsheet === "tfiles" && window.MeridianStorage) MeridianStorage.wire();
  if (xsheet === "adapters" && window.MeridianAdapterPage) MeridianAdapterPage.wire();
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
  if(stop) stop.onclick=()=>{ if(live){ userStop = true; cancelTurn(live.id); live.status="Stopping…"; paintLive(); } };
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
    const off = window.MeridianOffline ? MeridianOffline("https://openrouter.ai/") : ""; if (off) { toast(off); return; }
    let res={}; try{ res=JSON.parse(String(MeridianPhone.openRouterModels()||"{}")); }catch(e){ toast("Model catalog failed"); return; }
    const sel=document.getElementById("cfg-modellist"); if(!sel) return;
    sel.innerHTML=res.ok ? "" : "<option>Could not load models</option>";
    (res.models||[]).forEach(function(m){ const o=document.createElement("option"); o.value=m.id; o.textContent=m.name||m.id; sel.appendChild(o); });
  };
  on("xmenu", function () { drawerOpen = true; haptic(); paint(); });
  { const xp = document.getElementById("xport"); if (xp) xp.onchange = function () { X.workPort = Number(xp.value); saveX(); haptic(); paint(); }; }
  on("xdim", function () { drawerOpen = false; paint(); });
  on("xsdim", function () { xsheet = null; paint(); });
  on("xsclose", function () { xsheet = null; paint(); });
  on("xplus", function () { xsheet = "plus"; paint(); });
  on("xlibsync", function () { syncLibrary(); });
  on("xlibopen", function () { try { MeridianPhone.openTermux(); } catch (e) {} });
  document.querySelectorAll("[data-xcopycmd]").forEach(function (b) { b.onclick = function () { try { MeridianPhone.clip(b.getAttribute("data-xcopycmd")); toast("Copied. Paste it in Termux"); } catch (e) {} }; });
  on("xwebonce", function () { webOnce = true; xsheet = null; paint(); const ta = $("draft"); if (ta) ta.focus(); });
  const xeng = $("xengine");
  if (xeng) xeng.onchange = function () { document.querySelectorAll("[data-xeng]").forEach(function (d) { d.hidden = d.getAttribute("data-xeng") !== xeng.value; }); };
  on("xwebsave", function () {
    const L = webCopy(); const val = function (id) { return (($(id) || {}).value || "").trim(); };
    const eng = val("xengine") || "ddg"; const sx = val("xsearx"), cu = val("xcustom"), bk = val("xbrave");
    if (eng === "searx" && !/^https?:\/\//.test(sx)) { toast(L.needSearx); return; }
    if (eng === "custom" && !/^https?:\/\/.*\{q\}/.test(cu)) { toast(L.needUrl); return; }
    X.web = val("xwebmode") || "auto"; X.engine = eng; delete X.googleKey; delete X.googleCx;   /* the removed engine's key goes with it */
    if ($("xsearx")) X.searxUrl = sx;
    if ($("xcustom")) X.customUrl = cu;
    if (bk) X.braveKey = bk;
    saveX(); xsheet = null; toast(L.savedToast); paint();
  });
  on("xbraveclear", function () { X.braveKey = ""; saveX(); paint(); });
  on("xbraveimport", function () {
    let t = ""; try { t = String(MeridianPhone.readFile("$HOME/.meridian/keys.env")); } catch (e) {}
    const m = t.match(/BRAVE_API_KEY\s*=\s*["']?([A-Za-z0-9_\-]{10,})/);
    if (m) { X.braveKey = m[1]; saveX(); toast("Brave key imported"); paint(); } else toast("No BRAVE_API_KEY in ~/.meridian/keys.env");
  });
  document.querySelectorAll("[data-xrun]").forEach(function (b) { b.onclick = function () { runTermux(b.getAttribute("data-xrun")); }; });
  document.querySelectorAll("[data-xurl]").forEach(function (b) { b.onclick = function () { try { MeridianPhone.open(b.getAttribute("data-xurl")); } catch (e) {} }; });
  /* 3.0.00: tap the route chip to tell Chat what the message really was; the router learns it and Core gets the outcome */
  document.querySelectorAll("[data-xroute]").forEach(function (b) { b.onclick = function () { routePick(Number(b.getAttribute("data-xroute"))); }; });
  /* 3.0.00: the model's own English under a translated answer */
  document.querySelectorAll("[data-xorig]").forEach(function (b) { b.onclick = function () { const c = curChat(), m = c && c.messages[Number(b.getAttribute("data-xorig"))]; if (m) { m.showEn = !m.showEn; paint(); } }; });
  document.querySelectorAll("[data-xkmodel]").forEach(function (b) { b.onclick = function () {
    const c = curChat(), i = Number(b.getAttribute("data-xkmodel")), m = c && c.messages[i], q = c && c.messages[i - 1];
    if (!m || !q || m.kanswerDone || busy) return;
    ChatMind.knowledgeResult(m.kanswer, 0); m.kanswerDone = true; saveChats(chats);
    xForceModel = true; draft = q.content; sendMessage();
  }; });
  on("xtrun", function () {
    if (tcLinked()) { try { MeridianFamilyUi.checkTermux(true); } catch (e) {} return; }
    const box = $("xtline"); const line = String((box && box.value) || tc.line || linkLine()).trim(); if (!line) return;
    tc.line = line; let r = "";
    try { r = String(MeridianPhone.firstConnect(line, "Copied. Paste it in Termux and press Enter; Termux brings you back.")); } catch (e) { r = ""; }
    if (r === "missing") { tc.step = "missing"; paint(); return; }
    if (r === "busy") return;
    if (!r) { try { MeridianPhone.clip(line); } catch (e) {} try { MeridianPhone.openTermux(); } catch (e) {} }
    tc.step = "waiting"; paint();
  });
  on("xask", function () {
    if (busy) { toast("This reply is still running."); return; }
    if (!curChat()) openNewChat();
    xsheet = null; sayHere("How much RAM, CPU and GPU do I have, and which model fits this phone best?", window.PhonePage ? PhonePage.report() : phoneFacts(readPhone()));
  });
  if (window.PhonePage) PhonePage.wire();
  if (window.ModelLab && xsheet === "lab") ModelLab.wire();
  if (window.MeridianConnectors) MeridianConnectors.wire();   /* the Phone page and Fit check (phone-page.js): live readings only while on screen */
  const useLocal = function (m) {
    if (busy) { toast("Wait for the answer to finish"); return; }
    setChoice("local"); X.mesh.lock = m ? m.id : ""; saveX();
    if (pickSend && (draft || "").trim()) { pickSend = false; xsheet = null; paint(); doSend(); return; }
    paint();
    if (!m) { toast("Auto: the smallest model that can answer"); return; }
    if (X.mesh.loaded === m.id) { toast(m.name + " is answering"); return; }
    toast("Loading " + m.name + "…");
    meshLoad(m).then(function (r) { paint(); toast(r.ok ? m.name + " is ready" : String(r.msg).split("\n")[0]); });
  };
  window.__useLocal = useLocal;
  on("ximport", function () { MeridianPort.banner("import"); });
  on("xwipe", function () { mfConfirm("Delete all chats?", { ok: "Delete", danger: true }).then(function (ok) { if (!ok) return; chats = []; saveChats(chats); xsheet = null; openNewChat(); toast("All chats deleted"); }); });
  on("xtools", function () { xsheet = proj() ? "projects" : "plus"; paint(); });
  on("xfreeram", function () { releaseRam(); });
  on("xmic", function () { listening ? stopVoice() : startVoice(); });
  const s = $("xsearch"); if (s) { s.oninput = function () { xsearch = s.value; const pos = s.selectionStart; paint(); const s2 = $("xsearch"); if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} } }; }
  document.querySelectorAll("[data-xgo]").forEach(function (b) {
    b.onclick = function () {
      const k = b.getAttribute("data-xgo"); drawerOpen = false;
      if (k === "new") { xsheet = null; openNewChat(); return; }
      if (k === "tfiles") { xsheet = k; loadTermux(); return; }
      if (k === "settings") { xsheet = "settings"; paint(); return; }
      if (k === "kpack") { xsheet = null; paint(); openPack(""); return; }
      if (k === "termux") { tc.step = ""; xsheet = "tconnect"; paint(); return; }
      if (k === "cluster") { xsheet = null; paint(); try { MeridianClusterSwitch.open(); } catch (e) {} return; }
      xsheet = k; paint();
    };
  });
  document.querySelectorAll("[data-xopen]").forEach(function (b) { b.onclick = function () { xsheet = b.getAttribute("data-xopen"); paint(); }; });
  document.querySelectorAll("[data-xrm]").forEach(function (b) { b.onclick = function () { pendingAtt.splice(Number(b.getAttribute("data-xrm")), 1); paint(); }; });
  document.querySelectorAll("[data-xpick]").forEach(function (b) { b.onclick = function () { pick(b.getAttribute("data-xpick")); }; });
  document.querySelectorAll("[data-copy]").forEach(function (b) { b.onclick = function () { try { MeridianPhone.clip(b.getAttribute("data-copy")); toast("Copied"); } catch (e) {} }; });
  /* 3.0.38 the empty chat's shortcuts: Tweaks › Ports, llama.cpp, Framework, or the projects */
  document.querySelectorAll("[data-xshort]").forEach(function (b) { b.onclick = function () { const g = b.getAttribute("data-xshort"); drawerOpen = false; if (g === "projects") xsheet = "projects"; else { PhonePage.section(g); xsheet = "phone"; } paint(); }; });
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
  on("xtrainexp", function () { trainExport(); });
  on("xinstsave", function () {
    X.me = !!(($("xme") || {}).checked); X.online = !!(($("xonline") || {}).checked); X.icm = !!(($("xicm") || {}).checked); X.instructions = ($("xinst") || {}).value || ""; X.tone = ($("xtone") || {}).value || "";
    const te = $("xteach"); if (te && !te.disabled) X.teacher = !!te.checked;
    const ts = $("xteachseat"); if (ts) X.teacherSeat = ts.value || "";
    const tb = $("xteachbg"); if (tb) X.teacherBg = !!tb.checked;
    saveX(); xsheet = null; toast(X.teacher && !X.me ? "Saved. The teacher fixes failures in Me mode only: turn Me mode on too" : "Instructions saved"); paint();
  });
  // memory
  on("xmemadd", function () { const v = (($("xmemnew") || {}).value || "").trim(); if (!v) { toast("Type the fact first"); const f = $("xmemnew"); if (f) f.focus(); return; } X.memory.push(v.slice(0, 300)); saveX(); paint(); });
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

  document.querySelectorAll("[data-xgo2]").forEach(function (b) { b.onclick = function () { xsheet = b.getAttribute("data-xgo2"); paint(); }; });
  const fck = $("xfitctk"); if (fck) { fck.value = fitUi.ctk; fck.onchange = function () { fitUi.ctk = fck.value; paint(); }; }
  document.querySelectorAll("[data-xfitmeta]").forEach(function (b) { b.onclick = function () { const m = X.mesh.models[Number(b.getAttribute("data-xfitmeta"))]; if (m) fitReadMeta(m); }; });
  document.querySelectorAll("[data-xfittest]").forEach(function (b) { b.onclick = function () { const v = b.getAttribute("data-xfittest").split("|"); const m = X.mesh.models[Number(v[0])]; if (m) fitTest(m, Number(v[1]), v[2]); }; });
  const mlk = $("xmeshlock"); if (mlk) mlk.onchange = function () { X.mesh.lock = mlk.value; saveX(); paint(); };
  const mdir = $("xmeshdir"); if (mdir) mdir.onchange = function () { X.mesh.dir = mdir.value.trim().replace(/\/+$/, ""); X.mesh.loaded = ""; saveX(); };
  /* the open model card sits over the whole screen: moved out of the sheet (a fixed box inside a scrolled sheet is drawn inside it) */
  if (!xsheet) meshTileOpen = "";   /* a closed sheet closes the model's card too */
  const tsh = document.querySelector(".x-sheet .x-tilesheet"), appRoot = document.getElementById("app"); if (tsh && appRoot) appRoot.appendChild(tsh);
  document.querySelectorAll("[data-xmtile]").forEach(function (b) { b.onclick = function () { meshTileOpen = b.getAttribute("data-xmtile"); paint(); const sh = document.querySelector(".x-tilesheet"); if (sh) sh.scrollTop = 0; }; });
  document.querySelectorAll("[data-xfold]").forEach(function (b) { b.onclick = function () { const k = b.getAttribute("data-xfold"); X.drawerFold = X.drawerFold || {}; X.drawerFold[k] = !X.drawerFold[k]; saveX(); paint(); }; });
  document.querySelectorAll("[data-xmtune]").forEach(function (b) { b.onclick = function () { X.autotune = X.autotune || {}; X.autotune.pick = b.getAttribute("data-xmtune"); X.tweaksSec = "auto"; meshTileOpen = ""; saveX(); paint(); }; });
  document.querySelectorAll("[data-xmtileclose]").forEach(function (b) { b.onclick = function () { meshTileOpen = ""; paint(); }; });
  document.querySelectorAll("[data-xmon]").forEach(function (c) { c.onchange = function () {
    const m = X.mesh.models[Number(c.getAttribute("data-xmon"))]; if (!m) return;
    const ch = meshChat();
    if (ch) { const o = {}; meshModels().forEach(function (x) { o[x.id] = modelOn(x); }); o[m.id] = c.checked; ch.meshOn = o; saveChats(chats); toast("Saved for this chat"); }
    else { m.on = c.checked; saveX(); }
    paint();
  }; });
  on("xmeshdef", function () { meshModels().forEach(function (m) { m.on = modelOn(m); }); saveX(); toast("Default saved for new chats"); paint(); });
  on("xmeshreset", function () { const ch = meshChat(); if (ch) { delete ch.meshOn; saveChats(chats); } paint(); });
  document.querySelectorAll("[data-xmdel]").forEach(function (b) { b.onclick = function () { const i = Number(b.getAttribute("data-xmdel")); const m = X.mesh.models[i]; if (!m) return; mfConfirm(("Remove " + m.name + " from the mesh? The file stays on the phone."), { ok: "Remove", danger: true }).then(function (ok) { if (!ok) return; X.mesh.models.splice(i, 1); if (X.mesh.lock === m.id) X.mesh.lock = ""; if (X.mesh.loaded === m.id) X.mesh.loaded = ""; chats.forEach(function (c) { if (c.meshOn) delete c.meshOn[m.id]; }); saveChats(chats); saveX(); paint(); }); }; });
  document.querySelectorAll("[data-xmload]").forEach(function (b) { b.onclick = function () { if (busy) { toast("Wait for the answer to finish"); return; } const m = X.mesh.models[Number(b.getAttribute("data-xmload"))]; if (!m) return; toast("Loading " + m.name + "…"); meshLoad(m).then(function (r) { paint(); toast(r.ok ? m.name + " is ready" : String(r.msg).split("\n")[0]); }); }; });
  const tuneSet = function (k, v) { X.mesh.tune = Object.assign({}, X.mesh.tune || {}, (function () { const o = {}; o[k] = v; return o; })()); saveX(); };
  const ma = $("xmauto"); if (ma) ma.onchange = function () { tuneSet("auto", ma.checked); };
  const mf = $("xmfree"); if (mf) mf.onchange = function () { tuneSet("freeRam", mf.checked); };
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
      if (cv && !/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(cv)) { toast("Write cores like 6-8 or 4,5,6"); return; }
      if (nC && nums.some(function (n) { return Number(n) >= nC; })) { toast("This phone has cores 0-" + (nC - 1) + "."); return; }
      el.value = cv; }
    fwSyncSoon();
    if (mSet(Number(v[0]), v[1], el.value.trim())) return; if (v[1] === "params" || v[1] === "name" || v[1] === "backend") paint(); else toast("Saved. Applies on the next load of this model."); }; });
  document.querySelectorAll("[data-xmthink]").forEach(function (c) { c.onchange = function () { mSet(Number(c.getAttribute("data-xmthink")), "think", c.checked); toast("Saved. Applies on the next load."); }; });
  document.querySelectorAll("[data-xmjob]").forEach(function (b) { b.onclick = function () { const v = b.getAttribute("data-xmjob").split("|"); const m = X.mesh.models[Number(v[0])]; if (!m) return; const j = Number(v[1]); const js = jobsOf(m).slice(); const k = js.indexOf(j); if (k >= 0) js.splice(k, 1); else js.push(j); m.jobs = js.sort(); m.jobsManual = true; saveX(); paint(); }; });
  if (document.querySelector("[data-xmbench]")) setTimeout(autoSizeNext, 800);
  /* 3.0.00 speculative decoding on and off, and the thread sweep (Tweaks: llama.cpp, CPU) */
  document.querySelectorAll("[data-xmspec]").forEach(function (b) { b.onclick = function () { const m = X.mesh.models[Number(b.getAttribute("data-xmspec"))]; if (m) specTest(m); }; });
  document.querySelectorAll("[data-xmsweep]").forEach(function (b) { b.onclick = function () { const m = X.mesh.models[Number(b.getAttribute("data-xmsweep"))]; if (m) sweepRun(m); }; });
  document.querySelectorAll("[data-xmbench]").forEach(function (b) { b.onclick = function () {
    const m = X.mesh.models[Number(b.getAttribute("data-xmbench"))]; if (!m) return;
    if (busy) { toast("Wait for the answer to finish"); return; }
    if (benchBusy) { toast("A speed test is already running"); return; }
    b.disabled = true; b.textContent = "Testing…";
    benchRun(m).then(paint);
  }; });
  on("xmscan", function () { scanModels(""); });
  if (xsheet === "phone") wireHf();
  on("xmlookgo", function () { scanModels((($("xmlook") || {}).value || "")); });
  document.querySelectorAll("[data-xmxfer]").forEach(function (b) { b.onclick = function () { const q = b.getAttribute("data-xmxfer").split("|"); const x = X.mesh.xfer; if (x && x.busy) { toast("Wait, a file is still being moved"); return; } X.mesh.xfer = { i: Number(q[0]), op: q[1] }; paint(); }; });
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
    /* 2.6.7: a fixer on port 8080 (Tweaks › Ports) is the model 8080 is for; without one, as before */
    const fx = pipeModel(pipeState().fixer);
    const m = fx || ms.find(function (x) { return x.id === X.mesh.lock; }) || ms.find(function (x) { return x.id === X.mesh.loaded; }) || ms[0];
    o.mesh = true; o.url = "http://127.0.0.1:" + MAIN_PORT + "/v1";
    if (m) { o.name = m.name; o.file = meshPath(m.file); o.mmproj = ""; }   /* 3.0.30: no projector is loaded */
    /* The model NullCloud should use for reading pages (level 3 or the strongest there is). Until 2.6.6 this was "reader";
       2.6.7 gives that name to the pipeline's reader server, so NullCloud reads "reading" (and still the old shape). */
    const byLevel = ms.slice().sort(function (x, y) { return meshLevel(x) - meshLevel(y); });
    const rd = byLevel.find(function (x) { return meshLevel(x) >= 3; }) || byLevel[byLevel.length - 1];
    if (rd) o.reading = { name: rd.name, file: meshPath(rd.file), mmproj: "", level: meshLevel(rd) };
    /* the fix ladder's helper (8081) and judge (8082): published whenever picked; Core starts one that is not running.
       think: its own Thinking setting, so Parallel lets it think before it answers */
    const ps = pipeState();
    ROLE_KEYS.forEach(function (r) { const m = roleModel(r); if (m) o[r] = { url: "http://127.0.0.1:" + ROLES[r].port + "/v1", name: m.name, ctx: (ps.up[r] === m.id && ps.nctx[r]) || meshTuneFor(m).ctx, up: ps.up[r] === m.id, think: !!meshTuneFor(m).think }; });
    o.tune = meshTune();
    o.framework = fwState();   /* 3.0.37 the owner's keep and idle per port: Core starts and keeps ports by it */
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
  try { if (window.MeridianBus) MeridianBus.publish("prm.engine", o); } catch (e) {}   /* the prm.engine port (docs/ports.json): Chat owns the engine, NullCloud uses it */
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
/* send: a family answer, a NullCloud request, or a message for the model.
   Gaming's settings are Gaming's: Chat keeps no copy of its tweaks (a change from Chat will be a request on cmd.gaming). */
function sayHere(text, reply) {
  const c0 = curChat(); draft = "";
  if (c0) { c0.messages.push({ role: "user", content: text, shown: text, ts: Date.now() }); c0.messages.push({ role: "assistant", ts: Date.now(), seat: "Meridian", content: reply }); c0.updated = Date.now(); saveChats(chats); }
  paint();
}
/* a Run button under a reply: show what will run, wait for yes, then the same path as typing it */
async function runProposed(cmd) {
  if (busy) { toast("This reply is still running."); return; }
  let ok = false; try { ok = window.confirm("Send this?\n\n" + cmd); } catch (e) {}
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
  const cmd = (!busy && !pendingAtt.length) ? nullcloudCommand(text) : null;
  if (cmd && window.MeridianRoster && !MeridianRoster.has("nullcloud")) { sayHere(text, "NullCloud is not installed on this phone, so nothing was sent."); return; }
  if (!cmd || !(window.MeridianData || window.MeridianBrain)) return sendMessage();
  brainSync();
  let r = "missing";
  if (window.MeridianData && MeridianData.available() === "1") {   /* NullCloud's cmd port in Core; NullCloud takes it when opened */
    try { r = MeridianBus.send("cmd.nullcloud", { kind: "note", from: "chat", url: cmd.url, text: cmd.url || text, subject: cmd.action ? "nullcloud:action=" + cmd.action : "nullcloud:from=chat", ts: Date.now() }).ok ? "sent" : "missing"; } catch (e) {}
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
try { refreshKeyFlag(); paint(); mFamilyPrefsPull(); if (window.MeridianBoot) { MeridianBoot.mark("chat ready"); MeridianBoot.state = "ready"; } }
catch (e) { if (window.MeridianBoot) { MeridianBoot.state = "failed"; MeridianBoot.errors.push(String(e && e.message || e).slice(0, 200)); } throw e; }

/* links from the shared About and Licenses pages open through this app's own bridge */
document.addEventListener("mfam-open", function (e) { try { MeridianPhone.open(String(e.detail.url)); e.preventDefault(); } catch (er) {} });
