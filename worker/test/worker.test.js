import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
const env = { ALLOWED_ORIGINS: 'https://mhsupto7860.github.io' };
test('health endpoint reports service status', async () => { const r=await worker.fetch(new Request('https://worker.test/health'),env); assert.equal(r.status,200); assert.equal((await r.json()).success,true); });
test('unknown routes return 404', async () => { const r=await worker.fetch(new Request('https://worker.test/nope'),env); assert.equal(r.status,404); });
test('rejects invalid URL schemes', async () => { const r=await worker.fetch(new Request('https://worker.test/api/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:'file:///etc/passwd'})}),env); assert.equal(r.status,400); });
test('rejects localhost before network access', async () => { const r=await worker.fetch(new Request('https://worker.test/api/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:'http://localhost:8080/admin'})}),env); assert.equal(r.status,400); assert.match((await r.json()).error,/Local, private/); });
test('rejects IP literal destinations', async () => { const r=await worker.fetch(new Request('https://worker.test/api/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:'http://127.0.0.1/'})}),env); assert.equal(r.status,400); });
test('rejects unapproved browser origins', async () => { const r=await worker.fetch(new Request('https://worker.test/api/extract',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://evil.example'},body:JSON.stringify({url:'https://example.com'})}),env); assert.equal(r.status,403); });

test('rejects malformed JSON without crashing', async () => {
 const r=await worker.fetch(new Request('https://worker.test/api/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:'{' }),env);
 assert.equal(r.status,400);
 assert.match((await r.json()).error,/valid JSON/);
});
test('rejects a JSON array instead of an object', async () => {
 const r=await worker.fetch(new Request('https://worker.test/api/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:'[]'}),env);
 assert.equal(r.status,400);
 assert.match((await r.json()).error,/JSON object/);
});
test('rejects requests with an oversized declared body', async () => {
 const r=await worker.fetch(new Request('https://worker.test/api/extract',{method:'POST',headers:{'Content-Type':'application/json','Content-Length':'9000'},body:'{}'}),env);
 assert.equal(r.status,413);
});
test('returns CORS headers only for the configured origin', async () => {
 const r=await worker.fetch(new Request('https://worker.test/health',{headers:{Origin:'https://mhsupto7860.github.io'}}),env);
 assert.equal(r.headers.get('Access-Control-Allow-Origin'),'https://mhsupto7860.github.io');
});

test('extracts readable HTML into Markdown and metadata', async () => {
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async (input) => new Response(`<!doctype html><html><head><title>Test article</title><meta name="description" content="A test page"></head><body><article><h1>Readable heading</h1><p>This is a useful paragraph for extraction.</p><ul><li>First item</li><li>Second item</li></ul></article></body></html>`,{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}});
 try {
  const r=await worker.fetch(new Request('https://worker.test/api/extract',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://mhsupto7860.github.io'},body:JSON.stringify({url:'https://example.com/article'})}),env);
  assert.equal(r.status,200);
  const payload=await r.json();
  assert.equal(payload.success,true);
  assert.equal(payload.data.title,'Test article');
  assert.match(payload.data.markdown,/Readable heading/);
  assert.match(payload.data.content,/useful paragraph/);
  assert.ok(payload.data.wordCount>0);
 } finally { globalThis.fetch=originalFetch; }
});
test('rejects a non-HTML source response', async () => {
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async()=>new Response('not html',{status:200,headers:{'Content-Type':'text/plain'}});
 try {
  const r=await worker.fetch(new Request('https://worker.test/api/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:'https://example.com/data'})}),env);
  assert.equal(r.status,400);
  assert.match((await r.json()).error,/HTML page/);
 } finally { globalThis.fetch=originalFetch; }
});
