'use client';
import React,{useEffect,useState} from 'react';
// Public client configuration; deployment variables take precedence.
const URL_VALUE=process.env.NEXT_PUBLIC_CONTROL_SUPABASE_URL||'https://nzwmktvdvvrtznrxjsvy.supabase.co';
const PUBLIC_KEY=process.env.NEXT_PUBLIC_CONTROL_SUPABASE_ANON_KEY||'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56d21rdHZkdnZydHpucnhqc3Z5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3MDY5MDgsImV4cCI6MjExMzI4MjkwOH0.45irm2w3haGkflJQl1fRCoTEMRe8SeMVTwg7ve7bmFA';
// Operational check-ins: one per JavaScript session, no device or user identifiers.
let checkinSent=false;
function reportCheckin(product){if(checkinSent||!PUBLIC_KEY?.startsWith('eyJ'))return;checkinSent=true;void fetch(new URL('/functions/v1/product-checkin',URL_VALUE),{method:'POST',headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+PUBLIC_KEY,'Content-Type':'application/json'},body:JSON.stringify({product}),keepalive:true}).catch(()=>{});}
export async function readProduct(product,signal){
 if(!URL_VALUE||!PUBLIC_KEY)return null;
 const u=new URL('/rest/v1/product_config',URL_VALUE);
 if(u.protocol!=='https:')return null;
 u.searchParams.set('product','eq.'+product);
 u.searchParams.set('select','announcement,announcement_enabled,release_url,release_version,updated_at,website_copy');
 const r=await fetch(u,{headers:{apikey:PUBLIC_KEY},cache:'no-store',signal});
 if(!r.ok)throw Error('Configuration unavailable');
 const rows=await r.json();const result=Array.isArray(rows)?rows[0]||null:null;if(result&&!signal?.aborted)reportCheckin(product);return result;
}
export function useProduct(product){
 const [config,setConfig]=useState(null);
 useEffect(()=>{let active=true,c;const sync=()=>{c?.abort();c=new AbortController();const own=c;readProduct(product,own.signal).then(v=>{if(active&&!own.signal.aborted){setConfig(v);publishCopy(v?.website_copy)}}).catch(e=>{if(active&&e.name!=='AbortError')reportFailure('configuration')})};sync();window.addEventListener('online',sync);const id=setInterval(sync,300000);return()=>{active=false;c?.abort();clearInterval(id);window.removeEventListener('online',sync)}},[product]);return config;
}
const reported = new Set();
function reportFailure(kind) {
  if (!navigator.onLine || !PUBLIC_KEY?.startsWith('eyJ') || !URL_VALUE || reported.has(kind)) return;
  reported.add(kind);
  fetch(URL_VALUE.replace(/\/$/,'')+'/functions/v1/os-errors',{
    method:'POST',keepalive:true,
    headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+PUBLIC_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({product:'rep-web',kind})
  }).catch(()=>{});
}
export default function ControlAnnouncement(){
 useEffect(()=>{
   const error=e=>reportFailure(e.target===window?'script':'resource');
   const rejection=()=>reportFailure('promise');
   window.addEventListener('error',error,true);
   window.addEventListener('unhandledrejection',rejection);
   return ()=>{window.removeEventListener('error',error,true);window.removeEventListener('unhandledrejection',rejection)};
 },[]);
 const data=useProduct('rep-web');const [dismissed,setDismissed]=useState('');
 if(!data?.announcement_enabled||!data.announcement||dismissed===data.updated_at)return null;
 return <aside role="status" style={{position:'fixed',zIndex:10000,bottom:'calc(94px + env(safe-area-inset-bottom, 0px))',left:'50%',transform:'translateX(-50%)',width:'min(92vw, 540px)',padding:'12px 16px',border:'1px solid #c6ff2e66',borderRadius:14,background:'#101218',color:'#f5f5f5',boxShadow:'0 8px 35px #0008',display:'flex',alignItems:'center',gap:12,fontFamily:'system-ui',fontSize:14}}><span style={{color:'#c6ff2e',fontSize:10,letterSpacing:1}}>UPDATE</span><span style={{flex:1,overflowWrap:'anywhere'}}>{data.announcement}</span><button type="button" aria-label="Dismiss announcement" onClick={()=>setDismissed(data.updated_at)} style={{background:'transparent',border:0,color:'#fff',fontSize:22,padding:'2px 6px',cursor:'pointer'}}>×</button></aside>;
}

let copy={};
const listeners=new Set();
function publishCopy(next){
 copy=next||{};
 for(const fn of listeners)fn();
}
function subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
export function WebsiteText({field,children}){
 const value=React.useSyncExternalStore(subscribe,()=>copy[field],()=>undefined);
 return typeof value==='string'&&value.trim()?value:children;
}

const RELEASE_SECTIONS={feature:'New features',improvement:'Improvements',fix:'Fixes',performance:'Performance'};
export function PublicReleaseNotes({build}){
 const [result,setResult]=useState(null);
 useEffect(()=>{if(!/^[1-9]\d*$/.test(String(build||'')))return;const c=new AbortController();let active=true;const sync=async()=>{try{const u=new URL('/rest/v1/rep_release_notes',URL_VALUE);if(u.protocol!=='https:')return;u.searchParams.set('build_number','eq.'+build);u.searchParams.set('approved','eq.true');u.searchParams.set('select','build_number,approved,items');const r=await fetch(u,{headers:{apikey:PUBLIC_KEY},signal:c.signal,cache:'no-store'});if(!r.ok)throw Error('Unavailable');const rows=await r.json();const row=rows?.[0];const items=row?.approved===true&&String(row.build_number)===String(build)&&Array.isArray(row.items)?row.items.slice(0,30).filter(n=>n&&Object.hasOwn(RELEASE_SECTIONS,n.kind)&&typeof n.title==='string'&&n.title.trim()&&typeof n.description==='string'&&n.description.trim()):[];if(active)setResult({build,items})}catch{if(active)setResult({build,items:[]})}};void sync();const timer=setInterval(sync,300000);return()=>{active=false;c.abort();clearInterval(timer)}},[build]);
 const items=result?.build===build?result.items:[];
 if(!items?.length)return null;
 return <section id="whats-new" aria-labelledby="release-notes-title" style={{textAlign:'left',marginTop:32,paddingTop:24,borderTop:'1px solid rgba(128,128,128,.35)'}}><div className="mono" style={{opacity:.7}}>ADMIN-APPROVED · BUILD {build}</div><h3 id="release-notes-title" style={{fontSize:'clamp(24px,4vw,36px)',margin:'12px 0'}}>What's new in REP CULTURE.</h3>{Object.entries(RELEASE_SECTIONS).map(([kind,label])=>{const group=items.filter(n=>n.kind===kind);return group.length?<div key={kind} style={{marginTop:22}}><h4 style={{fontSize:14,opacity:.8}}>{label}</h4>{group.map((n,i)=><article key={i} style={{padding:'14px 0',borderBottom:'1px solid rgba(128,128,128,.22)'}}><strong>{n.title.slice(0,120)}</strong><p style={{whiteSpace:'pre-wrap',margin:'6px 0'}}>{n.description.slice(0,800)}</p></article>)}</div>:null})}</section>
}
