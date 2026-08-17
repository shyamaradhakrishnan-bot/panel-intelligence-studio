"use strict";
/* ============================================================
   1. TAXONOMY + STATE
   ============================================================ */
const DIMS=[
 {id:"ambition",  name:"Ambition & Value",     band:"Direction"},
 {id:"funding",   name:"Funding & Scaling",    band:"Direction"},
 {id:"ownership", name:"Operating Model & Ownership", band:"Direction"},
 {id:"usecase",   name:"Use-Case Portfolio",   band:"Work"},
 {id:"boundary",  name:"Human / Agent Split",  band:"Work"},
 {id:"workforce", name:"Workforce & Skills",   band:"Work"},
 {id:"data",      name:"Data & Technology",    band:"Foundation"},
 {id:"governance",name:"Governance & Controls",band:"Foundation"},
 {id:"leadership",name:"Leadership & Decision Rights",band:"Foundation"}
];
const DNAME=id=>(DIMS.find(d=>d.id===id)||{name:id}).name;

const S={
  utt:[], seq:0, state:"opening", src:null, live:true, gate:true,
  dims:{}, themes:{}, tensions:[], agreements:[], carriers:{},
  implications:[], roles:[], processes:[], metrics:[], actions:[],
  agents:[], risks:[], gov:[], decisions:[], caps:[], layers:[],
  pending:[], log:[],
  settings:{maxMetrics:10, showMetricJustification:true, tokenBudget:50000, rateLimit:10, maxTokensPerRequest:2000}
};
DIMS.forEach(d=>S.dims[d.id]={ev:[],ambEv:[],rdEv:[],amb:null,rd:null,pos:null,bnd:null,conf:0});

const uid=()=>"u"+(++S.seq);
const clamp=v=>Math.max(0,Math.min(1,v));
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function evBadge(ids){
  if(!ids||!ids.length) return "";
  return '<span class="ev" data-ev="'+ids.join(",")+'">evidence \u00d7'+ids.length+'</span>';
}
function ragBadge(rag){
  if(!rag) return "";
  const count=Array.isArray(rag)?rag.length:(rag.chunksUsed||0);
  if(!count) return "";
  return '<span class="rag-badge">KB \u00d7'+count+'</span>';
}
function evQuote(ids){
  if(!ids||!ids.length) return "";
  const items=(ids||[]).map(i=>S.utt.find(x=>x.id===i)).filter(Boolean);
  if(!items.length) return "";
  const signals=[
    /automat|autonomous|agent|ai.powered|machine|bot|intelligent/i,
    /deploy|implement|adopt|build|launch|transform|replace|eliminate/i,
    /will|plan to|going to|commit|intend|target/i,
    /by 20\d{2}|within \d|two years|next year|end of/i,
    /fully|end.to.end|straight.through|no human|zero.touch/i,
    /must|critical|essential|require|non.?negotiable/i,
    /\d+[%x]|\$[\d.]+|million|billion|percent/i,
    /risk|gap|concern|challenge|not ready|no control/i,
    /human.in.the.loop|exception|escalat|oversight|approve/i,
    /claim|underwrit|polic|premium|fnol|triage|fraud|billing/i
  ];
  let bestText="",bestScore=0;
  items.forEach(u=>{
    const clauses=u.text.split(/(?<=[.;!?])\s+|(?:,\s*(?=(?:we |I |our |the |but |and |so )))/i).filter(c=>c.trim().length>5);
    clauses.forEach(c=>{
      let score=0;
      signals.forEach(re=>{if(re.test(c)) score++;});
      score+=Math.min(c.trim().split(/\s+/).length/8,1.5);
      if(score>bestScore){bestScore=score;bestText=c.trim();}
    });
  });
  if(!bestText||bestScore<2) return "";
  return '<div class="ev-quote">\u201c'+esc(bestText)+'\u201d</div>';
}
function extractKeyEvidence(text){
  const sigs=[
    /automat|autonomous|agent|ai.powered|machine|bot|intelligent/i,
    /deploy|implement|adopt|build|launch|transform|replace|eliminate/i,
    /will|plan to|going to|commit|intend|target/i,
    /by 20\d{2}|within \d|two years|next year|end of/i,
    /fully|end.to.end|straight.through|no human|zero.touch/i,
    /must|critical|essential|require|non.?negotiable/i,
    /\d+[%x]|\$[\d.]+|million|billion|percent/i,
    /risk|gap|concern|challenge|not ready|no control/i,
    /human.in.the.loop|exception|escalat|oversight|approve/i,
    /claim|underwrit|polic|premium|fnol|triage|fraud|billing/i
  ];
  const sentences=text.split(/(?<=[.;!?])\s+/).filter(s=>s.trim().length>10);
  if(sentences.length<=3) return text;
  const scored=sentences.map(s=>{
    let score=0;
    sigs.forEach(re=>{if(re.test(s)) score++;});
    score+=Math.min(s.trim().split(/\s+/).length/10,1);
    return {s,score};
  });
  scored.sort((a,b)=>b.score-a.score);
  const top=scored.slice(0,3).sort((a,b)=>text.indexOf(a.s)-text.indexOf(b.s));
  return top.map(x=>x.s.trim()).join(" ");
}
function showEvPanel(ids){
  let old=document.getElementById("evPanel");if(old)old.remove();
  const items=(ids||[]).map(i=>{const u=S.utt.find(x=>x.id===i);return u;}).filter(Boolean);
  if(!items.length)return;
  const panel=document.createElement("div");panel.id="evPanel";panel.className="ev-panel";
  panel.innerHTML='<div class="ev-panel-inner"><div class="ev-panel-head"><b>Evidence trail</b><button id="evPanelClose">\u00d7</button></div>'+
    '<div class="ev-panel-body">'+items.map(u=>
      '<div class="ev-item"><span class="ev-speaker">'+esc(u.speaker)+'</span>'+
      '<span class="ev-text">'+esc(extractKeyEvidence(u.text))+'</span></div>').join("")+'</div></div>';
  document.body.appendChild(panel);
  document.getElementById("evPanelClose").onclick=()=>panel.remove();
  panel.onclick=e=>{if(e.target===panel)panel.remove();};
  const esc_handler=e=>{if(e.key==="Escape"){panel.remove();document.removeEventListener("keydown",esc_handler);}};
  document.addEventListener("keydown",esc_handler);
}
function toast(m){const t=document.getElementById("toast");t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),2600);}
function setState(s){S.state=s;const p=document.getElementById("pState"),l=document.getElementById("lState");
  p.className="pill"+(s==="live"?" on":s==="final"?" fin":"");
  l.textContent=s==="live"?"Live build":s==="final"?"Final":"Opening";}
function setSrc(name,active){S.src=name;const p=document.getElementById("pSrc");
  p.className="pill"+(active?" on":"");document.getElementById("lSrc").textContent=name||"No source";}

/* ============================================================
   2. ANALYSIS ENGINE  (offline deterministic + optional model)
   Emits a typed finding set; reducer merges into state.
   ============================================================ */
const KW={
 ambition:["ambition","want to","aim","goal","vision","aspire","most automated","north star","target"],
 funding:["fund","funding","budget","invest","spend","p&l","cost","business case","roi","pot","pool"],
 ownership:["own","ownership","central","centralis","centraliz","federat","business unit","operating model","coe","hub","who runs"],
 usecase:["claim","underwrit","triage","fnol","quote","submission","policy","billing","fraud","subrog","renewal","endorsement","service","call centre","call center","use case","pilot"],
 boundary:["agent","autonom","human-led","human led","supervis","sign-off","sign off","in the loop","approve","handoff","escalate","straight-through","stp"],
 workforce:["adjuster","underwriter","role","skill","reskill","upskill","train","headcount","workforce","job","hiring","talent"],
 data:["data","pdf","unstructured","legacy","core","integration","cloud","platform","document","quality","api","migration"],
 governance:["govern","control","audit","risk","compliance","oversight","model risk","accountab","policy","regulat","bias","explainab"],
 leadership:["decision right","who decides","accountable","ceo","cio","coo","cdo","board","leadership","steering","sponsor"]
};
const AGENTHINTS=[
 {re:/triage|fnol|first notice/i,name:"Claims triage agent",fn:"Classifies and routes incoming claims",sys:"ClaimCenter"},
 {re:/straight-through|stp|auto-approve|auto approve/i,name:"Straight-through settlement agent",fn:"Settles low-complexity claims end to end",sys:"ClaimCenter"},
 {re:/fraud/i,name:"Fraud detection agent",fn:"Scores claims for fraud indicators",sys:"ClaimCenter / analytics"},
 {re:/subrog/i,name:"Subrogation agent",fn:"Identifies recovery opportunities",sys:"ClaimCenter"},
 {re:/submission|clearance|intake/i,name:"Submission intake agent",fn:"Extracts and clears submissions",sys:"PolicyCenter"},
 {re:/underwrit|risk selection|pricing/i,name:"Underwriting assistant",fn:"Summarises risk and drafts referrals",sys:"PolicyCenter"},
 {re:/billing|invoice|dunning/i,name:"Billing exception agent",fn:"Resolves billing exceptions",sys:"BillingCenter"},
 {re:/service|call|customer|chat/i,name:"Service assistant",fn:"Handles routine policyholder queries",sys:"Service portal"},
 {re:/document|pdf|estimate/i,name:"Document extraction agent",fn:"Converts unstructured documents to data",sys:"Data platform"}
];
const NEG=/\b(but|however|haven'?t|hasn'?t|not yet|no one|nobody|unclear|undefined|unassigned|blocker|struggl|behind|lack|gap|impatient|can'?t|cannot|don'?t)\b/i;
const POS=/\b(live|in production|already|rolled out|deployed|we do|running|scaled|mature)\b/i;
const HUMANLED=/\b(human|person|adjuster|underwriter|manager)\b[^.]{0,40}\b(sign|approve|review|decide|oversee|final)\b|\bhuman-in-the-loop\b|\bhuman led\b|\bhuman-led\b/i;
const AGENTLED=/\b(auto-?approve|automatical|straight-through|without human|no human|agent decides|end to end|end-to-end)\b/i;

function heuristic(text,speaker){
  const t=" "+text.toLowerCase()+" ";
  const F={dims:[],themes:[],tensions:[],agreements:[],implications:[],roles:[],processes:[],metrics:[],
           actions:[],agents:[],risks:[],gov:[],decisions:[],caps:[],layers:[],carrier:null,unmapped:false};
  const neg=NEG.test(text), pos=POS.test(text);
  const hit=id=>KW[id].some(k=>t.includes(k));

  // ---- dimension mapping + ambition/readiness ----
  DIMS.forEach(d=>{
    if(!hit(d.id)) return;
    let amb=null, rd=null;
    if(d.id==="ambition") amb=/most|leader|two years|by 20|aggressive|bold/.test(t)?.9:.65;
    if(pos) rd=.7; if(neg) rd=Math.min(rd==null?.35:rd,.35);
    if(amb==null && (pos||neg)) amb=.6;
    F.dims.push({dim:d.id,amb:amb,rd:rd,
      chip:paraphrase(text,d.id),conf:neg||pos?.8:.62});
  });
  if(!F.dims.length){F.unmapped=true;return F;}

  // ---- themes ----
  const THEMES=[
   [/scal|enterprise|beyond pilot|from pilot/i,"Moving from pilots to scale"],
   [/govern|control|audit|accountab|risk/i,"Governance keeping pace with delivery"],
   [/data|unstructured|pdf|quality|legacy/i,"Data foundations as the constraint"],
   [/role|skill|adjuster|underwriter|workforce|train/i,"Roles being redesigned, not removed"],
   [/fund|budget|p&l|invest|cost/i,"Funding and value ownership"],
   [/central|federat|business unit|operating model/i,"Where AI ownership should sit"],
   [/trust|explain|bias|customer/i,"Trust and customer impact"],
   [/speed|fast|time to|cycle/i,"Speed of delivery vs. assurance"]
  ];
  THEMES.forEach(([re,label])=>{if(re.test(text))F.themes.push(label);});

  // ---- tension detection ----
  if(neg){
    if(hit("ownership")) F.tensions.push({dim:"ownership",a:"Central control",b:"Business autonomy"});
    if(hit("governance")) F.tensions.push({dim:"governance",a:"Speed of automation",b:"Assurance and accountability"});
    if(hit("funding")) F.tensions.push({dim:"funding",a:"Central investment",b:"Business-owned value"});
    if(hit("data")&&hit("usecase")) F.tensions.push({dim:"data",a:"Ambition to scale",b:"Data readiness"});
    if(hit("workforce")) F.tensions.push({dim:"workforce",a:"Automation targets",b:"Workforce capacity"});
  }

  // ---- agreement detection (positive consensus signals) ----
  if(pos&&!neg){
    F.dims.forEach(d=>{
      F.agreements.push({dim:d.dim,label:paraphrase(text,d.dim)});
    });
  }

  // ---- human / agent boundary ----
  if(hit("boundary")||hit("usecase")){
    let b=null;
    if(AGENTLED.test(text)&&!HUMANLED.test(text)) b=.72;
    else if(HUMANLED.test(text)&&!AGENTLED.test(text)) b=.32;
    else if(AGENTLED.test(text)&&HUMANLED.test(text)) b=.52;
    if(b!=null){
      const existing=F.dims.find(d=>d.dim==="boundary");
      if(existing){ existing.bnd=b; existing.conf=.78; }
      else F.dims.push({dim:"boundary",amb:null,rd:null,bnd:b,chip:paraphrase(text,"boundary"),conf:.78});
    }
  }

  // ---- agents ----
  AGENTHINTS.forEach(h=>{
    if(h.re.test(text)){
      const hitl=HUMANLED.test(text)?"Human approves exceptions":AGENTLED.test(text)?"Autonomous within thresholds":"Human review at handoff";
      const aut=AGENTLED.test(text)&&!HUMANLED.test(text)?"High":HUMANLED.test(text)?"Assist / recommend":"Act with review";
      F.agents.push({name:h.name,fn:h.fn,sys:h.sys,autonomy:aut,hitl:hitl});
    }
  });

  // ---- risks & controls (RCM shape) ----
  if(hit("governance")||neg){
    if(/decline|adverse|reject|deny/i.test(text)||(/claim/i.test(text)&&neg))
      F.risks.push({proc:"Claims decisioning",risk:"Automated adverse decision with no accountable owner",
        control:HUMANLED.test(text)?"Human sign-off on adverse decisions":"None identified",
        type:HUMANLED.test(text)?"Preventive":"Gap",owner:HUMANLED.test(text)?"Claims manager":"Unassigned",
        freq:"Per exception",resid:HUMANLED.test(text)?"Medium":"High"});
    if(/bias|fair|discrimin/i.test(text))
      F.risks.push({proc:"Model management",risk:"Unfair or biased model outcomes",control:"Bias testing and monitoring",
        type:"Detective",owner:"Model risk",freq:"Quarterly",resid:"Medium"});
    if(/data|pdf|unstructured/i.test(text)&&neg)
      F.risks.push({proc:"Data intake",risk:"Poor input quality degrades agent output",control:"Extraction confidence thresholds with manual fallback",
        type:"Preventive",owner:"Data owner",freq:"Continuous",resid:"Medium"});
    if(/audit|regulat|complian/i.test(text))
      F.risks.push({proc:"Regulatory compliance",risk:"Inability to evidence how a decision was made",control:"Decision logging and audit trail",
        type:"Detective",owner:"Compliance",freq:"Continuous",resid:"Low"});
  }

  // ---- governance tiers (3-tier escalation) ----
  if(hit("governance")||hit("leadership")){
    F.gov.push({tier:"Tier 1 \u2014 Operational",scope:"Routine agent output; in-tolerance exceptions",
      owner:"Claims / underwriting supervisor",trigger:"Confidence below threshold, or SLA breach"});
    F.gov.push({tier:"Tier 2 \u2014 Tactical",scope:"Cross-team disputes, policy interpretation, repeat failures",
      owner:"AI operations / domain owner",trigger:"Impact expands beyond one team, or pattern repeats"});
    F.gov.push({tier:"Tier 3 \u2014 Executive",scope:"Policy change, budget, customer or regulatory exposure",
      owner:"AI governance council / exec sponsor",trigger:"Policy or regulatory breach, or material customer impact"});
  }

  // ---- decision rights ----
  if(hit("leadership")||hit("governance")||hit("ownership")){
    if(/decline|adverse|coverage/i.test(text)) F.decisions.push({d:"Final coverage or decline decision",owner:"Chief Claims Officer",rights:"Human-led, non-delegable",human:true});
    if(hit("funding")) F.decisions.push({d:"AI investment and portfolio funding",owner:"CFO with COO",rights:"Executive committee",human:true});
    if(hit("ownership")) F.decisions.push({d:"Target operating model (central / federated / hybrid)",owner:"COO with CIO",rights:"Executive decision",human:true});
    if(/threshold|autonom|limit/i.test(text)) F.decisions.push({d:"Agent autonomy thresholds",owner:"AI governance council",rights:"Council sets, business owns",human:true});
  }

  // ---- roles / processes / metrics ----
  if(hit("workforce")||hit("boundary")){
    if(/adjuster/i.test(text)) F.roles.push({role:"Claims adjuster",from:"Handles every claim end to end",to:"Supervises agents; owns exceptions and empathy-critical contact"});
    if(/underwriter/i.test(text)) F.roles.push({role:"Underwriter",from:"Manual submission review",to:"Reviews agent-prepared risk summaries; owns pricing judgement"});
    if(/service|call|customer/i.test(text)) F.roles.push({role:"Service representative",from:"Answers routine queries",to:"Handles escalations and complex servicing"});
    if(/train|reskill|upskill|skill/i.test(text)) F.roles.push({role:"All operational roles",from:"Process execution",to:"Agent supervision, exception judgement, prompt and output review"});
  }
  const PROC=[[/triage|fnol/i,"FNOL and claims triage","Claims"],[/settle|straight-through|stp/i,"Claim settlement","Claims"],
   [/submission|clearance/i,"Submission intake and clearance","Underwriting"],[/renewal/i,"Renewal review","Underwriting"],
   [/billing|invoice/i,"Billing exception handling","Billing"],[/subrog/i,"Subrogation identification","Claims"],
   [/fraud/i,"Fraud referral","Claims"],[/service|call/i,"Policyholder servicing","Service"]];
  PROC.forEach(([re,name,area])=>{if(re.test(text))F.processes.push({name:name,area:area,
    change:AGENTLED.test(text)?"Agent executes; human handles exceptions":"Agent assists; human decides"});});
  const MET=[[/cycle|time to|speed|fast|days|hours/i,"Cycle time",""],[/cost|expense|ratio/i,"Loss adjustment expense",""],
   [/leakage/i,"Claims leakage",""],[/satisf|nps|customer/i,"Customer satisfaction",""],[/accuracy|quality|error/i,"Decision accuracy",""],
   [/combined ratio/i,"Combined ratio",""],[/straight-through|stp|auto/i,"Straight-through rate",""]];
  MET.forEach(([re,m])=>{if(re.test(text))F.metrics.push({m:m,dim:F.dims[0]?F.dims[0].dim:"ambition"});});

  // ---- capabilities ----
  F.dims.forEach(d=>{
    const cur=d.rd==null?null:d.rd, tgt=d.amb==null?null:d.amb;
    if(cur!=null||tgt!=null) F.caps.push({cap:DNAME(d.dim),cur:cur,tgt:tgt});
  });

  // ---- architecture layers ----
  if(hit("data")||hit("usecase")||hit("boundary")){
    F.layers.push({l:"Engagement",c:"Agent and broker portals, policyholder self-service",o:"Distribution / Service"});
    F.layers.push({l:"Agent layer",c:"Orchestration, prompts, evaluation, guardrails",o:"AI platform team"});
    F.layers.push({l:"Core systems",c:"PolicyCenter, ClaimCenter, BillingCenter workflows",o:"Guidewire platform team"});
    F.layers.push({l:"Data & documents",c:"Unstructured intake, extraction, feature and context store",o:"Data office"});
    F.layers.push({l:"Control plane",c:"Logging, audit trail, model risk, access control",o:"Risk & compliance"});
  }

  // ---- implications + actions ----
  const impl=[], act=[];
  if(hit("governance")&&neg){impl.push("A capability is operating ahead of its accountability model.");act.push({t:"Assign an accountable owner and appeal path for automated adverse decisions.",h:"Now"});}
  if(hit("data")&&neg){impl.push("Data readiness, not model capability, is the binding constraint on scale.");act.push({t:"Fix unstructured intake for submissions and claims documents.",h:"Now"});}
  if(hit("ownership")&&neg){impl.push("Ownership is contested; the target operating model is undeclared.");act.push({t:"Declare the target operating model: central, federated or hybrid.",h:"Next"});}
  if(hit("funding")&&neg){impl.push("Value is not owned where the benefit lands, which will stall scaling.");act.push({t:"Move AI value ownership into business P&L with named owners.",h:"Next"});}
  if(hit("workforce")){impl.push("Role redesign is required before automation targets can be met.");act.push({t:"Reskill operational roles for agent supervision and exception handling.",h:"Next"});}
  if(hit("ambition")){impl.push("Stated ambition should be sequenced against demonstrated readiness.");act.push({t:"Publish a phased plan that sequences ambition against readiness.",h:"Now"});}
  if(hit("boundary")&&HUMANLED.test(text)){impl.push("A human control point is explicitly retained, which is the right pattern to document.");act.push({t:"Document non-delegable decisions and their sign-off evidence.",h:"Now"});}
  if(hit("usecase")&&pos){impl.push("Production use cases exist; the question is governed repeatability, not feasibility.");act.push({t:"Standardise the path from pilot to production with a control gate.",h:"Next"});}
  impl.forEach(x=>F.implications.push({t:x,dim:F.dims[0].dim}));
  act.forEach(a=>F.actions.push(a));
  if(!F.actions.length) F.actions.push({t:"Confirm the operating-model implication with the accountable business owner.",h:"Next"});

  // ---- carrier approach signature ----
  F.carrier={who:speaker,
    ownership:hit("ownership")?(/central/i.test(text)?"Centralised":/federat|business unit/i.test(text)?"Federated":"Hybrid"):null,
    funding:hit("funding")?(/central|pot|pool/i.test(text)?"Central pot":/p&l|business/i.test(text)?"Business P&L":"Mixed"):null,
    posture:pos?"In production":neg?"Constrained":null};
  return F;
}
function paraphrase(text,dim){
  let s=text.replace(/\s+/g," ").trim();
  s=s.replace(/^(well|so|honestly|look|i mean|you know)[,\s]+/i,"");
  const words=s.split(" ");
  if(words.length>14) s=words.slice(0,14).join(" ")+"\u2026";
  if(s.length>96) s=s.slice(0,93).replace(/[,;:\s]\S*$/,"")+"\u2026";
  return s;
}

/* ---- relay health check ---- */
const API_BASE = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
  ? "http://localhost:3001"
  : "https://panel-studio-api.azurewebsites.net";
let relayOk=null;
let whisperAvailable=false;
let ragIndexChunks=0;
async function checkRelay(){
  try{
    const r=await fetch(API_BASE+"/api/health",{method:"GET"});
    if(!r.ok) throw new Error("status "+r.status);
    const d=await r.json();
    relayOk=true;
    S.live=true;
    whisperAvailable=!!d.whisper;
    if(d.rag&&d.rag.chunks) ragIndexChunks=d.rag.chunks;
  }catch(e){
    relayOk=false;
    console.warn("Relay server unreachable:",e.message);
  }
  renderRelayBanner();
}
function renderRelayBanner(){
  let b=document.getElementById("relayBanner");
  if(relayOk===false){
    if(!b){b=document.createElement("div");b.id="relayBanner";b.className="relay-banner";
      document.body.insertBefore(b,document.body.firstChild);}
    b.innerHTML='⚠ Relay server unreachable at '+API_BASE+' — Claude analysis will fall back to rules. <button id="retryRelay">Retry</button>';
    const rb=document.getElementById("retryRelay");if(rb)rb.onclick=checkRelay;
  }else if(b){b.remove();}
}
checkRelay();

/* ---- optional model call ---- */
async function modelAnalyze(text,speaker){
  const schema=`Return ONLY minified JSON, no prose or fences:
{"unmapped":false,"dims":[{"dim":"one of ambition|funding|ownership|usecase|boundary|workforce|data|governance|leadership","chip":"<=14 word paraphrase","amb":0-1|null,"rd":0-1|null,"bnd":0-1|null (boundary only; 0=human-led 1=agent-led),"conf":0-1}],
"themes":["short theme"],"tensions":[{"dim":"","a":"pole A","b":"pole B"}],"agreements":[{"dim":"","label":"<=12 word consensus statement"}],
"implications":[{"t":"<=22 words","dim":""}],"actions":[{"t":"<=18 words","h":"Now|Next|Later"}],
"agents":[{"name":"","fn":"","sys":"","autonomy":"","hitl":""}],
"risks":[{"proc":"","risk":"","control":"","type":"Preventive|Detective|Corrective|Gap","owner":"","freq":"","resid":"Low|Medium|High"}],
"decisions":[{"d":"","owner":"","rights":"","human":true}],
"roles":[{"role":"","from":"","to":""}],"processes":[{"name":"","area":"","change":""}],"metrics":[{"m":"","dim":""}],
"caps":[{"cap":"","cur":0-1|null,"tgt":0-1|null}]}`;
  const sys="You analyse statements from a live P&C insurance executive panel for an operating-model synthesis tool. "+
    "Separate stated ambition from demonstrated readiness. Never invent facts beyond the statement. "+
    "For implications: ONLY include consequences the speaker explicitly states or that follow directly from their exact words — never infer plausible business implications they did not mention. "+
    "For roles and processes: ONLY include roles or process changes the speaker explicitly names — never assume standard roles or generic process improvements. "+
    "For metrics: ONLY include metrics explicitly mentioned or directly measurable from the statement — never infer plausible KPIs that the speaker did not state. "+
    "If the statement is off-topic, return {\"unmapped\":true}. "+schema;
  const ctrl=new AbortController();
  const timeout=setTimeout(()=>ctrl.abort(),45000);
  let r;
  try{
    r=await fetch(API_BASE+"/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({statement:text,speaker:speaker,system:sys,
        messages:[{role:"user",content:"SPEAKER: "+speaker+"\nSTATEMENT: "+text}]}),signal:ctrl.signal});
  }catch(e){
    clearTimeout(timeout);
    throw new Error(e.name==="AbortError"?"timeout — model took too long":e.message||"network error");
  }
  clearTimeout(timeout);
  if(!r.ok){
    const msg=r.status===401?"auth failed — check API key":r.status===403?"forbidden — check proxy access":
      r.status===429?"rate limited — wait and retry":r.status===502?"relay upstream error":r.status===503?"service unavailable":"HTTP "+r.status;
    throw new Error(msg);
  }
  const d=await r.json();
  let raw=(d.content||[]).map(c=>c.text||"").join("").trim();
  const first=raw.indexOf("{"), last=raw.lastIndexOf("}");
  if(first===-1||last===-1) throw new Error("no JSON object in model response");
  raw=raw.slice(first,last+1);
  const o=JSON.parse(raw);
  const DIM_IDS=DIMS.map(d=>d.id);
  const DIM_ALIAS={automation_ambition:"ambition",ambition_level:"ambition",
    fund:"funding",budget:"funding",investment:"funding",
    owner:"ownership",org:"ownership",organization:"ownership",
    use_case:"usecase",use_cases:"usecase",usecases:"usecase",
    human_agent_boundary:"boundary",boundaries:"boundary",automation_boundary:"boundary",
    talent:"workforce",people:"workforce",skills:"workforce",
    data_ai:"data",technology:"data",tech:"data",
    govern:"governance",risk_governance:"governance",compliance:"governance",
    lead:"leadership",decision_rights:"leadership",decisions:"leadership"};
  if(o.dims&&Array.isArray(o.dims)){
    o.dims=o.dims.map(d=>{
      if(d.dim&&!DIM_IDS.includes(d.dim)){
        const mapped=DIM_ALIAS[d.dim.toLowerCase().replace(/[\s-]/g,"_")];
        if(mapped) d.dim=mapped;
      }
      return d;
    }).filter(d=>DIM_IDS.includes(d.dim));
  }
  const result=Object.assign({dims:[],themes:[],tensions:[],agreements:[],implications:[],roles:[],processes:[],metrics:[],
    actions:[],agents:[],risks:[],gov:[],decisions:[],caps:[],layers:[],carrier:null,unmapped:false},o);
  return result;
}

/* ============================================================
   3. REDUCER — merge findings into state (deduped, evidence-linked)
   ============================================================ */
function has(arr,fn){return arr.some(fn);}
function commit(F,u){
  const eid=u.id;
  (F.dims||[]).forEach(d=>{
    const st=S.dims[d.dim]; if(!st) return;
    if(!st.ev.includes(eid)) st.ev.push(eid);
    if(d.amb!=null) st.amb=clamp(d.amb);
    if(d.rd!=null) st.rd=clamp(d.rd);
    if(d.amb!=null&&d.rd!=null){
      if(d.amb>d.rd){ if(!st.ambEv.includes(eid)) st.ambEv.push(eid); }
      else { if(!st.rdEv.includes(eid)) st.rdEv.push(eid); }
    } else if(d.amb!=null){ if(!st.ambEv.includes(eid)) st.ambEv.push(eid); }
    else if(d.rd!=null){ if(!st.rdEv.includes(eid)) st.rdEv.push(eid); }
    if(d.bnd!=null) st.bnd=clamp(d.bnd);
    if(d.chip) st.pos=d.chip;
    if(d.conf!=null) st.conf=clamp(d.conf);
  });
  (F.themes||[]).filter(t=>t&&t.trim()).forEach(t=>{const k=t.toLowerCase();
    if(!S.themes[k]) S.themes[k]={label:t,count:0,ev:[]};
    S.themes[k].count++; if(!S.themes[k].ev.includes(eid))S.themes[k].ev.push(eid);});
  (F.tensions||[]).filter(t=>t.a&&t.a.trim()&&t.b&&t.b.trim()).forEach(t=>{
    const x=S.tensions.find(y=>y.a===t.a&&y.b===t.b);
    if(x){if(!x.ev.includes(eid))x.ev.push(eid);} else S.tensions.push({dim:t.dim,a:t.a,b:t.b,ev:[eid]});});
  (F.agreements||[]).filter(a=>a.label&&a.label.trim()).forEach(a=>{
    const x=S.agreements.find(y=>y.label===a.label);
    if(x){if(!x.ev.includes(eid))x.ev.push(eid);} else S.agreements.push({dim:a.dim,label:a.label,ev:[eid]});});
  (F.implications||[]).filter(i=>i.t&&i.t.trim()).forEach(i=>{if(!has(S.implications,x=>x.t===i.t))S.implications.push({t:i.t,dim:i.dim,ev:[eid]});});
  (F.actions||[]).filter(a=>a.t&&a.t.trim()).forEach(a=>{if(!has(S.actions,x=>x.t===a.t))S.actions.push({t:a.t,h:a.h||"Next",ev:[eid]});});
  (F.agents||[]).filter(a=>a.name&&a.name.trim()).forEach(a=>{const x=S.agents.find(y=>y.name===a.name);
    if(x){if(!x.ev.includes(eid))x.ev.push(eid);} else S.agents.push(Object.assign({ev:[eid]},a));});
  (F.risks||[]).filter(r=>r.risk&&r.risk.trim()).forEach(r=>{if(!has(S.risks,x=>x.risk===r.risk))S.risks.push(Object.assign({ev:[eid]},r));});
  (F.gov||[]).filter(g=>g.tier&&g.tier.trim()).forEach(g=>{if(!has(S.gov,x=>x.tier===g.tier))S.gov.push(Object.assign({ev:[eid]},g));});
  (F.decisions||[]).filter(d=>d.d&&d.d.trim()).forEach(d=>{if(!has(S.decisions,x=>x.d===d.d))S.decisions.push(Object.assign({ev:[eid]},d));});
  (F.roles||[]).filter(r=>r.role&&r.role.trim()).forEach(r=>{if(!has(S.roles,x=>x.role===r.role))S.roles.push(Object.assign({ev:[eid]},r));});
  (F.processes||[]).filter(pr=>pr.name&&pr.name.trim()).forEach(pr=>{if(!has(S.processes,x=>x.name===pr.name))S.processes.push(Object.assign({ev:[eid]},pr));});
  (F.metrics||[]).filter(m=>m.m&&m.m.trim()).forEach(m=>{if(!has(S.metrics,x=>x.m===m.m))S.metrics.push(Object.assign({ev:[eid]},m));});
  (F.caps||[]).filter(c=>c.cap&&c.cap.trim()).forEach(c=>{const x=S.caps.find(y=>y.cap===c.cap);
    if(x){if(c.cur!=null)x.cur=c.cur;if(c.tgt!=null)x.tgt=c.tgt;if(!x.ev.includes(eid))x.ev.push(eid);}
    else S.caps.push(Object.assign({ev:[eid]},c));});
  (F.layers||[]).filter(l=>l.l&&l.l.trim()).forEach(l=>{if(!has(S.layers,x=>x.l===l.l))S.layers.push(Object.assign({ev:[eid]},l));});
  if(F.carrier&&F.carrier.who){
    const c=S.carriers[F.carrier.who]||(S.carriers[F.carrier.who]={who:F.carrier.who,ownership:null,funding:null,posture:null,ev:[]});
    ["ownership","funding","posture"].forEach(k=>{if(F.carrier[k])c[k]=F.carrier[k];});
    if(!c.ev.includes(eid))c.ev.push(eid);
  }
  u.interpreted=true;
  S.log.push({t:Date.now(),ev:eid,dims:(F.dims||[]).map(d=>d.dim)});
  if(S.state==="opening") setState("live");
}

/* ============================================================
   4. INGEST PIPELINE
   ============================================================ */
function addUtterance(text,speaker,source){
  text=(text||"").trim(); if(!text) return null;
  const u={id:uid(),speaker:speaker||"Panelist",text:text,ts:Date.now(),source:source||S.src||"manual",interpreted:false};
  S.utt.push(u); return u;
}
const PIPELINE_STAGES=["ingest","classify","interpret","synthesize","validate"];
let _pipeHideTimer=null;
function pipelineShow(){
  if(_pipeHideTimer){clearTimeout(_pipeHideTimer);_pipeHideTimer=null;}
  const el=document.getElementById("pipelineStrip");
  if(el){el.classList.add("active");el.style.opacity="1";}
}
function pipelineHide(){
  const el=document.getElementById("pipelineStrip");
  if(el){el.style.opacity="0";_pipeHideTimer=setTimeout(()=>{el.classList.remove("active");el.querySelectorAll(".pipe-stage").forEach(s=>{s.className="pipe-stage";});el.querySelectorAll(".pipe-sep").forEach(s=>{s.className="pipe-sep";});el.style.opacity="";_pipeHideTimer=null;},400);}
}
function pipelineSet(stage){
  const el=document.getElementById("pipelineStrip");if(!el)return;
  const idx=PIPELINE_STAGES.indexOf(stage);
  el.querySelectorAll(".pipe-stage").forEach((s,i)=>{
    s.className="pipe-stage"+(i<idx?" done":i===idx?" active":"");
  });
  el.querySelectorAll(".pipe-sep").forEach((s,i)=>{
    s.className="pipe-sep"+(i<idx?" done":"");
  });
}
function pipelineComplete(){
  const el=document.getElementById("pipelineStrip");if(!el)return;
  el.querySelectorAll(".pipe-stage").forEach(s=>{s.className="pipe-stage done";});
  el.querySelectorAll(".pipe-sep").forEach(s=>{s.className="pipe-sep done";});
  setTimeout(pipelineHide,2000);
}

let _interpretQueue=Promise.resolve();
function interpret(text,speaker,source){
  _interpretQueue=_interpretQueue.then(()=>_interpretOne(text,speaker,source)).catch(()=>{});
  return _interpretQueue;
}
async function _interpretOne(text,speaker,source){
  const u=addUtterance(text,speaker,source); if(!u){toast("Nothing to interpret.");return;}
  pipelineShow(); pipelineSet("ingest");
  await new Promise(r=>setTimeout(r,350));
  pipelineSet("classify");
  await new Promise(r=>setTimeout(r,300));
  let F,via="rules";
  if(S.live){
    pipelineSet("interpret");
    for(let attempt=0;attempt<2;attempt++){
      try{ F=await modelAnalyze(u.text,u.speaker); via="model"; break; }
      catch(e){
        if(attempt===0&&!/auth|forbidden|401|403/.test(e.message||"")){
          await new Promise(r=>setTimeout(r,1500));
          continue;
        }
        F=heuristic(u.text,u.speaker);
        const reason=e.message||"unknown error";
        via="rules ("+reason+")";
        console.warn("Model fallback after retries:",reason);
      }
    }
    if(!F){ F=heuristic(u.text,u.speaker); via="rules (retries exhausted)"; }
  } else {
    pipelineSet("interpret");
    await new Promise(r=>setTimeout(r,400));
    F=heuristic(u.text,u.speaker);
  }
  await new Promise(r=>setTimeout(r,400));
  pipelineSet("synthesize");
  u.via=via;
  fetch(API_BASE+"/api/rag",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({statement:text,speaker:speaker})})
    .then(r=>r.ok?r.json():null)
    .then(d=>{if(d&&d.results&&d.results.length){u.rag=d.results;render();}})
    .catch(()=>{});
  const hasContent=(F.dims&&F.dims.length)||(F.themes&&F.themes.length)||(F.tensions&&F.tensions.length)||
    (F.risks&&F.risks.length)||(F.agents&&F.agents.length)||(F.actions&&F.actions.length)||
    (F.implications&&F.implications.length)||(F.decisions&&F.decisions.length)||
    (F.roles&&F.roles.length)||(F.processes&&F.processes.length)||(F.caps&&F.caps.length);
  if(F.unmapped&&!hasContent){ u.unmapped=true; await new Promise(r=>setTimeout(r,500)); pipelineSet("validate"); await new Promise(r=>setTimeout(r,500)); pipelineComplete(); render(); toast("Off-topic \u2014 parked, no change to the picture."); return; }
  await new Promise(r=>setTimeout(r,600));
  pipelineSet("validate");
  await new Promise(r=>setTimeout(r,600));
  pipelineComplete();
  if(S.gate){ S.pending.push({id:"p"+u.id,u:u,F:F,via:via}); render(); toast("Interpretation ready for your review."); }
  else { commit(F,u); render(); toast("Applied ("+via+")."); }
}
function approve(pid){const i=S.pending.findIndex(p=>p.id===pid);if(i<0)return;
  const p=S.pending[i];S.pending.splice(i,1);commit(p.F,p.u);render();toast("Approved and applied.");}
function dismiss(pid){const i=S.pending.findIndex(p=>p.id===pid);if(i<0)return;
  S.pending[i].u.dismissed=true;S.pending.splice(i,1);render();toast("Dismissed.");}

/* ---- .docx text extraction (zero-dependency, pure JS deflate) ---- */
async function inflateRaw(compressed){
  // Approach 1: wrap as valid gzip stream
  try{
    const header=new Uint8Array([0x1f,0x8b,0x08,0x00,0x00,0x00,0x00,0x00,0x00,0x03]);
    const trailer=new Uint8Array(8); // CRC32=0, ISIZE=0 (we'll ignore validation)
    const gzipped=new Uint8Array(header.length+compressed.length+trailer.length);
    gzipped.set(header,0);
    gzipped.set(compressed,header.length);
    gzipped.set(trailer,header.length+compressed.length);
    const ds=new DecompressionStream("gzip");
    const writer=ds.writable.getWriter();
    const reader=ds.readable.getReader();
    const chunks=[];
    writer.write(gzipped).catch(()=>{});
    writer.close().catch(()=>{});
    try{while(true){const{done,value}=await reader.read();if(done)break;chunks.push(value);}}
    catch(e){/* CRC error expected after data is read */}
    if(chunks.length){
      let total=0;chunks.forEach(c=>total+=c.length);
      const out=new Uint8Array(total);let off=0;
      chunks.forEach(c=>{out.set(c,off);off+=c.length;});
      if(out.length>0){console.log("[DOCX] inflate via gzip wrapper →",out.length,"bytes");return out;}
    }
  }catch(e){console.log("[DOCX] gzip wrapper failed:",e.message);}
  // Approach 2: try deflate with zlib header
  try{
    const zlib=new Uint8Array(compressed.length+6);
    zlib[0]=0x78;zlib[1]=0x9C;
    zlib.set(compressed,2);
    const ds=new DecompressionStream("deflate");
    const writer=ds.writable.getWriter();
    const reader=ds.readable.getReader();
    const chunks=[];
    writer.write(zlib).catch(()=>{});
    writer.close().catch(()=>{});
    try{while(true){const{done,value}=await reader.read();if(done)break;chunks.push(value);}}
    catch(e){/* checksum error */}
    if(chunks.length){
      let total=0;chunks.forEach(c=>total+=c.length);
      const out=new Uint8Array(total);let off=0;
      chunks.forEach(c=>{out.set(c,off);off+=c.length;});
      if(out.length>0){console.log("[DOCX] inflate via deflate wrapper →",out.length,"bytes");return out;}
    }
  }catch(e){console.log("[DOCX] deflate wrapper failed:",e.message);}
  // Approach 3: try deflate-raw (correct API name for raw deflate without zlib header)
  try{
    const ds=new DecompressionStream("deflate-raw");
    const writer=ds.writable.getWriter();
    const reader=ds.readable.getReader();
    const chunks=[];
    writer.write(compressed).catch(()=>{});
    writer.close().catch(()=>{});
    try{while(true){const{done,value}=await reader.read();if(done)break;chunks.push(value);}}
    catch(e){}
    if(chunks.length){
      let total=0;chunks.forEach(c=>total+=c.length);
      const out=new Uint8Array(total);let off=0;
      chunks.forEach(c=>{out.set(c,off);off+=c.length;});
      if(out.length>0){console.log("[DOCX] inflate via deflate-raw →",out.length,"bytes");return out;}
    }
  }catch(e){console.log("[DOCX] deflate-raw failed:",e.message);}
  // Approach 4: try the Compression Streams "deflate" which expects zlib wrapper - add proper Adler32
  try{
    const ds=new DecompressionStream("deflate");
    const zlib=new Uint8Array(compressed.length+6);
    zlib[0]=0x78;zlib[1]=0x01;
    zlib.set(compressed,2);
    zlib[compressed.length+2]=0;zlib[compressed.length+3]=0;zlib[compressed.length+4]=0;zlib[compressed.length+5]=1;
    const writer=ds.writable.getWriter();
    const reader=ds.readable.getReader();
    const chunks=[];
    writer.write(zlib).catch(()=>{});
    writer.close().catch(()=>{});
    try{while(true){const{done,value}=await reader.read();if(done)break;chunks.push(value);}}
    catch(e){}
    if(chunks.length){
      let total=0;chunks.forEach(c=>total+=c.length);
      const out=new Uint8Array(total);let off=0;
      chunks.forEach(c=>{out.set(c,off);off+=c.length;});
      if(out.length>0){console.log("[DOCX] inflate via deflate (zlib header) →",out.length,"bytes");return out;}
    }
  }catch(e){}
  console.warn("[DOCX] All inflate approaches failed");
  return new Uint8Array(0);
}
async function extractDocxTextFull(arrayBuf){
  const bytes=new Uint8Array(arrayBuf);
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  let eocdOff=-1;
  for(let i=bytes.length-22;i>=0;i--){if(view.getUint32(i,true)===0x06054b50){eocdOff=i;break;}}
  if(eocdOff<0) throw new Error("Not a valid ZIP/.docx file");
  const cdOff=view.getUint32(eocdOff+16,true);
  const cdCount=view.getUint16(eocdOff+10,true);
  console.log("[DOCX] ZIP entries:",cdCount,"CD offset:",cdOff);
  let docData=null;
  let pos=cdOff;
  for(let i=0;i<cdCount;i++){
    if(pos+46>bytes.length||view.getUint32(pos,true)!==0x02014b50) break;
    const method=view.getUint16(pos+10,true);
    const compSize=view.getUint32(pos+20,true);
    const uncompSize=view.getUint32(pos+24,true);
    const nameLen=view.getUint16(pos+28,true);
    const extraLen=view.getUint16(pos+30,true);
    const commentLen=view.getUint16(pos+32,true);
    const localOff=view.getUint32(pos+42,true);
    const name=new TextDecoder().decode(bytes.slice(pos+46,pos+46+nameLen));
    pos+=46+nameLen+extraLen+commentLen;
    if(name==="word/document.xml"||name==="word\\document.xml"){
      const lv=new DataView(bytes.buffer,bytes.byteOffset+localOff,30);
      const lMethod=lv.getUint16(8,true);
      const lCompSize=lv.getUint32(18,true);
      const lNameLen=lv.getUint16(26,true);
      const lExtraLen=lv.getUint16(28,true);
      const dataStart=localOff+30+lNameLen+lExtraLen;
      const actualCompSize=compSize||lCompSize;
      const raw=bytes.slice(dataStart,dataStart+actualCompSize);
      const actualMethod=method||lMethod;
      console.log("[DOCX] Found word/document.xml, method:",actualMethod,"compSize:",actualCompSize,"uncompSize:",uncompSize);
      if(actualMethod===0) docData=raw;
      else if(actualMethod===8) docData=await inflateRaw(raw);
      break;
    }
  }
  if(!docData||!docData.length){
    console.warn("[DOCX] Decompression route failed. Scanning raw bytes for <w:t> tags...");
    const rawStr=new TextDecoder("utf-8",{fatal:false}).decode(bytes);
    const tMatches=[...rawStr.matchAll(/<w:t[^>]*>([^<]+)<\/w:t>/g)].map(m=>m[1]);
    if(tMatches.length){
      console.log("[DOCX] Raw scan found",tMatches.length,"text runs");
      return tMatches.join(" ").replace(/\s+/g," ").trim();
    }
    throw new Error("Could not extract text from .docx file");
  }
  const xml=new TextDecoder().decode(docData);
  console.log("[DOCX] document.xml length:",xml.length);
  const lines=[];
  const paraRe=/<w:p[\s>][\s\S]*?<\/w:p>/g;
  let pm;
  while((pm=paraRe.exec(xml))!==null){
    let line="";
    const tRe=/<w:t[^>]*>([^<]*)<\/w:t>/g;
    let tm;
    while((tm=tRe.exec(pm[0]))!==null) line+=tm[1];
    if(line.trim()) lines.push(line.trim());
  }
  if(!lines.length){
    const stripped=xml.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
    if(stripped.length>20) lines.push(...stripped.split(/\.\s+/).filter(s=>s.trim().split(/\s+/).length>3));
  }
  console.log("[DOCX] Extracted",lines.length,"lines");
  if(!lines.length) throw new Error("Document.xml found but contained no extractable text");
  return lines.join("\n");
}

/* ---- transcript / VTT ---- */
function parseTranscript(raw){
  const out=[];
  if(/-->/.test(raw)){ // WebVTT / SRT (Teams, Zoom, Webex exports)
    raw.split(/\r?\n\r?\n/).forEach(block=>{
      const lines=block.split(/\r?\n/).filter(l=>l.trim()&&!/^WEBVTT/i.test(l)&&!/^\d+$/.test(l.trim())&&!/-->/.test(l));
      if(!lines.length) return;
      let speaker="Panelist", text=lines.join(" ").trim();
      const m=text.match(/^<v\s+([^>]+)>(.*)$/)||text.match(/^([A-ZÀ-ɏ][A-Za-zÀ-ɏ.'\- ]{1,40}):\s*(.*)$/);
      if(m){speaker=m[1].trim();text=m[2].trim();}
      text=text.replace(/<\/?[^>]+>/g,"").trim();
      if(text) out.push({speaker:speaker,text:text});
    });
  } else {
    const META=/^(season \d|episode \d|©|copyright|subscribe|subscribe on|tune in|loving|digging|welcome back|for more|be sure to)/i;
    raw.split(/\r?\n/).forEach(l=>{
      l=l.trim(); if(!l) return;
      if(META.test(l)) return;
      const m=l.match(/^\[?\d{0,2}:?\d{0,2}:?\d{0,2}\]?\s*([A-ZÀ-ɏ][A-Za-zÀ-ɏ.'\- ]{1,40}):\s*(.*)$/)||l.match(/^([A-ZÀ-ɏ][A-Za-zÀ-ɏ.'\- ]{1,40}):\s*(.*)$/);
      if(m&&m[2].trim()) out.push({speaker:m[1].trim(),text:m[2].trim()});
      else out.push({speaker:"Panelist",text:l});
    });
  }
  // merge very short fragments into previous turn (caption chunking)
  const merged=[];
  out.forEach(o=>{
    const p=merged[merged.length-1];
    if(p&&p.speaker===o.speaker&&(o.text.length<45||!/[.!?]$/.test(p.text))) p.text=(p.text+" "+o.text).trim();
    else merged.push(o);
  });
  return merged.filter(m=>m.text.split(/\s+/).length>3);
}
function showProgress(current,total,label){
  const bar=document.getElementById("progressBar");
  const fill=document.getElementById("progFill");
  const pct=document.getElementById("progPct");
  const lbl=document.getElementById("progLabel");
  if(!bar)return;
  if(total===0){bar.classList.remove("visible");return;}
  bar.classList.add("visible");
  const pctVal=Math.round((current/total)*100);
  fill.style.width=pctVal+"%";
  pct.textContent=pctVal+"%";
  if(label) lbl.textContent=label;
}
async function ingestTranscript(raw,autoApply){
  const nonAscii=(raw.slice(0,500).match(/[^\x20-\x7E\r\n\t]/g)||[]).length;
  if(nonAscii>raw.slice(0,500).length*0.3){toast("File appears to be binary (not readable text). For Word documents, use a .docx file.");return;}
  const turns=parseTranscript(raw);
  if(!turns.length){toast("No usable turns found in that transcript.");return;}
  const prevGate=S.gate; if(autoApply) S.gate=false;
  showProgress(0,turns.length,"Interpreting transcript…");
  for(let i=0;i<turns.length;i++){
    await interpret(turns[i].text,turns[i].speaker,"transcript");
    showProgress(i+1,turns.length,"Interpreting transcript… ("+turns[i].speaker+")");
  }
  showProgress(turns.length,turns.length,"Interpretation complete");
  S.gate=prevGate; render(); toast("Ingested "+turns.length+" turns.");
  setTimeout(()=>showProgress(0,0),3000);
}

/* ---- live microphone (Web Speech API + Whisper mode) ---- */
const MIC={rec:null,on:false,buf:"",useWhisper:false,whisperRec:null,whisperStream:null};
function micSupported(){return !!(window.SpeechRecognition||window.webkitSpeechRecognition);}
function micToggle(){
  if(MIC.on){ if(MIC.rec) MIC.rec.stop(); MIC.on=false; setSrc("Mic (stopped)",false); render(); return; }
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast("This browser has no built-in speech recognition. Use Chrome or Edge, or ingest a transcript.");return;}
  const r=new SR(); MIC.rec=r; r.continuous=true; r.interimResults=true; r.lang="en-US";
  r.onresult=e=>{
    let fin="";
    for(let i=e.resultIndex;i<e.results.length;i++){ if(e.results[i].isFinal) fin+=e.results[i][0].transcript; }
    if(fin.trim()){
      MIC.buf+=" "+fin.trim();
      const el=document.getElementById("micBuf"); if(el) el.textContent=MIC.buf.trim();
      // auto-segment on sentence end or length
      if(/[.!?]\s*$/.test(fin)||MIC.buf.split(/\s+/).length>28){
        const seg=MIC.buf.trim(); MIC.buf="";
        const sp=(document.getElementById("micWho")||{}).value||"Panelist";
        interpret(seg,sp,"microphone");
      }
    }
  };
  r.onerror=ev=>{ toast("Microphone capture error: "+(ev.error||"unknown")+". Falling back to manual entry."); MIC.on=false; setSrc("Mic (error)",false); render(); };
  r.onend=()=>{ if(MIC.on){ try{r.start();}catch(e){} } };
  try{ r.start(); MIC.on=true; setSrc("Live microphone",true); toast("Listening. Speech is segmented into turns automatically."); }
  catch(e){ toast("Could not start the microphone."); }
  render();
}
function micWhisperToggle(){
  if(MIC.on){ micWhisperStop(); return; }
  if(!whisperAvailable){toast("Whisper not available. Set OPENAI_API_KEY on the relay server.");return;}
  navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
    MIC.whisperStream=stream;
    const mimeType=MediaRecorder.isTypeSupported("audio/webm;codecs=opus")?"audio/webm;codecs=opus":"audio/webm";
    const recorder=new MediaRecorder(stream,{mimeType});
    MIC.whisperRec=recorder;
    let sending=false;
    recorder.ondataavailable=async(e)=>{
      if(!e.data||!e.data.size||sending||!MIC.on)return;
      sending=true;
      try{
        const base64=await blobToBase64(e.data);
        const res=await fetch(API_BASE+"/api/transcribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({audio:base64,mimeType})});
        if(res.ok){
          const d=await res.json();
          if(d.text&&d.text.trim()){
            const el=document.getElementById("micBuf");if(el)el.textContent=d.text.trim();
            const sp=(document.getElementById("micWho")||{}).value||"Panelist";
            interpret(d.text.trim(),sp,"microphone");
          }
        }
      }catch(err){}
      sending=false;
    };
    recorder.start(5000);
    MIC.on=true;
    setSrc("Live microphone (Whisper)",true);
    toast("Listening via OpenAI Whisper. Audio is sent to the server every 5 seconds.");
    render();
  }).catch(e=>{toast("Could not access microphone: "+e.message);});
}
function micWhisperStop(){
  MIC.on=false;
  if(MIC.whisperRec){try{MIC.whisperRec.stop();}catch(e){} MIC.whisperRec=null;}
  if(MIC.whisperStream){MIC.whisperStream.getTracks().forEach(t=>t.stop()); MIC.whisperStream=null;}
  setSrc("Mic (stopped)",false); render();
}

/* ---- meeting audio capture (Teams / Webex / Zoom tab or window) ---- */
const CAP={stream:null,rec:null,chunks:[],on:false,ctx:null,raf:null,level:0,started:0,ws:null,scriptNode:null,speechRec:null,transcribing:false,sent:0,received:0,lastText:"",allText:""};
async function capToggle(){
  if(CAP.on){ stopCap(); return; }
  if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){toast("This browser cannot capture tab or window audio.");return;}
  try{
    const st=await navigator.mediaDevices.getDisplayMedia({video:true,audio:{echoCancellation:false,noiseSuppression:false}});
    const at=st.getAudioTracks();
    if(!at.length){ st.getTracks().forEach(t=>t.stop()); toast("No audio track. Re-share and tick \u201cShare tab audio\u201d.");return; }
    CAP.stream=st; CAP.on=true; CAP.started=Date.now(); CAP.chunks=[];
    try{ CAP.rec=new MediaRecorder(new MediaStream(at)); CAP.rec.ondataavailable=e=>{if(e.data&&e.data.size)CAP.chunks.push(e.data);}; CAP.rec.start(1000); }catch(e){}
    // audio context for level meter + live transcription streaming
    CAP.ctx=new (window.AudioContext||window.webkitAudioContext)();
    const srcN=CAP.ctx.createMediaStreamSource(new MediaStream(at));
    const an=CAP.ctx.createAnalyser(); an.fftSize=512; srcN.connect(an);
    const buf=new Uint8Array(an.frequencyBinCount);
    (function loop(){ if(!CAP.on)return; an.getByteFrequencyData(buf);
      let s=0; for(let i=0;i<buf.length;i++)s+=buf[i];
      CAP.level=Math.min(100,Math.round((s/buf.length)*1.6));
      const m=document.getElementById("capLvl"); if(m)m.style.width=CAP.level+"%";
      const d=document.getElementById("capDur"); if(d)d.textContent=Math.round((Date.now()-CAP.started)/1000)+"s";
      CAP.raf=requestAnimationFrame(loop); })();
    // live transcription: resample to 16kHz mono PCM and stream via WebSocket
    capStartTranscription(srcN);
    st.getVideoTracks().forEach(t=>t.addEventListener("ended",stopCap));
    at.forEach(t=>t.addEventListener("ended",stopCap));
    setSrc("Meeting audio",true); render();
    toast("Capturing and transcribing meeting audio live.");
  }catch(e){ toast("Screen or tab share was cancelled."); }
}
function capStartTranscription(sourceNode){
  CAP.transcribing=true;
  const audioStream=new MediaStream(CAP.stream.getAudioTracks());
  const mimeType=MediaRecorder.isTypeSupported("audio/webm;codecs=opus")?"audio/webm;codecs=opus":"audio/webm";
  const CHUNK_MS=8000;
  const queue=[];
  let processing=false;
  const recentTexts=[];
  async function processQueue(){
    if(processing||!queue.length)return;
    processing=true;
    while(queue.length&&CAP.on){
      const blob=queue.shift();
      CAP.sent++;
      const cs=document.getElementById("capStats");if(cs)cs.textContent="Chunks sent: "+CAP.sent+" | Transcriptions: "+CAP.received;
      try{
        const base64=await blobToBase64(blob);
        const res=await fetch(API_BASE+"/api/transcribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({audio:base64,mimeType})});
        if(res.ok){
          const d=await res.json();
          if(d.text&&d.text.trim()){
            const txt=d.text.trim();
            // Dedup: skip if this text substantially overlaps recent transcriptions
            const norm=txt.toLowerCase().replace(/[^a-z0-9 ]/g,"").trim();
            const isDup=recentTexts.some(prev=>{
              if(norm===prev)return true;
              if(norm.length>20&&prev.includes(norm.slice(0,Math.floor(norm.length*0.7))))return true;
              if(prev.length>20&&norm.includes(prev.slice(0,Math.floor(prev.length*0.7))))return true;
              return false;
            });
            CAP.received++;
            CAP.lastText=txt;
            CAP.allText=(CAP.allText?CAP.allText+" ":"")+txt;
            const el=document.getElementById("capTranscript");
            if(el){el.textContent=CAP.allText;el.style.display="block";el.scrollTop=el.scrollHeight;}
            const cs2=document.getElementById("capStats");if(cs2)cs2.textContent="Chunks sent: "+CAP.sent+" | Transcriptions: "+CAP.received;
            if(!isDup){
              recentTexts.push(norm);
              if(recentTexts.length>20)recentTexts.shift();
              const sp=(document.getElementById("capWho")||{}).value||"Panelist";
              interpret(txt,sp,"meeting-live");
            } else {
              console.log("[Cap] Skipping duplicate transcription:",txt.slice(0,50));
            }
          }
        }
      }catch(err){}
    }
    processing=false;
  }
  const SILENCE_THRESHOLD=3;
  let peakLevel=0;
  const levelSampler=setInterval(()=>{if(!CAP.on){clearInterval(levelSampler);return;} peakLevel=Math.max(peakLevel,CAP.level);},200);
  function startChunkRecorder(){
    if(!CAP.on)return;
    peakLevel=0;
    const rec=new MediaRecorder(audioStream,{mimeType});
    CAP.transRec=rec;
    rec.ondataavailable=(e)=>{
      if(!e.data||!e.data.size||!CAP.on)return;
      if(peakLevel<SILENCE_THRESHOLD){
        console.log("[Cap] Skipping silent chunk (peak level:"+peakLevel+")");
        const cs=document.getElementById("capStats");if(cs)cs.textContent="Chunks sent: "+CAP.sent+" | Transcriptions: "+CAP.received+" (silent — skipped)";
        return;
      }
      peakLevel=0;
      queue.push(e.data);
      processQueue();
    };
    rec.onstop=()=>{if(CAP.on)startChunkRecorder();};
    rec.start();
    setTimeout(()=>{if(rec.state==="recording")rec.stop();},CHUNK_MS);
  }
  startChunkRecorder();
  const el=document.getElementById("capStatus");if(el)el.textContent="Live transcription active";
}
function blobToBase64(blob){
  return new Promise((resolve)=>{
    const reader=new FileReader();
    reader.onloadend=()=>resolve(reader.result.split(",")[1]);
    reader.readAsDataURL(blob);
  });
}
function stopCap(){
  CAP.on=false;
  if(CAP.raf)cancelAnimationFrame(CAP.raf);
  if(CAP.speechRec){try{CAP.speechRec.stop();}catch(e){} CAP.speechRec=null;}
  if(CAP.transRec){try{CAP.transRec.stop();}catch(e){} CAP.transRec=null;}
  if(CAP.scriptNode){try{CAP.scriptNode.disconnect();}catch(e){} CAP.scriptNode=null;}
  if(CAP.ws){try{CAP.ws.close();}catch(e){} CAP.ws=null;}
  CAP.transcribing=false; CAP.sent=0; CAP.received=0; CAP.lastText=""; CAP.allText="";
  try{ if(CAP.rec&&CAP.rec.state!=="inactive")CAP.rec.stop(); }catch(e){}
  try{ if(CAP.stream)CAP.stream.getTracks().forEach(t=>t.stop()); }catch(e){}
  try{ if(CAP.ctx)CAP.ctx.close(); }catch(e){}
  setSrc("Meeting audio (stopped)",false); render();
}
function capDownload(){
  if(!CAP.chunks.length){toast("Nothing recorded yet.");return;}
  const b=new Blob(CAP.chunks,{type:"audio/webm"});
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="meeting-audio.webm";a.click();
  toast("Audio saved. Transcribe it, then ingest the transcript.");
}

/* ---- presets ---- */
const PRESETS=[
 {who:"Chief Data / AI Officer",tag:"funding",text:"We fund AI from a central innovation pot, and honestly nothing sits in the business P&L yet."},
 {who:"CIO",tag:"ownership",text:"Our central AI team owns everything today \u2014 every model, every agent, every prompt."},
 {who:"COO",tag:"contradiction",text:"But the business units are getting impatient. They want their own AI budgets and their own teams."},
 {who:"Chief Claims Officer",tag:"governance gap",text:"We auto-approve simple auto claims straight through and it is live in production, but we have not decided who owns it when the model declines a claim \u2014 that lands on whichever adjuster picks it up."},
 {who:"Chief Claims Officer",tag:"roles",text:"Adjusters will not be replaced. They will supervise the agents, handle the exceptions and do the calls that need empathy."},
 {who:"Chief Data / AI Officer",tag:"data",text:"Our data is the blocker. Half our submissions still arrive as PDFs and the extraction quality is not there yet."},
 {who:"CEO",tag:"ambition",text:"We want to be the most automated carrier in our segment within two years."},
 {who:"Chief Underwriting Officer",tag:"control",text:"We will not let an agent make a final coverage decision without a human sign-off. That stays with an underwriter."},
 {who:"Chief Underwriting Officer",tag:"fraud",text:"Fraud scoring runs on every claim now, and the audit trail is logged for the regulator."},
 {who:"Audience",tag:"off-topic",text:"The coffee here is excellent, by the way."}
];

/* ============================================================
   5. DERIVED VIEWS
   ============================================================ */
function gaps(){return DIMS.map(d=>{const s=S.dims[d.id];
  if(!s.ev.length||s.amb==null||s.rd==null)return null;
  return {dim:d.id,name:d.name,amb:s.amb,rd:s.rd,gap:s.amb-s.rd,ev:s.ev};})
  .filter(Boolean).sort((a,b)=>b.gap-a.gap);}
function activeDims(){return DIMS.filter(d=>S.dims[d.id].ev.length);}
function themeList(){return Object.values(S.themes).sort((a,b)=>b.count-a.count);}
function coverage(){return Math.round(activeDims().length/DIMS.length*100);}
function boundaryVal(){return S.dims.boundary.bnd;}
function takeaway(){
  const g=gaps().filter(x=>x.gap>=.25), t=S.tensions[0];
  if(!activeDims().length) return "Add panel input, then resolve. The takeaway is written from the evidence captured.";
  const parts=[];
  parts.push("Ambition runs ahead of readiness on <b>"+g.length+" of "+DIMS.length+"</b> dimensions.");
  if(t) parts.push("The unresolved trade-off is <b>"+t.a.toLowerCase()+" versus "+t.b.toLowerCase()+"</b>.");
  const unowned=S.risks.filter(r=>/unassigned|none identified|gap/i.test(r.owner+" "+r.control+" "+r.type)).length;
  if(unowned) parts.push("<b>"+unowned+"</b> automated decision path"+(unowned>1?"s have":" has")+" no accountable owner.");
  parts.push("Fix control and data before scaling.");
  return parts.join(" ");
}
function clientQuestions(){
  const qs=[];
  // From tensions \u2014 unresolved trade-offs become boardroom questions
  S.tensions.slice(0,3).forEach(t=>{
    qs.push(`We heard '${t.a}' vs '${t.b}' \u2014 which side of that bet are we on, and what do we lose by waiting?`);
  });
  // From unowned decisions \u2014 accountability gaps become urgent questions
  const unowned=S.decisions.filter(d=>!d.owner||/tbd|unassigned|unclear/i.test(d.owner));
  unowned.slice(0,2).forEach(d=>{
    qs.push(`Who in our organisation owns the decision on '${d.d.toLowerCase()}'? If no one, what happens when it fails?`);
  });
  // From implications \u2014 direct consequences become strategic questions
  S.implications.slice(0,2).forEach(i=>{
    qs.push(`The panel said '${i.t.toLowerCase()}' \u2014 is that true for us? What changes if it is?`);
  });
  // From risks with no control
  const uncontrolled=S.risks.filter(r=>!r.control||/none/i.test(r.control));
  if(uncontrolled.length){
    qs.push(`'${uncontrolled[0].risk}' has no control in place \u2014 who is accountable when this surfaces in a regulatory review?`);
  }
  // From agents \u2014 autonomy questions
  const highAuton=S.agents.filter(a=>a.autonomy&&/high|full|autonomous/i.test(a.autonomy));
  if(highAuton.length){
    qs.push(`We are running '${highAuton[0].name}' at high autonomy \u2014 does our board know, and have they signed off on the risk appetite?`);
  }
  // From agreements \u2014 consensus can still need local validation
  if(S.agreements.length>=2){
    qs.push(`The room agreed on '${S.agreements[0].label.toLowerCase()}' \u2014 but does that consensus hold in our regulatory environment?`);
  }
  // From gaps \u2014 ambition vs readiness
  const g=gaps().filter(x=>x.gap>=0.25);
  if(g.length){
    qs.push(`Our biggest readiness gap is in ${g[0].name} (${Math.round(g[0].gap*100)}% gap) \u2014 what is the 90-day plan to close it?`);
  }
  // Deduplicate and cap at 5
  return qs.slice(0,5);
}
const CLIENT_QS_FALLBACK=[
 "What was said on that stage that changes what we do on Monday?",
 "Which of our current bets just got validated \u2014 and which just got riskier?",
 "If we brought our board into this room right now, what would we not be able to answer?",
 "Where are we moving fast without the governance to match?",
 "What did a competitor just signal that we have no response to?"
];

/* ============================================================
   6. ARTIFACT REGISTRY
   ============================================================ */
const ARTS=[
 {id:"agentmap", name:"AI agent ecosystem map",
  ready:()=>S.agents.filter(a=>a.name&&a.name.trim()).length>0,
  need:"Mention at least one use case or agent (claims triage, submission intake, fraud, billing, service).",
  how:"Groups every agent detected in the conversation by the function it serves, with its autonomy level, the system it touches and the human checkpoint that governs it.",
  csuite:"This is your AI workforce inventory. It tells you which processes are already agent-driven, how much autonomy each has, and where the human guardrails sit. If a box has no checkpoint — that is your risk.",
  render:()=>{
    const valid=S.agents.filter(a=>a.name&&a.name.trim());
    const groups={};
    valid.forEach(a=>{const k=a.sys||"Other";(groups[k]=groups[k]||[]).push(a);});
    if(!Object.keys(groups).length) return '<div class="empty"><b>No named agents detected</b>Mention specific agent roles (claims triage agent, fraud detection agent) to populate this map.</div>';
    return '<div class="amap">'+Object.keys(groups).map(k=>
      '<div class="alane"><div class="lh">'+esc(k)+'</div><div class="acards">'+
      groups[k].map(a=>'<div class="ac"><b>'+esc(a.name)+'</b><span>'+esc(a.fn||"")+'</span>'+
        '<div style="margin-top:4px"><span class="tag g">'+esc(a.autonomy||"Act with review")+'</span></div>'+
        '<span class="hitl">'+esc(a.hitl||"Human review")+'</span> '+evBadge(a.ev)+'</div>').join("")+
      '</div></div>').join("")+'</div>'+
      '<div class="note">Autonomy is read from the language used on stage: assist, act with review, or high autonomy within thresholds. Every agent carries the human checkpoint that was described for it.</div>';
  }},

 {id:"tom", name:"Future-state operating model",
  ready:()=>activeDims().length>=3,
  need:"Cover at least three operating-model dimensions.",
  how:"Frames the target operating model on the POTI structure used in Managing Successful Programmes \u2014 Processes, Organisation, Technology, Information \u2014 with each element populated only from panel evidence.",
  csuite:"This is your transformation blueprint. Each quadrant shows one pillar of your future operating model \u2014 built only from what was evidenced in the room. Gaps in a quadrant mean that pillar has no mandate yet.",
  render:()=>{
    const bv=boundaryVal();
    const POTI=[
      {k:"Processes",dims:["usecase","boundary"],d:"The business workflows and operational rules that change when AI enters the value chain.",
        target:()=>{
          const uc=S.dims.usecase,bd=S.dims.boundary;
          if(!uc.ev.length&&!bd.ev.length) return null;
          const parts=[];
          if(uc.ev.length) parts.push("AI-augmented workflows are live in production"+(S.processes.length?" across "+S.processes.map(p=>p.area.toLowerCase()).filter((v,i,a)=>a.indexOf(v)===i).join(", "):""));
          if(bd.ev.length&&bv!=null) parts.push("with "+(bv>.6?"agent-led":"human-led")+" execution gated by confidence thresholds and defined escalation paths");
          else if(bd.ev.length) parts.push("with a defined human-agent boundary determining which decisions are delegable");
          return parts.join(", ")+".";}},
      {k:"Organisation",dims:["ownership","workforce","leadership"],d:"The people, roles, reporting lines and decision rights that govern AI-augmented operations.",
        target:()=>{
          const ow=S.dims.ownership,wf=S.dims.workforce,ld=S.dims.leadership;
          if(!ow.ev.length&&!wf.ev.length&&!ld.ev.length) return null;
          const parts=[];
          const carrier=Object.values(S.carriers)[0];
          if(ow.ev.length) parts.push((carrier&&carrier.ownership?carrier.ownership:"Declared")+" AI ownership model with accountability embedded in the business");
          if(wf.ev.length) parts.push("workforce roles redesigned for agent supervision, exception handling and human-in-the-loop oversight");
          if(ld.ev.length) parts.push("decision rights codified so non-delegable choices remain with named owners");
          return parts.join("; ")+".";}},
      {k:"Technology",dims:["data"],d:"The platforms, systems, integrations and infrastructure enabling AI capabilities.",
        target:()=>{
          const dt=S.dims.data;
          if(!dt.ev.length) return null;
          if(dt.rd!=null&&dt.rd<.4) return "Structured data pipelines replacing manual intake, with extraction confidence thresholds gating automation readiness.";
          if(dt.rd!=null&&dt.rd>=.4) return "Data foundations operational with automated ingestion, quality scoring and structured feeds into decisioning models.";
          return "Data and technology stack aligned to support AI-driven processing with quality gates at each stage.";}},
      {k:"Information",dims:["data","governance"],d:"The data, metrics, audit trails and reporting needed for oversight and decision-making.",
        target:()=>{
          const dt=S.dims.data,gv=S.dims.governance;
          if(!dt.ev.length&&!gv.ev.length) return null;
          const parts=[];
          if(gv.ev.length) parts.push("Full audit trail for every automated decision with explainability evidence for regulators");
          if(dt.ev.length) parts.push("real-time metrics on model performance, throughput and exception rates");
          if(S.risks.length) parts.push("risk-and-control framework mapping each automated process to its accountable owner");
          return parts.join("; ")+".";}}
    ];
    let h='<table><thead><tr><th>POTI element</th><th>Target state (from the panel)</th><th>Evidence</th></tr></thead><tbody>';
    POTI.forEach(p=>{
      const ev=[].concat.apply([],p.dims.map(id=>S.dims[id].ev));
      const target=p.target();
      h+='<tr><td><b>'+p.k+'</b><div class="m" style="color:var(--ink3);font-size:10.5px">'+esc(p.d)+'</div></td><td style="line-height:1.6">'+
        (target?esc(target):'<span style="color:var(--ink3)">Not yet evidenced</span>')+'</td><td>'+evBadge(ev)+'</td></tr>';
    });
    h+='</tbody></table>';
    h+='<div class="note">POTI anchors the future state in four categories that stakeholders recognise, and pairs with the as-is view to shape the change plan (Managing Successful Programmes framework). Target states are inferred from panel evidence, not assumed.</div>';
    return h;
  }},

 {id:"hai", name:"Human & AI workflow model",
  ready:()=>S.processes.length>0||boundaryVal()!=null,
  need:"Describe a process or where the human/agent line sits.",
  how:"Shows a swim-lane flow diagram mapping who owns each step of the insurance value chain — human or agent — with visual handoff indicators where control passes between actors.",
  csuite:"Read this as your accountability map. Every row shows who touches the work — human or machine — and the exact handoff point. If a handoff has no checkpoint, that is where errors compound unseen.",
  render:()=>{
    const b=boundaryVal();
    const bEv=S.dims.boundary?S.dims.boundary.ev:[];
    const bQuotes=bEv.map(eid=>S.utt.find(u=>u.id===eid)).filter(Boolean);
    const truncQ=u=>{const w=u.text.split(/\s+/);return w.length>20?w.slice(0,20).join(" ")+"…":u.text;};
    const intakeProcs=S.processes.filter(p=>/fnol|triage|submission|intake/i.test(p.name));
    const steps=[
      {n:"01",t:"Intake & Triage",own:"agent",
        ck:intakeProcs.length?"Agent classifies and routes "+intakeProcs.map(p=>p.name.toLowerCase()).join(", ")+". Confidence scoring determines if human review is needed.":"Agent receives, extracts, and classifies incoming work. Routes to human when confidence falls below threshold."},
      {n:"02",t:"Assessment",own:(b!=null&&b>.5)?"agent":"human",
        ck:(b!=null&&b>.5)?"Agent evaluates complexity, assembles case file with comparables and history. Flags anomalies for human review.":"Human reviews case materials and context. Agent surfaces relevant data, prior decisions, and risk indicators."},
      {n:"03",t:"Decision",own:(b!=null&&b>.7)?"agent":"human",
        ck:(b!=null&&b>.7)?"Agent decides within delegated authority limits"+(b!=null?" (boundary at "+Math.round(b*100)+"% autonomy)":"")+". Adverse or above-limit cases escalate to human.":"Human makes the final call on coverage, pricing, or settlement. Agent provides recommendation with supporting evidence."},
      {n:"04",t:"Exception & Escalation",own:"human",
        ck:S.risks.length?"Human owns all exceptions: "+S.risks.slice(0,2).map(r=>r.risk.toLowerCase().replace(/^automated\s+/,"")).join("; ")+". Non-delegable.":"Human handles adverse decisions, complex negotiations, regulatory judgement, and empathy-critical interactions. Non-delegable."},
      {n:"05",t:"Feedback & Learning",own:"agent",
        ck:"Agent captures decision patterns, measures drift, and surfaces improvement signals. Human approves threshold adjustments before redeployment."}
    ];
    function splitDesc(p){
      const bv=b!=null?b:0.5;const area=(p.area||"").toLowerCase();
      if(bv>=0.7){
        if(/claims/i.test(area))return "Agent handles end-to-end within authority. Human reviews sample output and manages exceptions that breach thresholds.";
        if(/underwriting/i.test(area))return "Agent processes and recommends. Human approves final pricing and coverage terms above delegated authority.";
        return "Agent executes the process. Human sets guardrails and handles escalations.";
      }
      if(bv>=0.5){
        if(/claims/i.test(area))return "Agent triages and prepares. Human makes settlement decisions above threshold; agent settles simple claims within limits.";
        if(/underwriting/i.test(area))return "Agent assembles risk summary and drafts referral. Human owns the accept/decline decision and pricing judgement.";
        return "Agent prepares and recommends. Human decides on complex or high-value cases.";
      }
      if(/claims/i.test(area))return "Human leads the claims process. Agent provides document extraction, data lookup, and administrative support.";
      if(/underwriting/i.test(area))return "Human leads with agent assistance for data gathering, loss-run analysis, and comparable search.";
      return "Human leads the process. Agent provides research, extraction, and preparation support.";
    }
    let h='<div style="margin-bottom:14px;padding:10px 14px;background:var(--sunk);border-radius:var(--r2);font-size:10.5px;color:var(--ink2);line-height:1.6">';
    h+='<div style="font-weight:700;margin-bottom:6px;color:var(--ink)">How to read this operating model</div>';
    h+='<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center">';
    h+='<div><span class="ow agent" style="font-size:9px;padding:2px 8px;vertical-align:middle">Agent</span> AI owns this step</div>';
    h+='<div><span class="ow human" style="font-size:9px;padding:2px 8px;vertical-align:middle">Human</span> Person owns this step</div>';
    h+='<div><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--accent);vertical-align:middle;margin-right:4px"></span> Handoff point</div>';
    h+='</div>';
    h+='<div style="margin-top:6px;color:var(--ink3)">Ownership derived from panel boundary position: '+(b!=null?'<b style="color:var(--ink)">'+Math.round(b*100)+'% agent autonomy</b>':'not yet stated')+'.</div>';
    h+='</div>';
    h+='<div class="wf-swim" style="--wf-steps:'+steps.length+'">';
    h+='<div class="wf-swim-lbl wf-swim-lbl-h">Human</div>';
    steps.forEach(function(s,i){
      var col=i+2;
      if(s.own==="human"){
        h+='<div class="wf-cell" style="grid-column:'+col+';grid-row:1">';
        h+='<div class="wf-step human">';
        h+='<div style="font-family:var(--mono);font-size:9px;color:var(--ink3)">'+s.n+'</div>';
        h+='<div style="font-size:12.5px;font-weight:700;margin:4px 0 6px;color:var(--ink)">'+s.t+'</div>';
        h+='<div style="font-size:10px;color:var(--ink2);line-height:1.4">'+esc(s.ck)+'</div>';
        h+='</div></div>';
      } else {
        h+='<div class="wf-cell-empty" style="grid-column:'+col+';grid-row:1"></div>';
      }
    });
    h+='<div class="wf-swim-mid" style="grid-column:1/-1;grid-row:2"></div>';
    steps.forEach(function(s,i){
      var col=i+2;var prev=steps[i-1];
      if(prev&&prev.own!==s.own){
        h+='<div class="wf-xover" style="grid-column:'+col+';grid-row:2"><div class="wf-xover-dot"></div></div>';
      }
    });
    h+='<div class="wf-swim-lbl wf-swim-lbl-a">Agent</div>';
    steps.forEach(function(s,i){
      var col=i+2;
      if(s.own==="agent"){
        h+='<div class="wf-cell" style="grid-column:'+col+';grid-row:3">';
        h+='<div class="wf-step agent">';
        h+='<div style="font-family:var(--mono);font-size:9px;color:var(--ink3)">'+s.n+'</div>';
        h+='<div style="font-size:12.5px;font-weight:700;margin:4px 0 6px;color:var(--ink)">'+s.t+'</div>';
        h+='<div style="font-size:10px;color:var(--ink2);line-height:1.4">'+esc(s.ck)+'</div>';
        h+='</div></div>';
      } else {
        h+='<div class="wf-cell-empty" style="grid-column:'+col+';grid-row:3"></div>';
      }
    });
    h+='</div>';
    if(bQuotes.length){
      h+='<div style="margin-top:14px;padding:12px 14px;background:var(--paper);border:1px solid var(--line);border-radius:var(--r2);font-size:11px;box-shadow:var(--sh1)">';
      h+='<div style="font-weight:700;margin-bottom:6px;color:var(--ink);font-size:12px">What the panel said about the boundary</div>';
      h+=bQuotes.map(u=>'<div style="margin-bottom:6px;padding-left:12px;border-left:3px solid var(--accent-line)"><div style="color:var(--ink);font-family:Georgia,serif">"'+esc(truncQ(u))+'"</div><div style="font-size:9.5px;color:var(--ink3);margin-top:2px">'+esc(u.speaker)+'</div></div>').join("");
      h+='</div>';
    }
    if(S.processes.length){
      h+='<table style="margin-top:14px"><thead><tr><th>Process</th><th>Area</th><th>How the work splits</th><th>Evidence</th></tr></thead><tbody>';
      h+=S.processes.map(p=>{
        const detail=splitDesc(p);
        return '<tr><td><b>'+esc(p.name)+'</b></td><td>'+esc(p.area)+'</td><td style="line-height:1.5">'+esc(detail)+'</td><td>'+evBadge(p.ev)+'</td></tr>';
      }).join("")+'</tbody></table>';
    }
    h+='<div class="note">Step ownership is determined by the panel\'s stated human-agent boundary. Orange handoff markers show where control transfers between actors. Process splits are calibrated to the autonomy level and insurance function.</div>';
    return h;
  }},

 {id:"cap", name:"Capability / readiness model",
  ready:()=>gaps().length>0,
  need:"Statements that show both intent and what is actually in place.",
  how:"Scores each capability on demonstrated readiness against stated ambition, so the widest gaps rank first \u2014 the capability-map view of a target operating model.",
  csuite:"The wider the gap between the orange bar (ambition) and the blue bar (readiness), the larger your execution risk. Focus investment where the gap is red \u2014 that is where strategy is outrunning delivery.",
  render:()=>{
    const g=gaps();
    let h='<div class="bars">'+g.map(x=>{
      const lvl=x.rd>=.7?"Operating":x.rd>=.5?"Repeatable":x.rd>=.3?"Emerging":"Initial";
      return '<div class="brow"><div><b>'+esc(x.name)+'</b><div style="font-size:10px;color:var(--ink3)">'+lvl+'</div></div>'+
      '<div class="track"><i class="amb" style="width:'+Math.round(x.amb*100)+'%"></i><i class="rd" style="width:'+Math.round(x.rd*100)+'%"></i></div>'+
      '<div class="gapl" style="color:'+(x.gap>=.35?"var(--ten)":x.gap>=.2?"var(--amb)":"var(--ok)")+'">gap '+Math.round(x.gap*100)+'%</div></div>';}).join("")+'</div>';
    return h;
  }},

 {id:"rcm", name:"Risk-and-control view",
  ready:()=>S.risks.length>0,
  need:"Touch on governance, controls, audit, risk or an automated decision.",
  how:"Builds a risk-and-controls matrix: each row links a process risk to the control that manages it, its type, owner, frequency and the residual risk left over. Rows with no control are shown as gaps.",
  csuite:"Red rows are your exposure. Each one is a process risk running today with no control or no owner. These are what a regulator will ask about — and what your internal audit should already be tracking.",
  render:()=>{
    let h='<table><thead><tr><th>Process</th><th>Risk</th><th>Control</th><th>Type</th><th>Owner</th><th>Frequency</th><th>Residual</th><th>Evidence</th></tr></thead><tbody>'+
      S.risks.map(r=>{
        const gap=/gap|none identified|unassigned/i.test(r.type+" "+r.control+" "+r.owner);
        return '<tr><td>'+esc(r.proc)+'</td><td><b>'+esc(r.risk)+'</b></td><td>'+
        (gap?'<span class="tag t">No control</span> ':'')+esc(r.control)+'</td><td>'+esc(r.type)+'</td><td>'+
        (/unassigned/i.test(r.owner)?'<span class="tag t">Unassigned</span>':esc(r.owner))+'</td><td>'+esc(r.freq)+'</td><td>'+
        '<span class="tag '+(r.resid==="High"?"t":r.resid==="Medium"?"a":"ok")+'">'+esc(r.resid)+'</span></td><td>'+evBadge(r.ev)+'</td></tr>';}).join("")+'</tbody></table>';
    h+='<div class="note">Control types follow standard practice: preventive stops the risk, detective finds it after the fact, corrective repairs it \u2014 and each is either manual or automated. A risk with no operating control is logged as a gap, not a placeholder (spog.ai, risk-and-controls matrix guide).</div>';
    return h;
  }},

 {id:"gov", name:"Governance & escalation model",
  ready:()=>S.gov.length>0,
  need:"Touch on governance, oversight, accountability or leadership.",
  how:"Sets out a tiered escalation path \u2014 operational, tactical, executive \u2014 with a named owner and explicit trigger at each tier, so issues sit at the lowest tier with enough authority to resolve them.",
  csuite:"This shows how problems travel upward. If issues reach your desk that should have been resolved two tiers below, either the trigger rules are wrong or the lower tier lacks authority. Fix the structure, not the escalation.",
  render:()=>{
    let h='<table><thead><tr><th>Tier</th><th>What it handles</th><th>Accountable owner</th><th>Escalation trigger</th></tr></thead><tbody>'+
      S.gov.map(g=>'<tr><td><b>'+esc(g.tier)+'</b></td><td>'+esc(g.scope)+'</td><td>'+esc(g.owner)+'</td><td>'+esc(g.trigger)+'</td></tr>').join("")+'</tbody></table>';
    h+='<div class="grid g2" style="margin-top:12px"><div class="card" style="background:var(--sunk)"><h3>Trigger dimensions</h3>'+
      '<div class="li">SLA breach \u2014 unresolved inside the tier\u2019s window</div>'+
      '<div class="li">Impact expansion \u2014 spreads beyond one team or process</div>'+
      '<div class="li">Policy or regulatory violation \u2014 bypasses lower tiers</div>'+
      '<div class="li">Resource constraint \u2014 owner has authority but not the means</div></div>'+
      '<div class="card" style="background:var(--sunk)"><h3>Healthy distribution</h3>'+
      '<div class="li">Tier 1 resolves the large majority of issues</div>'+
      '<div class="li">Tier 2 takes cross-team and policy interpretation</div>'+
      '<div class="li">Tier 3 stays small and strategic \u2014 budget, policy, exposure</div>'+
      '<div class="li">Automated triage handles routine cases before a human sees them</div></div></div>';
    h+='<div class="note">Tiering, trigger dimensions and the keep-Tier-3-small principle follow published governance escalation practice (Atlan, governance escalation workflows).</div>';
    return h;
  }},

 {id:"road", name:"Transformation roadmap",
  ready:()=>S.actions.length>0,
  need:"Any statement that implies an action or a constraint.",
  how:"Each move unlocks the next — foundations enable scale, scale earns the licence to reshape the operating model. What you can do now funds what you want to become next.",
  csuite:"Read left to right as a sequencing commitment. 'Now' items are prerequisites — skip them and 'Next' items fail. This is not a wish list; it is a dependency chain. Fund in order or accept the debt.",
  render:()=>{
    const H={Now:[],Next:[],Later:[]};
    S.actions.forEach(a=>{(H[a.h]||H.Next).push(a);});
    const meta={Now:["Stabilise and control","Fix what blocks safe scaling"],
                Next:["Scale with controls in place","Extend proven use cases"],
                Later:["Reshape the operating model","Change how the organisation is run"]};
    let h='<div class="horiz">'+["Now","Next","Later"].map(k=>
      '<div class="hz'+(k==="Now"?" now":"")+'"><h4>'+k+'</h4><div class="hs">'+esc(meta[k][0])+'</div>'+
      (H[k].length?'<ul>'+H[k].map(a=>'<li>'+esc(a.t)+' '+evBadge(a.ev)+'</li>').join("")+'</ul>'
                  :'<div style="font-size:11.5px;color:var(--ink3)">'+esc(meta[k][1])+' \u2014 nothing evidenced yet.</div>')+
      '</div>').join("")+'</div>';
    const dep=[];
    if(S.dims.data.rd!=null&&S.dims.data.rd<.5) dep.push("Data intake must be fixed before use-case scaling.");
    if(S.risks.some(r=>/unassigned|gap/i.test(r.owner+r.type))) dep.push("Accountability for automated decisions must be assigned before autonomy increases.");
    if(S.tensions.some(t=>/central|autonomy/i.test(t.a+t.b))) dep.push("The ownership question must be settled before funding is federated.");
    if(dep.length) h+='<div class="card" style="margin-top:12px;background:var(--sunk)"><h3>Sequencing constraints</h3>'+
      dep.map(d=>'<div class="li">'+esc(d)+'</div>').join("")+'</div>';
    return h;
  }},

 {id:"arch", name:"Architecture / org hybrid",
  ready:()=>S.layers.length>0,
  need:"Touch on data, technology, core systems or a use case.",
  how:"Puts the technical layers and the team that owns each one on the same page, so the architecture and the org chart can be read together.",
  csuite:"Every layer needs a named owner. If the 'Accountable team' column is empty or says 'TBD', that layer will drift. This view prevents the classic failure: brilliant architecture, no one responsible for keeping it running.",
  render:()=>{
    let h='<div class="lay">'+'<div class="lrow" style="background:var(--sunk)"><div class="ln">Layer</div><div><b>Components</b></div><div class="lo"><b>Accountable team</b></div></div>'+
      S.layers.map(l=>'<div class="lrow"><div class="ln">'+esc(l.l)+'</div><div>'+esc(l.c)+'</div><div class="lo">'+esc(l.o)+'</div></div>').join("")+'</div>';
    h+='<div class="note">A hybrid view: each architectural layer is paired with the team accountable for it, which is where most agentic programmes break \u2014 the agent layer is new, and often has no established owner.</div>';
    return h;
  }},

 {id:"dec", name:"Leadership decision model",
  ready:()=>S.decisions.length>0,
  need:"Touch on decision rights, accountability, funding or ownership.",
  how:"Lists the decisions the conversation surfaced, who holds each one, and flags the decisions that must stay human-led however capable the agents become.",
  csuite:"The 'Human-led' tag is non-negotiable — those decisions carry regulatory or reputational weight that cannot be delegated. Everything else is a choice: delegate it for speed, or retain it for control. Decide consciously.",
  render:()=>{
    let h='<table><thead><tr><th>Decision</th><th>Accountable</th><th>Decision right</th><th>Must stay human</th><th>Evidence</th></tr></thead><tbody>'+
      S.decisions.map(d=>'<tr><td><b>'+esc(d.d)+'</b></td><td>'+esc(d.owner)+'</td><td>'+esc(d.rights)+'</td><td>'+
        (d.human?'<span class="tag h">Human-led</span>':'<span class="tag">Delegable</span>')+'</td><td>'+evBadge(d.ev)+'</td></tr>').join("")+'</tbody></table>';
    h+='<div class="note">Decision rights are separated from execution: a council can set autonomy thresholds while the business owns the outcome. Decisions adverse to a customer are treated as non-delegable by default.</div>';
    return h;
  }},

 {id:"racc", name:"Role & accountability map",
  ready:()=>S.roles.length>0,
  need:"Mention a role \u2014 adjuster, underwriter, service rep \u2014 or reskilling.",
  how:"Maps each role from what it does today to what it owns in the future state, then shows accountability across the agent lifecycle so no step is left unowned.",
  csuite:"This is your workforce transformation story. The 'Today' column is your current cost base; the 'Future state' column is your talent strategy. The gap between them is your reskilling investment and your change-management risk.",
  render:()=>{
    let h='<table><thead><tr><th>Role</th><th>Today</th><th>In the future state</th><th>Evidence</th></tr></thead><tbody>'+
      S.roles.map(r=>'<tr><td><b>'+esc(r.role)+'</b></td><td>'+esc(r.from)+'</td><td>'+esc(r.to)+'</td><td>'+evBadge(r.ev)+'</td></tr>').join("")+'</tbody></table>';
    const RA=[["Agent output quality","Operational supervisor","Domain owner"],
              ["Exception handling","Named exception owner","Operations lead"],
              ["Adverse decisions","Human decision-maker","Function head"],
              ["Model performance","AI platform team","Model risk"],
              ["Customer outcome","Business owner","Executive sponsor"]];
    h+='<table style="margin-top:12px"><thead><tr><th>Accountability across the agent lifecycle</th><th>Responsible</th><th>Accountable</th></tr></thead><tbody>'+
      RA.map(r=>'<tr><td><b>'+r[0]+'</b></td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join("")+'</tbody></table>';
    h+='<div class="note">Responsible does the work, accountable answers for the outcome. Every lifecycle step needs a named person on both sides, or it drifts back to whoever happens to pick it up.</div>';
    return h;
  }}
];
let curArt="agentmap";

/* ============================================================
   7. TABS + RENDER
   ============================================================ */
const TABS=[
 {id:"capture",  n:"1", label:"Intake",     count:()=>S.utt.filter(u=>u.interpreted).length},
 {id:"interpret",n:"2", label:"Decode",     count:()=>themeList().length+S.tensions.length+S.agreements.length},
 {id:"connect",  n:"3", label:"Architect",  count:()=>activeDims().length},
 {id:"artifacts",n:"4", label:"Output",     count:()=>ARTS.filter(a=>a.ready()).length}
];
let tab="capture";

function renderNav(){
  const n=document.getElementById("nav");
  n.innerHTML='<div class="nlab">Session</div>'+TABS.map(t=>{
    const c=t.count();
    return '<button class="nav-b'+(tab===t.id?" sel":"")+'" data-tab="'+t.id+'"><span class="n">'+t.n+'</span>'+t.label+
      (c?'<span class="ct">'+c+'</span>':'')+'</button>';}).join("")+
    '<div class="nlab" style="margin-top:10px">Actions</div>'+
    '<button class="nav-b'+(tab==="readout"?" sel":"")+'" id="bResolve"><span class="n">\u25B8</span>Executive Readout</button>'+
    '<button class="nav-b'+(tab==="rag"?" sel":"")+'" id="bNavRag"><span class="n">🧠</span>RAG Intelligence</button>'+
    '<button class="nav-b'+(tab==="governance"?" sel":"")+'" id="bNavGov"><span class="n">🛡</span>AI Governance</button>'+
    '<button class="nav-b" id="bReset"><span class="n">\u21BA</span>Reset session</button>'+
    '<button class="nav-b'+(tab==="run"?" sel":"")+'" id="bNavSettings"><span class="n">\u2699</span>Settings</button>';
  n.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();});
  document.getElementById("bResolve").onclick=()=>{setState("final");tab="readout";render();toast("Executive readout is ready.");};
  document.getElementById("bNavRag").onclick=()=>{tab="rag";render();};
  document.getElementById("bNavGov").onclick=()=>{tab="governance";fetchGovernanceData().then(render);render();};
  document.getElementById("bNavSettings").onclick=()=>{tab="run";render();};
  document.getElementById("bReset").onclick=()=>{
    S.utt=[];S.seq=0;S.tensions=[];S.agreements=[];S.themes={};S.carriers={};S.pending=[];S.log=[];
    ["implications","roles","processes","metrics","actions","agents","risks","gov","decisions","caps","layers"].forEach(k=>S[k]=[]);
    DIMS.forEach(d=>S.dims[d.id]={ev:[],ambEv:[],rdEv:[],amb:null,rd:null,pos:null,bnd:null,conf:0});
    S.live=true;
    setState("opening");render();toast("Session reset to the opening state.");};
}

/* ---------- Capture ---------- */
function vCapture(){
  const srcs=[
    {id:"mic",b:"Live microphone",s:"In-room panel audio, transcribed as it is spoken"},
    {id:"meet",b:"Live meeting",s:"Teams, Webex or Zoom \u2014 capture the meeting audio"},
    {id:"tr",b:"Transcript or captions",s:"Paste or upload .vtt / .srt / .txt from any platform"},
    {id:"pre",b:"Pre-session executive intake",s:"Panelist questionnaire responses and preparation-call insights loaded before the session"}
  ];
  const sel=window._csrc||"mic";
  let panel="";
  if(sel==="mic"){
    const whisperMode=MIC.useWhisper&&whisperAvailable;
    panel=(whisperAvailable?'<div style="margin-top:8px;margin-bottom:4px"><label style="font-size:11.5px;cursor:pointer;display:inline-flex;align-items:center;gap:6px"><input type="checkbox" id="micWhisperCk" '+(MIC.useWhisper?'checked':'')+' style="accent-color:var(--accent)"> Use OpenAI Whisper <span style="font-size:10px;color:var(--ink3)">(higher accuracy, server-side)</span></label></div>':'')+
      '<div class="row" style="margin-top:10px"><button class="btn '+(MIC.on?"d":"p")+'" id="bMic">'+(MIC.on?"Stop listening":"Start listening")+'</button>'+
      '<span style="font-size:11.5px;color:var(--ink3)">'+(whisperMode?"Whisper transcription via relay server":micSupported()?"Browser speech recognition":"Not available here \u2014 use transcript ingest")+'</span></div>'+
      (MIC.on?'<div class="meter"><i style="width:60%"></i></div><div class="stream" style="max-height:80px" id="micBuf">Listening\u2026</div>':'')+
      '<div class="note">Turns are segmented on sentence ends, then interpreted via Claude-powered analysis. Nothing reaches the audience view until you approve it.</div>';
  }
  if(sel==="meet"){
    panel='<div class="row" style="margin-top:10px;margin-bottom:10px"><button class="btn '+(CAP.on?"d":"p")+'" id="bCap">'+(CAP.on?"Stop capture":"Capture and Ingest")+'</button>'+
      (CAP.on?'<button class="btn sm" id="bCapDl">Save recording</button><span style="font-size:11.5px;color:var(--ink3)"><span id="capDur">0s</span></span>':'')+'</div>'+
      (CAP.on?'<div class="meter"><i id="capLvl"></i></div>'+
        '<div style="margin:8px 0;font-size:11.5px;font-weight:700;color:'+(CAP.transcribing?'var(--accent)':'var(--ink3)')+'"><span id="capStatus">'+(CAP.transcribing?'Live transcription active':'Connecting to transcription server\u2026')+'</span></div>'+
        '<div style="font-size:10.5px;color:var(--ink3);margin-bottom:6px;font-family:var(--mono)" id="capStats">Chunks sent: '+CAP.sent+' | Transcriptions: '+CAP.received+'</div>'+
        '<div class="stream" style="max-height:150px;overflow-y:auto;color:var(--ink);margin-bottom:10px;padding:8px;background:var(--sunk);border-radius:var(--r2);border:1px solid var(--line);font-size:12px;'+(CAP.allText?'':'display:none')+'" id="capTranscript">'+(CAP.allText||'')+'</div>':'')+
      (CAP.on?'':'<div class="warn">Pick the meeting window or tab and tick <b>Share tab audio</b>. Audio is transcribed in real time by the relay server and interpreted automatically.</div>');
  }
  if(sel==="tr"){
    panel='<label class="fl">Transcript, captions or questionnaire text</label>'+
      '<textarea id="trBox" style="min-height:130px" placeholder="Supports WebVTT and SRT exports from Teams, Webex and Zoom, and plain \u201cSpeaker: text\u201d lines."></textarea>'+
      '<div class="row" style="margin-top:9px"><input type="file" id="trFile" accept=".vtt,.srt,.txt,.docx" style="font-size:12px;width:auto">'+
      '<button class="btn p sm" id="bTr">Ingest transcript</button></div>'+
      '<div class="note">Speaker labels, <span style="font-family:var(--mono)">&lt;v Name&gt;</span> tags and timestamps are parsed out; caption fragments are merged into whole turns before interpretation.</div>';
  }
  if(sel==="pre"){
    panel='<label class="fl">Upload executive questionnaire or paste panelist responses</label>'+
      '<textarea id="preBox" style="min-height:130px" placeholder="Paste responses in "Speaker: statement" format.\n\nExample:\nCEO: We want to be the most automated carrier in our segment within two years.\nCFO: We fund AI from a central innovation pot."></textarea>'+
      '<div class="row" style="margin-top:9px"><input type="file" id="preFile" accept=".vtt,.srt,.txt,.csv,.json,.docx" style="font-size:12px;width:auto">'+
      '<button class="btn p sm" id="bPre">Ingest responses</button></div>'+
      '<div class="note">Accepts pre-session questionnaire exports, panelist preparation-call notes, or structured responses. Speaker labels are parsed automatically. Each response is interpreted independently by Claude and queued for operator review.</div>';
  }
  return `<div class="head"><div class="k">Intake</div><h1>Bring the conversation in</h1>
    <p>Four routes into the same intelligence pipeline: live room audio, a live Teams, Webex or Zoom meeting, a transcript or caption feed, and pre-session executive intake from panelist questionnaires and preparation calls.</p></div>
  <div class="grid g21">
    <div class="card">
      <h3>Input source</h3><p class="sub">Sources can be mixed during a session.</p>
      <div class="srcs">${srcs.map(s=>`<button class="src${sel===s.id?" sel":""}" data-src="${s.id}"><b>${s.b}</b><span>${s.s}</span></button>`).join("")}</div>
      ${panel}
    </div>
    <div>
      <div class="card" style="margin-bottom:14px">
        <h3>Operator console</h3><p class="sub">Nothing reaches the audience view without you.</p>
        ${S.pending.length?`<div class="pend"><div class="ph"><span>Awaiting review</span><span>${S.pending.length}</span><button class="btn p sm" id="bApAll" style="margin-left:auto">Approve all</button></div>
          ${S.pending.map(p=>`<div class="pi"><div class="q">\u201c${esc(p.u.text)}\u201d</div>
            <div style="font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);font-weight:700;margin-bottom:5px">${esc(p.u.speaker)} \u00b7 ${esc(p.via)}</div>
            <div class="fs">${(p.F.dims||[]).map(d=>`<span class="chip">${esc(DNAME(d.dim))}</span>`).join("")}
              ${(p.F.tensions||[]).length?'<span class="chip" style="border-color:#F6C4BE;color:var(--ten)">tension</span>':""}
              ${(p.F.agreements||[]).length?'<span class="chip" style="border-color:#B8E6C8;color:var(--ok)">agreement</span>':""}
              ${(p.F.agents||[]).length?'<span class="chip" style="border-color:#D3C6F2;color:var(--agt)">'+p.F.agents.length+' agent(s)</span>':""}
              ${(p.F.risks||[]).length?'<span class="chip" style="border-color:#F5E1A4;color:#7A5B10">'+p.F.risks.length+' risk(s)</span>':""}
              </div>
            <div class="row"><button class="btn p sm" data-ap="${p.id}">Approve</button><button class="btn sm" data-dm="${p.id}">Dismiss</button></div>
          </div>`).join("")}</div>`:'<div class="empty"><b>Nothing waiting</b>Interpretations appear here for approval before they change the picture.</div>'}
        <div class="tg"><div>Model interpretation<small>Off uses built-in rules \u2014 works with no connectivity</small></div><div class="sw${S.live?" on":""}" id="swLive"></div></div>
        <div class="tg"><div>Operator gate<small>On means you approve every change</small></div><div class="sw${S.gate?" on":""}" id="swGate"></div></div>
      </div>
      <div class="card">
        <h3>Session stream <span class="tag">${S.utt.length} turns</span></h3>
        ${S.utt.length?`<div class="stream">${S.utt.slice().reverse().map(u=>`<div class="utt${u.interpreted?" int":""}">
          <div class="who">${esc(u.speaker)} \u00b7 ${esc(u.source)}${u.unmapped?" \u00b7 unmapped":u.interpreted?"":" \u00b7 pending"}</div>
          <div class="tx">${esc(u.text)}</div></div>`).join("")}</div>`
          :'<div class="empty"><b>No input yet</b>Pick a source above, or use a prepared input to see the pipeline run.</div>'}
      </div>
    </div>
  </div>`;
}
function whoSelect(id){
  const who=["CEO","COO","CIO","Chief Claims Officer","Chief Underwriting Officer","Chief Data / AI Officer","Moderator","Audience","Panelist"];
  return '<select id="'+id+'">'+who.map(w=>'<option>'+w+'</option>').join("")+'</select>';
}

/* ---------- Interpret ---------- */
function vInterpret(){
  const th=themeList();
  const agree=S.agreements;
  const signals=[];
  const g=gaps().filter(x=>x.gap>=.2);
  if(g.length) signals.push({icon:"\u26a0",cls:"a",t:"Ambition outpaces readiness on "+g.length+" dimension"+(g.length>1?"s":""),m:g.slice(0,3).map(x=>x.name+" ("+Math.round(x.gap*100)+"% gap)").join(", "),ev:g.flatMap(x=>x.ev)});
  const unowned=S.risks.filter(r=>/unassigned|none identified|gap/i.test(r.owner+" "+r.control+" "+r.type));
  if(unowned.length) signals.push({icon:"\u2622",cls:"t",t:unowned.length+" automated decision"+(unowned.length>1?"s":"")+" with no accountable owner",m:unowned.slice(0,3).map(r=>r.proc||r.risk).join(", "),ev:unowned.flatMap(r=>r.ev||[])});
  const undecided=S.decisions.filter(d=>!d.owner||/tbd|unassigned|unclear/i.test(d.owner));
  if(undecided.length) signals.push({icon:"\u2753",cls:"a",t:undecided.length+" leadership decision"+(undecided.length>1?"s":"")+" still unresolved",m:undecided.slice(0,3).map(d=>d.d).join("; "),ev:undecided.flatMap(d=>d.ev||[])});
  const b=boundaryVal();
  if(b!=null) signals.push({icon:b>.6?"\u2699":b<.4?"\u270b":"\u2696",cls:b>.6?"ok":b<.4?"h":"a",t:"Human\u2013agent boundary: "+(b>.6?"Agent-led with thresholds":b<.4?"Human-led, agent assists":"Shared \u2014 agent acts, human approves"),m:"Boundary position at "+Math.round(b*100)+"% autonomy",ev:S.dims.boundary?S.dims.boundary.ev:[]});
  if(S.agents.filter(a=>a.name&&a.name.trim()).length>=3){const aut=S.agents.filter(a=>/high|autonomous/i.test(a.autonomy));if(aut.length) signals.push({icon:"\u26a1",cls:"ok",t:aut.length+" agent"+(aut.length>1?"s":"")+" operating at high autonomy",m:aut.slice(0,3).map(a=>a.name).join(", "),ev:aut.flatMap(a=>a.ev||[])});}
  return `<div class="head"><div class="k">Decode the conversation</div><h1>What the room is actually saying</h1>
    <p>Recurring themes, where the panel agrees and where it does not, and the strategic signals that demand executive attention.</p></div>
  <div class="grid g3">
    <div class="card">
      <h3>Recurring themes ${th.length?'<span class="tag s">'+th.length+'</span>':""}</h3>
      <p class="sub">Ranked by how often the panel returns to them.</p>
      ${th.length?th.map(t=>`<div class="li"><div class="t">${esc(t.label)}</div>
        <div class="m">mentioned ${t.count}\u00d7 ${evBadge(t.ev)}</div></div>`).join("")
        :'<div class="empty"><b>No themes yet</b>Themes surface once statements are interpreted.</div>'}
    </div>
    <div class="card">
      <h3>Agreement and tension ${(S.tensions.length+agree.length)?'<span class="tag '+(S.tensions.length?"t":"ok")+'">'+(S.tensions.length?S.tensions.length+' tension'+(S.tensions.length>1?"s":""):"")+(S.tensions.length&&agree.length?" \u00b7 ":"")+(agree.length?agree.length+' aligned':"")+'</span>':""}</h3>
      <p class="sub">Preserved as voiced \u2014 disagreement is never averaged into false consensus.</p>
      ${agree.length?agree.map(a=>`<div class="li"><div class="t" style="color:var(--ok)">\u2713 ${esc(a.label)}</div>
        <div class="m">${esc(DNAME(a.dim))} \u00b7 ${a.ev.length} speaker${a.ev.length>1?"s":""} aligned ${evBadge(a.ev)}</div></div>`).join(""):""}
      ${S.tensions.length?S.tensions.map(t=>`<div class="li"><div class="t" style="color:var(--ten)">\u21C4 ${esc(t.a)} vs ${esc(t.b)}</div>
        <div class="m">${esc(DNAME(t.dim))} \u00b7 unresolved ${evBadge(t.ev)}</div></div>`).join(""):""}
      ${!agree.length&&!S.tensions.length?'<div class="empty"><b>Building\u2026</b>Agreement and tension surface once multiple speakers address the same dimension.</div>':""}
    </div>
    <div class="card">
      <h3>Strategic signals ${signals.length?'<span class="tag s">'+signals.length+'</span>':""}</h3>
      <p class="sub">What demands executive attention right now \u2014 derived live from the conversation.</p>
      ${signals.length?signals.map(s=>`<div class="li"><div class="t"><span class="tag ${s.cls}" style="font-size:11px;margin-right:6px">${s.icon}</span>${esc(s.t)}</div>
        <div class="m">${esc(s.m)} ${evBadge(s.ev)}</div></div>`).join("")
        :'<div class="empty"><b>No signals yet</b>Strategic signals emerge from gaps, unowned decisions, and boundary positions as the conversation deepens.</div>'}
    </div>
  </div>
  <div class="card" style="margin-top:14px">
    <h3>Interpretation ledger</h3><p class="sub">Every interpretation, traceable to the words that produced it.</p>
    ${S.utt.filter(u=>u.interpreted).length?`<table><thead><tr><th>Speaker</th><th>What was said</th><th>Dimensions touched</th></tr></thead><tbody>
      ${S.utt.filter(u=>u.interpreted).map(u=>{const l=S.log.find(x=>x.ev===u.id)||{dims:[]};
        return `<tr><td><b>${esc(u.speaker)}</b><div class="m" style="color:var(--ink3)">${esc(u.source)}</div></td>
        <td style="font-family:var(--serif)">\u201c${esc(extractKeyEvidence(u.text))}\u201d</td>
        <td>${(l.dims||[]).map(d=>'<span class="chip">'+esc(DNAME(d))+'</span>').join(" ")||"\u2014"}</td></tr>`;}).join("")}
      </tbody></table>`:'<div class="empty"><b>Ledger is empty</b>This is the audit trail \u2014 it fills as statements are approved.</div>'}
  </div>`;
}

/* ---------- Connect ---------- */
function vConnect(){
  const act=activeDims();
  const bands=["Direction","Work","Foundation"];
  return `<div class="head"><div class="k">Architect the model</div><h1>What it means for the operating model</h1>
    <p>Every statement mapped to an operating-model dimension, the business implication that follows, and the roles, processes and metrics affected. Coverage ${coverage()}%.</p></div>
  <div class="card">
    <h3>Operating-model dimensions <span class="tag a">${act.length} of ${DIMS.length} evidenced</span></h3>
    <p class="sub">Ambition is graded separately from demonstrated readiness.</p>
    ${bands.map(b=>`<div style="margin-bottom:12px"><div style="font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);font-weight:700;margin-bottom:6px">${b}</div>
      <div class="grid g3">${DIMS.filter(d=>d.band===b).map(d=>{const s=S.dims[d.id];
        const on=s.ev.length>0, gap=(s.amb!=null&&s.rd!=null)?s.amb-s.rd:null;
        return `<div class="card" style="padding:11px;background:${on?"var(--paper)":"var(--sunk)"};border-color:${gap!=null&&gap>=.25?"var(--accent-line)":"var(--line)"}">
          <div style="font-size:12px;font-weight:700">${esc(d.name)}</div>
          ${on?`<div style="font-size:11px;color:var(--ink2);margin-top:5px">${esc(s.pos||"")}</div>
            ${(s.amb!=null||s.rd!=null)?`<div class="track" style="margin-top:8px;height:12px">
              <i class="amb" style="width:${Math.round((s.amb||0)*100)}%"></i><i class="rd" style="width:${Math.round((s.rd||0)*100)}%"></i></div>
              <div style="font-size:10px;color:var(--ink3);margin-top:4px">ambition ${Math.round((s.amb||0)*100)}% \u00b7 readiness ${Math.round((s.rd||0)*100)}%${gap!=null&&gap>=.25?' \u00b7 <b style="color:var(--accent)">gap</b>':""}</div>`:""}
            ${s.bnd!=null?`<div style="font-size:10.5px;margin-top:6px"><span class="tag ${s.bnd>.5?"g":"h"}">${s.bnd>.6?"Agent-led":s.bnd<.4?"Human-led":"Agent acts, human approves"}</span></div>`:""}
            <div style="margin-top:6px">${evBadge(s.ev)}</div>`
          :'<div style="font-size:11px;color:var(--ink3);margin-top:5px">Awaiting signal</div>'}
        </div>`;}).join("")}</div></div>`).join("")}
  </div>
  <div class="grid g3" style="margin-top:14px">
    <div class="card"><h3>Business implications</h3><p class="sub">Directly stated or logically immediate from the transcript.</p>
      ${(()=>{
        const scored=S.implications.map(i=>{
          const src=(i.ev||[]).map(id=>S.utt.find(x=>x.id===id)).filter(Boolean);
          const txt=src.map(u=>u.text).join(" ").toLowerCase();
          const words=i.t.toLowerCase().split(/\s+/).filter(w=>w.length>3);
          let s=0;
          words.forEach(w=>{if(txt.includes(w)) s+=1;});
          s+=(i.ev||[]).length*0.5;
          if(src.length&&words.length) s+=words.filter(w=>txt.includes(w)).length/words.length*3;
          return {i,s,src};
        }).filter(x=>x.s>=1.5).sort((a,b)=>b.s-a.s);
        return scored.length?scored.map(({i,src})=>{
          let infoHtml="";
          if(S.settings.showMetricJustification){
            const who=src.length?src[0].speaker:"the panel";
            const dimLabel=DNAME(i.dim);
            const tip="This follows from what "+who+" said about "+dimLabel.toLowerCase();
            infoHtml=' <span class="metric-info" title="'+esc(tip)+'">\u24d8</span>';
          }
          return `<div class="li"><div class="t">${esc(i.t)}${infoHtml}</div>
            <div class="m">${esc(DNAME(i.dim))} ${evBadge(i.ev)}</div></div>`;
        }).join(""):'<div class="empty"><b>None yet</b>Implications follow once dimensions carry evidence.</div>';
      })()}</div>
    <div class="card"><h3>Roles &amp; processes</h3><p class="sub">What changes in the work itself.</p>
      ${(()=>{
        const allRP=[
          ...S.roles.map(r=>({type:"role",label:r.role,detail:r.from+" \u2192 "+r.to,ev:r.ev,raw:r})),
          ...S.processes.map(p=>({type:"proc",label:p.name,detail:p.change,area:p.area,ev:p.ev,raw:p}))
        ];
        const scored=allRP.map(item=>{
          const src=(item.ev||[]).map(id=>S.utt.find(x=>x.id===id)).filter(Boolean);
          const txt=src.map(u=>u.text).join(" ").toLowerCase();
          const words=(item.label+" "+item.detail).toLowerCase().split(/\s+/).filter(w=>w.length>3);
          let s=0;
          words.forEach(w=>{if(txt.includes(w)) s+=1;});
          s+=(item.ev||[]).length*0.5;
          if(src.length&&words.length) s+=words.filter(w=>txt.includes(w)).length/words.length*3;
          return {item,s,src};
        }).filter(x=>x.s>=1.5).sort((a,b)=>b.s-a.s);
        return scored.length?scored.map(({item,src})=>{
          let infoHtml="";
          if(S.settings.showMetricJustification){
            const who=src.length?src[0].speaker:"the panel";
            if(item.type==="role"){
              const tip=who+" described this role shifting from its current state to a new one";
              infoHtml=' <span class="metric-info" title="'+esc(tip)+'">\u24d8</span>';
            } else {
              const tip=who+" mentioned this process is changing in their organisation";
              infoHtml=' <span class="metric-info" title="'+esc(tip)+'">\u24d8</span>';
            }
          }
          if(item.type==="role"){
            return `<div class="li"><div class="t">${esc(item.label)}${infoHtml}</div><div class="m">${esc(item.detail)} ${evBadge(item.ev)}</div></div>`;
          } else {
            return `<div class="li"><div class="t">${esc(item.label)} <span class="tag">${esc(item.area||"")}</span>${infoHtml}</div><div class="m">${esc(item.detail)} ${evBadge(item.ev)}</div></div>`;
          }
        }).join(""):'<div class="empty"><b>None yet</b>Mention a role or a process to populate this.</div>';
      })()}</div>
    <div class="card"><h3>Metrics in play</h3><p class="sub">What the panel says it optimises for.</p>
      ${S.metrics.length?(()=>{
        const scoreM=m=>{
          const t=(m.m||"").toLowerCase();
          let s=0;
          if(/automat|agent|ai|model|intelligent/i.test(t)) s+=3;
          if(/time|speed|latency|seconds|minutes|sla/i.test(t)) s+=2;
          if(/cost|saving|roi|revenue|premium|loss/i.test(t)) s+=2;
          if(/rate|ratio|percent|%|volume|throughput/i.test(t)) s+=2;
          if(/accuracy|quality|error|compliance|audit/i.test(t)) s+=1;
          const src=(m.ev||[]).map(id=>S.utt.find(x=>x.id===id)).filter(Boolean);
          if(src.length){
            const txt=src.map(u=>u.text).join(" ").toLowerCase();
            const words=m.m.toLowerCase().split(/\s+/).filter(w=>w.length>3);
            words.forEach(w=>{if(txt.includes(w)) s+=1;});
            if(words.length) s+=words.filter(w=>txt.includes(w)).length/words.length*3;
          }
          s+=(m.ev||[]).length*0.5;
          return s;
        };
        const ranked=S.metrics.slice().map(m=>({m,s:scoreM(m)})).filter(x=>x.s>=1.5).sort((a,b)=>b.s-a.s).map(x=>x.m);
        return ranked.slice(0,S.settings.maxMetrics).map(m=>{
          let infoHtml="";
          if(S.settings.showMetricJustification){
            const src=(m.ev||[]).map(id=>S.utt.find(x=>x.id===id)).filter(Boolean);
            if(src.length){
              const who=src[0].speaker;
              const dimLabel=m.dim?DNAME(m.dim):"the operating model";
              const justification=who+" directly mentioned this as a measure relevant to "+dimLabel.toLowerCase();
              infoHtml=' <span class="metric-info" title="'+esc(justification)+'">ⓘ</span>';
            }
          }
          return `<div class="li"><div class="t">${esc(m.m)}${infoHtml}</div><div class="m">${evBadge(m.ev)}</div></div>`;
        }).join("")+(ranked.length>S.settings.maxMetrics?`<div class="sp-more">${ranked.length-S.settings.maxMetrics} more — adjust in Settings</div>`:"");
      })():'<div class="empty"><b>None yet</b>Metrics appear when value or performance is discussed.</div>'}</div>
  </div>
  <div class="note" style="margin-top:12px">The artifacts built from this view live under <b>Output</b>.</div>`;
}

/* ---------- Translate ---------- */
function vTranslate(){
  const g=gaps(), fin=S.state==="final";
  const H={Now:[],Next:[],Later:[]}; S.actions.forEach(a=>{(H[a.h]||H.Next).push(a);});
  const unowned=S.risks.filter(r=>/unassigned|none identified|gap/i.test(r.owner+" "+r.control+" "+r.type));
  const decOwned=S.decisions.filter(d=>d.owner&&!/tbd|unassigned|unclear/i.test(d.owner));
  const decOpen=S.decisions.filter(d=>!d.owner||/tbd|unassigned|unclear/i.test(d.owner));
  const implTop=S.implications.slice(0,5);
  return `<div class="head"><div class="k">The executive close</div><h1>What to do with what you just heard</h1>
    <p>The signal distilled into decisions, actions and the one narrative your board needs to hear.${fin?"":" This sharpens as the panel progresses."}</p></div>
  <div class="card" style="border-color:var(--accent-line);background:var(--accent-soft)">
    <h3>The board narrative ${fin?'<span class="tag ok">final</span>':'<span class="tag a">building</span>'}</h3>
    <div class="tk" style="font-size:15px;line-height:1.7">${takeaway()}</div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h3>Decisions that can\u2019t wait</h3>
      <p class="sub">Strategic choices surfaced from the panel \u2014 each one either has an owner or is exposed.</p>
      ${decOwned.length||decOpen.length?
        (decOpen.length?'<div style="margin-bottom:10px"><div style="font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:var(--ten);font-weight:700;margin-bottom:6px">\u26a0 Unowned \u2014 requires your action</div>'+
        decOpen.map(d=>'<div class="li"><div class="t" style="color:var(--ten)"><b>'+esc(d.d)+'</b></div><div class="m">Rights: '+(d.rights||"undefined")+' \u00b7 Human override: '+(d.human?"yes":"no")+' '+evBadge(d.ev)+'</div></div>').join("")+'</div>':"")+
        (decOwned.length?'<div style="font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:var(--ok);font-weight:700;margin-bottom:6px">\u2713 Owned \u2014 validate in your context</div>'+
        decOwned.map(d=>'<div class="li"><div class="t">'+esc(d.d)+'</div><div class="m">Owner: <b>'+esc(d.owner)+'</b> \u00b7 '+esc(d.rights||"")+' '+evBadge(d.ev)+'</div></div>').join(""):"")
      :'<div class="empty"><b>No decisions surfaced yet</b>Decisions emerge as panelists discuss ownership, accountability, and automation boundaries.</div>'}
    </div>
    <div class="card"><h3>Business implications</h3><p class="sub">Directly stated or logically immediate from the panel conversation.</p>
      ${implTop.length?implTop.map(i=>'<div class="li"><div class="t">'+esc(i.t)+'</div><div class="m">'+esc(DNAME(i.dim))+' '+evBadge(i.ev)+'</div></div>').join("")
      :'<div class="empty"><b>Building\u2026</b>Implications surface as the conversation touches real operational choices.</div>'}
      ${S.tensions.length?'<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)"><div style="font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:var(--ten);font-weight:700;margin-bottom:6px">Open trade-offs the panel did not settle</div>'+
        S.tensions.map(t=>'<div class="li"><div class="t" style="color:var(--ten)">'+esc(t.a)+' \u21C4 '+esc(t.b)+'</div><div class="m">'+esc(DNAME(t.dim))+' '+evBadge(t.ev)+'</div></div>').join("")+'</div>':""}
    </div>
  </div>
  <div class="grid g3" style="margin-top:14px">
    <div class="card"><h3>Now</h3><p class="sub">Stabilise and control \u2014 before you scale anything.</p>
      ${H.Now.length?H.Now.map(a=>'<div class="li"><div class="t">'+esc(a.t)+'</div><div class="m">'+evBadge(a.ev)+'</div></div>').join("")
        :'<div class="empty">No immediate actions evidenced yet.</div>'}</div>
    <div class="card"><h3>Next</h3><p class="sub">Scale with controls in place \u2014 extend proven use cases.</p>
      ${H.Next.length?H.Next.map(a=>'<div class="li"><div class="t">'+esc(a.t)+'</div><div class="m">'+evBadge(a.ev)+'</div></div>').join("")
        :'<div class="empty">Scaling actions emerge from the conversation.</div>'}</div>
    <div class="card"><h3>Later</h3><p class="sub">Reshape the operating model \u2014 change how the organisation runs.</p>
      ${H.Later.length?H.Later.map(a=>'<div class="li"><div class="t">'+esc(a.t)+'</div><div class="m">'+evBadge(a.ev)+'</div></div>').join("")
        :'<div class="empty">Long-horizon moves surface as ambition is voiced.</div>'}</div>
  </div>
  ${unowned.length?'<div class="card" style="margin-top:14px;border-color:var(--ten-line);background:var(--ten-soft,#fff5f5)"><h3 style="color:var(--ten)">\u26a0 Accountability gaps</h3><p class="sub">Automated decisions running today with no named human owner \u2014 your governance risk.</p>'+
    unowned.map(r=>'<div class="li"><div class="t"><b>'+esc(r.proc||r.risk)+'</b></div><div class="m">Control: '+(r.control||"none identified")+' \u00b7 Residual risk: '+(r.resid||"unassessed")+'</div></div>').join("")+'</div>':""}
  <div class="card" style="margin-top:14px">
    <h3>Your Monday morning questions</h3>
    <p class="sub">Generated from what was actually said on stage \u2014 take these back to your leadership team.</p>
    ${(()=>{const dyn=clientQuestions(); const qs=dyn.length>=3?dyn:CLIENT_QS_FALLBACK; return qs.map(q=>'<div class="qa"><b>\u201c</b>'+esc(q)+'<b>\u201d</b></div>').join("");})()}
  </div>`;
}

/* ---------- Artifacts ---------- */
function vArtifacts(){
  const a=ARTS.find(x=>x.id===curArt)||ARTS[0];
  const ready=a.ready();
  const interpd=S.utt.filter(u=>u.interpreted);
  const modelCount=interpd.filter(u=>u.via==="model").length;
  const rulesCount=interpd.filter(u=>u.via&&u.via.startsWith("rules")).length;
  const total=modelCount+rulesCount;
  let engineBar="";
  if(total){
    const allModel=modelCount===total, allRules=rulesCount===total;
    const pct=Math.round(modelCount/total*100);
    const cls=allModel?"ok":allRules?"t":"a";
    const label=allModel?"All "+total+" turns powered by Claude":
                allRules?"All "+total+" turns used fallback rules":
                modelCount+" of "+total+" turns powered by Claude, "+rulesCount+" fell back to rules";
    const reason=allModel?"Claude analysed every statement with full context.":
                 allRules?(S.live?"Model calls failed — check the relay server is running.":"Model toggle is off — switch it on in Intake to use Claude."):
                 "Some calls failed mid-session; those turns used keyword matching instead.";
    engineBar=`<div style="margin-bottom:16px;border:1px solid var(--line);border-radius:var(--r2);padding:13px 16px;background:var(--sunk)">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        <span class="tag ${cls}">${allModel?"✓ Claude":allRules?"✗ Rules only":"Mixed"}</span>
        <span style="font-size:12.5px;font-weight:600;color:var(--ink)">${label}</span>
      </div>
      <div style="height:6px;background:var(--line);border-radius:99px;overflow:hidden;margin-bottom:7px">
        <div style="height:100%;width:${pct}%;background:${allModel?"var(--ok)":allRules?"var(--ten)":"var(--sig)"};border-radius:99px"></div>
      </div>
      <div style="font-size:11px;color:var(--ink3)">${reason}</div>
    </div>`;
  }
  return `<div class="head"><div class="k">Output</div><h1>Executive output formats</h1>
    <p>Ten formats, all built from the same evidence. Those with a green marker have enough input to render; the rest state exactly what they still need.</p></div>
  ${engineBar}
  <div class="atabs">${ARTS.map(x=>`<button class="at${x.id===curArt?" sel":""}${x.ready()?" rdy":""}" data-art="${x.id}"><i></i>${esc(x.name)}</button>`).join("")}</div>
  <div class="card">
    <h3>${esc(a.name)} ${ready?'<span class="tag ok">ready</span>':'<span class="tag">needs input</span>'}</h3>
    <p style="font-weight:700;color:var(--ink);font-size:13px;margin:8px 0 4px;line-height:1.5">${esc(a.how)}</p>
    ${a.csuite?'<div style="margin:6px 0 14px;padding:8px 12px;background:var(--sunk);border-left:3px solid var(--ink);border-radius:4px"><span style="font-family:Arial,sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:.5px;font-weight:700;color:var(--ink)">How to interpret</span><p style="font-family:Arial,sans-serif;font-size:12px;color:var(--ink);margin:4px 0 0;line-height:1.5">'+esc(a.csuite)+'</p></div>':""}
    ${ready?a.render():`<div class="empty"><b>Not enough evidence yet</b>${esc(a.need)}</div>`}
  </div>`;
}

/* ---------- RAG Intelligence ---------- */
function vRAG(){
  const ragUtts=S.utt.filter(u=>u.rag&&Array.isArray(u.rag)&&u.rag.length);
  const allChunks=ragUtts.flatMap(u=>u.rag.map(r=>({...r,uttId:u.id,speaker:u.speaker,uttText:u.text})));
  const totalChunks=allChunks.length;
  const uniqueDomains=[...new Set(allChunks.map(c=>c.domain).filter(Boolean))];
  const avgScore=totalChunks?allChunks.reduce((s,c)=>s+(c.score||0),0)/totalChunks:0;
  const topSource=allChunks.length?allChunks.reduce((a,b)=>(b.score||0)>(a.score||0)?b:a,allChunks[0]):null;
  const enrichedPct=S.utt.filter(u=>u.interpreted).length?Math.round(ragUtts.length/S.utt.filter(u=>u.interpreted).length*100):0;

  if(!ragUtts.length){
    return `<div class="head"><div class="k">Intelligence</div><h1>RAG Intelligence Layer</h1>
      <p>Retrieval-Augmented Generation grounds every AI insight in verified, domain-specific knowledge — ensuring recommendations are evidence-based, not generated in isolation.</p></div>
    <div class="rag-hero">
      <div class="rag-hero-inner">
        <div class="rag-hero-icon">🧠</div>
        <h2>Awaiting input</h2>
        <p>Begin a session by ingesting a transcript, speaking into the microphone, or capturing a live meeting. As statements are interpreted, the RAG engine retrieves relevant knowledge from <b>${S.live?"the connected":"a local"} knowledge base</b> to ground AI recommendations in trusted domain context.</p>
      </div>
    </div>
    <div class="rag-flow">
      <div class="rag-flow-step"><div class="rag-flow-n">1</div><div class="rag-flow-lbl">Live Input</div><div class="rag-flow-desc">Transcript, mic, or meeting audio</div></div>
      <div class="rag-flow-arrow">→</div>
      <div class="rag-flow-step"><div class="rag-flow-n">2</div><div class="rag-flow-lbl">Signal Detection</div><div class="rag-flow-desc">Key concepts and intent extracted</div></div>
      <div class="rag-flow-arrow">→</div>
      <div class="rag-flow-step"><div class="rag-flow-n">3</div><div class="rag-flow-lbl">Knowledge Retrieval</div><div class="rag-flow-desc">Matching sources identified</div></div>
      <div class="rag-flow-arrow">→</div>
      <div class="rag-flow-step"><div class="rag-flow-n">4</div><div class="rag-flow-lbl">AI Grounding</div><div class="rag-flow-desc">Insight anchored in evidence</div></div>
    </div>`;
  }

  // Build timeline entries — deduplicated by signal text
  const _seen=new Set();
  const timeline=ragUtts.slice().reverse().reduce((acc,u)=>{
    const signal=(u.text.split(/[.!?]/).filter(s=>s.trim().length>10)[0]||u.text.slice(0,80)).trim();
    const key=signal.toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,60);
    if(_seen.has(key))return acc;
    _seen.add(key);
    const top=u.rag.reduce((a,b)=>(b.score||0)>(a.score||0)?b:a,u.rag[0]);
    const domains=[...new Set(u.rag.map(r=>r.domain).filter(Boolean))];
    const retrievedText=(top.text||"").trim();
    acc.push({speaker:u.speaker,signal,domain:top.domain,heading:top.heading,score:top.score,count:u.rag.length,id:u.id,domains,retrievedText});
    return acc;
  },[]).slice(0,15);

  // Unique sources grouped
  const sourceMap={};
  allChunks.forEach(c=>{
    const key=(c.domain||"")+"||"+(c.heading||"");
    if(!sourceMap[key]) sourceMap[key]={domain:c.domain,heading:c.heading,score:c.score,tier:c.tier,triggers:[],textPreview:c.text?c.text.slice(0,180):""};
    if(sourceMap[key].score<c.score) sourceMap[key].score=c.score;
    if(c.speaker&&!sourceMap[key].triggers.includes(c.speaker)) sourceMap[key].triggers.push(c.speaker);
  });
  const sources=Object.values(sourceMap).sort((a,b)=>b.score-a.score).slice(0,12);

  return `<div class="head"><div class="k">Intelligence</div><h1>RAG Intelligence Layer</h1>
    <p>Retrieval-Augmented Generation grounds every AI insight in verified, domain-specific knowledge — ensuring recommendations are evidence-based, not generated in isolation.</p></div>

  <div class="rag-hero">
    <div class="rag-hero-inner">
      <div class="rag-hero-stat"><span class="rag-hero-num">${totalChunks}</span><span class="rag-hero-lbl">Knowledge retrievals</span></div>
      <div class="rag-hero-stat"><span class="rag-hero-num">${uniqueDomains.length}</span><span class="rag-hero-lbl">Domains identified</span></div>
      <div class="rag-hero-stat"><span class="rag-hero-num">${(avgScore*100).toFixed(0)}%</span><span class="rag-hero-lbl">Avg relevance</span></div>
      <div class="rag-hero-stat"><span class="rag-hero-num">${enrichedPct}%</span><span class="rag-hero-lbl">Turns enriched</span></div>
    </div>
  </div>

  <div class="rag-section">
    <h3 class="rag-sh">How RAG Works in This Solution</h3>
    <p class="rag-sub">Every panel statement passes through a four-stage intelligence pipeline. The system identifies relevant signals, searches a curated insurance knowledge base, and injects the most relevant context into the AI reasoning process — grounding outputs in domain expertise rather than generic knowledge.</p>
    <div class="rag-flow">
      <div class="rag-flow-step active"><div class="rag-flow-n">1</div><div class="rag-flow-lbl">Live Input</div><div class="rag-flow-desc">${S.utt.length} statements captured</div></div>
      <div class="rag-flow-arrow">→</div>
      <div class="rag-flow-step active"><div class="rag-flow-n">2</div><div class="rag-flow-lbl">Signal Detection</div><div class="rag-flow-desc">${ragUtts.length} signals matched</div></div>
      <div class="rag-flow-arrow">→</div>
      <div class="rag-flow-step active"><div class="rag-flow-n">3</div><div class="rag-flow-lbl">Knowledge Retrieval</div><div class="rag-flow-desc">${totalChunks} sources retrieved</div></div>
      <div class="rag-flow-arrow">→</div>
      <div class="rag-flow-step active"><div class="rag-flow-n">4</div><div class="rag-flow-lbl">AI Grounding</div><div class="rag-flow-desc">${enrichedPct}% coverage</div></div>
    </div>
  </div>

  <div class="rag-section">
    <h3 class="rag-sh">RAG Intelligence Metrics</h3>
    <div class="rag-metrics">
      <div class="rag-metric"><div class="rag-metric-val">${totalChunks}</div><div class="rag-metric-lbl">Sources Retrieved</div></div>
      <div class="rag-metric"><div class="rag-metric-val">${uniqueDomains.length}</div><div class="rag-metric-lbl">Knowledge Domains</div></div>
      <div class="rag-metric"><div class="rag-metric-val">${ragUtts.length}</div><div class="rag-metric-lbl">Signals Matched</div></div>
      <div class="rag-metric"><div class="rag-metric-val">${(avgScore*100).toFixed(0)}%</div><div class="rag-metric-lbl">Avg Relevance</div></div>
      <div class="rag-metric"><div class="rag-metric-val">${topSource?Math.round(topSource.score*100)+"%":"—"}</div><div class="rag-metric-lbl">Top Match Score</div></div>
      <div class="rag-metric"><div class="rag-metric-val">${enrichedPct}%</div><div class="rag-metric-lbl">Evidence Coverage</div></div>
    </div>
  </div>

  <div class="rag-section">
    <h3 class="rag-sh">Knowledge Activation Feed</h3>
    <p class="rag-sub">As executives speak, the AI identifies strategic signals and retrieves matching institutional knowledge from ${ragIndexChunks||"the"} indexed domain sources in real time.</p>
    <div class="rag-timeline">
      ${timeline.length?timeline.map((t,i)=>`<div class="rag-event">
        <div class="rag-event-dot" style="background:${t.score>=0.85?"var(--ok)":t.score>=0.5?"var(--sig)":"var(--ink3)"}"></div>
        <div class="rag-event-body">
          <div class="rag-event-head"><span class="rag-event-who">${esc(t.speaker)}</span><span class="rag-event-score" style="background:${t.score>=0.85?"#e6f4ea":t.score>=0.5?"#fff3e0":"#f5f5f5"};color:${t.score>=0.85?"#1b7340":t.score>=0.5?"#e65100":"var(--ink3)"}">${Math.round(t.score*100)}% match</span></div>
          <div class="rag-event-signal">"${esc(t.signal.slice(0,120))}${t.signal.length>120?"…":""}"</div>
          <div class="rag-event-result">
            ${t.domains.slice(0,3).map(d=>'<span class="rag-event-domain">'+esc(d.replace(/-/g," "))+'</span>').join("")}
            <span class="rag-event-count">${t.count} source${t.count>1?"s":""} retrieved</span>
          </div>
          ${t.retrievedText?'<div class="rag-event-retrieved"><span class="rag-event-retrieved-label">Retrieved knowledge:</span> '+esc(t.retrievedText.slice(0,200))+(t.retrievedText.length>200?'…':'')+'</div>':''}
        </div>
      </div>`).join(""):'<div style="padding:20px;text-align:center;color:var(--ink3)">Awaiting panel signals…</div>'}
    </div>
  </div>

  <div class="rag-section">
    <h3 class="rag-sh">Retrieved Knowledge Sources</h3>
    <p class="rag-sub">Domain knowledge identified as relevant to the live panel conversation, ranked by retrieval confidence.</p>
    <div class="rag-sources">
      ${sources.map(s=>`<div class="rag-source-card">
        <div class="rag-source-top">
          <span class="rag-source-domain">${esc((s.domain||"").replace(/-/g," "))}</span>
          <span class="rag-source-tier">Tier ${s.tier||"—"}</span>
          <span class="rag-source-score-bar"><i style="width:${Math.round((s.score||0)*100)}%"></i></span>
          <span class="rag-source-score">${Math.round((s.score||0)*100)}%</span>
        </div>
        <div class="rag-source-heading">${esc(s.heading||"Untitled section")}</div>
        <div class="rag-source-preview">${esc(s.textPreview)}${s.textPreview.length>=180?"…":""}</div>
        <div class="rag-source-why"><b>Matched because</b> content aligns with panel discussion on ${esc((s.domain||"general").replace(/-/g," "))}${s.triggers.length?" · Triggered by "+esc(s.triggers.join(", ")):""}</div>
      </div>`).join("")}
    </div>
  </div>

  <div class="rag-section">
    <h3 class="rag-sh">Input → Knowledge Traceability</h3>
    <p class="rag-sub">How specific statements connect to retrieved knowledge and inform AI recommendations.</p>
    <div class="rag-traces">
      ${ragUtts.slice().reverse().slice(0,6).map(u=>{
        const top=u.rag[0];
        return `<div class="rag-trace">
          <div class="rag-trace-input"><div class="rag-trace-label">Statement</div><div class="rag-trace-val">"${esc(u.text.slice(0,90))}${u.text.length>90?"…":""}" <span class="m">— ${esc(u.speaker)}</span></div></div>
          <div class="rag-trace-arrow">→</div>
          <div class="rag-trace-knowledge"><div class="rag-trace-label">Retrieved Knowledge</div><div class="rag-trace-val">${esc(top.heading||"")} <span class="m">(${esc((top.domain||"").replace(/-/g," "))})</span></div></div>
          <div class="rag-trace-arrow">→</div>
          <div class="rag-trace-output"><div class="rag-trace-label">AI Grounding</div><div class="rag-trace-val">Insight anchored at ${Math.round((top.score||0)*100)}% confidence</div></div>
        </div>`;
      }).join("")}
    </div>
  </div>`;
}

/* ---------- AI Governance ---------- */
function vGovernance(){
  const govEl=window._govCache||{governance:{},observability:{}};
  const gov=govEl.governance||{};
  const obs=govEl.observability||{};
  const traces=window._govTraces||[];
  const policies=gov.policies||[];
  const violations=gov.violations||[];
  const riskDist=obs.risk_distribution||{clean:0,suspicious:0,blocked:0};
  const latency=obs.latency||{avg_ms:0,p95_ms:0,min_ms:0,max_ms:0};
  const tokens=obs.tokens||{total_input:0,total_output:0,efficiency_ratio:0};
  const budgetPct=gov.token_budget_percent_used||0;
  const budgetRemaining=gov.token_budget_remaining||gov.token_budget||50000;
  const totalCalls=gov.total_calls||0;
  const blockedCount=gov.blocked_count||0;
  const rateRemaining=gov.rate_limit_remaining!==undefined?gov.rate_limit_remaining:10;
  const rateMax=gov.rate_limit_max||10;

  return `<div class="head"><div class="k">Responsible AI</div><h1>AI Governance &amp; Observability</h1>
    <p>Real-time oversight of AI interactions — prompt injection protection, policy enforcement, token budget management, and full audit traceability for every model call.</p></div>

  <div class="gov-hero">
    <div class="gov-hero-inner">
      <div class="gov-hero-stat"><span class="gov-hero-num">${totalCalls}</span><span class="gov-hero-lbl">AI Calls</span></div>
      <div class="gov-hero-stat"><span class="gov-hero-num">${blockedCount}</span><span class="gov-hero-lbl">Blocked</span></div>
      <div class="gov-hero-stat"><span class="gov-hero-num">${latency.avg_ms?latency.avg_ms.toFixed(0)+"ms":"—"}</span><span class="gov-hero-lbl">Avg Latency</span></div>
      <div class="gov-hero-stat"><span class="gov-hero-num">${budgetPct.toFixed(0)}%</span><span class="gov-hero-lbl">Budget Used</span></div>
    </div>
  </div>

  <div class="gov-section">
    <h3 class="gov-sh">Active Governance Policies</h3>
    <p class="gov-sub">Each policy is enforced server-side before any request reaches the AI model. Violations are logged and blocked in real time.</p>
    <div class="gov-policies">
      <div class="gov-policy-card active"><div class="gov-policy-status">Active</div><div class="gov-policy-name">Rate Limit</div><div class="gov-policy-desc">Maximum ${S.settings.rateLimit} AI calls per minute</div><div class="gov-policy-threshold">Threshold: ${S.settings.rateLimit}</div></div>
      <div class="gov-policy-card active"><div class="gov-policy-status">Active</div><div class="gov-policy-name">Token Budget</div><div class="gov-policy-desc">Session token budget: ${(S.settings.tokenBudget).toLocaleString()} tokens</div><div class="gov-policy-threshold">Threshold: ${S.settings.tokenBudget}</div></div>
      <div class="gov-policy-card active"><div class="gov-policy-status">Active</div><div class="gov-policy-name">Model Whitelist</div><div class="gov-policy-desc">Only approved AI models may be used</div></div>
      <div class="gov-policy-card active"><div class="gov-policy-status">Active</div><div class="gov-policy-name">System Prompt Integrity</div><div class="gov-policy-desc">System prompt must match approved template</div></div>
      <div class="gov-policy-card active"><div class="gov-policy-status">Active</div><div class="gov-policy-name">Max Tokens Per Request</div><div class="gov-policy-desc">Maximum output tokens per single request: ${S.settings.maxTokensPerRequest}</div><div class="gov-policy-threshold">Threshold: ${S.settings.maxTokensPerRequest}</div></div>
    </div>
  </div>

  <div class="gov-section">
    <h3 class="gov-sh">Prompt Security</h3>
    <p class="gov-sub">Every input is scanned for injection patterns, role hijacking, encoding attacks, and structural manipulation before reaching the AI model.</p>
    <div class="gov-security-grid">
      <div class="gov-sec-card ok"><div class="gov-sec-icon">&#x2714;</div><div class="gov-sec-val">${riskDist.clean||0}</div><div class="gov-sec-lbl">Clean</div></div>
      <div class="gov-sec-card warn"><div class="gov-sec-icon">&#x26A0;</div><div class="gov-sec-val">${riskDist.suspicious||0}</div><div class="gov-sec-lbl">Suspicious</div></div>
      <div class="gov-sec-card block"><div class="gov-sec-icon">&#x1F6AB;</div><div class="gov-sec-val">${riskDist.blocked||0}</div><div class="gov-sec-lbl">Blocked</div></div>
    </div>
    <div class="gov-guard-info">
      <div class="gov-guard-row"><span class="gov-guard-label">Detection Patterns</span><span class="gov-guard-val">13 active rules</span></div>
      <div class="gov-guard-row"><span class="gov-guard-label">Pattern Categories</span><span class="gov-guard-val">Instruction override, Role hijack, ChatML injection, Prompt extraction, Jailbreak, Encoding attacks, Unicode control</span></div>
      <div class="gov-guard-row"><span class="gov-guard-label">Risk Scoring</span><span class="gov-guard-val">0.0–0.3 Clean | 0.3–0.6 Suspicious | 0.6–1.0 Blocked</span></div>
      <div class="gov-guard-row"><span class="gov-guard-label">Output Validation</span><span class="gov-guard-val">Schema check, Hallucination detection, Refusal detection</span></div>
    </div>
  </div>

  <div class="gov-section">
    <h3 class="gov-sh">Token Budget</h3>
    <p class="gov-sub">Session-level token consumption tracking with automatic enforcement at budget limits. <span style="font-weight:700;color:var(--ink)">All governance thresholds (token budget, rate limit, max tokens per request) are configurable in Settings.</span></p>
    <div class="gov-budget">
      <div class="gov-budget-bar"><div class="gov-budget-fill" style="width:${Math.min(budgetPct,100)}%;background:${budgetPct>90?"var(--err)":budgetPct>70?"var(--sig)":"var(--ok)"}"></div></div>
      <div class="gov-budget-labels">
        <span>${(gov.total_tokens||0).toLocaleString()} used</span>
        <span>${budgetRemaining.toLocaleString()} remaining</span>
      </div>
      <div class="gov-budget-detail">
        <div class="gov-budget-item"><span>Input tokens</span><span>${(gov.total_input_tokens||0).toLocaleString()}</span></div>
        <div class="gov-budget-item"><span>Output tokens</span><span>${(gov.total_output_tokens||0).toLocaleString()}</span></div>
        <div class="gov-budget-item"><span>Budget limit</span><span>${(gov.token_budget||50000).toLocaleString()}</span></div>
        <div class="gov-budget-item"><span>Rate limit</span><span>${rateRemaining}/${rateMax} calls available</span></div>
      </div>
    </div>
  </div>

  <div class="gov-section">
    <h3 class="gov-sh">Trace Timeline</h3>
    <p class="gov-sub">Complete audit log of every AI interaction — input, output, latency, tokens, risk assessment, and governance decisions.</p>
    <div class="gov-timeline">
      ${traces.length?traces.slice(0,20).map(t=>{
        const ts=t.timestamp_iso?t.timestamp_iso.replace("T"," ").replace("Z",""):(new Date(t.timestamp*1000)).toLocaleTimeString();
        const riskCls=t.input.risk_level==="clean"?"ok":t.input.risk_level==="suspicious"?"warn":"block";
        return `<div class="gov-trace-row">
          <div class="gov-trace-time">${esc(ts)}</div>
          <div class="gov-trace-endpoint">${esc(t.endpoint)}</div>
          <div class="gov-trace-speaker">${esc(t.input.speaker||"—")}</div>
          <div class="gov-trace-stmt">${esc(t.input.statement_preview||"").slice(0,60)}${(t.input.statement_preview||"").length>60?"…":""}</div>
          <div class="gov-trace-risk ${riskCls}">${t.input.risk_level||"—"}</div>
          <div class="gov-trace-status">${t.output.status||"—"}</div>
          <div class="gov-trace-latency">${t.output.latency_ms?t.output.latency_ms+"ms":"—"}</div>
          <div class="gov-trace-tokens">${(t.input.input_tokens||0)+(t.output.output_tokens||0)||"—"}</div>
        </div>`;
      }).join(""):`<div class="gov-trace-empty">No traces yet — make AI calls to see the audit trail here.</div>`}
    </div>
  </div>

  <div class="gov-section">
    <h3 class="gov-sh">Observability Metrics</h3>
    <p class="gov-sub">Aggregated performance and safety metrics for the current session.</p>
    <div class="gov-metrics">
      <div class="gov-metric"><div class="gov-metric-val">${totalCalls}</div><div class="gov-metric-lbl">Total AI Calls</div></div>
      <div class="gov-metric"><div class="gov-metric-val">${latency.avg_ms?latency.avg_ms.toFixed(0)+"ms":"—"}</div><div class="gov-metric-lbl">Avg Latency</div></div>
      <div class="gov-metric"><div class="gov-metric-val">${latency.p95_ms?latency.p95_ms.toFixed(0)+"ms":"—"}</div><div class="gov-metric-lbl">P95 Latency</div></div>
      <div class="gov-metric"><div class="gov-metric-val">${tokens.efficiency_ratio||"—"}</div><div class="gov-metric-lbl">Token Efficiency</div></div>
      <div class="gov-metric"><div class="gov-metric-val">${blockedCount}</div><div class="gov-metric-lbl">Injections Blocked</div></div>
      <div class="gov-metric"><div class="gov-metric-val">${violations.length}</div><div class="gov-metric-lbl">Policy Violations</div></div>
    </div>
  </div>

  ${violations.length?`<div class="gov-section">
    <h3 class="gov-sh">Recent Violations</h3>
    <div class="gov-violations">
      ${violations.slice(-10).reverse().map(v=>`<div class="gov-violation-row">
        <span class="gov-violation-policy">${esc(v.policy||"")}</span>
        <span class="gov-violation-reason">${esc(v.reason||"")}</span>
      </div>`).join("")}
    </div>
  </div>`:""}

  <div class="gov-section">
    <h3 class="gov-sh">Data Flow &amp; Governance Pipeline</h3>
    <p class="gov-sub">Every AI request passes through this governance pipeline before and after reaching the model.</p>
    <div class="rag-flow">
      <div class="rag-flow-step active"><div class="rag-flow-n">1</div><div class="rag-flow-lbl">Input Guard</div><div class="rag-flow-desc">Injection detection &amp; risk scoring</div></div>
      <div class="rag-flow-arrow">→</div>
      <div class="rag-flow-step active"><div class="rag-flow-n">2</div><div class="rag-flow-lbl">Policy Check</div><div class="rag-flow-desc">Rate limit, budget, model whitelist</div></div>
      <div class="rag-flow-arrow">→</div>
      <div class="rag-flow-step active"><div class="rag-flow-n">3</div><div class="rag-flow-lbl">AI Execution</div><div class="rag-flow-desc">Traced &amp; metered model call</div></div>
      <div class="rag-flow-arrow">→</div>
      <div class="rag-flow-step active"><div class="rag-flow-n">4</div><div class="rag-flow-lbl">Output Guard</div><div class="rag-flow-desc">Schema &amp; hallucination check</div></div>
    </div>
  </div>

  <div class="gov-refresh"><button class="btn sm" id="bGovRefresh">Refresh Governance Data</button></div>`;
}

async function fetchGovernanceData(){
  try{
    const base=window._serverBase||API_BASE;
    const [statusResp,tracesResp]=await Promise.all([
      fetch(base+"/api/governance/status"),
      fetch(base+"/api/governance/traces?limit=50")
    ]);
    if(statusResp.ok) window._govCache=await statusResp.json();
    if(tracesResp.ok){const d=await tracesResp.json();window._govTraces=d.traces||[];}
  }catch(e){console.warn("[Governance] fetch failed:",e);}
}

/* ---------- Run & assure ---------- */
function vRun(){
  const interp=S.utt.filter(u=>u.interpreted).length, unm=S.utt.filter(u=>u.unmapped).length;
  const evAll=S.implications.concat(S.actions,S.risks,S.agents,S.decisions);
  const traced=evAll.filter(x=>x.ev&&x.ev.length).length;
  return `<div class="head"><div class="k">Settings</div><h1>Session health &amp; configuration</h1>
    <p>Monitor session status and configure operating parameters.</p></div>
  <div class="grid g2">
    <div class="card"><h3>Session health</h3>
      <div class="li"><div class="t">${interp} turns interpreted</div><div class="m">${unm} parked as off-topic \u00b7 ${S.pending.length} awaiting review</div></div>
      <div class="li"><div class="t">${coverage()}% dimension coverage</div><div class="m">${activeDims().length} of ${DIMS.length} carry evidence</div></div>
      <div class="li"><div class="t">${traced} of ${evAll.length} findings traced</div><div class="m">Nothing renders without a source turn</div></div>
      <div class="li"><div class="t">${ARTS.filter(x=>x.ready()).length} of ${ARTS.length} artifacts ready</div><div class="m">Others state what they need</div></div>
    </div>
    <div class="card"><h3>Controls</h3>
      <div class="tg"><div>Model interpretation<small>Off uses built-in rules \u2014 works with no connectivity</small></div><div class="sw${S.live?" on":""}" id="swLive2"></div></div>
      <div class="tg"><div>Operator gate<small>On means you approve every change</small></div><div class="sw${S.gate?" on":""}" id="swGate2"></div></div>
      <div class="row" style="margin-top:12px"><button class="btn sm" id="bFall">Run safe fallback</button></div>
    </div>
    <div class="card"><h3>AI Governance</h3>
      <div class="li"><div class="t">Session token budget</div><div class="m">Maximum tokens the AI model can consume per session</div></div>
      <div style="display:flex;align-items:center;gap:12px;margin-top:8px">
        <input type="range" id="sTokenBudget" min="10000" max="200000" step="5000" value="${S.settings.tokenBudget||50000}" style="flex:1;accent-color:var(--accent)">
        <span id="sTokenBudgetVal" style="font-size:13px;font-weight:600;min-width:70px">${((S.settings.tokenBudget||50000)/1000).toFixed(0)}K</span>
      </div>
      <div class="li" style="margin-top:14px"><div class="t">Rate limit</div><div class="m">Maximum AI calls allowed per minute</div></div>
      <div style="display:flex;align-items:center;gap:12px;margin-top:8px">
        <input type="range" id="sRateLimit" min="1" max="30" step="1" value="${S.settings.rateLimit||10}" style="flex:1;accent-color:var(--accent)">
        <span id="sRateLimitVal" style="font-size:13px;font-weight:600;min-width:70px">${S.settings.rateLimit||10}/min</span>
      </div>
      <div class="li" style="margin-top:14px"><div class="t">Max tokens per request</div><div class="m">Maximum output tokens for a single AI request</div></div>
      <div style="display:flex;align-items:center;gap:12px;margin-top:8px">
        <input type="range" id="sMaxTokensReq" min="500" max="4000" step="100" value="${S.settings.maxTokensPerRequest||2000}" style="flex:1;accent-color:var(--accent)">
        <span id="sMaxTokensReqVal" style="font-size:13px;font-weight:600;min-width:70px">${S.settings.maxTokensPerRequest||2000}</span>
      </div>
      <div style="font-size:10.5px;color:var(--ink3);margin-top:10px">Changes take effect on next server restart or governance reset</div>
    </div>
  </div>`;
}

/* ---------- settings panel ---------- */
function toggleSettings(){
  let p=document.getElementById("settingsPanel");
  if(p){p.classList.toggle("open");return;}
  p=document.createElement("div");p.id="settingsPanel";p.className="settings-panel open";
  p.innerHTML=`<div class="sp-head"><h3>Settings</h3><button id="spClose">×</button></div>
    <div class="sp-body">
      <div class="sp-section"><div class="sp-label">Architect</div>
        <div class="sp-group">
          <div class="sp-item">
            <div class="sp-title">Metrics in play — Count</div>
            <div class="sp-desc">Limit how many metrics show on the Connect screen</div>
            <div class="sp-slider-row">
              <input type="range" id="sMetricsMax" min="1" max="20" value="${S.settings.maxMetrics}" class="sp-range">
              <span id="sMetricsVal" class="sp-val">${S.settings.maxMetrics}</span>
            </div>
          </div>
          <div class="sp-item">
            <div class="sp-title">Show justification tooltip</div>
            <div class="sp-desc">Display why each implication, role, process, and metric is listed</div>
            <div class="sp-toggle-row">
              <div class="sw${S.settings.showMetricJustification?" on":""}" id="swJustify"></div>
              <span class="sp-toggle-label">${S.settings.showMetricJustification?"On":"Off"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  document.body.appendChild(p);
  document.getElementById("spClose").onclick=()=>p.classList.remove("open");
  document.getElementById("sMetricsMax").oninput=e=>{
    S.settings.maxMetrics=+e.target.value;
    document.getElementById("sMetricsVal").textContent=e.target.value;
    render();
  };
  document.getElementById("swJustify").onclick=function(){
    S.settings.showMetricJustification=!S.settings.showMetricJustification;
    this.className="sw"+(S.settings.showMetricJustification?" on":"");
    this.nextElementSibling.textContent=S.settings.showMetricJustification?"On":"Off";
    render();
  };
}

/* ---------- file read helper ---------- */
function readFileAndIngest(f){
  toast("Reading file: "+f.name+" ("+Math.round(f.size/1024)+"KB)…");
  console.log("[Ingest] Reading file:",f.name,f.size,"bytes, type:",f.type);
  if(f.name.endsWith(".docx")){
    const r=new FileReader();
    r.onerror=()=>{toast("Failed to read file: "+f.name);console.error("[Ingest] FileReader error:",r.error);};
    r.onload=async()=>{
      try{
        const resp=await fetch(API_BASE+"/api/extract-docx",{method:"POST",body:r.result,headers:{"Content-Type":"application/octet-stream"}});
        if(!resp.ok){const e=await resp.json().catch(()=>({}));throw new Error(e.message||"Server returned "+resp.status);}
        const{text:txt}=await resp.json();
        console.log("[DOCX] Server extracted text length:",txt.length,"preview:",txt.slice(0,120));
        if(!txt||!txt.trim()){toast("The .docx file appears to be empty.");return;}
        await ingestTranscript(txt,false);
      }catch(err){
        console.warn("[DOCX] Server extraction failed, trying local…",err.message);
        try{
          const txt=await extractDocxTextFull(r.result);
          if(!txt.trim()){toast("The .docx file appears to be empty.");return;}
          await ingestTranscript(txt,false);
        }catch(err2){toast("Failed to read .docx: "+err2.message);console.error("[DOCX] Error:",err2);}
      }
    };
    r.readAsArrayBuffer(f);
  } else {
    const r=new FileReader();
    r.onerror=()=>{toast("Failed to read file: "+f.name);console.error("[Ingest] FileReader error:",r.error);};
    r.onload=async()=>{
      try{await ingestTranscript(String(r.result),false);}
      catch(err){toast("Error processing transcript: "+err.message);console.error("[Ingest] Error:",err);}
    };
    r.readAsText(f);
  }
}

/* ---------- render + wiring ---------- */
function render(){
  const saved={};
  ["mText","mWho","trBox","capRelay","micWho","preBox"].forEach(id=>{
    const el=document.getElementById(id);
    if(el) saved[id]=el.value;
  });
  renderNav();
  const m=document.getElementById("main");
  m.innerHTML = tab==="capture"?vCapture(): tab==="interpret"?vInterpret(): tab==="connect"?vConnect():
                tab==="readout"?vTranslate(): tab==="rag"?vRAG(): tab==="governance"?vGovernance(): tab==="artifacts"?vArtifacts(): tab==="run"?vRun(): vCapture();
  wire();
  Object.keys(saved).forEach(id=>{
    const el=document.getElementById(id);
    if(el&&saved[id]) el.value=saved[id];
  });
}
function wire(){
  const $=id=>document.getElementById(id);
  document.querySelectorAll("[data-src]").forEach(b=>b.onclick=()=>{window._csrc=b.dataset.src;render();});
  document.querySelectorAll("[data-art]").forEach(b=>b.onclick=()=>{curArt=b.dataset.art;render();});
  document.querySelectorAll("[data-ev]").forEach(b=>b.onclick=()=>{showEvPanel(b.dataset.ev.split(","));});
  document.querySelectorAll("[data-ap]").forEach(b=>b.onclick=()=>approve(b.dataset.ap));
  document.querySelectorAll("[data-dm]").forEach(b=>b.onclick=()=>dismiss(b.dataset.dm));
  if($("bApAll")) $("bApAll").onclick=()=>{S.pending.slice().forEach(p=>approve(p.id));toast("All interpretations approved.");};
  if($("bPre")) $("bPre").onclick=()=>{const v=$("preBox").value;$("preBox").value="";ingestTranscript(v,false);};
  if($("preFile")) $("preFile").onchange=e=>{const f=e.target.files[0];if(f)readFileAndIngest(f);};
  if($("swLive")) $("swLive").onclick=()=>{S.live=!S.live;render();toast(S.live?"Model interpretation on \u2014 falls back to rules if unavailable.":"Using built-in rules.");};
  if($("swGate")) $("swGate").onclick=()=>{S.gate=!S.gate;if(!S.gate&&S.pending.length){S.pending.slice().forEach(p=>approve(p.id));}render();toast(S.gate?"Operator gate on.":"Gate off \u2014 interpretations apply directly.");};
  if($("swLive2")) $("swLive2").onclick=()=>{S.live=!S.live;render();toast(S.live?"Model interpretation on.":"Using built-in rules.");};
  if($("swGate2")) $("swGate2").onclick=()=>{S.gate=!S.gate;if(!S.gate&&S.pending.length){S.pending.slice().forEach(p=>approve(p.id));}render();toast(S.gate?"Operator gate on.":"Gate off.");};
  if($("sTokenBudget")) $("sTokenBudget").oninput=e=>{const v=parseInt(e.target.value);S.settings.tokenBudget=v;$("sTokenBudgetVal").textContent=(v/1000).toFixed(0)+"K";};
  if($("sRateLimit")) $("sRateLimit").oninput=e=>{const v=parseInt(e.target.value);S.settings.rateLimit=v;$("sRateLimitVal").textContent=v+"/min";};
  if($("sMaxTokensReq")) $("sMaxTokensReq").oninput=e=>{const v=parseInt(e.target.value);S.settings.maxTokensPerRequest=v;$("sMaxTokensReqVal").textContent=v;};
  if($("bInt")) $("bInt").onclick=()=>{const t=$("mText").value,w=$("mWho").value;$("mText").value="";interpret(t,w,"manual");};
  if($("mText")) $("mText").onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter")$("bInt").click();};
  if($("micWhisperCk")) $("micWhisperCk").onchange=e=>{MIC.useWhisper=e.target.checked;render();};
  if($("bMic")) $("bMic").onclick=()=>{MIC.useWhisper&&whisperAvailable?micWhisperToggle():micToggle();};
  if($("bCap")) $("bCap").onclick=capToggle;
  if($("bCapDl")) $("bCapDl").onclick=capDownload;
  if($("bRelay")) $("bRelay").onclick=()=>{const v=$("capRelay").value;$("capRelay").value="";ingestTranscript(v,false);};
  if($("bTr")) $("bTr").onclick=()=>{
    const fileEl=$("trFile");
    if(fileEl&&fileEl.files&&fileEl.files[0]){readFileAndIngest(fileEl.files[0]);return;}
    const v=$("trBox").value;$("trBox").value="";ingestTranscript(v,false);
  };
  if($("trFile")) $("trFile").onchange=e=>{const f=e.target.files[0];if(f)readFileAndIngest(f);};
  if($("bFall")) $("bFall").onclick=async()=>{const g=S.gate;S.gate=false;
    const ps=PRESETS.slice(0,8);showProgress(0,ps.length,"Processing prepared inputs\u2026");
    for(let i=0;i<ps.length;i++){await interpret(ps[i].text,ps[i].who,"prepared");showProgress(i+1,ps.length,"Processing prepared inputs\u2026");}
    showProgress(ps.length,ps.length,"Complete");
    S.gate=g;setState("final");tab="readout";render();toast("Safe fallback complete \u2014 readout built from prepared inputs.");
    setTimeout(()=>showProgress(0,0),3000);};
  if($("bGovRefresh")) $("bGovRefresh").onclick=()=>{fetchGovernanceData().then(render);};
}
setState("opening"); setSrc(null,false); window._csrc="mic"; render();
const _bSet=document.getElementById("bSettings"); if(_bSet) _bSet.onclick=toggleSettings;
