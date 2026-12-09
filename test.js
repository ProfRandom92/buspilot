const test=require('node:test'),a=require('node:assert/strict'),c=require('./core');const p={scheduledDeparture:'2026-12-09T17:44:00Z',departure:'2026-12-09T17:47:00Z'};test('real delay',()=>a.equal(c.normalize({realTime:true,place:p}).delay,3));test('no realtime never on time',()=>a.equal(c.normalize({realTime:false,place:p}).delay,null));test('missing stop prognosis',()=>a.equal(c.normalize({realTime:true,place:{...p,departureTimestampReason:'NO_RT_DATA'}}).rt,false));test('cancellation',()=>a.equal(c.normalize({tripCancelled:true}).cancel,true));test('future noncancelled next',()=>a.equal(c.next([{time:1,cancel:false},{time:5,cancel:true},{time:7,cancel:false}],2).time,7));test('empty next',()=>a.equal(c.next([],1),null));test('sheet swipe up',()=>a.equal(c.sheetState('half',-60),'full'));test('sheet swipe down',()=>a.equal(c.sheetState('full',60),'half'));test('small gesture stable',()=>a.equal(c.sheetState('half',10),'half'));const s={departure:'2026-12-09T17:00:00Z',arrival:'2026-12-09T17:10:00Z',from:{lat:49,lon:8},to:{lat:50,lon:9}};test('maplibre coordinate order',()=>a.deepEqual(c.estimate(s,Date.parse('2026-12-09T17:05:00Z')),[8.5,49.5]));test('no extrapolation',()=>a.equal(c.estimate(s,Date.parse('2026-12-09T17:11:00Z')),null));test('invalid duration',()=>a.equal(c.estimate({...s,arrival:s.departure},Date.parse(s.departure)),null));
test('standard encoded polyline',()=>a.deepEqual(c.decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@'),[[-120.2,38.5],[-120.95,40.7],[-126.453,43.252]]));
test('truncated geometry rejected',()=>a.equal(c.decodePolyline('_'),null));
test('distance weighted bend',()=>{const p=c.interpolate([[0,0],[0,1],[2,1]],0.5);a.ok(p[0]>0.49&&p[0]<0.51);a.equal(p[1],1)});
test('zero length segments',()=>a.deepEqual(c.interpolate([[1,2],[1,2]],0.5),[1,2]));
test('polyline position follows bend',()=>{const p=c.estimate({...s,polyline:'??_ibE?_ibE_ibE'},Date.parse('2026-12-09T17:05:00Z'));a.ok(Number.isFinite(p[0]));a.ok(p[1]>=1)});
test('invalid polyline fallback',()=>a.deepEqual(c.estimate({...s,polyline:'_'},Date.parse('2026-12-09T17:05:00Z')),[8.5,49.5]));

test('route retains intermediate stops and transfer count',()=>{const r=c.routes({itineraries:[{transfers:1,legs:[{mode:'BUS',intermediateStops:[{name:'A'}]},{mode:'BUS'}]}]});a.equal(r[0].transfers,1);a.equal(r[0].legs[0].intermediateStops[0].name,'A')});
test('route excludes cancelled journeys',()=>a.equal(c.routes({itineraries:[{legs:[{cancelled:true}]}]}).length,0));
test('route retains walking alternative',()=>a.equal(c.routes({direct:[{legs:[{mode:'WALK'}]}]}).length,1));
test('route tolerates empty response',()=>a.deepEqual(c.routes({}),[]));
test('route invalid times remain unknown',()=>a.equal(c.routeDelay({realTime:true,endTime:'bad'}),null));
test('route arrival delay',()=>a.equal(c.routeDelay({realTime:true,endTime:'2026-12-09T17:55:00Z',scheduledEndTime:'2026-12-09T17:49:00Z'}),6));

test('favorites persist and reject invalid entries',()=>{a.deepEqual(c.readFavorites('[{"from":"a","fromName":"A","to":"b","toName":"B"},null,{"from":3}]'),[{from:'a',fromName:'A',to:'b',toName:'B',direction:''}])});
test('corrupted favorites safe',()=>a.deepEqual(c.readFavorites('bad'),[]));
test('favorite deduplication',()=>{const f={from:'a',fromName:'A',to:'b',toName:'B',direction:''};a.equal(c.toggleFavorite([f],f).length,0)});
test('favorite adds route',()=>a.equal(c.toggleFavorite([],{from:'a',fromName:'A'}).length,1));
test('countdown no negative minutes',()=>a.equal(c.countdown(1,2),0));
test('countdown rounds up',()=>a.equal(c.countdown(61000,0),2));
test('expired or offline live data is invalid',()=>{a.equal(c.fresh(100,120101,true),false);a.equal(c.fresh(100,101,false),false);a.equal(c.fresh(100,101,true),true)});

test('precision seven geometry decodes exact longitude and latitude',()=>{function encode(points){let prev=[0,0],out='';for(const p of points){for(let i=0;i<2;i++){let x=Math.round(p[i]*1e7),v=(x-prev[i])*2;prev[i]=x;if(v<0)v=-v-1;while(v>=32){out+=String.fromCharCode((v%32)+95);v=Math.floor(v/32)}out+=String.fromCharCode(v+63)}}return out}const points=[[49.80243,8.590266],[49.8101,8.598482]];a.deepEqual(c.decodePolyline({points:encode(points),precision:7}),points.map(p=>[p[1],p[0]]))});
test('route geometry rejects implausible endpoints',()=>a.equal(c.legPath({from:{lat:49,lon:8},to:{lat:50,lon:9},legGeometry:{points:'??_ibE?_ibE_ibE',precision:5}}).kind,'approximate'));
test('missing coordinates do not invent a route',()=>a.equal(c.legPath({}).kind,'unavailable'));
test('past departures hidden, upcoming cancellations retained',()=>a.deepEqual(c.upcoming([{time:1},{time:5,cancel:true},{time:3}],2).map(x=>x.time),[3,5]));
