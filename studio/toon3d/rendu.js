const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
// node render.js <w> <outdir> <t1,t2,...>
(async()=>{const[,,w,out,list]=process.argv;fs.mkdirSync(out,{recursive:true});const types={'.js':'text/javascript','.html':'text/html'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]==='/'?(process.env.PAGE||'/index.html'):q.url.split('?')[0]));if(!f.startsWith(__dirname)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>{console.log('ERR',e.message,(e.stack||'').split('\n')[1]||'');process.exit(3)});p.on('console',m=>{if(m.type()==='error')console.log('LOG',m.text())});
const s0=Date.now();await p.goto(`http://127.0.0.1:${srv.address().port}/?w=${w}`);await p.waitForFunction('window.ready',{timeout:60000});console.log('load',Date.now()-s0,'ms');
for(const it of list.split(',')){const[n,t]=it.split(':');const s=Date.now();const d=await p.evaluate(t=>window.shoot(t),+t);fs.writeFileSync(path.join(out,n+'.jpg'),Buffer.from(d.split(',')[1],'base64'));if(process.env.V)console.log(n,Date.now()-s,'ms',JSON.stringify(await p.evaluate('stats()')))}
await b.close();srv.close()})();
