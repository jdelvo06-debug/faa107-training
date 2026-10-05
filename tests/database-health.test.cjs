const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const source = fs.readFileSync('lib/database-health.ts','utf8');
const compiled = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const mod = {exports:{}};
new Function('exports','require','module',compiled)(mod.exports,require,mod);
const databaseHealth = (request, dependencies) => mod.exports.databaseHealth(request, {sleep:async()=>{}, ...dependencies});
const env = {CRON_SECRET:'test-secret',NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co',NEXT_PUBLIC_SUPABASE_ANON_KEY:'public-test-key'};
const request = (auth='Bearer test-secret') => new Request('https://example.test/api/cron/database-health',{headers:{authorization:auth}});
const good = () => Response.json([{id:1,marker:'faa107-ok'}]);
const log = () => {};

test('unauthorized and missing config never query the database', async()=>{
  for(const [config,auth,status] of [[env,'wrong',401],[{...env,CRON_SECRET:undefined},'Bearer undefined',503],[{...env,NEXT_PUBLIC_SUPABASE_URL:undefined},'Bearer test-secret',503],[{...env,NEXT_PUBLIC_SUPABASE_URL:'bad url'},'Bearer test-secret',503]]) {
    const response=await databaseHealth(request(auth),{env:config,log,fetch:()=>{throw new Error('must not fetch');}});
    assert.equal(response.status,status);
  }
});
test('queries only health marker, without cache or learner credentials, and logs no secrets',async()=>{
  const logs=[];
  const response=await databaseHealth(request(),{env,log:e=>logs.push(e),fetch:async(url,options)=>{
    assert.equal(url.pathname,'/rest/v1/faa107_healthcheck');
    assert.equal(url.searchParams.get('id'),'eq.1');
    assert.equal(options.cache,'no-store');
    assert.deepEqual(options.headers,{apikey:'public-test-key'});
    assert.ok(options.signal instanceof AbortSignal);
    return good();
  }});
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal(logs[0].attempts,3);
  assert.doesNotMatch(JSON.stringify(logs),/test-secret|public-test-key/);
});
test('recovers transient HTTP errors with bounded delay; never retries permanent errors',async()=>{
  for(const status of [429,500,502,503,401,403,404]) {
    let calls=0;
    const response=await databaseHealth(request(),{env,log,fetch:async()=>++calls===1?new Response('',{status}):good()});
    assert.equal(calls,status===429||status>=500?4:1);
    assert.equal(response.status,calls===4?200:503);
  }
});
test('network failures and timeouts have exactly four attempts with fresh signals',async()=>{
  for(const failure of ['network','timeout']) {
    const signals=[];
    const response=await databaseHealth(request(),{env,log,signal:()=>{const s=AbortSignal.abort();signals.push(s);return s;},fetch:async()=>{throw new DOMException(failure,failure==='timeout'?'TimeoutError':'NetworkError');}});
    assert.equal(response.status,503);
    assert.equal(signals.length,4);
    assert.notEqual(signals[0],signals[1]);
  }
});
test('rejects missing, wrong, duplicated and malformed markers without retry',async()=>{
  for(const rows of [[],[{id:2,marker:'faa107-ok'}],[{id:1,marker:'wrong'}],[{id:1,marker:'faa107-ok'},{id:1,marker:'faa107-ok'}],null,'invalid-json']) {
    let calls=0;
    const response=await databaseHealth(request(),{env,log,fetch:async()=>{calls++;return rows==='invalid-json'?new Response('{'):Response.json(rows);}});
    assert.equal(response.status,503);assert.equal(calls,1);
  }
});
test('three verified reads are spaced, with a hard four-request ceiling',async()=>{
  const waits=[]; const events=[]; let calls=0;
  const response=await databaseHealth(request(),{env,log:e=>events.push(e),sleep:async ms=>waits.push(ms),fetch:async()=>{calls++;return good();}});
  assert.equal(response.status,200); assert.equal(calls,3);
  assert.deepEqual(waits,[1000,1000]);
  assert.equal(events[0].successfulReads,3);
  assert.deepEqual(events[0].diagnostics.map(d=>d.type),['marker_read','marker_read','marker_read']);
});
test('partial activity does not report complete success and sanitizes upstream errors',async()=>{
  let calls=0; const events=[];
  const response=await databaseHealth(request(),{env,log:e=>events.push(e),fetch:async()=>{
    if(++calls===1)return good();
    throw new Error('test-secret public-test-key https://private.invalid sensitive body');
  }});
  assert.equal(response.status,503); assert.equal(calls,4);
  assert.equal(events[0].successfulReads,1);
  assert.equal(events[0].diagnostics[1].type,'network_error');
  assert.doesNotMatch(JSON.stringify(events),/test-secret|public-test-key|private.invalid|sensitive body/);
});
test('does not retry earlier than an upstream cooldown or retry malformed cooldowns',async()=>{
  for(const retryAfter of ['60',new Date(Date.now()+60000).toUTCString(),'invalid']) {
    let calls=0;const waits=[];const events=[];
    const response=await databaseHealth(request(),{env,log:e=>events.push(e),sleep:async ms=>waits.push(ms),fetch:async()=>{calls++;return new Response('private upstream body',{status:429,headers:{'retry-after':retryAfter}});}});
    assert.equal(response.status,503);assert.equal(calls,1);assert.deepEqual(waits,[]);
    assert.equal(events[0].diagnostics[0].status,429);assert.equal(events[0].diagnostics[0].type,'rate_limited');
    assert.doesNotMatch(JSON.stringify(events),/private upstream body/);
  }
});
test('body timeouts retain upstream status and retries use fresh signals',async()=>{
  const events=[];let calls=0;
  await databaseHealth(request(),{env,log:e=>events.push(e),fetch:async()=>{calls++;return {ok:true,status:200,json:async()=>{throw new DOMException('secret body','TimeoutError');}};}});
  assert.equal(calls,4);assert.equal(events[0].diagnostics[0].status,200);
  assert.equal(events[0].diagnostics[0].type,'timeout');
});
test('daily cron and 15-second function budget remain unchanged',()=>{
  const config=JSON.parse(fs.readFileSync('vercel.json','utf8'));
  assert.deepEqual(config.crons,[{path:'/api/cron/database-health',schedule:'0 12 * * *'}]);
  assert.match(fs.readFileSync('app/api/cron/database-health/route.ts','utf8'),/maxDuration = 15/);
});
test('short cooldown recovers within four calls; sustained HTTP errors stop at the ceiling',async()=>{
  for(const recovered of [true,false]) {
    let calls=0;const waits=[];const events=[];
    const response=await databaseHealth(request(),{env,log:e=>events.push(e),sleep:async ms=>waits.push(ms),fetch:async()=>{
      calls++;
      return recovered&&calls>1 ? good() : new Response('secret upstream body',{status:503,headers:{'retry-after':'1'}});
    }});
    assert.equal(calls,4);assert.deepEqual(waits,[1000,1000,1000]);
    assert.equal(response.status,recovered?200:503);
    assert.equal(events[0].diagnostics[0].status,503);
    assert.doesNotMatch(JSON.stringify(events),/secret upstream body/);
  }
});
