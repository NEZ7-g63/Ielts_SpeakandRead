/* Speaking: navigation, practice, translation and mock test. */
{
const P=[
{k:'p1',t:'Part 1',tip:'Part 1 · 4–5 phút, câu hỏi ngắn về bản thân. Trả lời 2–3 câu: ý chính, rồi thêm lý do hoặc ví dụ. Chọn chủ đề ở thanh bên.'},
{k:'p2',t:'Part 2',tip:'Part 2 · 1 phút chuẩn bị, nói 1–2 phút theo cue card. Đi lần lượt các gạch đầu dòng, giữ phần “why” dài nhất. Chọn chủ đề ở thanh bên.'},
{k:'p3',t:'Part 3',tip:'Part 3 · 4–5 phút thảo luận. Nêu ý kiến, giải thích lý do, cho ví dụ. Dùng “In my opinion”, “On the other hand”, “It depends on…”. Chọn chủ đề ở thanh bên.'}];
const S=[{k:'theory',t:'Lý thuyết'},...P,{k:'test',t:'Thi thử'}];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const fmt=s=>s.split('\n\n').map(p=>'<p class="a">'+esc(p).replace(/\*\*(.+?)\*\*/g,'<mark>$1</mark>')+'</p>').join('');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let done=get('ielts-done',{}),hide=get('ielts-hide',false),sec='home';
const items=(t,p)=>p==='p2'?[t.id+':p2:0']:t[p].map((_,i)=>t.id+':'+p+':'+i);
const count=keys=>keys.filter(k=>done[k]).length;
const all=t=>P.flatMap(p=>items(t,p.k));
const view=document.getElementById('view'),practice=document.getElementById('practice'),side=document.getElementById('side'),tog=document.getElementById('navToggle'),nav=document.getElementById('nav'),find=document.getElementById('find');
const secs=[...document.querySelectorAll('main section[id]')].filter(s=>s!==practice);
const isPart=k=>P.some(p=>p.k===k);
let cur=T.find(t=>t.id===get('ielts-topic','hometown'))||T[0];
/* Previous / Next under each theory page, as on the Writing side */
secs.forEach((s,i)=>{if(s.id==='home')return;const p=secs[i-1],n=secs[i+1];
s.insertAdjacentHTML('beforeend',`<div class="pn">${p?`<a href="#${p.id}"><small>Previous</small>${p.dataset.t}</a>`:''}<a href="#${n?n.id:'p1-hometown'}"><small>Next</small>${n?n.dataset.t:'Luyện theo chủ đề'}</a></div>`)});
function drawNav(){
const link=(href,label,on,extra='')=>`<a class="nl" href="#${href}"${on?' aria-current="page"':''}>${label}${extra}</a>`;
let html='',g='';
secs.forEach(s=>{if(s.dataset.g!==g){g=s.dataset.g;html+=`<div class="ng">${g}</div>`}html+=link(s.id,s.dataset.t,s.id===sec)});
const part=isPart(sec)?sec:'p1';
html+='<div class="ng">Luyện theo chủ đề</div>'+T.map(t=>link(part+'-'+t.id,`<span>${esc(t.n)} <small>${t.vi}</small></span>`,isPart(sec)&&t===cur,`<em title="Đã thuộc">${Math.round(count(all(t))/all(t).length*100)}%</em>`)).join('');
html+='<div class="ng">Exam and practice</div>'+link('test','Mock test · Thi thử',sec==='test');
nav.innerHTML=html;filterNav()}
function filterNav(){const q=find.value.toLowerCase();nav.querySelectorAll('.nl').forEach(a=>a.hidden=!!q&&!a.textContent.toLowerCase().includes(q))}
function qa(k,no,q,a,cue){return `<div class="qa" data-k="${k}"><div class="no">${no}</div><div>${cue||`<p class="q">${esc(q)}</p>`}<div class="ans">${fmt(a)}</div><div class="row"><button class="btn pri reveal" data-act="show">Xem đáp án</button><button class="btn mic" data-act="mic">Nói thử</button><button class="btn say" data-act="say">Nghe mẫu</button><button class="btn${done[k]?' okb':''}" data-act="done" aria-pressed="${!!done[k]}">${done[k]?'Đã thuộc ✓':'Đánh dấu đã thuộc'}</button></div><div class="said"></div></div></div>`}
const cueCard=(q,b)=>`<div class="task"><p class="q">${esc(q)}</p><div>You should say:</div><ul>${b.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div>`;
function drawView(){
const isP=isPart(sec)||sec==='test';practice.hidden=!isP;secs.forEach(s=>s.hidden=s.id!==sec);
if(!isP){view.innerHTML='';return}
if(sec==='test'){drawTest();return}
const t=cur,p=P.find(x=>x.k===sec),keys=items(t,sec),n=count(keys);
const body=sec==='p2'?qa(t.id+':p2:0','★','',t.p2.a,cueCard(t.p2.q,t.p2.b)):t[sec].map((x,i)=>qa(t.id+':'+sec+':'+i,i+1,x[0],x[1])).join('');
view.innerHTML=`<h1>${esc(t.n)}</h1><p class="lead">${t.vi}</p>
<div class="tabs" role="tablist">${P.map(x=>`<button role="tab" data-part="${x.k}" aria-selected="${x.k===sec}">${x.t}</button>`).join('')}</div>
<div class="vstat"><span>Đã thuộc ${n}/${keys.length} câu</span><span class="meter"><i style="width:${n/keys.length*100}%"></i></span><label class="tog" for="hide"><input type="checkbox" id="hide" ${hide?'checked':''}> Ẩn đáp án để tự kiểm tra</label></div>
<p class="card tip">${p.tip}</p>
<p class="note micnote yes">Nói thử: bấm “Nói thử”, nói câu trả lời, bấm lại để dừng. Từ <b class="red">tô đỏ</b> là từ máy không nghe ra, thường do phát âm chưa rõ (nhất là âm cuối) hoặc bạn bỏ qua. Máy nhận giọng không chấm phát âm chính xác như giám khảo, hãy dùng để tham khảo.</p><p class="note micnote no">Tính năng “Nói thử” chỉ chạy trên Chrome hoặc Edge trên máy tính, hoặc trong app Claude trên máy tính.</p><div id="list" class="${hide?'hidden':''}">${body}</div>`}
function draw(){drawNav();drawView()}
function route(){let h=location.hash.slice(1);if(h==='theory')h='l-format';
const m=h.match(/^(p[123])(?:-(.+))?$/);
if(m){sec=m[1];cur=T.find(x=>x.id===m[2])||cur;put('ielts-topic',cur.id)}
else if(h==='test'||secs.some(s=>s.id===h))sec=h;
else sec='home';
side.classList.remove('open');tog.setAttribute('aria-expanded','false');draw();scrollTo(0,0)}
const go=h=>{if(location.hash.slice(1)===h)route();else location.hash=h};
tog.addEventListener('click',()=>{const o=side.classList.toggle('open');tog.setAttribute('aria-expanded',o)});
find.addEventListener('input',filterNav);
view.addEventListener('click',e=>{const b=e.target.closest('[data-part]');if(b)go(b.dataset.part+'-'+cur.id)});
let dict=null,tts=null,recBox=null,heard='',live='',spkBtn=null;
const ansOf=k=>{const [id,p,i]=k.split(':'),t=T.find(x=>x.id===id);return p==='p2'?t.p2.a:t[p][+i][1]};
const words=s=>(s.replace(/\*\*/g,'').toLowerCase().replace(/[’']/g,"'").match(/[a-z0-9']+/g)||[]).filter(w=>/[a-z0-9]/.test(w));
function compare(model,said){const a=words(model),b=words(said),n=a.length,m=b.length;
const L=Array.from({length:n+1},()=>new Uint16Array(m+1));
for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
const hit=new Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(a[i]===b[j]){hit[i]=true;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
return {hit,n,score:n?Math.round(L[0][0]/n*100):0}}
function showRes(box,final){const r=box.querySelector('.said');const said=(heard+' '+live).trim();
if(!final){r.innerHTML=`<div class="lbl">Đang nghe… bấm “Dừng” khi nói xong</div><div class="live">${esc(said)||'…'}</div>`;return}
if(!said){r.innerHTML='<div class="lbl">Máy chưa nghe được gì. Thử nói to và gần micro hơn.</div>';return}
const model=ansOf(box.dataset.k),c=compare(model,said);
const toks=model.replace(/\*\*/g,'').split(/([^A-Za-z0-9'’]+)/);let w=0;
const marked=toks.map(t=>{if(!/[A-Za-z0-9]/.test(t))return esc(t);const ok=c.hit[w++];return `<span class="${ok?'hit':'miss'}">${esc(t)}</span>`}).join('').replace(/\n\n/g,'<br><br>');
r.innerHTML=`<div class="lbl">Máy nghe được</div><div>${esc(said)}</div><div class="lbl">Khớp với bài mẫu</div><div class="score">${c.score}%</div><div class="lbl">Bài mẫu (từ tô đỏ là từ máy không nghe ra)</div><div>${marked}</div>`}
function micBtn(box,on){const b=box&&box.querySelector('[data-act=mic]');if(b){b.textContent=on?'Dừng':'Nói thử';b.classList.toggle('on',on)}}
(async()=>{try{dict=await window.claude?.use?.('dictation')}catch(e){}
if(dict){document.body.classList.add('has-dict');
dict.onPartial(({text})=>{live=text;if(recTest)tDict();else if(recBox)showRes(recBox,false)});
dict.onFinal(({text})=>{heard+=' '+text;live='';if(recTest)tDict();else if(recBox)showRes(recBox,false)});
dict.onState(({state})=>{if(state!=='listening'&&recTest){recTest=false;tDict();stopTimer();const m=view.querySelector('[data-t=mic]');if(m){m.textContent='Bắt đầu nói';m.classList.remove('on')}const tt=document.getElementById('ttime');if(tt)tt.textContent=''}
if(state!=='listening'&&recBox){const b=recBox;recBox=null;micBtn(b,false);if(b.isConnected)showRes(b,true)}})}})();
(async()=>{try{tts=await window.claude?.use?.('tts')}catch(e){}
if(tts){document.body.classList.add('has-tts');tts.onState(({state})=>{if(state!=='speaking'&&spkBtn){spkBtn.textContent='Nghe mẫu';spkBtn.classList.remove('on');spkBtn=null}})}})();
view.addEventListener('click',e=>{
const b=e.target.closest('[data-act]');if(!b)return;const box=b.closest('.qa');
if(b.dataset.act==='mic'){if(!dict)return;
if(recBox===box){dict.stop().catch(()=>{});return}
if(recBox){dict.stop().catch(()=>{});return}
dict.start().then(()=>{}).catch(err=>{if(recBox===box){recBox=null;micBtn(box,false);box.querySelector('.said').innerHTML='<div class="lbl">Không bật được micro. Hãy cho phép trang dùng micro rồi thử lại.</div>'}});
recBox=box;heard='';live='';micBtn(box,true);showRes(box,false);return}
if(b.dataset.act==='say'){if(!tts)return;if(spkBtn===b){tts.stop();return}
if(spkBtn){spkBtn.textContent='Nghe mẫu';spkBtn.classList.remove('on')}
spkBtn=b;b.textContent='Dừng đọc';b.classList.add('on');
tts.speak(ansOf(box.dataset.k).replace(/\*\*/g,'').replace(/\n\n/g,'\n'),{language:'en'}).catch(()=>{if(spkBtn===b){b.textContent='Nghe mẫu';b.classList.remove('on');spkBtn=null}});return}
if(b.dataset.act==='show'){box.classList.add('open');return}
const k=box.dataset.k;done[k]=!done[k];if(!done[k])delete done[k];put('ielts-done',done);draw()});
view.addEventListener('change',e=>{if(e.target.id==='hide'){hide=e.target.checked;put('ielts-hide',hide);document.getElementById('list').classList.toggle('hidden',hide)}});
let ai=null;const trBox=document.getElementById('tr'),trB=document.getElementById('trb'),trO=document.getElementById('tro'),trS=document.getElementById('trs');
let selText='',selCtx='',trCtl=null;const trCache=new Map();
(async()=>{try{ai=await window.claude?.use?.('sample')}catch(e){}})();
function trHide(){trBox.hidden=true;trO.textContent='';trS.textContent='';trB.hidden=false;if(trCtl){trCtl.abort();trCtl=null}}
function trPlace(r){trBox.hidden=false;const w=trBox.offsetWidth,h=trBox.offsetHeight;let x=Math.min(Math.max(12,r.left+r.width/2-w/2),innerWidth-w-12),y=r.bottom+10;if(y+h>innerHeight-12)y=Math.max(12,r.top-h-10);trBox.style.left=x+'px';trBox.style.top=y+'px'}
function onSel(){const sel=getSelection();if(!ai||!sel||sel.isCollapsed||trBox.contains(sel.anchorNode)){if(!trBox.contains(document.activeElement)&&trO.textContent==='')trHide();return}
const t=sel.toString().trim();if(!t||t.length>800||!/[A-Za-z]/.test(t))return;
const r=sel.getRangeAt(0).getBoundingClientRect();if(!r.width&&!r.height)return;
selText=t;const p=sel.anchorNode&&(sel.anchorNode.nodeType===1?sel.anchorNode:sel.anchorNode.parentElement)?.closest('p,li,td,div');selCtx=(p?p.textContent:'').slice(0,600);
trO.textContent='';trS.textContent='';trB.hidden=false;trPlace(r)}
let selT;document.addEventListener('selectionchange',()=>{clearTimeout(selT);selT=setTimeout(onSel,350)});
trBox.addEventListener('mousedown',e=>{if(e.target===trB)e.preventDefault()});
trB.addEventListener('click',()=>{if(!ai)return;const t=selText,key=t+'|'+selCtx;trB.hidden=true;trS.textContent=t.length>60?t.slice(0,60)+'…':t;
if(trCache.has(key)){trO.textContent=trCache.get(key);return}
trO.textContent='Đang dịch…';if(trCtl)trCtl.abort();trCtl=new AbortController();
const one=t.split(/\s+/).length<=4;
const prompt=`You are helping a Vietnamese learner preparing for IELTS Speaking (target band 6.5). Translate the English text below into natural Vietnamese.
${one?'It is a word or short phrase: give its Vietnamese meaning as used in the context sentence, then on a new line one short note in Vietnamese on how to use it (e.g. word type or a common collocation).':'Give only the Vietnamese translation.'}
Reply in plain text, no markdown, no quotation marks, no preamble.

Text: ${t}
${selCtx&&selCtx!==t?'Context sentence: '+selCtx:''}`;
ai(prompt,{modelTier:'quick',signal:trCtl.signal,onText:({text})=>{trO.textContent=text}}).then(r=>{trO.textContent=r.text.trim();trCache.set(key,r.text.trim());const b=trBox.getBoundingClientRect();if(b.bottom>innerHeight-12)trBox.style.top=Math.max(12,innerHeight-12-b.height)+'px'}).catch(err=>{if(err&&err.name==='AbortError')return;trO.textContent=err&&err.code==='not_granted'?'Bạn chưa cho phép dùng AI để dịch trên trang này.':err&&err.code==='rate_limited'?'Đang quá nhiều yêu cầu, thử lại sau ít phút nhé.':err&&(err.code==='no_key'||err.code==='bad_key')?'Cần API key đúng để dịch: bấm nút API key ở cuối thanh bên.':'Chưa dịch được, thử lại nhé.'})});
document.addEventListener('keydown',e=>{if(e.key==='Escape')trHide()});
document.addEventListener('mousedown',e=>{if(!trBox.hidden&&!trBox.contains(e.target))trHide()});
window.addEventListener('scroll',()=>{if(!trBox.hidden&&trO.textContent==='')trHide()},{passive:true});
/* ---- Thi thử ---- */
let recIdx=0,test=get('ielts-test',null),hist=get('ielts-hist',[]),recTest=false,tBase='',tTimer=null,tSec=0,grading=false;
const pick=(a,n)=>{const c=[...a],o=[];while(o.length<n&&c.length)o.push(c.splice(Math.floor(Math.random()*c.length),1)[0]);return o};
function newTest(){const [a,b,c]=pick(T,3);const qs=[];
pick(a.p1,3).forEach(x=>qs.push({part:1,topic:a.n,q:x[0]}));
pick(b.p1,2).forEach(x=>qs.push({part:1,topic:b.n,q:x[0]}));
qs.push({part:2,topic:c.n,q:c.p2.q,b:c.p2.b});
c.p3.forEach(x=>qs.push({part:3,topic:c.n,q:x[0]}));
test={qs,ans:qs.map(()=>''),i:0,result:null};saveT()}
const saveT=()=>put('ielts-test',test);
const wc=s=>(s.trim().match(/\S+/g)||[]).length;
const fmtT=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function stopTimer(){clearInterval(tTimer);tTimer=null}
function startTimer(mode){stopTimer();tSec=mode==='prep'?60:0;const el=()=>document.getElementById('ttime');
const tick=()=>{const e=el();if(!e){stopTimer();return}
if(mode==='prep'){e.textContent='Chuẩn bị: '+fmtT(tSec);if(tSec<=0){e.textContent='Hết giờ chuẩn bị, bấm “Bắt đầu nói”';stopTimer();return}tSec--}
else{e.textContent='Đang nói: '+fmtT(tSec);tSec++}};tick();tTimer=setInterval(tick,1000)}
function bandBar(l,v){const n=Math.max(0,Math.min(9,+v||0));return `<div class="crit"><div class="t"><span>${l}</span><span>${esc(String(v))}</span></div><div class="meter"><i style="width:${n/9*100}%"></i></div></div>`}
function drawTest(){
const intro=`<h1>Thi thử Speaking</h1><p class="lead">Đề ngẫu nhiên gồm 5 câu Part 1, 1 cue card Part 2 và 3 câu Part 3, khoảng 12–15 phút.</p>`;
if(!test){view.innerHTML=intro+`<div class="quiz"><p>Mỗi câu bạn bấm <b>“Bắt đầu nói”</b> và trả lời thành tiếng, máy sẽ chép lại thành chữ (bạn có thể sửa chỗ máy nghe nhầm hoặc gõ tay). Làm xong tất cả, bấm <b>“Hoàn thành”</b> thì AI mới chấm điểm theo 4 tiêu chí IELTS và nhận xét từng câu.</p><p class="note micnote no">Nhận giọng nói chỉ chạy trên Chrome hoặc Edge trên máy tính, hoặc app Claude trên máy tính. Ở chỗ khác bạn vẫn có thể gõ câu trả lời.</p><div class="row"><button class="btn red" data-t="new">Tạo đề ngẫu nhiên</button></div></div>${histHtml()}`;return}
if(test.result){drawResult();return}
if(grading){view.innerHTML=intro+`<div class="quiz"><p><span class="spin"></span>Đang chấm ${test.qs.length} câu trả lời của bạn, mất khoảng 20–40 giây.</p></div>`;return}
const i=test.i,q=test.qs[i],n=test.qs.length,last=i===n-1;
const dots=test.qs.map((x,j)=>`<button class="dot${j===i?' cur':''}${test.ans[j].trim()?' ok':''}" data-t="go" data-i="${j}" aria-label="Câu ${j+1}">${j+1}</button>`).join('');
const cue=q.part===2?cueCard(q.q,q.b)+'<div class="row"><button class="btn" data-t="prep">Bấm giờ chuẩn bị 1 phút</button></div>':`<p class="q big-q">${esc(q.q)}</p>`;
view.innerHTML=intro+`<div class="dots">${dots}</div><div class="quiz"><p class="note">Part ${q.part} · ${esc(q.topic)} · câu ${i+1}/${n}</p>${cue}
<div class="row"><button class="btn red mic2${recTest?' on':''}" data-t="mic">${recTest?'Dừng':'Bắt đầu nói'}</button><span id="ttime" class="ttime"></span></div>
<label for="tans">Câu trả lời của bạn (sửa được)</label><textarea id="tans" rows="${q.part===2?9:5}" placeholder="Bấm “Bắt đầu nói” hoặc gõ câu trả lời vào đây…">${esc(test.ans[i])}</textarea><div class="wc"><span></span><span id="twc">${wc(test.ans[i])} từ</span></div>
<div class="row"><button class="btn" data-t="prev" ${i?'':'disabled'}>Câu trước</button>${last?`<button class="btn pri" data-t="finish">Hoàn thành</button>`:`<button class="btn pri" data-t="next">Câu tiếp</button>`}<button class="btn" data-t="quit">Bỏ đề này</button></div></div>`;
if(recTest)startTimer('talk')}
function histHtml(){if(!hist.length)return'';return `<h3>Các lần thi trước</h3>${hist.slice(0,6).map(h=>`<div class="fix"><span>Band ${esc(String(h.o))}</span><small>${esc(h.d)}</small></div>`).join('')}`}
function drawResult(){const r=test.result,li=a=>(a||[]).map(x=>'<li>'+esc(String(x))+'</li>').join('');
view.innerHTML=`<h1>Kết quả thi thử</h1><p class="lead">Điểm do AI ước lượng từ bản chép lời, chỉ để tham khảo.</p>
<div class="out"><div class="ov"><div class="ring">${esc(String(r.overall))}</div><div><h3>Estimated band ${esc(String(r.overall))}</h3><p class="note">Phát âm khó đánh giá qua chữ nên điểm Pronunciation kém chính xác nhất.</p></div></div>
<p>${esc(r.summary||'')}</p>${bandBar('Fluency and Coherence',r.fc)}${bandBar('Lexical Resource',r.lr)}${bandBar('Grammatical Range and Accuracy',r.gra)}${bandBar('Pronunciation (ước lượng)',r.pr)}
<div class="cols"><div><h4>Điểm mạnh</h4><ul class="tips">${li(r.strengths)}</ul></div><div><h4>Cần cải thiện để lên 6.5+</h4><ul class="tips">${li(r.improve)}</ul></div></div></div>
<h3>Nhận xét từng câu</h3>${test.qs.map((q,j)=>{const a=(r.answers||[]).find(x=>+x.i===j+1)||{};return `<div class="qa"><div class="no">${j+1}</div><div><p class="q">Part ${q.part} · ${esc(q.q)}</p><div class="lbl">Bạn trả lời</div><p>${esc(test.ans[j])||'<i>(bỏ trống)</i>'}</p>${a.comment?`<div class="lbl">Nhận xét</div><p>${esc(String(a.comment))}</p>`:''}${a.better?`<div class="lbl">Gợi ý câu tốt hơn</div><p class="better">${esc(String(a.better))}</p>`:''}</div></div>`}).join('')}
<div class="row"><button class="btn red" data-t="new">Làm đề mới</button></div>${histHtml()}`}
async function grade(){if(!ai){alertBox('Chưa dùng được AI ở đây. Hãy mở trang trong Claude (Chrome/Edge hoặc app máy tính) rồi thử lại.');return}
grading=true;drawTest();
const body=test.qs.map((q,j)=>`Q${j+1} (Part ${q.part}${q.part===2?', cue card':''}): ${q.q}${q.b?' | You should say: '+q.b.join('; '):''}\nAnswer ${j+1}: ${test.ans[j].trim()||'(no answer)'}`).join('\n\n');
const prompt=`You are an experienced IELTS Speaking examiner. Grade this mock IELTS Speaking test of a Vietnamese candidate aiming for band 6.5.
The answers are speech-recognition transcripts (possibly lightly edited by the candidate), so ignore punctuation and capitalisation. Words that look misrecognised may hint at unclear pronunciation; pronunciation can only be estimated, so give a cautious estimate. Very short or missing answers must lower Fluency and the other bands. Be realistic and strict, like a real examiner, using the official band descriptors for Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, and Pronunciation. Use whole or half bands.

${body}

Reply with ONLY a JSON object, no markdown, in this shape:
{"fc":6,"lr":6,"gra":5.5,"pr":6,"summary":"2-3 sentences in Vietnamese on the overall level","strengths":["in Vietnamese, up to 3"],"improve":["concrete advice in Vietnamese, up to 4"],"answers":[{"i":1,"comment":"1-2 sentences in Vietnamese: what was good, what to fix, quote any grammar or word mistakes","better":"an improved band 7 version of the candidate's answer in English, keeping their ideas, 2-4 sentences (Part 2: up to 8 sentences)"}]}
Include one item in answers for every question, i from 1 to ${test.qs.length}.`;
try{const r=await ai(prompt,{modelTier:'default'});let t=r.text.trim().replace(/^```(?:json)?/,'').replace(/```$/,'');t=t.slice(t.indexOf('{'),t.lastIndexOf('}')+1);
const j=JSON.parse(t);const avg=(+j.fc+ +j.lr+ +j.gra+ +j.pr)/4;j.overall=(Math.round(avg*2)/2).toFixed(1).replace(/\.0$/,'.0');
test.result=j;const d=new Date();hist.unshift({o:j.overall,d:d.toLocaleDateString('vi-VN')+' '+d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})});put('ielts-hist',hist.slice(0,30));saveT()}
catch(err){grading=false;drawTest();alertBox(err&&err.code==='not_granted'?'Bạn chưa cho phép trang dùng AI. Hãy cho phép rồi bấm “Hoàn thành” lại.':err&&err.code==='rate_limited'?'AI đang bận, đợi một lát rồi bấm “Hoàn thành” lại.':err&&(err.code==='no_key'||err.code==='bad_key')?'Cần API key đúng để chấm: bấm nút API key ở cuối thanh bên, rồi bấm “Hoàn thành” lại.':'Chấm điểm chưa thành công, bấm “Hoàn thành” để thử lại. Câu trả lời của bạn vẫn được giữ.');return}
grading=false;drawTest();scrollTo(0,0)}
function alertBox(m){const c=view.querySelector('.quiz');if(!c)return;let p=c.querySelector('.warn');if(!p){p=document.createElement('p');p.className='warn';c.prepend(p)}p.textContent=m}
function tStopRec(){if(recTest&&dict)dict.stop().catch(()=>{})}
function tGo(j){tStopRec();stopTimer();test.i=Math.max(0,Math.min(test.qs.length-1,j));saveT();drawTest()}
view.addEventListener('input',e=>{if(e.target.id==='tans'&&test){test.ans[test.i]=e.target.value;saveT();const w=document.getElementById('twc');if(w)w.textContent=wc(e.target.value)+' từ'}});
view.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const a=b.dataset.t;
if(a==='new'){newTest();drawTest();return}
if(a==='mic'){if(!dict){alertBox('Nhận giọng nói chỉ chạy trên Chrome/Edge hoặc app Claude trên máy tính. Bạn có thể gõ câu trả lời vào ô bên dưới.');return}
if(recTest){dict.stop().catch(()=>{});return}
if(recBox){dict.stop().catch(()=>{});return}
dict.start().catch(()=>{if(recTest){recTest=false;stopTimer();drawTest();alertBox('Không bật được micro. Hãy cho phép trang dùng micro rồi thử lại.')}});
recTest=true;recIdx=test.i;const ta=document.getElementById('tans');tBase=ta.value.trim();heard='';live='';b.textContent='Dừng';b.classList.add('on');startTimer('talk');return}
if(a==='prep'){startTimer('prep');return}
if(a==='prev'){tGo(test.i-1);return}
if(a==='next'){tGo(test.i+1);return}
if(a==='go'){tGo(+b.dataset.i);return}
if(a==='quit'){if(b.dataset.sure){tStopRec();stopTimer();test=null;saveT();drawTest()}else{b.dataset.sure='1';b.textContent='Bấm lần nữa để bỏ đề'}return}
if(a==='finish'){tStopRec();stopTimer();const empty=test.ans.filter(x=>!x.trim()).length;
if(empty&&!b.dataset.sure){b.dataset.sure='1';b.textContent='Vẫn hoàn thành';alertBox(`Còn ${empty} câu chưa trả lời. Bấm “Vẫn hoàn thành” để chấm luôn, hoặc quay lại làm tiếp.`);return}
grade()}});
function tDict(){if(!test)return;const v=(tBase+' '+heard+' '+live).replace(/\s+/g,' ').trim();test.ans[recIdx]=v;saveT();if(test.i!==recIdx)return;const ta=document.getElementById('tans');if(ta)ta.value=v;const w=document.getElementById('twc');if(w)w.textContent=wc(v)+' từ'}

window.addEventListener('hashchange',route);
// the last open page is restored by the Writing/Speaking switch (shell.js)
route();
}
