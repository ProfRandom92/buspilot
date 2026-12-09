const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),c=require('./core'),handler=require('./api/transit');
async function request(query,method='GET',reply=async()=>({ok:true,json:async()=>[]})){const old=global.fetch;let calls=0,url;global.fetch=async(u)=>{calls++;url=u;return reply()};let status,body,headers={};const res={setHeader(k,v){headers[k]=v},status(s){status=s;return this},json(b){body=b;return this}};try{await handler({method,query},res);return{status,body,headers,calls,url}}finally{global.fetch=old}}
test('reject non GET',async()=>{const r=await request({path:'map'},'POST');a.equal(r.status,405);a.equal(r.calls,0)});
test('reject blank stop',async()=>{const r=await request({path:'stoptimes',stopId:' '});a.equal(r.status,400);a.equal(r.calls,0)});
test('reject blank search',async()=>a.equal((await request({path:'geocode',text:' '})).status,400));
test('invalid path never fetches',async()=>a.equal((await request({path:'evil'})).calls,0));
test('upstream failure is 502',async()=>a.equal((await request({path:'map'},'GET',async()=>({ok:false,status:503}))).status,502));
test('network failure is 502',async()=>a.equal((await request({path:'map'},'GET',async()=>{throw Error('offline')})).status,502));
test('map filters buses and preserves geometry',async()=>{const r=await request({path:'map'},'GET',async()=>({ok:true,json:async()=>[{mode:'BUS',polyline:'abc'},{mode:'TRAM'}]}));a.deepEqual(r.body,[{mode:'BUS',polyline:'abc'}]);a.equal(r.headers['Cache-Control'],'no-store')});
test('all API errors noncacheable',async()=>a.equal((await request({path:'invalid'})).headers['Cache-Control'],'no-store'));
test('polyline cache reuses decoded geometry',()=>{const s={polyline:'??_ibE?'};a.equal(c.geometry(s),c.geometry(s));a.equal(c.geometry(s).length,2)});
test('marker replacement removes previous marker',()=>{let n=0;const m={remove(){n++}},replacement={};a.equal(c.replaceMarker(m,replacement),replacement);a.equal(n,1)});
test('service worker excludes API and external URLs',()=>{let handlers={},count=0;vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self:{location:{origin:'https://test.example'},addEventListener:(n,f)=>handlers[n]=f},URL});for(const url of ['https://test.example/api/transit?path=plan','https://other.example/app.js'])handlers.fetch({request:{url,method:'GET'},respondWith(){count++}});a.equal(count,0)});
test('manifest declares installable icons',()=>{const m=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));a.equal(m.display,'standalone');for(const size of [192,512]){const i=m.icons.find(x=>x.sizes===size+'x'+size);a.ok(i);const b=fs.readFileSync('.'+i.src);a.equal(b.readUInt32BE(16),size);a.equal(b.readUInt32BE(20),size)}});
