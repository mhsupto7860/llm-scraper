(() => {
'use strict';
const $=id=>document.getElementById(id);
const DEFAULT_API='https://llm-scraper-api.s17217269906.workers.dev';
const savedApi=localStorage.getItem('llm-scraper-api');
const state={data:null,format:'markdown',api:savedApi===null?DEFAULT_API:savedApi};
const sample='<main><article><h1>Why clean data matters</h1><p>Large language models work better when input is focused and structured.</p><h2>Useful formats</h2><ul><li>Markdown keeps document structure.</li><li>JSON supports predictable workflows.</li><li>Plain text is easy to paste.</li></ul></article></main>';
function status(t,c=''){ $('statePill').textContent=t;$('statePill').className='ready-pill '+c; }
function toMarkdown(html){
 const d=new DOMParser().parseFromString(html,'text/html');
 d.querySelectorAll('script,style,noscript,nav,footer,header,aside,form,button,iframe,svg').forEach(n=>n.remove());
 const root=d.querySelector('article,main,[role="main"]')||d.body;
 function walk(n){
  if(n.nodeType===Node.TEXT_NODE)return n.nodeValue.replace(/\s+/g,' ');
  if(n.nodeType!==Node.ELEMENT_NODE)return '';
  const t=n.tagName.toLowerCase(),v=Array.from(n.childNodes).map(walk).join('');
  if(/^h[1-6]$/.test(t))return '\n\n'+'#'.repeat(+t[1])+' '+v.trim()+'\n\n';
  if(t==='p')return '\n\n'+v.trim()+'\n\n';
  if(t==='li')return '\n- '+v.trim();
  if(t==='ul'||t==='ol')return v+'\n\n';
  if(t==='br')return '\n';
  if(t==='strong'||t==='b')return '**'+v.trim()+'**';
  if(t==='em'||t==='i')return '*'+v.trim()+'*';
  if(t==='a'){const h=n.getAttribute('href');try{const u=new URL(h,d.baseURI);return ['http:','https:','mailto:'].includes(u.protocol)?'['+v.trim()+']('+u.href+')':v;}catch{return v;}}
  if(t==='blockquote')return '\n\n> '+v.trim()+'\n\n';
  if(t==='pre')return '\n\n    '+n.textContent.trim().replace(/\n/g,'\n    ')+'\n\n';
  return v;
 }
 return walk(root).replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}
function makeData(md,title,description,url){
 const content=md.replace(/[#>*_\[\]()~-]/g,' ').replace(/\s+/g,' ').trim(),words=content?content.split(' ').length:0;
 return {url,title:title||'Untitled page',description:description||'',author:'',published:'',content,markdown:md,wordCount:words,estimatedTokens:Math.ceil(words*1.33)};
}
function output(){if(!state.data)return '';return state.format==='json'?JSON.stringify(state.data,null,2):state.format==='text'?state.data.content:state.data.markdown;}
function render(){
 $('output').textContent=output()||'Waiting for a URL…';
 const labels={markdown:'MARKDOWN PREVIEW',json:'JSON PREVIEW',text:'PLAIN TEXT PREVIEW'};
 $('codeLabel').textContent=labels[state.format]||'OUTPUT PREVIEW';$('copyBtn').disabled=$('downloadBtn').disabled=!state.data;
 document.querySelectorAll('.tab').forEach(b=>{const a=b.dataset.format===state.format;b.classList.toggle('active',a);b.setAttribute('aria-selected',String(a));b.tabIndex=a?0:-1;});
 $('outputPanel').setAttribute('aria-labelledby',document.querySelector('.tab.active')?.id||'tabMarkdown');
 if(state.data){const d=state.data;$('resultTitle').textContent=d.title;$('resultMeta').textContent=d.url;$('stats').hidden=false;$('wordCount').textContent=d.wordCount.toLocaleString();$('tokenCount').textContent=d.estimatedTokens.toLocaleString();$('charCount').textContent=d.content.length.toLocaleString();}
}
async function extract(url){
 $('errorBox').hidden=true;status('WORKING','busy');$('extractBtn').disabled=true;$('extractBtn').textContent='Extracting…';
 try{
  if(!state.api)throw Error('API endpoint not configured. Open Settings and add your deployed Worker URL, or try the sample HTML.');
  const res=await fetch(new URL('/api/extract',state.api),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url}),signal:AbortSignal.timeout(30000)});
  const p=await res.json().catch(()=>({}));if(!res.ok||!p.success)throw Error(p.error||'Extraction failed.');
  state.data=p.data;status('EXTRACTED');render();
 }catch(e){$('errorBox').textContent=e.message||'Something went wrong.';$('errorBox').hidden=false;status('ERROR','failed');}
 finally{$('extractBtn').disabled=false;$('extractBtn').innerHTML='Extract content <span>→</span>';}
}
$('extractForm').addEventListener('submit',e=>{e.preventDefault();try{const u=new URL($('urlInput').value.trim());if(!['http:','https:'].includes(u.protocol))throw Error();extract(u.href);}catch{$('errorBox').textContent='Please enter a valid HTTP or HTTPS URL.';$('errorBox').hidden=false;}});
$('demoBtn').addEventListener('click',()=>{state.data=makeData(toMarkdown(sample),'Why clean data matters','Sample extraction preview.','Sample HTML');state.format='markdown';status('SAMPLE READY');render();});
$('convertHtmlBtn').addEventListener('click',()=>{const source=$('htmlInput').value.trim();if(!source){$('errorBox').textContent='Paste some HTML source first.';$('errorBox').hidden=false;return;}const parsed=new DOMParser().parseFromString(source,'text/html'),md=toMarkdown(source);if(!md){$('errorBox').textContent='No readable content found in the supplied HTML.';$('errorBox').hidden=false;return;}state.data=makeData(md,parsed.querySelector('meta[property="og:title"]')?.content||parsed.title,'HTML converted locally.','Pasted HTML');state.format='markdown';status('HTML CONVERTED');$('errorBox').hidden=true;render();});
document.querySelectorAll('.tab').forEach(b=>{
 b.addEventListener('click',()=>{state.format=b.dataset.format;render();});
 b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=[...document.querySelectorAll('.tab')],i=tabs.indexOf(b),next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next].focus();tabs[next].click();});
 });
$('copyBtn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(output());$('copyBtn').textContent='Copied!';setTimeout(()=>$('copyBtn').textContent='Copy',1300);}catch{$('errorBox').textContent='Clipboard unavailable. Select and copy manually.';$('errorBox').hidden=false;}});
$('downloadBtn').addEventListener('click',()=>{const ext={markdown:'md',json:'json',text:'txt'}[state.format],mime=state.format==='json'?'application/json':'text/plain',blob=new Blob([output()],{type:mime+';charset=utf-8'}),a=document.createElement('a'),objectUrl=URL.createObjectURL(blob);a.href=objectUrl;a.download='llm-scraper-output.'+ext;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);});
$('settingsBtn').addEventListener('click',()=>{$('apiInput').value=state.api;$('settingsDialog').showModal();});
$('saveSettingsBtn').addEventListener('click',()=>{const raw=$('apiInput').value.trim();if(raw){try{const u=new URL(raw);if(!['https:','http:'].includes(u.protocol))throw Error();state.api=u.origin;}catch{alert('Enter a valid API base URL.');return;}}else state.api='';localStorage.setItem('llm-scraper-api',state.api);$('settingsDialog').close();});
$('clearApiBtn').addEventListener('click',()=>{$('apiInput').value='';});
})();
