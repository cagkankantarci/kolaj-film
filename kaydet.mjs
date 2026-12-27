// node kaydet.mjs [film.mp4] [sn]   (isteğe bağlı: BAS=başlangıç sn, FPS=30) filmi kare kare mp4 yapar. Gerekenler: Node 22+, Chrome, ffmpeg
import {spawn,spawnSync} from 'node:child_process';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
const [c='film.mp4',sn0]=process.argv.slice(2),k='.',s='kolaj.html',en=1080,boy=1920;
// Ekran kartı bağlantısı koparsa kareler siyah çıkar: betik kendini yeni bir Chrome ile en çok 6 kez dener.
if(!process.env.KOLAJ_ALT){for(let i=0;i<6;i++){const q=spawnSync(process.execPath,process.argv.slice(1),{stdio:'inherit',env:{...process.env,KOLAJ_ALT:'1'}});if(q.status!==3)process.exit(q.status??1);console.log('Ekran kartı bağlantısı koptu, yeniden deneniyor',i+1)}console.log('HATA: Chrome ekran kartını kullanamadı, film yazılmadı. Açık Chrome pencerelerini kapatıp yeniden deneyin.');process.exit(1)}
const CHROME=process.env.CHROME||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));if(!CHROME){console.log('Chrome bulunamadı. CHROME=yol ile verin.');process.exit(1)}
const GPU=process.platform==='darwin'?'--use-angle=metal':process.platform==='win32'?'--use-angle=d3d11':'--enable-gpu';
const FPS=+(process.env.FPS||30),BAS=+(process.env.BAS||0);
const tip={'.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.js':'text/javascript','.mjs':'text/javascript'};
const srv=http.createServer((q,r)=>{const f=path.join(k,path.normalize(decodeURIComponent(q.url.split('?')[0])));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':tip[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'kare-'));
const ch=spawn(CHROME,['--headless=new','--remote-debugging-port=0',GPU,`--user-data-dir=${prof}`,`--window-size=${en},${boy}`,...(process.env.CPU2D?['--disable-accelerated-2d-canvas']:[]),'--hide-scrollbars','--no-first-run','about:blank']);
let kod=1;const KOPUK=`(()=>{const g=document.querySelector('canvas').getContext('webgl2');return !g||g.isContextLost()})()`;
try{
const ws=await new Promise((r,j)=>{let b='';ch.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)r(m[0])});setTimeout(()=>j('chrome acilmadi'),20000)});
const port=new URL(ws).port;const t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');
const w=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);let n=0;const bek=new Map();
w.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){bek.get(m.id)(m);bek.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.log('HATA',m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&/error|warn/.test(m.params.type))console.log(m.params.type,m.params.args.map(a=>a.value||a.description).join(' ').slice(0,400))};
const cdp=(method,params={})=>new Promise(r=>{bek.set(++n,r);w.send(JSON.stringify({id:n,method,params}))});
const ev=async x=>{const m=await cdp('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(m.result?.exceptionDetails)throw new Error(m.result.exceptionDetails.exception?.description);return m.result?.result?.value};
await cdp('Runtime.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:+en,height:+boy,deviceScaleFactor:1,mobile:false});
await new Promise(r=>setTimeout(r,+(process.env.BEKLE||(process.platform==='win32'?2500:300))));await cdp('Page.navigate',{url:`http://127.0.0.1:${srv.address().port}/${s}?kare`});
const b=Date.now();while(!(await ev('window.hazir===true'))){if(Date.now()-b>30000)throw new Error('hazir olmadi');await new Promise(r=>setTimeout(r,200))}
await ev('window.ciz(0)');if(await ev(KOPUK)){kod=3;throw new Error('kart')}
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-i','-','-vf',`scale=${en}:${boy}`,'-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p',c],{stdio:['pipe','inherit','inherit']});
const sn=+(sn0||await ev('window.SURE'));const N=Math.max(1,Math.round(sn*FPS));for(let i=0;i<N;i++){const d=await ev(`(async()=>{await window.ciz(${BAS+i/FPS});return document.querySelector('canvas').toDataURL('image/jpeg',.94)})()`);if(i%10===0&&await ev(KOPUK)){kod=3;ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.rmSync(c,{force:true});throw new Error('kart')}if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r))}
const kop=await ev(KOPUK);ff.stdin.end();kod=await new Promise(r=>ff.on('close',r));if(kop){kod=3;fs.rmSync(c,{force:true})}else console.log(N,'kare',((Date.now()-b)/1000).toFixed(1)+' sn');
}catch(e){if(kod!==3)console.log('HATA',e.message||e)}finally{const bitti=new Promise(r=>ch.once('exit',r));ch.kill();await bitti;srv.close();fs.rmSync(prof,{recursive:true,force:true,maxRetries:5,retryDelay:200})}
process.exit(kod);
