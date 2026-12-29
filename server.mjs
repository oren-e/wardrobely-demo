import {build} from './build.mjs';
import http from 'node:http';
import fs from 'node:fs';
import {randomBytes} from 'node:crypto';
const host='127.0.0.1:4137',origin='http://'+host;
const mime={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',png:'image/png'};
const profile='profile/full-body.jpg';
const refresh=()=>({...build(),profile:fs.existsSync(profile)});
build();
http.createServer(async(req,res)=>{
 const fail=()=>{res.writeHead(400);res.end()};
 try{
 if(req.headers.host!==host)return fail();
 const u=new URL(req.url,origin);
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'");
 if(req.method==='POST'){
 if(u.pathname!=='/upload'||req.headers.origin!==origin||req.headers['x-wardrobe']!=='1')return fail();
 const kind=u.searchParams.get('kind'),desc=(u.searchParams.get('desc')||'').replace(/[^\p{L}\p{N} -]/gu,' ').trim().slice(0,60);
 if(!['shirts','pants','shoes','coats','profile'].includes(kind)||!desc)return fail();
 const chunks=[];let size=0;
 for await(const chunk of req){size+=chunk.length;if(size>8000000)return fail();chunks.push(chunk)}
 const b=Buffer.concat(chunks),sig=b.toString('hex',0,12);
 const ext=sig.startsWith('ffd8ff')?'jpg':sig.startsWith('89504e470d0a1a0a')?'png':/^52494646.{8}57454250/.test(sig)?'webp':'';
 if(!ext)return fail();
 if(kind==='profile'){
 if(ext!=='jpg')return fail();
 fs.writeFileSync(profile,b);
 }else fs.writeFileSync('wardrobe/'+kind+'/'+desc+'__'+randomBytes(6).toString('hex')+'.'+ext,b,{flag:'wx'});
 res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(refresh()));
 }
 const file=decodeURIComponent(u.pathname.slice(1))||'index.html';
 if(req.method==='GET'&&file===profile&&fs.existsSync(profile)){
 res.setHeader('Cross-Origin-Resource-Policy','same-origin');res.setHeader('Content-Type','image/jpeg');return res.end(fs.readFileSync(profile));
 }
 if(req.method!=='GET'||!(/^(index\.html|style\.css|app\.js|data\.js)$/.test(file)||/^wardrobe\/(shirts|pants|shoes|coats)\/[^/\\:]+\.(png|jpe?g|webp)$/i.test(file)||/^archive\/\d{4}-\d\d-\d\d\/look-[123]\.(svg|png|jpe?g|webp)$/i.test(file)))return fail();
 if(file==='data.js'){res.setHeader('Content-Type',mime.js);return res.end('window.data='+JSON.stringify(refresh())+';')}
 res.setHeader('Content-Type',mime[file.split('.').pop().toLowerCase()]);
 res.end(fs.readFileSync(file));
 }catch{fail()}
}).listen(4137,'127.0.0.1',()=>console.log(origin));