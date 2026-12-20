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
