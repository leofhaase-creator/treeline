// Verdeckung in den Ecken backen: node bau/ecken.js  ->  ecken.png (70×78×160 Punkte im Abstand von 4 cm)
// Nimmt die Punkte der Ruhelage aus modell.js (ohne Kranarme, Kette und Schläuche) und rechnet mit bau/ecken.c.
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');global.THREE=require('../../../../lib/three.min.js');global.document={currentScript:{src:''}};global.sky={material:{}};
const D=path.join(__dirname,'..')+'/';let c='';for(const f of ['werte','form','blatt','stoff','innen','modell','kran'])c+=fs.readFileSync(D+f+'.js','utf8').replace("'use strict';",'')+'\n';(0,eval)(c.replace('const LASTER=','var LASTER='));
const M=global.LASTER.modell(),g=M.fest.geometry,P=g.attributes.position.array,B=g.attributes.aB.array,I=g.index.array,n=Object.keys(M.KN.index),weg=i=>/^(arm|aus|kette|zyl|stg|wischer|zeiger)/.test(n[i]),o=[];
const ende=M.schl?M.schl.start:1e9;for(let i=0;i<I.length;i+=3){if(weg(B[I[i]])||I[i]>=ende||i>=M.marke[0]&&i<M.marke[1])continue;for(let k=0;k<3;k++)o.push(P[I[i+k]*3],P[I[i+k]*3+1],P[I[i+k]*3+2])}
// voller Innenraum statt des einfachen
{const g=M.sammeln(global.LASTER.INNEN.form)[0],P=g.attributes.position.array,I=g.index.array,B=g.attributes.aB.array;for(let i=0;i<I.length;i++)if(!weg(B[I[i-i%3]]))o.push(P[I[i]*3],P[I[i]*3+1],P[I[i]*3+2])}
const T=fs.mkdtempSync(path.join(os.tmpdir(),'ecken-'));fs.writeFileSync(T+'/d.bin',Buffer.from(new Float32Array(o).buffer));console.log(o.length/9,'Dreiecke');
cp.execSync(`gcc -O3 -march=native -o ${T}/e ${__dirname}/ecken.c -lm && ${T}/e ${T}/d.bin ${T}/r.bin`,{stdio:'inherit'});
cp.execSync(`python3 -c "
import numpy as np;from PIL import Image
r=np.fromfile('${T}/r.bin',np.uint8).reshape(160,78,70);b=np.zeros((780,1120),np.uint8)
for i in range(160):b[(i//16)*78:(i//16)*78+78,(i%16)*70:(i%16)*70+70]=r[i]
Image.fromarray(b).save('${D}ecken.png',optimize=True)"`,{stdio:'inherit'});fs.rmSync(T,{recursive:true});
