import sharp from "sharp";
import fs from "fs";
const dirs = process.argv.slice(3);
const W=300,H=375;
const tiles=[];
dirs.forEach((d,r)=>["front","angle","back","detail","still-life"].forEach((s,c)=>tiles.push({input:`${d}/${s}.webp`,left:c*W,top:r*H,s})));
const comps=await Promise.all(tiles.map(async t=>({input:await sharp(t.input).resize(W,H,{fit:"cover"}).toBuffer(),left:t.left,top:t.top})));
await sharp({create:{width:W*5,height:H*dirs.length,channels:3,background:"#fff"}}).composite(comps).jpeg().toFile(process.argv[2]);
