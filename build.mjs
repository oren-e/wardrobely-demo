import fs from 'node:fs';
import path from 'node:path';
const kinds=['shirts','pants','shoes','coats'];
const write=(file,obj)=>fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n');
const images=dir=>fs.readdirSync(dir,{withFileTypes:true}).filter(i=>i.isFile()&&/\.(png|jpe?g|webp)$/i.test(i.name)).map(i=>i.name).sort();
const url=file=>file.split('/').map(encodeURIComponent).join('/');
const day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Jerusalem'});
function embed(file,x,y,w,h){
 const preview='.previews/'+file+'.jpg';
 if(fs.existsSync(preview))file=preview;
 const type=path.extname(file).slice(1).toLowerCase().replace(/^jpg$/,'jpeg');
 return '<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" href="data:image/'+type+';base64,'+fs.readFileSync(file,'base64')+'"/>';
}
function collage(items){
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="#ffffff"/>';
 const boxes=items.length===3?[[15,45,414,518],[436,40,350,920],[72,580,300,375]]:[[20,20,390,500],[430,20,350,690],[425,730,355,245],[20,540,390,435]];

 items.forEach((item,i)=>s+=embed(decodeURIComponent(item.src),...boxes[i]));
 return s+'</svg>';
}
export function build(date=day()){
 const catalog=[],archive={};
 const groups=kinds.map(kind=>images('wardrobe/'+kind).map(name=>{
 const entry={kind,src:url('wardrobe/'+kind+'/'+name),desc:path.parse(name).name.replace(/__[a-f0-9]{12}$/,'').replace(/_/g,' ')};
 catalog.push(entry);return entry;
 }));
 groups[3].unshift(null);
 const count=groups.reduce((n,g)=>n*g.length,1);
 if(count){
 const dir='archive/'+date;fs.mkdirSync(dir,{recursive:true});
 const used=new Set();
 for(let i=1;i<=3;i++){
 const file=dir+'/look-'+i+'.json';
 if(fs.existsSync(file))used.add(JSON.parse(fs.readFileSync(file)).desc);
 }
 for(let i=1;i<=3&&used.size<count;i++){
 const base=dir+'/look-'+i;
 if(fs.existsSync(base+'.json')||images(dir).some(n=>n.startsWith('look-'+i+'.')))continue;
 for(let j=0;j<count;j++){
 let id=(Math.floor(Date.parse(date)/86400000)+j)%count;
 const items=groups.map(g=>{const v=g[id%g.length];id=Math.floor(id/g.length);return v}).filter(Boolean);
 const desc=items.map(v=>v.desc).join(' · ');if(used.has(desc))continue;
 fs.writeFileSync(base+'.svg',collage(items));write(base+'.json',{desc});used.add(desc);break;
 }
 }
 }
 for(const d of fs.readdirSync('archive',{withFileTypes:true})){
 if(!d.isDirectory()||!/^\d{4}-\d\d-\d\d$/.test(d.name))continue;
 const dir='archive/'+d.name,files=images(dir);
 for(let i=1;i<=3;i++){
 const key='look-'+i, photo=files.find(n=>n.startsWith(key+'.')),base=dir+'/'+key;
 if(!photo&&!fs.existsSync(base+'.svg'))continue;
 const desc=fs.existsSync(base+'.json')?JSON.parse(fs.readFileSync(base+'.json')).desc:'';
 (archive[d.name]??=[]).push({src:photo?url(dir+'/'+photo):base+'.svg',desc});
 }
 }
 write('wardrobe/catalog.json',catalog);write('archive/index.json',archive);
 fs.writeFileSync('data.js','window.data='+JSON.stringify({catalog,archive})+';\n');
 return {catalog,archive};
}
if(process.argv[1]?.endsWith('build.mjs'))build();