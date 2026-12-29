const $=s=>document.querySelector(s), tabs=[...document.querySelectorAll('nav button')];
const kinds={shirts:'חולצות',pants:'מכנסיים',shoes:'נעליים',coats:'מעילים'};
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Jerusalem'});
const view=$('#view'), filters=$('#filters'), date=$('[type=date]'), form=$('form');
let page=0, category='', local=location.hostname==='127.0.0.1' && location.port==='4137';
function add(parent,tag,text,cls){
 const e=document.createElement(tag);e.textContent=text||'';e.className=cls||'';parent.append(e);return e;
}
function empty(title,hint,action){
 const block=add(view,'section','','empty');block.append($('svg').cloneNode(true));
 add(block,'h2',title);add(block,'p',hint);
 if(action)add(block,'button','לפריטים שלי','primary').onclick=()=>show(2);
}
function card(grid,item,title,desc){
 const a=add(grid,'article'),img=add(a,'img');img.alt=title;img.src=item.src;
 if(local&&grid.className==='looks'&&data.profile&&item.src.endsWith('.svg')){
 const pair=add(a,'section','','pair');const person=add(pair,'img');person.alt='תמונת הגוף שלי';person.src='/profile/full-body.jpg';pair.append(img);
 }
 const box=add(a,'div');add(box,'b',title);if(desc)add(box,'p',desc);
}
function show(n){
 $('#private').hidden=n!==2||!local;page=n;tabs.forEach((b,i)=>{b.classList.toggle('active',n===i);b.setAttribute('aria-pressed',n===i)});
 $('h1').textContent=tabs[n].textContent;view.replaceChildren();filters.replaceChildren();
 date.hidden=n!==1;date.max=today();form.hidden=n!==2||!local;
 $('time').textContent=n===0?new Date().toLocaleDateString('he-IL',{dateStyle:'full',timeZone:'Asia/Jerusalem'}):n===2?data.catalog.length+' פריטים':'';
 if(n===2){
 for(const [key,label] of Object.entries({'':'הכול',...kinds}))
 add(filters,'button',label,key===category?'active':'').onclick=()=>{category=key;show(2)};
 const items=data.catalog.filter(i=>!category||i.kind===category);
 if(!items.length)empty('עדיין אין כאן פריטים',local?'בחרו סוג פריט, הוסיפו תיאור ותמונה ושמרו בטופס למטה.':'להוספת בגדים העלו תמונות לתיקיות wardrobe לפי סוג הפריט.');
 for(const k in kinds){
 const group=items.filter(i=>i.kind===k);if(!group.length)continue;
 add(view,'h2',kinds[k]);const grid=add(view,'div','','items');group.forEach(i=>card(grid,i,i.desc));
 }return;
 }
 const day=n?date.value:today(), looks=data.archive[day]||[];
 if(!looks.length)return n?empty('אין לוקים לתאריך הזה','בחרו יום אחר בלוח השנה.'):empty('מה נלבש היום?','כדי להתחיל, הוסיפו חולצה, מכנסיים ונעליים. עם מספיק פריטים יופיעו כאן שלושה שילובים שונים.',true);
 const grid=add(view,'div','','looks'),dots=add(view,'div','','dots');
 looks.forEach((look,i)=>{
 card(grid,look,'לוק 0'+(i+1),look.desc);
 const b=add(dots,'button','',i?'':'active');b.setAttribute('aria-label','לוק '+(i+1));b.onclick=()=>grid.children[i].scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'});
 });
 grid.onscroll=()=>[...dots.children].forEach((b,i)=>b.classList.toggle('active',i===Math.round(Math.abs(grid.scrollLeft)/(grid.firstChild.offsetWidth+20))));
 if(looks.length<3)add(view,'p','נשמרו '+looks.length+' מתוך 3 לוקים.');
}
for(const k in kinds)add($('select'),'option',kinds[k]).value=k;
tabs.forEach((b,i)=>b.onclick=()=>show(i));date.value=today();date.onchange=()=>show(1);
form.onsubmit=async e=>{
 e.preventDefault();const file=$('[type=file]').files[0],button=$('form button');button.disabled=true;
 try{
 if(file.size>8000000)throw Error();
 const q=new URLSearchParams({kind:$('select').value,desc:form.elements.desc.value});
 const r=await fetch('/upload?'+q,{method:'POST',body:file,headers:{'X-Wardrobe':'1'}});
 if(!r.ok)throw Error();window.data=await r.json();form.reset();category='';show(2);$('output').textContent='הפריט נשמר במחשב';
 }catch{$('output').textContent='השמירה נכשלה. בחרו תמונת JPG, PNG או WebP עד 8 MB ותיאור קצר.'}
 finally{button.disabled=false}
};
show(0);const opened=today();setInterval(()=>{if(opened!==today())location.reload()},60000);
$('#photo').onchange=async e=>{
 const status=$('#private span'),file=e.target.files[0];if(!file)return;
 try{
 const img=await createImageBitmap(file),canvas=document.createElement('canvas');
 canvas.width=img.width;canvas.height=img.height;canvas.getContext('2d').drawImage(img,0,0);
 const jpg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
 const r=await fetch('/upload?kind=profile&desc=profile',{method:'POST',headers:{'X-Wardrobe':'1'},body:jpg});
 if(!r.ok)throw Error();window.data=await r.json();status.textContent='התמונה נשמרה במחשב בלבד';
 }catch{status.textContent='לא ניתן לשמור את התמונה. נסו תמונה קטנה יותר.'}
};