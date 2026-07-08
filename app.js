
const STATES=["未プレイ","EASY","CLEAR","HARD","EXHARD","FC"];
const R={ "未プレイ":0, EASY:1, CLEAR:2, HARD:3, EXHARD:4, FC:5 };
let progress=JSON.parse(localStorage.getItem("dpinf_progress_v2")||"{}");
let details=JSON.parse(localStorage.getItem("dpinf_details_v2")||"{}");
let currentLevel=localStorage.getItem("dpinf_level")||levels()[0];
let editing=null;

function levels(){return [...new Set(SONGS.map(s=>s.level))].sort((a,b)=>parseFloat(a)-parseFloat(b))}
function k(s){return `${s.level}|${s.title}|${s.chart}`}
function st(s){return progress[k(s)]||"未プレイ"}
function cls(x){return x==="EASY"?"easy":x==="CLEAR"?"clear":x==="HARD"?"hard":x==="EXHARD"?"exhard":x==="FC"?"fc":""}
function save(){localStorage.setItem("dpinf_progress_v2",JSON.stringify(progress));localStorage.setItem("dpinf_details_v2",JSON.stringify(details));localStorage.setItem("dpinf_level",currentLevel)}
function icon(a){if((a||"").includes("BIT"))return"💎"; if((a||"").includes("パック"))return"📦"; return"🎵"}
function next(s){const n=STATES[(STATES.indexOf(st(s))+1)%STATES.length]; progress[k(s)]=n; save(); render()}
function songHTML(s,big=false){
 const d=details[k(s)]||{};
 const extra=[d.bp?`BP ${d.bp}`:"",d.score?`EX ${d.score}`:"",d.memo?`📝 ${d.memo}`:""].filter(Boolean).join(" / ");
 return `<button class="status ${cls(st(s))}">${st(s)}</button><div><div class="songTitle">${s.title} [${s.chart}]</div><div class="songMeta"><span class="chip">☆${s.level}</span><span class="chip">${s.version}</span><span class="chip">${icon(s.acquire)} ${s.pack||"収録"}</span>${extra?`<br>${extra}`:""}</div></div>`;
}
function pass(s){
 const q=(document.getElementById("search")?.value||"").trim().toLowerCase();
 const lv=document.getElementById("levelSelect")?.value||currentLevel;
 const f=document.getElementById("filter")?.value||"ALL";
 if(lv!=="ALL" && s.level!==lv) return false;
 if(q && !s.title.toLowerCase().includes(q)) return false;
 if(f==="ALL")return true; if(f==="未プレイ")return st(s)==="未プレイ"; return R[st(s)]>=R[f];
}
function renderHeader(){
 const all=SONGS.length, clear=SONGS.filter(s=>R[st(s)]>=2).length;
 doneTotal.textContent=clear; allTotal.textContent="/"+all; clearRate.textContent=Math.round(clear/all*100);
 easyTotal.textContent=SONGS.filter(s=>R[st(s)]>=1).length; hardTotal.textContent=SONGS.filter(s=>R[st(s)]>=3).length; exhTotal.textContent=SONGS.filter(s=>R[st(s)]>=4).length; fcTotal.textContent=SONGS.filter(s=>st(s)==="FC").length;
}
function renderHome(){
 const grid=document.getElementById("levelCards"); grid.innerHTML="";
 levels().forEach(lv=>{
  const arr=SONGS.filter(s=>s.level===lv), done=arr.filter(s=>R[st(s)]>=2).length, pct=Math.round(done/arr.length*100);
  const div=document.createElement("div"); div.className="levelCard"; div.innerHTML=`<h3>☆${lv}</h3><div class="mini"><span style="width:${pct}%"></span></div><p>${done}/${arr.length} CLEAR+ / ${pct}%</p>`;
  div.onclick=()=>{currentLevel=lv;document.querySelector('[data-view="songs"]').click();document.getElementById("levelSelect").value=lv;renderSongs();}
  grid.appendChild(div);
 });
 const candidates=SONGS.filter(s=>R[st(s)]<3);
 const pick=candidates[Math.floor(Math.random()*candidates.length)]||SONGS[0];
 recommend.innerHTML=songHTML(pick,true); recommend.onclick=()=>openEdit(pick);
}
function renderSongs(){
 const sel=document.getElementById("levelSelect");
 if(!sel.dataset.ready){ sel.innerHTML='<option value="ALL">全難易度</option>'+levels().map(l=>`<option value="${l}">☆${l}</option>`).join(""); sel.value=currentLevel; sel.dataset.ready=1; }
 currentLevel=sel.value==="ALL"?currentLevel:sel.value; save();
 const list=document.getElementById("songList"); list.innerHTML="";
 const arr=SONGS.filter(pass);
 if(!arr.length){list.innerHTML='<div class="empty">該当曲なし</div>';return}
 arr.forEach(s=>{
  const div=document.createElement("div"); div.className="song"; div.innerHTML=songHTML(s);
  div.querySelector(".status").onclick=e=>{e.stopPropagation();next(s)};
  div.onclick=()=>openEdit(s);
  list.appendChild(div);
 });
}
function renderStats(){
 const status=document.getElementById("statusStats"); status.innerHTML=STATES.map(x=>`<div class="statRow"><span>${x}</span><b>${SONGS.filter(s=>st(s)===x).length}</b></div>`).join("");
 const groups={};
 SONGS.forEach(s=>{const g=s.pack||((s.acquire||"").includes("BIT")?"BIT解禁":"その他"); groups[g]=(groups[g]||{all:0,hard:0}); groups[g].all++; if(R[st(s)]>=3)groups[g].hard++;});
 packStats.innerHTML=Object.entries(groups).sort((a,b)=>b[1].all-a[1].all).slice(0,20).map(([g,v])=>`<div class="statRow"><span>${g}</span><b>${v.hard}/${v.all}</b></div>`).join("");
}
function render(){renderHeader();renderHome();renderSongs();renderStats()}
function openEdit(s){
 editing=s; const d=details[k(s)]||{};
 editTitle.textContent=`☆${s.level} ${s.title} [${s.chart}]`;
 statusBtns.innerHTML=STATES.map(x=>`<button class="${cls(x)}" data-st="${x}">${x}</button>`).join("");
 statusBtns.querySelectorAll("button").forEach(b=>b.onclick=()=>{progress[k(s)]=b.dataset.st;save();render();});
 bpInput.value=d.bp||""; scoreInput.value=d.score||""; memoInput.value=d.memo||"";
 editSheet.classList.remove("hidden");
}
document.querySelectorAll(".bottomNav button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".bottomNav button,.view").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.getElementById(b.dataset.view).classList.add("active");render()});
["search","levelSelect","filter"].forEach(id=>setTimeout(()=>{const e=document.getElementById(id); if(e)e.oninput=e.onchange=renderSongs},0));
closeSheet.onclick=()=>editSheet.classList.add("hidden");
saveDetail.onclick=()=>{if(editing){details[k(editing)]={bp:bpInput.value,score:scoreInput.value,memo:memoInput.value};save();render()}editSheet.classList.add("hidden")};
exportBtn.onclick=()=>{backupText.value=JSON.stringify({progress,details},null,2);backupText.select()};
backupBtn.onclick=()=>{document.querySelector('[data-view="tools"]').click();exportBtn.click()};
importBtn.onclick=()=>{try{const v=JSON.parse(backupText.value);progress=v.progress||{};details=v.details||{};save();render();alert("復元しました")}catch(e){alert("復元データが正しくありません")}};
randomBtn.onclick=()=>{const arr=SONGS.filter(s=>R[st(s)]<3);const s=arr[Math.floor(Math.random()*arr.length)];randomResult.innerHTML=s?`<div class="song big">${songHTML(s,true)}</div>`:"候補なし"};
resetBtn.onclick=()=>{if(confirm("全進捗をリセットしますか？")){progress={};details={};save();render()}};
if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(()=>{})}
render();
