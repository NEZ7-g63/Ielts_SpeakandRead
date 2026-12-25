/* Shared by both pages: the Writing / Speaking switch and "continue where you left off". */
{
const here=document.body.querySelector('.switch [aria-current]').dataset.side;
const read=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}};
const anchor=k=>{const v=read(k);return /^#[\w-]*$/.test(v)?v:''};
const write=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
document.querySelectorAll('.switch a').forEach(a=>{const side=a.dataset.side,file=a.getAttribute('href');if(side!==here)a.href=file+(anchor('ielts.last.'+side)||'#home')});
const remember=()=>{write('ielts.side',here);write('ielts.last.'+here,location.hash||'#home')};
/* An address without #… is a fresh visit: go back to the last page. Links inside the site always carry one. */
let leaving=false;
if(!location.hash){const side=here==='writing'&&read('ielts.side')==='speaking'?'speaking':here,last=anchor('ielts.last.'+side);
if(side!==here){leaving=true;location.replace(side+'.html'+(last||'#home'))}else if(last)location.replace(last)}
if(!leaving){addEventListener('hashchange',remember);remember()}
}
