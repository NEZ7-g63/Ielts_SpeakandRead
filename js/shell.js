/* Shared by both pages: the Writing / Speaking switch returns you to the page you last had open. */
{
const here=document.body.querySelector('.switch [aria-current]').dataset.side;
const read=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}};
const remember=()=>{try{localStorage.setItem('ielts.last.'+here,location.hash)}catch(e){}};
document.querySelectorAll('.switch a').forEach(a=>{const side=a.dataset.side,file=a.getAttribute('href');if(side!==here)a.href=file+read('ielts.last.'+side)});
addEventListener('hashchange',remember);remember();
}
