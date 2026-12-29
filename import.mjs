import fs from 'node:fs';
const items=[
  [
    "1798561563839.webp",
    "shoes",
    "נעלי ספורט אדידס בשחור ואפור עם פסים לבנים"
  ],
  [
    "1798561563721.webp",
    "shirts",
    "פולו Nautica בפסי ירוק זית וכחול כהה"
  ],
  [
    "1798561563686.webp",
    "pants",
    "ג׳ינס כחול בהיר בשטיפה דהויה"
  ],
  [
    "1798561563551.webp",
    "pants",
    "ג׳ינס שחור שטוף בגוון פחם"
  ],
  [
    "1798561563764.webp",
    "shirts",
    "סריג כהה עם פס רחב בגוון כחול אפרפר"
  ]
];
for(const [file,kind,desc] of items){
 const source='wardrobe/'+file, dest='wardrobe/'+kind+'/'+desc+'.webp';
 if(!fs.existsSync(source)||fs.existsSync(dest))continue;
 if(!fs.lstatSync(source).isFile())throw Error('Expected an image file');
 const b=fs.readFileSync(source);
 if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')throw Error('Expected WebP: '+file);
 fs.renameSync(source,dest);
}
