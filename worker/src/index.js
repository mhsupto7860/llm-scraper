import { Readability } from '@mozilla/readability';
import { parseHTML } from 'linkedom';
import TurndownService from 'turndown';

const DEFAULT_MAX_BYTES=2_000_000, MAX_REDIRECTS=3, MAX_URL=2048, FETCH_TIMEOUT_MS=25000;
function maxBytes(env){const n=Number(env?.MAX_RESPONSE_BYTES);return Number.isSafeInteger(n)&&n>0?Math.min(n,10_000_000):DEFAULT_MAX_BYTES;}
const BLOCKED=new Set(['localhost','localhost.localdomain','metadata.google.internal']);
function blockedHost(host){
 const h=host.toLowerCase().replace(/^\[|\]$/g,'').replace(/\.$/,'');
 if(!h||BLOCKED.has(h)||h.endsWith('.localhost')||h.endsWith('.local')||h.endsWith('.internal'))return true;
 if(h.includes(':'))return true;
 if(/^\d+(\.\d+){3}$/.test(h))return true;
 return false;
}
function validateUrl(value){
 if(typeof value!=='string'||value.length>MAX_URL)throw Error('Invalid URL.');
 let u;try{u=new URL(value);}catch{throw Error('Enter a valid public URL.');}
 if(!['http:','https:'].includes(u.protocol))throw Error('Only HTTP and HTTPS URLs are supported.');
 if(u.username||u.password)throw Error('URLs containing credentials are not allowed.');
 if(blockedHost(u.hostname))throw Error('Local, private, and IP-literal hosts are not allowed.');
 u.hash='';return u;
}
function cors(request,env){
 const origin=request.headers.get('Origin')||'', allowed=(env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean);
 const h={'Vary':'Origin','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
 if(allowed.includes(origin))h['Access-Control-Allow-Origin']=origin;
 return h;
}
function reply(data,status,headers){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}});}
async function fetchPage(initial,limit){
 let url=initial;
 for(let i=0;i<=MAX_REDIRECTS;i++){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),FETCH_TIMEOUT_MS);
  try{
   const res=await fetch(url.href,{method:'GET',redirect:'manual',signal:controller.signal,headers:{'User-Agent':'LLMScraper/1.0 (+https://github.com/mhsupto7860/llm-scraper)','Accept':'text/html,application/xhtml+xml;q=0.9'}});
   if([301,302,303,307,308].includes(res.status)){
    if(i===MAX_REDIRECTS)throw Error('Too many redirects.');
    const loc=res.headers.get('Location');if(!loc)throw Error('Invalid redirect response.');
    url=validateUrl(new URL(loc,url).href);continue;
   }
   if(!res.ok)throw Error('Source website returned HTTP '+res.status+'.');
   const type=(res.headers.get('Content-Type')||'').toLowerCase();
   if(!type.includes('text/html')&&!type.includes('application/xhtml+xml'))throw Error('URL did not return an HTML page.');
   if(Number(res.headers.get('Content-Length')||0)>limit)throw Error('Page exceeds the configured size limit.');
   const reader=res.body?.getReader();if(!reader)throw Error('Empty response from website.');
   const chunks=[];let size=0;
   try{
    while(true){
     const x=await reader.read();if(x.done)break;
     size+=x.value.byteLength;
     if(size>limit){await reader.cancel();throw Error('Page exceeds the configured size limit.');}
     chunks.push(x.value);
    }
   }finally{reader.releaseLock();}
   const bytes=new Uint8Array(size);let off=0;
   for(const chunk of chunks){bytes.set(chunk,off);off+=chunk.length;}
   return {html:new TextDecoder().decode(bytes),url:url.href};
  }finally{clearTimeout(timer);}
 }
 throw Error('Unable to fetch page.');
}
function extract(html,url){
 const {document}=parseHTML(html);
 document.querySelectorAll('script,style,noscript,svg,iframe,form,nav,footer,header,aside,button,[hidden],[aria-hidden="true"]').forEach(e=>e.remove());
 const title=(document.querySelector('meta[property="og:title"]')?.getAttribute('content')||document.title||'').trim();
 const description=(document.querySelector('meta[name="description"]')?.getAttribute('content')||document.querySelector('meta[property="og:description"]')?.getAttribute('content')||'').trim();
 const author=(document.querySelector('meta[name="author"]')?.getAttribute('content')||'').trim();
 const published=(document.querySelector('meta[property="article:published_time"]')?.getAttribute('content')||document.querySelector('time[datetime]')?.getAttribute('datetime')||'').trim();
 const article=new Readability(document).parse();
 const htmlContent=article?.content||document.querySelector('main,article,[role="main"]')?.innerHTML||document.body?.innerHTML||'';
 const parsed=parseHTML('<html><body>'+htmlContent+'</body></html>');
 const td=new TurndownService({headingStyle:'atx',codeBlockStyle:'fenced',bulletListMarker:'-'});
 td.addRule('safeLinks',{filter:'a',replacement:(content,node)=>{const href=node.getAttribute('href')||'';try{const target=new URL(href,url);return ['http:','https:'].includes(target.protocol)?'['+content+']('+target.href+')':content;}catch{return content;}}});
 const previousDocument=globalThis.document;
 let markdown;
 try{
  globalThis.document=parsed.document;
  markdown=td.turndown(parsed.document.body||parsed.document).replace(/\n{3,}/g,'\n\n').trim();
 }finally{
  if(previousDocument===undefined)delete globalThis.document;
  else globalThis.document=previousDocument;
 }
 const content=(parsed.document.body?.textContent||article?.textContent||'').replace(/\s+/g,' ').trim();
 if(!content&&!markdown)throw Error('No readable content found on this page.');
 const words=content?content.split(/\s+/).length:0;
 return {url,title:title||article?.title||'Untitled page',description,author:author||article?.byline||'',published,content,markdown,wordCount:words,estimatedTokens:Math.ceil(words*1.33)};
}
export default {
 async fetch(request,env){
  const headers=cors(request,env);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  const path=new URL(request.url).pathname;
  if(path==='/health'&&request.method==='GET')return reply({success:true,service:'llm-scraper-api'},200,headers);
  if(path!=='/api/extract'||request.method!=='POST')return reply({success:false,error:'Not found.'},404,headers);
  const origin=request.headers.get('Origin')||'', allowed=(env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean);
  if(origin&&!allowed.includes(origin))return reply({success:false,error:'Origin not allowed.'},403,headers);
  const length=Number(request.headers.get('Content-Length')||0);
  if(length>8192)return reply({success:false,error:'Request body is too large.'},413,headers);
  let body;try{body=await request.json();}catch{return reply({success:false,error:'Request body must be valid JSON.'},400,headers);}
  try{
   if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Request body must be a JSON object.');
   const target=validateUrl(body.url),page=await fetchPage(target,maxBytes(env)),data=extract(page.html,page.url);
   return reply({success:true,data},200,headers);
  }catch(e){
   const message=e?.name==='AbortError'?'Source website timed out.':(e?.message||'Extraction failed.');
   return reply({success:false,error:message},400,headers);
  }
 }
};
