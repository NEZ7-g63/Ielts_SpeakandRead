new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- navigation ---------- */
const secs=$$('main section[id]');
const nav=$('#nav');let html='',g='';
secs.forEach(s=>{if(s.dataset.g!==g){g=s.dataset.g;html+=`<div class="ng">${esc(g)}</div>`}html+=`<a class="nl" href="#${s.id}">${esc(s.dataset.t)}</a>`});
nav.innerHTML=html;
secs.forEach((s,i)=>{const p=secs[i-1],n=secs[i+1];if(s.id==='home')return;s.insertAdjacentHTML('beforeend',`<div class="pn">${p?`<a href="#${p.id}"><small>Previous</small>${esc(p.dataset.t)}</a>`:''}${n?`<a href="#${n.id}"><small>Next</small>${esc(n.dataset.t)}</a>`:''}</div>`)});
const side=$('#side'),tog=$('#navToggle');
tog.addEventListener('click',()=>{const o=side.classList.toggle('open');tog.setAttribute('aria-expanded',o)});
$('#find').addEventListener('input',e=>{const q=e.target.value.toLowerCase();$$('.nl',nav).forEach(a=>a.hidden=q&&!a.textContent.toLowerCase().includes(q))});
const show=()=>{let id=location.hash.slice(1);if(!secs.some(s=>s.id===id))id='home';secs.forEach(s=>s.hidden=s.id!==id);$$('.nl',nav).forEach(a=>a.getAttribute('href')==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));side.classList.remove('open');tog.setAttribute('aria-expanded','false');window.scrollTo(0,0)};
window.addEventListener('hashchange',show);show();

/* ---------- model answers ---------- */
$$('.sheet').forEach(sh=>{const w=$('.wcount',sh);if(w){const t=$$('p',sh).map(p=>p.textContent).join(' ');w.textContent=t.trim().split(/\s+/).length}
const b=$('.ann',sh);if(b)b.addEventListener('click',()=>{const on=sh.classList.toggle('on');b.textContent=on?'Hide structure':'Show structure'})});

/* ---------- line chart ---------- */
const L={x:[2000,2005,2010,2015,2020],s:[['UK',[35,58,77,88,94],'var(--c1)'],['Brazil',[5,14,32,52,71],'var(--c2)'],['India',[1,3,8,22,48],'var(--c3)']]};
const lf=$('#lineFig svg');
const drawLine=()=>{const W=lf.clientWidth,H=lf.clientHeight;if(!W)return;const m={l:44,r:W<520?62:76,t:18,b:34};const X=i=>m.l+i*(W-m.l-m.r)/(L.x.length-1),Y=v=>m.t+(100-v)*(H-m.t-m.b)/100;let o='';
for(let v=0;v<=100;v+=20){o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end">${v}%</text>`}
L.x.forEach((x,i)=>{if(W<520&&i%2)return;o+=`<text x="${X(i)}" y="${H-10}" text-anchor="middle">${x}</text>`});
L.s.forEach(([n,d,c])=>{o+=`<polyline fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" points="${d.map((v,i)=>X(i)+','+Y(v)).join(' ')}"/>`+d.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${c}"/>`).join('')+`<text x="${X(d.length-1)+10}" y="${Y(d[d.length-1])+5}" style="fill:${c};font-weight:700">${n}</text>`});
lf.innerHTML=o};
const lro=new ResizeObserver(drawLine);lro.observe(lf);

/* ---------- bar charts ---------- */
const B=[['Social media',4,14],['Television',15,8],['Video games',6,9],['Reading',5,3],['Sport',6,5]];
$('#barRows').innerHTML=B.map(([n,a,b])=>`<div class="br"><span>${n}</span><span class="bar" style="width:${a/15*100}%;background:var(--c5)"></span><span class="v">${a}</span><span></span><span class="bar" style="width:${b/15*100}%;background:var(--c1)"></span><span class="v">${b}</span></div><div style="height:10px"></div>`).join('');
const M=[[2015,120],[2018,160],[2021,110],[2024,190]];
$('#mixRows').innerHTML=M.map(([y,v])=>`<div class="br" style="margin-bottom:8px"><span>${y}</span><span class="bar" style="height:22px;width:${v/190*100}%;background:var(--c1)"></span><span class="v">${v}</span></div>`).join('');

/* ---------- pies ---------- */
const P={cols:['var(--c5)','var(--c1)','var(--c4)','var(--c3)','var(--c2)'],names:['Coal','Gas','Nuclear','Renewables','Oil'],y:[['1990',[52,20,18,6,4]],['2020',[18,34,16,29,3]]]};
$('#pies').innerHTML=P.y.map(([y,d])=>{let a=0;const st=d.map((v,i)=>{const s=`${P.cols[i]} ${a}% ${a+v}%`;a+=v;return s}).join(',');return `<figure><div class="pie" style="background:conic-gradient(${st})" role="img" aria-label="${y}: ${d.map((v,i)=>P.names[i]+' '+v+'%').join(', ')}"></div><figcaption>${y}</figcaption><div class="note">${d.map((v,i)=>P.names[i]+' '+v+'%').join(' · ')}</div></figure>`}).join('');
$('#pieLeg').innerHTML=P.names.map((n,i)=>`<span><i style="background:${P.cols[i]}"></i>${n}</span>`).join('');

/* ---------- maps ---------- */
const mapSVG=(title,items)=>`<svg viewBox="0 0 320 236" role="img" aria-label="Riverton ${title}"><text x="10" y="16" style="font-weight:700;font-size:13px">${title}</text><text x="296" y="18" text-anchor="middle">N ↑</text>
<rect x="0" y="106" width="320" height="22" fill="color-mix(in srgb,var(--c1) 30%,transparent)"/><text x="40" y="121" style="font-style:italic">River</text>
<rect x="140" y="24" width="14" height="206" fill="var(--c5)"/>
${items.map(([x,y,w,h,f,t])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${f}" stroke="var(--ink)" stroke-opacity=".25"/><text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle">${t}</text>`).join('')}
<text x="150.5" y="190" text-anchor="middle" transform="rotate(-90 150.5 190)" style="font-size:10px;fill:#fff;stroke:none">Main road</text></svg>`;
const farm='color-mix(in srgb,var(--c3) 30%,var(--paper))',bld='var(--p2)',grn='color-mix(in srgb,var(--c3) 45%,var(--paper))',red='var(--p4)';
$('#maps').innerHTML=mapSVG('2000',[[12,28,70,30,bld,'Station'],[168,28,140,70,farm,'Farmland'],[12,66,118,34,red,'Factory'],[164,136,62,30,bld,'Shops'],[234,136,74,70,grn,'Park'],[12,136,118,70,bld,'Houses']])+mapSVG('Today',[[12,28,70,30,bld,'Station'],[168,28,140,70,bld,'Housing estate'],[12,66,118,34,bld,'Apartments'],[164,136,62,30,red,'Supermarket'],[164,172,62,30,'var(--soft)','Car park'],[234,136,74,30,red,'School'],[234,172,74,34,grn,'Park'],[12,136,118,70,bld,'Houses'],[276,102,14,30,'var(--c5)','']]).replace('</svg>','<text x="270" y="121" text-anchor="end" style="font-size:10px">New bridge</text></svg>');

/* ---------- common mistakes ---------- */
const MS=[['The number of cars have increased.','The number of cars has increased.','"The number" is singular.'],['People should not use car in the city.','People should not use cars in the city.','Singular countable nouns need an article or a plural form.'],['They gave me many useful informations.','They gave me a lot of useful information.','Information is uncountable.'],['Although it is cheap, but it is slow.','Although it is cheap, it is slow.','Use either although or but, not both.'],['Despite it is expensive, many people buy it.','Despite being expensive, it is popular. / Although it is expensive, …','Despite + noun or -ing.'],['Technology has many advantages, it also has disadvantages.','Technology has many advantages, but it also has disadvantages.','Comma splice: join with a linker or a full stop.'],['Nowadays, the technology is developing very fast.','Technology is developing very fast.','No "the" for general uncountable nouns; "nowadays" with present simple or continuous is fine but overused.'],['Sales increased from 20% in 2010 to 30% in 2020 dramatically.','Sales increased dramatically, from 20% in 2010 to 30% in 2020.','Keep the adverb close to the verb, and check it matches the size of the change.'],['The graph shows that how many people use the internet.','The graph shows how many people use the internet.','No "that" before a question word.'],['In conclusion, I think both sides have their own advantages.','In conclusion, I believe the benefits of X outweigh its drawbacks.','A conclusion must state a clear position.'],['It is a big problem that effects everyone.','It is a serious problem that affects everyone.','Affect is the verb, effect the noun; "serious" collocates with problem.'],['Children can learn more knowledges at school.','Children can gain more knowledge at school.','Knowledge is uncountable; we gain or acquire knowledge.']];
$('#mistakeList').innerHTML=MS.map(([a,b,w])=>`<div class="fix"><s>${esc(a)}</s><span>${esc(b)}</span><small>${esc(w)}</small></div>`).join('');

/* ---------- vocabulary ---------- */
const V=[
['Education','curriculum','n','chương trình giảng dạy','Schools should update their {curriculum} to include practical life skills.'],
['Education','tuition fees','n','học phí','Rising {tuition fees} prevent many students from going to university.'],
['Education','compulsory','adj','bắt buộc','Physical education should remain {compulsory} in secondary schools.'],
['Education','academic performance','n','kết quả học tập; thành tích học tập','Lack of sleep can seriously affect students\' {academic performance}.'],
['Education','critical thinking','n','tư duy phản biện','Group discussions help learners develop {critical thinking}.'],
['Education','vocational training','n','đào tạo nghề; dạy nghề','{Vocational training} prepares young people for specific jobs.'],
['Education','rote learning','n','học vẹt; học thuộc lòng','{Rote learning} may help students pass exams, but they quickly forget the information.'],
['Education','literacy','n','khả năng đọc viết; biết chữ','Adult education programmes have improved {literacy} in rural areas.'],
['Education','discipline','n','kỷ luật','Teachers need to maintain {discipline} in the classroom.'],
['Education','acquire','v','tiếp thu; thu được; đạt được','Children {acquire} languages more easily than adults.'],
['Environment','emissions','n','khí thải; sự phát thải','Carbon {emissions} from vehicles are a major cause of air pollution.'],
['Environment','renewable energy','n','năng lượng tái tạo','Governments should invest more in {renewable energy} such as solar and wind power.'],
['Environment','deforestation','n','nạn phá rừng; phá rừng','{Deforestation} destroys the natural habitats of many animals.'],
['Environment','endangered','adj','có nguy cơ tuyệt chủng; bị đe dọa','Strict laws are needed to protect {endangered} species.'],
['Environment','sustainable','adj','bền vững','We need a more {sustainable} way of producing food.'],
['Environment','dispose of','v','xử lý; vứt bỏ','Many households do not {dispose of} plastic waste properly.'],
['Environment','landfill','n','bãi chôn lấp rác; bãi rác','Most of the city\'s rubbish ends up in {landfill}.'],
['Environment','global warming','n','sự nóng lên toàn cầu; nóng lên toàn cầu','{Global warming} is causing sea levels to rise.'],
['Environment','conserve','v','bảo tồn; tiết kiệm','Everyone can help to {conserve} water at home.'],
['Environment','contaminate','v','làm ô nhiễm; làm nhiễm bẩn','Chemicals from factories can {contaminate} rivers and lakes.'],
['Technology','innovation','n','sự đổi mới; sự sáng tạo; đổi mới','Technological {innovation} has transformed the way we communicate.'],
['Technology','addicted','adj','nghiện','Many teenagers are {addicted} to their smartphones.'],
['Technology','privacy','n','quyền riêng tư; sự riêng tư','Apps that collect personal data may threaten users\' {privacy}.'],
['Technology','automation','n','tự động hóa; sự tự động hóa','{Automation} could replace many factory jobs in the future.'],
['Technology','access','n','sự tiếp cận; quyền truy cập; tiếp cận','Not everyone has {access} to high-speed internet.'],
['Technology','artificial intelligence','n','trí tuệ nhân tạo','{Artificial intelligence} is already used to help doctors diagnose some diseases.'],
['Technology','obsolete','adj','lỗi thời; lạc hậu','Many devices become {obsolete} within a few years.'],
['Technology','cyberbullying','n','bắt nạt trên mạng; bắt nạt qua mạng','Schools must teach students how to deal with {cyberbullying}.'],
['Technology','interact','v','tương tác; giao tiếp','Children who spend hours online may forget how to {interact} face to face.'],
['Technology','rely on','v','phụ thuộc vào; dựa vào','Many people {rely on} GPS instead of reading maps.'],
['Health','sedentary','adj','ít vận động','A {sedentary} lifestyle increases the risk of heart disease.'],
['Health','obesity','n','béo phì; bệnh béo phì','Childhood {obesity} is rising in many countries.'],
['Health','balanced diet','n','chế độ ăn cân bằng; chế độ ăn uống cân bằng','A {balanced diet} includes plenty of fruit and vegetables.'],
['Health','life expectancy','n','tuổi thọ trung bình; tuổi thọ','{Life expectancy} has increased thanks to better healthcare.'],
['Health','prevention','n','sự phòng ngừa; phòng bệnh; phòng ngừa','{Prevention} is better than cure.'],
['Health','mental health','n','sức khỏe tinh thần; sức khỏe tâm thần','Long working hours can damage people\'s {mental health}.'],
['Health','healthcare system','n','hệ thống y tế; hệ thống chăm sóc sức khỏe','An ageing population puts pressure on the {healthcare system}.'],
['Health','nutrition','n','dinh dưỡng; sự dinh dưỡng','Good {nutrition} is essential for children\'s development.'],
['Health','chronic','adj','mãn tính; kinh niên','Diabetes is a {chronic} disease that requires lifelong treatment.'],
['Health','awareness','n','nhận thức; sự nhận thức','Campaigns can raise public {awareness} of the dangers of smoking.'],
['Work','unemployment','n','thất nghiệp; nạn thất nghiệp','Youth {unemployment} remains high in many regions.'],
['Work','job satisfaction','n','sự hài lòng trong công việc; hài lòng với công việc','Good relationships with colleagues increase {job satisfaction}.'],
['Work','work-life balance','n','cân bằng công việc và cuộc sống','Flexible hours help employees achieve a better {work-life balance}.'],
['Work','promotion','n','sự thăng chức; thăng chức; thăng tiến','Hard-working employees deserve a {promotion}.'],
['Work','income','n','thu nhập','People on a low {income} struggle to afford housing.'],
['Work','productivity','n','năng suất; năng suất lao động','Short breaks can actually improve {productivity}.'],
['Work','commute','v','đi lại (đến nơi làm việc); đi làm','Many office workers {commute} for over an hour every day.'],
['Work','recruit','v','tuyển dụng','Companies find it hard to {recruit} skilled engineers.'],
['Work','cost of living','n','chi phí sinh hoạt; giá cả sinh hoạt','The {cost of living} in big cities has risen sharply.'],
['Work','entrepreneur','n','doanh nhân; người khởi nghiệp; nhà khởi nghiệp','A successful {entrepreneur} must be willing to take risks.'],
['Crime','crime rate','n','tỷ lệ tội phạm','The {crime rate} has fallen in many cities.'],
['Crime','offender','n','người phạm tội; tội phạm','A first-time {offender} should not always be sent to prison.'],
['Crime','rehabilitation','n','sự cải tạo; phục hồi; cải tạo','Prisons should focus on {rehabilitation} rather than punishment.'],
['Crime','deter','v','ngăn chặn; răn đe; ngăn cản','Harsh punishments do not always {deter} people from committing crimes.'],
['Family','ageing population','n','dân số già hóa; già hóa dân số','An {ageing population} means fewer workers support more retirees.'],
['Government','inequality','n','sự bất bình đẳng; bất bình đẳng','Education is one of the best tools for reducing social {inequality}.'],
['Cities','urbanisation','n','đô thị hóa; quá trình đô thị hóa','Rapid {urbanisation} has led to housing shortages.'],
['Cities','community','n','cộng đồng','Volunteering helps people feel part of their local {community}.'],
['Culture','cultural identity','n','bản sắc văn hóa','Globalisation can threaten a country\'s {cultural identity}.'],
['Government','discrimination','n','sự phân biệt đối xử; phân biệt đối xử','Laws should protect workers from {discrimination}.'],
['Essay words','significant','adj','đáng kể; quan trọng','There has been a {significant} increase in online shopping.'],
['Essay words','consequence','n','hậu quả; kết quả','One {consequence} of rising prices is that families spend less.'],
['Essay words','alternative','n','sự thay thế; lựa chọn thay thế; giải pháp thay thế','Cycling is a healthy {alternative} to driving.'],
['Essay words','beneficial','adj','có lợi; có ích','Regular exercise is {beneficial} for both body and mind.'],
['Essay words','detrimental','adj','có hại; gây hại','Too much screen time can be {detrimental} to children\'s eyesight.'],
['Essay words','tackle','v','giải quyết; xử lý (vấn đề)','Governments must act quickly to {tackle} climate change.'],
['Essay words','fluctuate','v','dao động; biến động','The price of oil continued to {fluctuate} throughout the year.'],
['Essay words','proportion','n','tỷ lệ; phần','A large {proportion} of the population lives in cities.'],
['Essay words','approximately','adv','xấp xỉ; khoảng; ước chừng','{Approximately} 40% of students chose science subjects.'],
['Essay words','whereas','conj','trong khi; trong khi đó','Men preferred football, {whereas} women chose swimming.']
,
["Education","extracurricular activities","n","hoạt động ngoại khóa","Schools should offer more {extracurricular activities} such as music and sport."],
["Education","distance learning","n","học từ xa","{Distance learning} allows adults to study while they work."],
["Environment","biodiversity","n","đa dạng sinh học","Protecting forests helps to preserve {biodiversity}."],
["Environment","carbon footprint","n","lượng khí thải carbon; dấu chân carbon","Flying less is one way to reduce your {carbon footprint}."],
["Technology","digital literacy","n","kỹ năng số; hiểu biết công nghệ số","Older people may lack the {digital literacy} needed to bank online."],
["Technology","screen time","n","thời gian dùng màn hình; thời gian dùng thiết bị điện tử","Parents should limit their children's {screen time}."],
["Health","well-being","n","sức khỏe và hạnh phúc; trạng thái khỏe mạnh","Regular exercise improves both physical and mental {well-being}."],
["Health","junk food","n","đồ ăn vặt không lành mạnh; đồ ăn nhanh","Advertising {junk food} to children should be banned."],
["Work","job security","n","sự ổn định công việc; ổn định việc làm","Many young people value {job security} more than a high salary."],
["Work","skilled workers","n","lao động có tay nghề; công nhân lành nghề","The country is facing a shortage of {skilled workers}."],
["Crime","prison sentence","n","án tù","He received a five-year {prison sentence} for robbery."],
["Crime","law enforcement","n","thực thi pháp luật; cơ quan thực thi pháp luật","Better {law enforcement} can make streets safer."],
["Crime","reoffend","v","tái phạm","Without education or work, many prisoners {reoffend} after release."],
["Crime","juvenile delinquency","n","tội phạm vị thành niên; phạm pháp tuổi vị thành niên","Poverty and lack of supervision can lead to {juvenile delinquency}."],
["Crime","community service","n","lao động công ích","Minor offenders could do {community service} instead of going to prison."],
["Crime","punishment","n","hình phạt; sự trừng phạt","Some people believe that harsher {punishment} reduces crime."],
["Crime","surveillance","n","sự giám sát; giám sát","CCTV {surveillance} has helped police to solve many crimes."],
["Crime","commit","v","phạm (tội); phạm tội","Young people who {commit} minor crimes need guidance, not prison."],
["Government","public services","n","dịch vụ công","Taxes pay for {public services} such as hospitals and schools."],
["Government","legislation","n","luật pháp; pháp luật; việc ban hành luật","New {legislation} is needed to protect consumers online."],
["Government","taxpayers","n","người nộp thuế","Free university education would be paid for by {taxpayers}."],
["Government","welfare","n","phúc lợi xã hội; phúc lợi","The {welfare} system supports people who cannot find work."],
["Government","allocate","v","phân bổ","The government should {allocate} more money to healthcare."],
["Government","subsidise","v","trợ cấp; bao cấp","Many governments {subsidise} public transport to keep fares low."],
["Government","regulate","v","điều chỉnh; quản lý bằng luật; kiểm soát","It is difficult to {regulate} social media companies."],
["Government","policy","n","chính sách","The new {policy} aims to reduce youth unemployment."],
["Government","poverty","n","nghèo đói; sự nghèo khó","Education is the most effective way to escape {poverty}."],
["Government","budget","n","ngân sách","A large part of the national {budget} is spent on healthcare."],
["Globalisation","multinational companies","n","công ty đa quốc gia","{Multinational companies} create jobs in developing countries."],
["Globalisation","international trade","n","thương mại quốc tế","{International trade} has made a wide range of goods cheaper."],
["Globalisation","developing countries","n","các nước đang phát triển; nước đang phát triển","Many {developing countries} rely on exports of raw materials."],
["Globalisation","economic growth","n","tăng trưởng kinh tế","Foreign investment can boost {economic growth}."],
["Globalisation","interdependent","adj","phụ thuộc lẫn nhau","The world's economies have become increasingly {interdependent}."],
["Globalisation","homogeneous","adj","đồng nhất; giống nhau","Some fear that global culture is becoming more {homogeneous}."],
["Globalisation","exploit","v","bóc lột; khai thác","Some companies {exploit} cheap labour in poorer countries."],
["Globalisation","immigration","n","sự nhập cư; nhập cư","{Immigration} can help to fill labour shortages."],
["Globalisation","outsource","v","thuê ngoài; thuê làm bên ngoài","Many firms {outsource} customer service to other countries."],
["Globalisation","global village","n","ngôi làng toàn cầu","Thanks to the internet, the world has become a {global village}."],
["Globalisation","import","v","nhập khẩu","The country has to {import} most of its oil."],
["Globalisation","export","v","xuất khẩu","Vietnam continues to {export} large quantities of rice and coffee."],
["Media","mass media","n","phương tiện truyền thông đại chúng; truyền thông đại chúng","The {mass media} has a strong influence on public opinion."],
["Media","advertising","n","quảng cáo; ngành quảng cáo","{Advertising} encourages people to buy things they do not need."],
["Media","consumerism","n","chủ nghĩa tiêu dùng; lối sống tiêu dùng","Constant advertising promotes {consumerism}."],
["Media","misleading","adj","gây hiểu lầm; sai lệch","Some advertisements make {misleading} claims about health benefits."],
["Media","fake news","n","tin giả","{Fake news} spreads quickly on social media."],
["Media","censorship","n","sự kiểm duyệt; kiểm duyệt","Strict {censorship} limits freedom of expression."],
["Media","celebrity","n","người nổi tiếng","Many teenagers want to copy the lifestyle of a {celebrity}."],
["Media","influence","v","ảnh hưởng; tác động","Social media can {influence} the way young people see themselves."],
["Media","invasion of privacy","n","sự xâm phạm quyền riêng tư; xâm phạm đời tư","Photographing famous people at home is an {invasion of privacy}."],
["Media","target audience","n","đối tượng mục tiêu; khán giả mục tiêu","Children are the {target audience} for many toy advertisements."],
["Media","biased","adj","thiên vị; thiên lệch; phiến diện","Some newspapers publish {biased} reports."],
["Media","press","n","báo chí","A free {press} is essential in a democracy."],
["Transport","traffic congestion","n","ùn tắc giao thông; kẹt xe","{Traffic congestion} wastes millions of hours every year."],
["Transport","public transport","n","giao thông công cộng; phương tiện công cộng","Improving {public transport} would reduce the number of cars."],
["Transport","rush hour","n","giờ cao điểm","Buses are overcrowded at {rush hour}."],
["Transport","commuters","n","người đi làm hằng ngày; người đi lại hằng ngày","Most {commuters} in this city travel by motorbike."],
["Transport","infrastructure","n","cơ sở hạ tầng","Developing countries need to invest in transport {infrastructure}."],
["Transport","pedestrian","n","người đi bộ; dành cho người đi bộ","The city centre should become a {pedestrian} zone."],
["Transport","fuel","n","nhiên liệu; xăng dầu","Rising {fuel} prices have made driving more expensive."],
["Transport","road safety","n","an toàn giao thông; an toàn đường bộ","Lessons on {road safety} should start at primary school."],
["Transport","congestion charge","n","phí ùn tắc; phí vào trung tâm","London introduced a {congestion charge} in 2003."],
["Transport","electric vehicles","n","xe điện; phương tiện chạy điện","Many governments offer tax breaks for {electric vehicles}."],
["Transport","exhaust fumes","n","khí thải xe cộ; khói xe","{Exhaust fumes} are a major cause of urban air pollution."],
["Transport","cycle lanes","n","làn đường xe đạp; làn xe đạp","Building safe {cycle lanes} encourages people to cycle."],
["Cities","overcrowding","n","sự quá tải; tình trạng đông đúc; quá đông","{Overcrowding} in cities leads to housing problems."],
["Cities","affordable housing","n","nhà ở giá rẻ; nhà ở vừa túi tiền; nhà ở giá phải chăng","Young couples struggle to find {affordable housing}."],
["Cities","green spaces","n","không gian xanh","Parks and other {green spaces} make cities healthier places to live."],
["Cities","quality of life","n","chất lượng cuộc sống","Rural areas often offer a better {quality of life}."],
["Cities","rural","adj","nông thôn; thuộc nông thôn","Young people are leaving {rural} areas to find work in cities."],
["Cities","migrate","v","di cư","Millions of people {migrate} from the countryside to cities every year."],
["Cities","slums","n","khu ổ chuột","Many people in fast-growing cities live in {slums}."],
["Cities","high-rise buildings","n","nhà cao tầng; tòa nhà cao tầng","{High-rise buildings} allow more people to live in a small area."],
["Cities","amenities","n","tiện ích; tiện nghi","The new district has excellent {amenities}, including shops and a hospital."],
["Cities","noise pollution","n","ô nhiễm tiếng ồn","{Noise pollution} from traffic can affect people's sleep."],
["Family","upbringing","n","sự nuôi dạy; cách nuôi dạy","A child's {upbringing} shapes their values."],
["Family","nuclear family","n","gia đình hạt nhân; gia đình nhỏ (bố mẹ và con)","In many cities, the {nuclear family} is now the most common type of household."],
["Family","extended family","n","đại gia đình; gia đình nhiều thế hệ","In Vietnam, many people live with their {extended family}."],
["Family","generation gap","n","khoảng cách thế hệ","Technology has widened the {generation gap}."],
["Family","role model","n","hình mẫu; tấm gương","Parents are the most important {role model} for young children."],
["Family","parenting","n","việc nuôi dạy con cái; nuôi dạy con","Good {parenting} requires patience and time."],
["Family","spoil","v","nuông chiều; làm hư","Giving children everything they want may {spoil} them."],
["Family","elderly","adj","cao tuổi; già; người già","Adult children often look after their {elderly} parents."],
["Family","peer pressure","n","áp lực từ bạn bè; áp lực đồng trang lứa","Many teenagers start smoking because of {peer pressure}."],
["Family","working parents","n","cha mẹ đi làm; bố mẹ đi làm","{Working parents} often rely on grandparents for childcare."],
["Family","birth rate","n","tỷ lệ sinh","A falling {birth rate} leads to an ageing society."],
["Tourism","mass tourism","n","du lịch đại chúng","{Mass tourism} can damage fragile environments."],
["Tourism","tourist attraction","n","điểm thu hút khách du lịch; điểm du lịch","Ha Long Bay is a famous {tourist attraction}."],
["Tourism","ecotourism","n","du lịch sinh thái","{Ecotourism} aims to protect nature while bringing income to local people."],
["Tourism","local residents","n","cư dân địa phương; người dân địa phương","Too many visitors can disturb {local residents}."],
["Tourism","revenue","n","doanh thu; nguồn thu","Tourism generates significant {revenue} for the government."],
["Tourism","destination","n","điểm đến","Da Nang has become a popular holiday {destination}."],
["Tourism","overtourism","n","du lịch quá tải; quá tải du lịch","Cities like Venice suffer from {overtourism}."],
["Tourism","hospitality industry","n","ngành khách sạn nhà hàng; ngành dịch vụ lưu trú","Many young people find jobs in the {hospitality industry}."],
["Tourism","souvenir","n","quà lưu niệm; đồ lưu niệm","Tourists often buy a {souvenir} to remember their trip."],
["Tourism","heritage site","n","khu di sản; di sản","Visitor numbers at the ancient {heritage site} must be limited."],
["Tourism","broaden","v","mở rộng","Travelling abroad can {broaden} your horizons."],
["Tourism","cultural exchange","n","giao lưu văn hóa","Tourism encourages {cultural exchange} between nations."],
["Culture","heritage","n","di sản","Museums help to protect a nation's cultural {heritage}."],
["Culture","traditional customs","n","phong tục truyền thống; phong tục tập quán","Young people should learn about {traditional customs}."],
["Culture","preserve","v","bảo tồn; gìn giữ","We must {preserve} historic buildings for future generations."],
["Culture","the arts","n","nghệ thuật; các ngành nghệ thuật","Governments should provide funding for {the arts}."],
["Culture","creativity","n","sự sáng tạo; tính sáng tạo","Art lessons develop children's {creativity}."],
["Culture","diversity","n","sự đa dạng; đa dạng","Big cities benefit from cultural {diversity}."],
["Culture","assimilate","v","hòa nhập; đồng hóa","Immigrants may find it hard to {assimilate} into a new culture."],
["Culture","exhibition","n","triển lãm; cuộc triển lãm","The gallery is holding an {exhibition} of work by local artists."],
["Culture","westernisation","n","sự Tây hóa; Tây hóa","Some people worry about the {westernisation} of youth culture in Asia."],
["Culture","mother tongue","n","tiếng mẹ đẻ","Children should be able to read and write in their {mother tongue}."],
["Culture","folk","adj","dân gian","{Folk} music is part of a country's identity."],
["Science","research","n","nghiên cứu; sự nghiên cứu","Governments should invest in scientific {research}."],
["Science","breakthrough","n","bước đột phá; đột phá","The discovery of penicillin was a major medical {breakthrough}."],
["Science","experiment","n","thí nghiệm; cuộc thí nghiệm","The students carried out an {experiment} to test the theory."],
["Science","space exploration","n","thám hiểm không gian; khám phá vũ trụ","Some people think {space exploration} is a waste of money."],
["Science","genetic engineering","n","kỹ thuật di truyền; công nghệ gen","{Genetic engineering} could help farmers grow more food."],
["Science","animal testing","n","thử nghiệm trên động vật","Many people oppose {animal testing} for cosmetics."],
["Science","ethical","adj","thuộc về đạo đức; đạo đức","Cloning raises serious {ethical} questions."],
["Science","discovery","n","sự khám phá; phát hiện; khám phá","Each new {discovery} raises further questions."],
["Science","vaccine","n","vắc-xin; vaccine","A new {vaccine} can protect children from the disease."],
["Science","funding","n","nguồn tài trợ; kinh phí; tài trợ","Universities depend on government {funding} to run laboratories."],
["Science","theory","n","lý thuyết; học thuyết","Scientists need evidence to support a new {theory}."],
["Science","invention","n","phát minh; sáng chế","The smartphone is a remarkable {invention}."]
].map(([t,en,pos,vi,ex],i)=>({i,t,en,pos,vi,ex,ans:ex.match(/\{(.+?)\}/)[1]}));
const vs={topic:store.get('ielts.vtopic','All'),mode:'cards',known:new Set(store.get('ielts.known',[])),idx:0,back:false,dir:'en',order:null,q:null,score:[0,0],qo:null,qi:0,wrong:[]};
const TV={"Education": "Giáo dục", "Environment": "Môi trường", "Technology": "Công nghệ", "Health": "Sức khỏe", "Work": "Công việc", "Crime": "Tội phạm", "Government": "Chính phủ", "Globalisation": "Toàn cầu hóa", "Media": "Truyền thông", "Transport": "Giao thông", "Cities": "Đô thị", "Family": "Gia đình", "Tourism": "Du lịch", "Culture": "Văn hóa", "Science": "Khoa học", "Essay words": "Từ học thuật"};
const topics=['All',...Object.keys(TV)];
const VKEEP=['mode','idx','dir','order','qo','qi','score','wrong'];
Object.assign(vs,store.get('ielts.vstate',{}));
$$('#vTabs button').forEach(x=>x.setAttribute('aria-selected',x.dataset.m===vs.mode));
if(!topics.includes(vs.topic))vs.topic='All';
const tl=t=>t==='All'?'All · Tất cả':t+' · '+TV[t];
const pool=()=>V.filter(v=>vs.topic==='All'||v.t===vs.topic);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const saveKnown=()=>store.set('ielts.known',[...vs.known]);
const prog=()=>{const p=pool(),k=p.filter(v=>vs.known.has(v.i)).length;$('#vProg').textContent=`${k} of ${p.length} words learned${vs.topic==='All'?'':' in '+tl(vs.topic)}`;$('#vBar').style.width=(p.length?k/p.length*100:0)+'%'};
const renderTopics=()=>{$('#vTopics').innerHTML=topics.map(t=>`<button aria-pressed="${t===vs.topic}" data-t="${t}">${tl(t)} <small>(${t==='All'?V.length:V.filter(v=>v.t===t).length})</small></button>`).join('')};
$('#vTopics').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;vs.topic=b.dataset.t;store.set('ielts.vtopic',vs.topic);vs.order=null;vs.idx=0;vs.q=null;vs.qo=null;renderTopics();renderV()});
$('#vTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;vs.mode=b.dataset.m;$$('#vTabs button').forEach(x=>x.setAttribute('aria-selected',x===b));vs.q=null;vs.qo=null;renderV()});
$('#vReset').addEventListener('click',()=>{const b=$('#vReset');if(b.dataset.c){vs.known.clear();saveKnown();b.textContent='Reset progress';delete b.dataset.c;renderV()}else{b.dataset.c=1;b.textContent='Tap again to reset'}});
const gap=v=>{const rest=v.ans.slice(1),ph=rest.replace(/[^\s]/g,'_');return esc(v.ex).replace(/\{(.+?)\}/,()=>`<span class="gh">(${esc(v.vi.split(';')[0].trim())})</span> <span style="white-space:nowrap"><span class="gl">${esc(v.ans[0])}</span><input type="text" id="qa" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing word, starts with ${esc(v.ans[0])}" placeholder="${ph}" style="width:${Math.max(4,rest.length*0.7+1.5)}em;max-width:calc(100vw - 110px)"></span>`)};
const hl=v=>esc(v.ex).replace(/\{(.+?)\}/,'<mark>$1</mark>');
const startRound=ids=>{vs.qo=shuffle(ids);vs.qi=0;vs.score=[0,0];vs.wrong=[];vs.q=null};
const nextQ=()=>{if(!vs.qo)startRound(pool().map(v=>v.i));vs.q=vs.qi<vs.qo.length?V[vs.qo[vs.qi]]:null};
function renderV(){prog();const P=$('#vPane'),p=pool();
const saveV=()=>store.set("ielts.vstate",Object.fromEntries(VKEEP.map(k=>[k,vs[k]])));saveV();
if(vs.mode==='cards'){if(!vs.order||vs.order.length!==p.length)vs.order=p.map(v=>v.i);if(vs.idx>=vs.order.length)vs.idx=0;const v=V[vs.order[vs.idx]];const front=vs.dir==='en';
const face=!vs.back?(front?`<div><div class="w">${esc(v.en)}</div><div class="pos">${esc(v.pos)}</div></div>`:`<div><div class="vi">${esc(v.vi.split(';')[0])}</div><div class="pos">${esc(v.pos)} · nghĩa tiếng Việt</div></div>`):`<div><div class="w" style="font-size:clamp(24px,4vw,32px)">${esc(v.en)}</div><div class="vi">${esc(v.vi.replace(/;/g,','))}</div><div class="ex">${hl(v)}</div></div>`;
P.innerHTML=`<div class="fc" id="card" tabindex="0" role="button" aria-label="Flip card"><span class="tag">${vs.idx+1} / ${vs.order.length} · ${esc(v.t)}${vs.known.has(v.i)?' · learned':''}</span>${face}<span class="hint">Tap or press Space to flip</span></div>
<div class="row"><button class="btn" id="cPrev">← Previous</button><button class="btn red" id="cNo">Still learning</button><button class="btn okb" id="cYes">I know it</button><button class="btn" id="cNext">Next →</button></div>
<div class="row"><button class="btn" id="cShuf">Shuffle</button><button class="btn" id="cDir">Show ${front?'Vietnamese':'English'} first</button></div>`;
const flip=()=>{vs.back=!vs.back;renderV()},go=d=>{vs.idx=(vs.idx+d+vs.order.length)%vs.order.length;vs.back=false;renderV()};
$('#card').addEventListener('click',flip);$('#card').addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip()}});
$('#cPrev').onclick=()=>go(-1);$('#cNext').onclick=()=>go(1);
$('#cYes').onclick=()=>{vs.known.add(v.i);saveKnown();go(1)};$('#cNo').onclick=()=>{vs.known.delete(v.i);saveKnown();go(1)};
$('#cShuf').onclick=()=>{vs.order=shuffle(vs.order);vs.idx=0;vs.back=false;renderV()};$('#cDir').onclick=()=>{vs.dir=front?'vi':'en';vs.back=false;renderV()};
return}
if(vs.mode==='list'){P.innerHTML=`<div class="tw"><table class="stack vt"><thead><tr><th>Word</th><th>Type</th><th>Tiếng Việt</th><th>Example</th></tr></thead><tbody>${p.map(v=>`<tr><td>${esc(v.en)}${vs.known.has(v.i)?' ✓':''}</td><td>${esc(v.pos)}</td><td>${esc(v.vi.replace(/;/g,','))}</td><td>${hl(v)}</td></tr>`).join('')}</tbody></table></div>`;return}
if(!vs.q){nextQ();saveV()}const v=vs.q;
if(!v){const n=vs.qo.length,w=vs.wrong.length;P.innerHTML=`<div class="quiz"><div class="big">Hoàn thành! ${vs.score[0]} / ${n} đúng</div><p>You finished all ${n} words${vs.topic==='All'?'':' in '+esc(tl(vs.topic))}.${w?` ${w} word${w>1?'s':''} to review.`:' Perfect round!'}</p><div class="row">${w?'<button class="btn red" id="rw">Ôn lại từ sai ('+w+')</button>':''}<button class="btn pri" id="ra">Làm lại từ đầu</button></div></div>`;if(w)$('#rw').onclick=()=>{startRound(vs.wrong);renderV()};$('#ra').onclick=()=>{startRound(pool().map(x=>x.i));renderV()};return}
const sc=`<div class="vstat" style="margin-top:14px"><span>Câu ${vs.qi+1} / ${vs.qo.length} · đúng ${vs.score[0]}</span><span class="meter"><i style="width:${vs.qi/vs.qo.length*100}%;background:var(--c1)"></i></span></div>`;
if(vs.mode==='vi2en'){P.innerHTML=`<div class="quiz"><p class="note">Điền từ tiếng Anh vào chỗ trống. Nghĩa tiếng Việt nằm trong ngoặc, chữ cái đầu đã cho sẵn: bạn có thể gõ phần còn lại hoặc cả từ.</p><p class="q">${gap(v)}</p><div class="row"><button class="btn pri" id="qc">Check</button><button class="btn" id="qs">Show answer</button><button class="btn" id="qn">Next</button></div><div class="res" id="qr"></div>${sc}</div>`}
else{P.innerHTML=`<div class="quiz"><p class="note">Viết nghĩa tiếng Việt của từ này. Write the Vietnamese meaning (dấu không bắt buộc).</p><div class="big">${esc(v.en)} <span class="note">(${esc(v.pos)})</span></div><p class="q" style="font-size:17px">${hl(v)}</p><input type="text" class="wide" id="qa" autocomplete="off" aria-label="Vietnamese meaning" placeholder="Nghĩa tiếng Việt"><div class="row"><button class="btn pri" id="qc">Check</button><button class="btn" id="qs">Show answer</button><button class="btn" id="qn">Next</button></div><div class="res" id="qr"></div>${sc}</div>`}
const inp=$('#qa'),r=$('#qr');let done=false;inp.focus({preventScroll:true});
const mark=ok=>{if(!done){vs.score[1]++;if(ok){vs.score[0]++;vs.known.add(v.i);saveKnown()}else if(!vs.wrong.includes(v.i))vs.wrong.push(v.i)}done=true;prog()};
const check=()=>{const a=norm(inp.value);if(!a)return;let ok;
if(vs.mode==='vi2en')ok=a===norm(v.ans)||a===norm(v.en)||norm(v.ans[0]+inp.value)===norm(v.ans);else ok=v.vi.split(/[;,]/).map(x=>norm(x.replace(/\(.*?\)/g,''))).some(x=>x&&(a===x||(a.length>3&&(x.includes(a)||a.includes(x)))));
if(ok){r.className='res good';r.textContent=vs.mode==='vi2en'?`Correct! ✓ ${v.ans} = ${v.vi.replace(/;/g,',')}`:`Correct! ✓ (${v.vi.replace(/;/g,',')})`;mark(true)}
else if(vs.mode==='vi2en'){r.className='res bad';r.textContent='Not quite. Try again or show the answer.'}
else{r.className='res bad';r.innerHTML=`Answer: ${esc(v.vi.replace(/;/g,','))}. <button class="btn" id="qok">My answer means the same</button>`;$('#qok').onclick=()=>{done=false;vs.score[1]--;vs.wrong=vs.wrong.filter(x=>x!==v.i);mark(true);r.className='res good';r.textContent='Counted as correct ✓'};mark(false)}};
$('#qc').onclick=check;$('#qs').onclick=()=>{r.className='res bad';r.textContent='Answer: '+(vs.mode==='vi2en'?`${v.ans} (${v.vi.replace(/;/g,',')})`:v.vi.replace(/;/g,','));mark(false)};
$('#qn').onclick=()=>{if(!done){vs.score[1]++;if(!vs.wrong.includes(v.i))vs.wrong.push(v.i)}vs.qi++;vs.q=null;renderV()};
inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(done)$('#qn').click();else check()}})}
$('#vN').textContent=V.length;renderTopics();renderV();

/* ---------- feedback ---------- */
const F={type:$('#ftype'),q:$('#fq'),e:$('#essay'),out:$('#out')};
const d=store.get('ielts.draft',null);if(d){F.type.value=d.type||'t2';F.q.value=d.q||'';F.e.value=d.e||''}
const count=s=>(s.trim().match(/\S+/g)||[]).length;
const minW=()=>F.type.value==='t2'?250:150;
const upd=()=>{const n=count(F.e.value);$('#wc').textContent=`${n} words · minimum ${minW()}`;$('#wc').style.color=n&&n<minW()?'var(--red)':'';$('#fa1note').hidden=F.type.value!=='a1';store.set('ielts.draft',{type:F.type.value,q:F.q.value,e:F.e.value})};
[F.type,F.q,F.e].forEach(x=>x.addEventListener('input',upd));F.type.addEventListener('change',()=>{upd();resetT()});upd();
let tLeft=0,tInt=null;const tm=$('#tm');const fmt=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const resetT=()=>{clearInterval(tInt);tInt=null;tLeft=(F.type.value==='t2'?40:20)*60;tm.textContent=fmt(tLeft);tm.style.color='';$('#tStart').textContent='Start timer'};resetT();
$('#tStart').onclick=()=>{if(tInt){clearInterval(tInt);tInt=null;$('#tStart').textContent='Resume'}else{$('#tStart').textContent='Pause';tInt=setInterval(()=>{tLeft=Math.max(0,tLeft-1);tm.textContent=fmt(tLeft);if(tLeft<=300)tm.style.color='var(--red)';if(!tLeft){clearInterval(tInt);tInt=null;tm.textContent="Time's up"}},1000)}};
$('#tReset').onclick=resetT;
$('#clr').onclick=()=>{F.q.value='';F.e.value='';upd()};
$('#ex').onclick=()=>{F.type.value='t2';F.q.value='Some people think that governments should spend money on public transport rather than on building new roads. To what extent do you agree or disagree?';F.e.value=`Nowadays, traffic is a big problem in many city. Some people think government should spend money for public transport instead of build new roads. I agree with this opinion because of many reasons.

Firstly, public transport can carry a lot of people in the same time. For example one bus can carry fifty people but a car only carry four or five people. So if more people use bus and train, there will be less cars on the road and the traffic jam will be reduce. Also public transport is more cheap for people who have low salary.

Secondly, building new roads is not solve the problem. When government build more roads, more people buy cars and the roads become crowded again. This is happen in my city, they built a big road five years ago but now it is very busy every day. Moreover, new roads need a lot of land and money and it make pollution for environment.

However, some people say that roads is important for economy because trucks need road to transport goods. This is true but I think government can improve the roads that already have and not build new one.

In conclusion, I strongly believe that government should spend money on public transport than building new roads, because it can reduce traffic and pollution and it is good for poor people.`;upd();resetT()};
const CN={t2:['Task Response','TR'],a1:['Task Achievement','TA'],g1:['Task Achievement','TA']};
const TN={t2:'IELTS Writing Task 2 essay',a1:'IELTS Academic Writing Task 1 report (describing a visual)',g1:'IELTS General Training Writing Task 1 letter'};
const names=t=>[CN[t][0],'Coherence and Cohesion','Lexical Resource','Grammatical Range and Accuracy'];
const half=x=>Math.max(0,Math.min(9,Math.round(x*2)/2));
const renderHist=()=>{const h=store.get('ielts.hist',[]);const el=$('#hist');if(!el)return;el.innerHTML=h.length?`<h4>Your recent estimates</h4>${h.slice(0,6).map(x=>`<div class="fix"><span>Band ${esc(x.b)} · ${esc(x.t)}</span><small>${esc(x.d)} · ${esc(x.w)} words</small></div>`).join('')}`:''};renderHist();
const buildPrompt=(t,q,essay,wc,human)=>{const c1=CN[t];const base=`You are an experienced, strict but encouraging IELTS Writing examiner. Assess this ${TN[t]} against the public IELTS Writing band descriptors: ${c1[0]}, Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy. Be calibrated: do not inflate bands. Apply the usual penalties (under ${minW()} words, off-topic or partly answered, ${t==='a1'?'no clear overview, ':''}${t==='g1'?'bullet points not all covered, wrong tone, ':''}memorised or irrelevant content). The learner is aiming for about B2 / Band 6.5–7, so explain simply.

Question:
"""${q||'(not given: infer the task from the answer, and mention that in the first criterion summary)'}"""

Candidate answer (${wc} words):
"""${essay}"""`;
if(human)return base+`

Reply in clear sections with headings: estimated overall band; a band (whole or half) for each of the four criteria with strengths and specific improvements; up to 8 corrections of my most important errors (original → corrected, with a short reason); up to 6 vocabulary upgrades; one paragraph rewritten at about Band 8 keeping my ideas; three practice steps.`;
return base+`

Reply with JSON only, no markdown fences, exactly this shape:
{"criteria":[{"code":"${c1[1]}","band":6.5,"summary":"1-2 sentences","strengths":["..."],"improve":["specific, actionable"]},{"code":"CC",...},{"code":"LR",...},{"code":"GRA",...}],
"overall":"2-3 sentences: the most important things to do to gain one band",
"corrections":[{"original":"exact words from the answer","better":"corrected version","why":"short reason"}],
"vocabulary":[{"basic":"word or phrase they used","better":"more precise or less common alternative"}],
"rewrite":{"label":"which paragraph","text":"that paragraph rewritten at about Band 8, keeping their ideas"},
"next":["three concrete practice steps"]}
Bands are whole or half numbers from 0 to 9. Give up to 8 corrections (most important first) and up to 6 vocabulary upgrades.`};
let sampleFn=null,busy=false;
(async()=>{try{sampleFn=await window.claude?.use?.('sample')}catch(e){}})();
const list=a=>(Array.isArray(a)?a:[]).map(x=>`<li>${esc(x)}</li>`).join('');
const renderResult=(out,v,t,wc,extra)=>{const cs=v.criteria.slice(0,4).map((c,i)=>({...c,band:half(Number(c.band)||0),name:names(t)[i]}));
const ov=half(cs.reduce((a,c)=>a+c.band,0)/4);
out.innerHTML=`<div class="ov"><div class="ring">${ov.toFixed(1)}</div><div><h3 style="margin:0">Estimated band ${ov.toFixed(1)}</h3><p class="note" style="margin:4px 0 0">${esc(wc)} words${extra?' · '+esc(extra):''} · average of four criteria, rounded to the nearest half band</p></div></div>
<p>${esc(v.overall)}</p>
${cs.map(c=>`<div class="crit"><div class="t"><span>${esc(c.name)}</span><span>${c.band.toFixed(1)}</span></div><div class="meter"><i style="width:${c.band/9*100}%"></i></div><div>${esc(c.summary)}</div>${list(c.strengths)?`<ul><li><b>Strengths:</b></li>${list(c.strengths)}</ul>`:''}${list(c.improve)?`<ul><li><b>Improve:</b></li>${list(c.improve)}</ul>`:''}</div>`).join('')}
${Array.isArray(v.corrections)&&v.corrections.length?`<h4>Corrections</h4>${v.corrections.map(x=>`<div class="fix"><s>${esc(x.original)}</s><span>${esc(x.better)}</span><small>${esc(x.why)}</small></div>`).join('')}`:''}
${Array.isArray(v.vocabulary)&&v.vocabulary.length?`<h4>Better word choices</h4><div class="tw"><table><thead><tr><th>You wrote</th><th>Try</th></tr></thead><tbody>${v.vocabulary.map(x=>`<tr><td>${esc(x.basic)}</td><td><b>${esc(x.better)}</b></td></tr>`).join('')}</tbody></table></div>`:''}
${v.rewrite&&v.rewrite.text?`<h4>Rewritten: ${esc(v.rewrite.label)}</h4><div class="sheet" style="padding-left:20px;background-image:none"><p>${esc(v.rewrite.text)}</p></div>`:''}
${list(v.next)?`<h4>Next steps</h4><ol class="tips">${list(v.next)}</ol>`:''}
<p class="note">An AI estimate for practice. Official scores come only from IELTS examiners.</p>`;return ov};
const TL={t2:'Task 2',a1:'Academic Task 1',g1:'GT letter'};
/* returns the feedback object, or null when it could not be produced */
const markEssay=async(t,q,essay,out,btn,label,extra)=>{if(busy)return null;const wc=count(essay);
if(!sampleFn){try{sampleFn=await window.claude?.use?.('sample')}catch(e){}}
const manual=()=>{const pr=buildPrompt(t,q,essay,wc,true);out.innerHTML='<h3 style="margin-top:0">Add an API key for built-in feedback</h3><p>Use the API key button at the bottom of the sidebar (under Topics on a phone). Without a key you can still get the same marking: copy the prompt below, paste it into a chat with Claude, and you will get bands, corrections and a rewritten paragraph.</p><div class="row"><button class="btn red" data-cp>Copy marking prompt</button><span class="note" data-cpm></span></div><textarea data-prt rows="8" style="width:100%;margin-top:12px;border:1.5px solid var(--line);border-radius:8px;padding:10px;background:var(--paper)" readonly></textarea>';const ta=$('[data-prt]',out),m=$('[data-cpm]',out);ta.value=pr;$('[data-cp]',out).onclick=async()=>{try{await navigator.clipboard.writeText(pr);m.textContent='Copied. Paste it into Claude.'}catch(e){ta.select();m.textContent='Select all in the box and copy it.'}};};
if(!sampleFn){manual();return null}
busy=true;if(btn)btn.disabled=true;const t0=Date.now();out.innerHTML='<p><span class="spin"></span><span data-el>Reading your answer…</span></p>';const tick=setInterval(()=>{const e=$('[data-el]',out);if(e)e.textContent=`Đang chấm bài… Marking your answer… ${Math.round((Date.now()-t0)/1000)}s`},1000);
try{let v;const prompt=buildPrompt(t,q,essay,wc);
if(typeof sampleFn.json==='function'){v=await sampleFn.json(prompt)}else{const r=await sampleFn(prompt);const m=(r.text||'').match(/\{[\s\S]*\}/);v=JSON.parse(m?m[0]:r.text)}
if(!v||!Array.isArray(v.criteria)||v.criteria.length<4)throw{message:'The feedback came back in an unexpected format.'};
const ov=renderResult(out,v,t,wc,extra);
const h=store.get('ielts.hist',[]);const now=new Date();h.unshift({b:ov.toFixed(1),t:label||TL[t],w:wc,d:now.toLocaleDateString()+' '+now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})});store.set('ielts.hist',h.slice(0,20));renderHist();
return v}
catch(e){if(e&&(e.code==='no_key'||e.code==='bad_key')){manual();return null}out.innerHTML=`<h3 style="margin-top:0">Feedback didn't come through</h3><p>${e&&e.code==='rate_limited'?'Too many requests just now. Wait a minute and try again.':e&&e.code==='not_granted'?'Permission to ask Claude was not given. Press the button again to allow it.':esc(e&&e.message||'Something went wrong. Please try again.')}</p>`;return null}
finally{clearInterval(tick);busy=false;if(btn)btn.disabled=false}};
$('#go').addEventListener('click',async()=>{const t=F.type.value,essay=F.e.value.trim(),q=F.q.value.trim();
if(count(essay)<30){F.out.innerHTML='<h3 style="margin-top:0">Add your answer first</h3><p>Paste or write at least a paragraph, then try again.</p>';return}
const v=await markEssay(t,q,essay,F.out,$('#go'));if(v)F.out.insertAdjacentHTML('beforeend','<div id="hist"></div>'),renderHist()});
/* ---------- self-test ---------- */
const BANK=[
{t:'t2',q:'In many countries, people are living longer than ever before. What problems does this cause for society, and what solutions can you suggest?'},
{t:'t2',q:'Some people think that children should learn to compete, while others believe they should be taught to cooperate. Discuss both views and give your own opinion.'},
{t:'t2',q:'Many people now prefer to shop online rather than in physical stores. Do the advantages of this outweigh the disadvantages?'},
{t:'t2',q:'Some people believe that the best way to reduce crime is to give longer prison sentences. Others think there are better ways. Discuss both views and give your own opinion.'},
{t:'t2',q:'Governments should spend more money on public parks and sports facilities than on museums and art galleries. To what extent do you agree or disagree?'},
{t:'t2',q:'Nowadays many young people spend several hours a day on social media. Why is this the case? Is this a positive or negative development?'},
{t:'t2',q:'International tourism has brought great benefits to many places, but it also causes problems. What problems does it cause, and how can they be solved?'},
{t:'t2',q:'Some people say that university students should be free to study any subject they like, while others think they should only study subjects that will be useful in the future, such as science and technology. Discuss both views and give your own opinion.'},
{t:'t2',q:'More and more people are choosing to live alone. What are the reasons for this? Is it a positive or negative development?'},
{t:'t2',q:'Some people think that advertising aimed at children should be banned. To what extent do you agree or disagree?'},
{t:'t2',q:'The number of cars in many cities is increasing. Some people think governments should make public transport free. To what extent do you agree or disagree?'},
{t:'t2',q:'Many workers today change jobs often instead of staying with one company for their whole career. Do the advantages of this outweigh the disadvantages?'},
{t:'t2',q:'Some people believe every country should protect its own language and traditions, while others think it is more important for everyone to learn a global language such as English. Discuss both views and give your own opinion.'},
{t:'t2',q:'Some people think individuals can do little to solve climate change and that only governments and large companies can make a difference. To what extent do you agree or disagree?'},
{t:'t2',q:'Space exploration is very expensive. Some people think the money would be better spent on solving problems on Earth. To what extent do you agree or disagree?'},
{t:'a1',q:'The table below shows the percentage of adults who exercised at least three times a week in four age groups in 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',d:{head:['Age group','2005','2025'],rows:[['18–29','45%','52%'],['30–44','38%','47%'],['45–64','30%','41%'],['65 and over','18%','33%']]}},
{t:'a1',q:'The table below shows the number of visitors, in millions, to three museums in one city between 2010 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',d:{head:['Museum','2010','2015','2020','2025'],rows:[['Science Museum','2.1','2.6','1.2','3.0'],['Art Gallery','1.5','1.7','0.8','1.6'],['History Museum','3.2','2.9','1.4','2.5']]}},
{t:'a1',q:'The charts below show how a typical household in one country divided its monthly spending in 1995 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',d:{head:['Category','1995','2025'],rows:[['Housing','25%','35%'],['Food','30%','18%'],['Transport','12%','14%'],['Education','10%','15%'],['Entertainment','8%','11%'],['Other','15%','7%']]}},
{t:'a1',q:'The bar chart below shows the number of secondary school students, in thousands, studying four foreign languages in one country in 2000 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',d:{head:['Language','2000','2025'],rows:[['English','120','180'],['French','60','25'],['Japanese','15','40'],['Korean','5','55']]}},
{t:'a1',q:'The diagram below shows the stages in the production of instant coffee. Summarise the information by selecting and reporting the main features.',d:{steps:['Coffee beans are picked by hand','Beans are dried in the sun','Beans are roasted','Beans are ground into powder','Powder is mixed with hot water','The liquid is filtered','The liquid is frozen and broken into granules','Granules are dried and packed into jars']}},
{t:'a1',q:'The plans below show a university campus in 2010 and today. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',d:{maps:[['2010',['Library in the centre','Car park in the north','Large sports field in the east','Two lecture halls in the west','Small café in the south, by the main entrance']],['Today',['Library in the centre, extended to the south','Car park replaced by student accommodation','Sports field reduced in size; new sports centre beside it','Two lecture halls unchanged','Café replaced by a larger student union building','New bus stop at the main entrance']]]}},
{t:'g1',q:'You recently stayed in a hotel and left something in your room. Write a letter to the hotel manager. In your letter: give details of your stay; describe the item you left behind; say what you would like the manager to do. Begin your letter: Dear Sir or Madam,'},
{t:'g1',q:'A friend has invited you to their wedding, but you cannot go. Write a letter to your friend. In your letter: thank them for the invitation; explain why you cannot attend; suggest another time to meet. Begin your letter: Dear …,'},
{t:'g1',q:'You want to take a short evening course at a local college. Write a letter to the college. In your letter: say which course you are interested in and why; ask about the timetable and cost; ask whether there are any entry requirements. Begin your letter: Dear Sir or Madam,'},
{t:'g1',q:'Your local council plans to close a park near your home. Write a letter to the council. In your letter: explain how you and other people use the park; say why you are against the closure; suggest an alternative to closing it. Begin your letter: Dear Sir or Madam,'},
{t:'g1',q:'You are going away for two weeks and a neighbour has agreed to look after your home. Write a letter to your neighbour. In your letter: thank them; explain what needs to be done while you are away; tell them how to contact you. Begin your letter: Dear …,'},
{t:'g1',q:'You have seen an advertisement for a part-time job at a café. Write a letter to the manager. In your letter: say which job you are applying for; describe your relevant experience; explain when you are available to work. Begin your letter: Dear Sir or Madam,'}
].map((x,i)=>({...x,id:i}));
const LIM={t2:40,a1:20,g1:20};
const TVN={t2:'Task 2 · Bài luận',a1:'Academic Task 1 · Mô tả biểu đồ',g1:'General Training Task 1 · Viết thư'};
const dataText=b=>{const d=b.d;if(!d)return'';if(d.rows)return '\n\nData ('+d.head.join(' | ')+'):\n'+d.rows.map(r=>r.join(' | ')).join('\n');if(d.steps)return '\n\nStages:\n'+d.steps.map((x,i)=>(i+1)+'. '+x).join('\n');return '\n\n'+d.maps.map(([n,a])=>n+': '+a.join('; ')).join('\n')};
const dataHTML=b=>{const d=b.d;if(!d)return'';if(d.rows)return `<div class="tw"><table><thead><tr>${d.head.map((h,i)=>`<th${i?' class="n"':''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${d.rows.map(r=>`<tr>${r.map((c,i)=>`<td${i?' class="n"':''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="note">Practice data, made up for this guide.</p>`;
if(d.steps)return `<div class="flow">${d.steps.map(x=>`<div>${esc(x)}</div>`).join('')}</div>`;
return `<div class="cols">${d.maps.map(([n,a])=>`<div class="card"><h4>${esc(n)}</h4><ul class="tips">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div><p class="note">Practice plans, made up for this guide.</p>`};
let ST=store.get('ielts.test',{view:'setup',pick:'any'});if(!ST.view)ST={view:'setup',pick:'any'};
const saveST=()=>store.set('ielts.test',ST);
const box=$('#stBox');let stInt=null;
const fmtS=s=>{s=Math.max(0,Math.round(s));return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
const used=()=>((ST.end||Date.now())-ST.start)/1000;
const newTest=()=>{const pool=BANK.filter(b=>ST.pick==='any'||b.t===ST.pick).filter(b=>b.id!==ST.id);const b=pool[Math.floor(Math.random()*pool.length)];ST={view:'writing',pick:ST.pick,id:b.id,start:Date.now(),text:'',end:null,v:null};saveST();renderST()};
function renderST(){clearInterval(stInt);
if(ST.view==='setup'){const n=t=>BANK.filter(b=>b.t===t).length;
box.innerHTML=`<div class="quiz"><h3 style="margin-top:0">Chọn dạng đề · Choose a task</h3><div class="chips" id="stPick">${[['any','Ngẫu nhiên · Any task'],['t2',`Task 2 · 40 phút (${n('t2')} đề)`],['a1',`Academic Task 1 · 20 phút (${n('a1')} đề)`],['g1',`GT letter · 20 phút (${n('g1')} đề)`]].map(([k,l])=>`<button data-k="${k}" aria-pressed="${ST.pick===k}">${l}</button>`).join('')}</div>
<ul class="tips"><li>Đề được chọn ngẫu nhiên và đồng hồ bắt đầu chạy ngay.</li><li>Điểm và nhận xét chỉ hiện sau khi bạn bấm <b>Hoàn thành</b>.</li><li>Bài đang viết được lưu trong trình duyệt nếu bạn lỡ tải lại trang.</li></ul>
<div class="row"><button class="btn red" id="stGo">Bắt đầu làm bài · Start</button></div></div>`;
$('#stPick').onclick=e=>{const b=e.target.closest('button');if(!b)return;ST.pick=b.dataset.k;saveST();renderST()};$('#stGo').onclick=newTest;return}
const b=BANK[ST.id],lim=LIM[b.t]*60,min=b.t==='t2'?250:150;
const head=`<div class="row" style="justify-content:space-between;margin:0 0 10px"><b style="font-family:Archivo,sans-serif">${esc(TVN[b.t])}</b><span class="timer"><b id="stT">--:--</b></span></div><div class="task" style="font-style:normal">${esc(b.q)}</div>${dataHTML(b)}<p class="note">Viết ít nhất ${min} từ · Write at least ${min} words.</p>`;
if(ST.view==='writing'){
box.innerHTML=`<div class="quiz">${head}<textarea id="stE" rows="16" style="width:100%;border:1.5px solid var(--line);border-radius:8px;padding:12px;background:var(--paper);line-height:1.6" placeholder="Viết bài của bạn ở đây · Write your answer here"></textarea><div class="wc"><span id="stW"></span><span class="note" id="stTip"></span></div>
<div class="row"><button class="btn red" id="stDone">Hoàn thành · Submit</button><button class="btn" id="stNew">Đổi đề</button><button class="btn" id="stQuit">Thoát</button></div><div id="stAsk"></div></div>`;
const ta=$('#stE');ta.value=ST.text||'';
const wcU=()=>{const n=count(ta.value);$('#stW').textContent=`${n} words · tối thiểu ${min}`;$('#stW').style.color=n<min?'':'var(--ok)'};
ta.addEventListener('input',()=>{ST.text=ta.value;saveST();wcU()});wcU();
const tk=()=>{const left=lim-used(),el=$('#stT');if(!el)return clearInterval(stInt);if(left>0){el.textContent=fmtS(left);el.style.color=left<=300?'var(--red)':''}else{el.textContent='Hết giờ';el.style.color='var(--red)';$('#stTip').textContent='Hết giờ! Bấm Hoàn thành để nộp bài.'}};tk();stInt=setInterval(tk,1000);
const ask=(msg,yes,label)=>{$('#stAsk').innerHTML=`<p class="res bad" style="margin-top:12px">${msg}</p><div class="row"><button class="btn red" id="stY">${label}</button><button class="btn" id="stN">Quay lại viết tiếp</button></div>`;$('#stY').onclick=yes;$('#stN').onclick=()=>{$('#stAsk').innerHTML=''}};
$('#stNew').onclick=()=>ta.value.trim()?ask('Đổi đề sẽ xoá bài bạn đang viết.',newTest,'Đổi đề'):newTest();
$('#stQuit').onclick=()=>{const go=()=>{ST={view:'setup',pick:ST.pick};saveST();renderST()};ta.value.trim()?ask('Thoát sẽ xoá bài bạn đang viết.',go,'Thoát'):go()};
const submit=()=>{ST.text=ta.value;ST.end=Date.now();ST.view='done';ST.v=null;saveST();renderST();gradeST()};
$('#stDone').onclick=()=>{const n=count(ta.value);if(n<30)return ask('Bài viết quá ngắn để chấm. Hãy viết thêm.',()=>{$('#stAsk').innerHTML='';ta.focus()},'OK');if(n<min)return ask(`Bài của bạn mới có ${n} từ (tối thiểu ${min}), sẽ bị trừ điểm. Vẫn nộp bài?`,submit,'Vẫn nộp bài');submit()};
return}
/* done */
box.innerHTML=`<div class="quiz">${head.replace('<b id="stT">--:--</b>',`<span class="note">Thời gian làm bài: ${fmtS(used())}${used()>lim?' (quá giờ)':''}</span>`)}<details><summary style="cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center">Xem lại bài của bạn (${count(ST.text)} words)</summary><div class="sheet" style="padding-left:20px;background-image:none;white-space:pre-wrap">${esc(ST.text)}</div></details></div>
<div class="out" id="stOut" style="margin-top:16px"></div><div class="row"><button class="btn pri" id="stAgain">Làm đề khác · New test</button><button class="btn" id="stRe" hidden>Chấm lại</button></div>`;
$('#stAgain').onclick=()=>{ST={view:'setup',pick:ST.pick};saveST();renderST()};$('#stRe').onclick=gradeST;
if(ST.v){try{renderResult($('#stOut'),ST.v,b.t,count(ST.text),'thời gian '+fmtS(used()))}catch(e){ST.v=null}}
if(!ST.v)$('#stRe').hidden=false}
async function gradeST(){const b=BANK[ST.id];const out=$('#stOut');if(!out)return;$('#stRe').hidden=true;
const v=await markEssay(b.t,b.q+dataText(b),ST.text,out,$('#stRe'),'Self-test · '+TL[b.t],'thời gian '+fmtS(used()));
if(v){ST.v=v;saveST()}else{const r=$('#stRe');if(r)r.hidden=false}}
renderST();
}
