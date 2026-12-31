'use client';
import currentApk from '../public/downloads/latest.json';
import {WebsiteText,PublicReleaseNotes} from './control-center.jsx';

import {readProduct} from './control-center.jsx';
import {useEffect,useState,useRef} from 'react';
import {motion,useReducedMotion,useScroll,useTransform,useSpring,AnimatePresence} from 'framer-motion';
import {ArrowDown,ArrowUpRight,Download,Dumbbell,TrendingUp,Flame,Utensils,Zap,CalendarDays,Trophy,Clock,Scan,Sparkles,Check,ChevronRight,Menu,X,ShieldCheck,Instagram,Layers,Share2} from 'lucide-react';
const REPO='gauravdubey1411-ship-it/rep-culture-fitness-fixed';
const INSTA=process.env.NEXT_PUBLIC_DEVELOPER_INSTAGRAM||'https://www.instagram.com/aryann_.__x/';
function Mark(){return <svg viewBox="0 0 64 64" aria-hidden="true" className="mark"><path fill="currentColor" d="M15 9H49Q59 9 55 19L50 29Q47 36 35 36L48 53H32L19 37L7 53H0L22 25H40Q43 25 45 20L46 19H9Z"/></svg>}
function Reveal({children,className=''}){const reduced=useReducedMotion();return <motion.div className={className} initial={reduced?false:{opacity:0,y:28,filter:'blur(9px)'}} whileInView={{opacity:1,y:0,filter:'blur(0px)'}} viewport={{once:true,amount:.12}} transition={{duration:.7,ease:[.22,1,.36,1]}}>{children}</motion.div>}

/* Real-time luminous ribbon field. No remote assets, no interaction interception. */
function EnergyField({mobile=false,variant='flow',className=''}) {
  const canvas=useRef(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const el=canvas.current;
    if(!el)return;
    const compact=mobile||window.innerWidth<760;
    const gl=el.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});
    if(!gl)return;
    const vertex='attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}';
    const fragment= `precision mediump float;
      uniform vec2 res; uniform float time,scroll,phone,mode; uniform vec2 pointer;
      float halo(float d,float w){return exp(-pow(abs(d)/max(w,.001),1.65));}
      void main(){
        vec2 uv=gl_FragCoord.xy/res; uv.y=1.-uv.y;
        float y=uv.y, x=uv.x, t=time*.35;
        float phase=y*5.1+scroll*.68;
        float spine=.63+.28*sin(phase+t*.35)+.075*sin(y*11.3-scroll*.37+t*.52);
        spine+=.075*(pointer.x-.5)*exp(-abs(y-pointer.y)*3.);
        float width=.083+.034*sin(y*6.2+scroll*.24+t*.65);
        float taper=.67+.33*sin(y*3.14159);
        if(mode>.5){spine=.5+.39*sin(y*4.7+t*.7)*(abs(y-.5)*1.7);width*=.8;}
        float light=0.,green=0.,needle=0.;
        for(int i=0;i<12;i++){
          float k=float(i), f=(k-5.5)/5.5;
          float path=spine+width*f*(.75+.25*sin(y*7.+k*.31+t*.7))+.012*sin(y*18.+k*.7-t*.95);
          float d=x-path;
          float pulse=.28+.72*pow(.5+.5*sin(y*16.-t*2.8+k*.62+scroll*.45),3.);
          float breath=.67+.33*sin(y*9.+k*.7-t);
          light+=halo(d,.014+.008*abs(f))*pulse*.042;
          green+=halo(d,.0045+.002*abs(f))*breath*.08;
          needle+=halo(d,.0019)*pulse*.095;
        }
        float mist=halo(x-spine,width*1.55)*(.11+.045*sin(y*19.-t*2.));
        vec3 c=vec3(.13,.39,.025)*mist+vec3(.22,.65,.035)*light+vec3(.42,.9,.07)*green+vec3(.83,1.,.36)*needle;
        c*=taper*(1.-phone*.17);
        float a=clamp(max(c.r,max(c.g,c.b))*1.5,0.,.86);
        gl_FragColor=vec4(c/max(a,.001),a);
      }`;
    const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s};
    const v=compile(gl.VERTEX_SHADER,vertex),f=compile(gl.FRAGMENT_SHADER,fragment);
    if(!v||!f){if(v)gl.deleteShader(v);if(f)gl.deleteShader(f);return;}
    const program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);
    gl.deleteShader(v);gl.deleteShader(f);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const u={};for(const key of ['res','time','scroll','phone','mode','pointer'])u[key]=gl.getUniformLocation(program,key);
    const root=document.documentElement,reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf=0,last=0,elapsed=0,prev=0,scroll=window.scrollY/Math.max(1,window.innerHeight),target=scroll,px=.5,py=.5,tx=.5,ty=.5,disposed=false,lost=false;
    const still=()=>reduced.matches||['off','reduced'].includes(root.dataset.prismMotion)||root.dataset.prismPerformance==='lite';
    const resize=()=>{if(disposed||lost)return;const rect=el.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,compact ? .85 : 1.15,Math.sqrt((compact?270000:850000)/Math.max(1,rect.width*rect.height)));el.width=Math.max(1,Math.round(rect.width*ratio));el.height=Math.max(1,Math.round(rect.height*ratio));gl.viewport(0,0,el.width,el.height);};
    const draw=()=>{gl.uniform2f(u.res,el.width,el.height);gl.uniform1f(u.time,elapsed);gl.uniform1f(u.scroll,scroll);gl.uniform1f(u.phone,compact?1:0);gl.uniform1f(u.mode,variant==='intro'?1:0);gl.uniform2f(u.pointer,px,py);gl.drawArrays(gl.TRIANGLES,0,3)};
    const tick=(now)=>{raf=0;if(disposed||lost||document.hidden)return;const dt=prev?Math.min(.08,(now-prev)/1000):0;prev=now;if(!still()&&now-last>=(compact?32:16)){last=now;elapsed+=dt*(compact?2:1);scroll+=(target-scroll)*.09;px+=(tx-px)*.05;py+=(ty-py)*.05;draw();}if(!still())raf=requestAnimationFrame(tick)};
    const restart=()=>{if(disposed||lost)return;cancelAnimationFrame(raf);raf=0;prev=0;if(document.hidden)return;resize();draw();if(!still())raf=requestAnimationFrame(tick)};
    const onScroll=()=>{target=window.scrollY/Math.max(1,window.innerHeight)};
    const onMove=e=>{if(e.pointerType==='touch')return;tx=e.clientX/Math.max(1,window.innerWidth);ty=e.clientY/Math.max(1,window.innerHeight)};
    const onLost=e=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);setReady(false)};
    window.addEventListener('resize',restart);window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('pointermove',onMove,{passive:true});document.addEventListener('visibilitychange',restart);reduced.addEventListener?.('change',restart);
    el.addEventListener('webglcontextlost',onLost);
    const observer=new MutationObserver(restart);observer.observe(root,{attributes:true,attributeFilter:['data-prism-motion','data-prism-performance']});
    restart();setReady(true);
    return()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('resize',restart);window.removeEventListener('scroll',onScroll);window.removeEventListener('pointermove',onMove);document.removeEventListener('visibilitychange',restart);reduced.removeEventListener?.('change',restart);el.removeEventListener('webglcontextlost',onLost);if(!lost){gl.deleteBuffer(buffer);gl.deleteProgram(program)}};
  },[mobile,variant]);
  return <canvas ref={canvas} aria-hidden="true" className={className} style={{position:variant==='intro'?'absolute':'fixed',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:-1,opacity:ready?1:0}}/>;
}

function Stream(){const {scrollYProgress}=useScroll();const reduced=useReducedMotion();return <><EnergyField/><svg className="stream" style={{opacity:.18}} viewBox="0 0 1000 2400" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="lime" x1="0" y1="0" x2=".4" y2="1"><stop stopColor="#c6ff2e" stopOpacity=".12"/><stop offset=".34" stopColor="#c6ff2e" stopOpacity=".75"/><stop offset=".7" stopColor="#a8e61d" stopOpacity=".22"/><stop offset="1" stopColor="#c6ff2e" stopOpacity=".6"/></linearGradient></defs><g fill="none" stroke="url(#lime)"><path className="stream-glow" d="M820 -50 C1150 240 180 210 390 560 S1110 880 710 1140 S-120 1410 280 1700 S1080 2000 530 2450" strokeWidth="28"/>{Array.from({length:8},(_,i)=><path key={i} opacity={.15+i*.055} d={'M'+(820+i*5)+' -50 C1150 240 '+(180+i*4)+' 210 '+(390+i*5)+' 560 S1110 880 '+(710+i*5)+' 1140 S-120 1410 '+(280+i*5)+' 1700 S1080 2000 '+(530+i*5)+' 2450'} strokeWidth={i===3?2:1}/>)}<motion.path d="M835 -50 C1150 240 192 210 405 560 S1110 880 725 1140 S-120 1410 295 1700 S1080 2000 545 2450" strokeWidth="2" style={{pathLength:reduced?1:scrollYProgress}}/></g></svg></>}
function Intro(){const [show,S]=useState(true);const reduced=useReducedMotion();useEffect(()=>{if(reduced){S(false);return}const t=setTimeout(()=>S(false),1050);return()=>clearTimeout(t)},[reduced]);return <AnimatePresence>{show&&<motion.div className="intro" style={{isolation:"isolate"}} exit={{opacity:0}} transition={{duration:.45}}><EnergyField variant="intro"/><motion.div className="intro-ring" initial={{scale:.6,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.22,x:'-42vw',y:'-42vh',opacity:0}} transition={{duration:.45}}><Mark/></motion.div><span>REP CULTURE / INITIALIZING</span><button onClick={()=>S(false)}>Skip intro</button></motion.div>}</AnimatePresence>}
function Tilt({children}){const r=useRef(null);const reduced=useReducedMotion();const x=useSpring(0,{stiffness:170,damping:24}),y=useSpring(0,{stiffness:170,damping:24});return <motion.div ref={r} className="tilt" style={{rotateX:x,rotateY:y,transformPerspective:1000}} onPointerMove={e=>{if(reduced||e.pointerType!=='mouse')return;let b=r.current.getBoundingClientRect();x.set(-((e.clientY-b.top)/b.height-.5)*10);y.set(((e.clientX-b.left)/b.width-.5)*12)}} onPointerLeave={()=>{x.set(0);y.set(0)}}>{children}</motion.div>}
function Ring({value,label}){return <div className="ring-metric"><svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="23" fill="none" stroke="#ffffff16" strokeWidth="4"/><circle cx="27" cy="27" r="23" fill="none" stroke="#c6ff2e" strokeWidth="4" strokeLinecap="round" strokeDasharray={144.5} strokeDashoffset={144.5*(1-value/100)} transform="rotate(-90 27 27)"/></svg><b>{label}</b></div>}
function Workout(){const [done,D]=useState([true,false,false]);const [seconds,S]=useState(0);const [end,E]=useState(null);useEffect(()=>{if(!end)return;const tick=()=>{let n=Math.max(0,Math.ceil((end-Date.now())/1000));S(n);if(!n)E(null)};tick();const t=setInterval(tick,250);return()=>clearInterval(t)},[end]);return <div className="panel workout"><div className="row"><span className="mono lime"><i className="dot"/> TRAIN / LIVE DEMO</span><Dumbbell size={19}/></div><h3>Chest &amp; back<span className="lime">.</span></h3><p className="muted"><WebsiteText field="incline_dumbbell_press">Incline dumbbell press</WebsiteText></p><div className="set-head"><span>SET</span><span>KG</span><span>REPS</span><span>DONE</span></div>{done.map((v,i)=><div className={'set '+(v?'completed':'')} key={i}><span>0{i+1}</span><strong>22.5</strong><strong>{i===0?10:8}</strong><button aria-label={'Toggle set '+(i+1)} aria-pressed={v} onClick={()=>{D(a=>a.map((b,j)=>i===j?!b:b));if(!v){S(60);E(Date.now()+60000)}}}>{v?<Check size={16}/>:<span>–</span>}</button></div>)}<div className="rest"><Ring value={seconds/60*100} label={Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}/><div><strong>Rest timer</strong><p>{seconds?'Recover. Then go again.':'Complete a set to start.'}</p></div><button className="outline compact" onClick={()=>{S(0);E(null)}}>Reset</button></div><div className="progress-track"><motion.i animate={{width:done.filter(Boolean).length/3*100+'%'}}/></div><small>Interactive illustration · sample workout, not your data</small></div>}
const modules=[['Train','Track sets, reps, weight and rest. Build a training routine that fits you.',Dumbbell],['Split Studio','Edit exercise selection, training days and workout rotation.',Layers],['REP Intelligence','Get local fitness guidance based on your goals and workout history.',Sparkles],['Body Lab','Log measurements and understand your baseline.',Scan],['Budget Fuel','Track calories, protein and everyday meals.',Utensils],['REP Evolution','Follow strength, body weight and recorded milestones.',TrendingUp],['Training Calendar','Plan training dates and reschedule missed sessions.',CalendarDays],['Time Crunch','Adjust sessions when time is limited.',Clock],['REP Creator','Share workout achievements with your community.',Share2]];
const splits={'Full Body':['Full Body A','Full Body B','Full Body C'],'Upper / Lower':['Upper','Lower','Upper','Lower'],'PPL':['Push','Pull','Legs'],'Arnold':['Chest & Back','Arms & Shoulders','Legs'],'Bro Split':['Chest','Back','Shoulders','Arms','Legs'],'Custom':['Your Day 1','Your Day 2','Your Day 3']};
function SplitPreview(){const [choice,C]=useState('Arnold');return <div className="panel split"><div className="row"><span className="mono lime">02 / SPLIT STUDIO</span><Layers size={20}/></div><h3><WebsiteText field="build_your_split">Build your split.</WebsiteText></h3><div className="chips">{Object.keys(splits).map(s=><button key={s} aria-pressed={s===choice} onClick={()=>C(s)}>{s}</button>)}</div><AnimatePresence mode="wait"><motion.div key={choice} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>{splits[choice].map((d,i)=><div className="timeline" key={i}><span>DAY 0{i+1}</span><b>{d}</b><div className="timeline-track"><i style={{width:(85-i%3*14)+'%'}}/></div></div>)}</motion.div></AnimatePresence><small>Example schedule · customize in the app</small></div>}
function Dashboard(){return <div className="panel dashboard"><div className="row"><span className="mono lime">03 / TODAY</span><Mark/></div><h3><WebsiteText field="own_your_day">Own your day.</WebsiteText></h3><div className="metric-grid">{[[Flame,'Calories','1,840','/ 2,600 kcal',71],[Utensils,'Protein','92','/ 120 g',77],[Zap,'Streak','7','days',null],[CalendarDays,'This week','4','sessions',null]].map(([Icon,label,n,unit,v])=><div className="metric" key={label}><span><Icon size={15}/>{label}</span><div className="row"><div><strong>{n}</strong><small>{unit}</small></div>{v!==null&&<Ring value={v} label={v+'%'}/>}</div></div>)}</div><div className="chart"><div className="row"><b>Activity / last 7 days</b><small>Example</small></div><div className="bars">{[34,69,47,83,29,94,66].map((h,i)=><div key={i}><div><motion.i initial={{height:0}} whileInView={{height:h+'%'}} viewport={{once:true}} transition={{duration:.8,delay:i*.06}}/></div><small>{'MTWTFSS'[i]}</small></div>)}</div></div><small>Illustrative dashboard · not live user statistics</small></div>}
function Orb(){return <div className="orb" aria-hidden="true"><div className="orb-core"/>{Array.from({length:7},(_,i)=><div className="orb-ring" key={i} style={{'--i':i}}/>)}<Sparkles size={42}/></div>}
const bundledApk = {
  kind: 'ready',
  url: (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/downloads/' + currentApk.file,
  version: currentApk.version+' · Build '+(currentApk.versionCode-10000),
  size: (currentApk.bytes/1048576).toFixed(1),
  date: currentApk.released,
  build: String(currentApk.versionCode-10000)
};
const signedPreview311={
  kind:'preview',url:(process.env.NEXT_PUBLIC_BASE_PATH || '')+'/downloads/REP-CULTURE-5.1.2-311.apk',
  version:'5.1.2 · Build 311 · Signed test preview',size:(24663657/1048576).toFixed(1),
  date:'2026-12-31',build:'311'
};
function DownloadPanel(){
  const [state,S]=useState(signedPreview311),[stable,setStable]=useState(bundledApk);
  useEffect(()=>{
    const c=new AbortController();
    readProduct('rep-web',c.signal).then(managed=>{
      if(c.signal.aborted || !managed?.release_url || !managed.release_version)return;
      const u=new URL(managed.release_url);
      const prefix='/'+REPO+'/releases/download/';
      if(u.origin!=='https://github.com'||!u.pathname.startsWith(prefix)||u.search||u.hash||u.username||u.password)return;
      const match=u.pathname.slice(prefix.length).match(/^v?\d+\.\d+\.\d+-(build|liquid-glass-preview-)(\d+)\/REP-CULTURE-\d+\.\d+\.\d+-(\d+)\.apk$/i);
      if(!match||match[2]!==match[3])return;
      const build=Number(match[2]);
      if(!Number.isSafeInteger(build)||build<1)return;
      const candidate={kind:match[1].toLowerCase()==='build'?'ready':'preview',url:u.href,version:managed.release_version,size:null,date:managed.updated_at,build:String(build)};
      if(candidate.kind==='ready'&&build>Number(bundledApk.build))setStable(candidate);
      if(build>Number(signedPreview311.build))S(candidate);
    }).catch(()=>{}); // Preserve the verified local preview when configuration is stale or offline.
    return ()=>c.abort();
  },[]);
  return <div className="panel download-card"><Mark/><div className="mono lime">OFFICIAL ANDROID DISTRIBUTION</div><h2>Make every rep <em>count.</em></h2><p><WebsiteText field="download_rep_culture_directly_from_our_o">Download REP CULTURE directly from our official website.</WebsiteText></p><a className="cta" href={state.url} download><Download size={19}/> Download REP CULTURE APK · Build {state.build}</a><small>{state.version}{state.size?' · '+state.size+' MiB':''}{state.date?' · '+new Date(state.date).toLocaleDateString('en-IN'):''}{state===signedPreview311&&<> · <a href={state.url+'.sha256'} download>SHA-256</a></>}</small>{state.kind==='preview'&&<p>Signed test preview for manual Android testing, not a stable release.</p>}<details><summary>How to install</summary><ol><li>Download the APK using the button above.</li><li>Open it on your Android device.</li><li>If prompted, temporarily allow installation from your browser, then turn that permission off after installation.</li><li>Choose Update without uninstalling when the downloaded build is newer than your installed build.</li></ol></details><small><ShieldCheck size={15}/> Back up local records before installing an update. Only install files from sources you trust.</small><PublicReleaseNotes build={state.build}/>{Number(stable.build)<Number(state.build)&&<div style={{marginTop:24,paddingTop:20,borderTop:"1px solid rgba(128,128,128,.35)"}}><strong>Previous download · Build {stable.build}</strong><p>For users who specifically need the previous release. Do not install over a newer build.</p><a className="outline" href={stable.url} download>Download Build {stable.build}</a></div>}</div>}
function FoldPlate(){const ref=useRef(null);const reduced=useReducedMotion();const {scrollYProgress}=useScroll({target:ref,offset:['start end','end start']});const scale=useTransform(scrollYProgress,[0,.42,.58,1],[.45,1,1,.45]);const rotate=useTransform(scrollYProgress,[0,.42,.58,1],[55,0,0,-55]);return <section className="fold wrap" ref={ref}><motion.div className="fold-plate" style={reduced?{}:{scale,rotateX:rotate}}><Mark/><span>TRAIN. TRACK. EVOLVE.</span></motion.div></section>}
function TimePlanner(){const [minutes,T]=useState(45);const count=minutes<=20?3:minutes<=40?4:minutes<=60?5:6;return <div className="panel planner"><div className="row"><span className="mono lime">TIME CRUNCH / INTERACTIVE</span><Clock size={21}/></div><h3><WebsiteText field="make_time_work_for_you">Make time work for you.</WebsiteText></h3><p><WebsiteText field="explore_a_simple_example_of_how_availabl">Explore a simple example of how available time can change session structure.</WebsiteText></p><div className="planner-number"><strong>{minutes}</strong><span>MINUTES AVAILABLE</span></div><input aria-label="Available training minutes" type="range" min="15" max="90" step="5" value={minutes} onChange={e=>T(Number(e.target.value))}/><div className="row mono"><span>15 MIN</span><span>90 MIN</span></div><div className="planner-result"><span>Illustrative exercise count</span><strong>{count}</strong><span>Example session type</span><strong>{minutes<=25?'Quick session':minutes<=50?'Focused':'Full session'}</strong></div><small>Illustration only. REP CULTURE builds your training plan in the app.</small></div>}
export default function Landing(){const [menu,M]=useState(false);return <><Intro/><header className="nav"><a className="brand" href="#top"><Mark/><span>REP CULTURE<span className="lime">.</span></span></a><nav className={menu?'links open':'links'} aria-label="Main navigation">{[['Product','features'],['Training','training'],['Progress','progress'],['Download','download']].map(([l,id])=><a key={id} href={'#'+id} onClick={()=>M(false)}>{l}</a>)}</nav><div className="nav-right"><span className="status"><i className="dot"/> ANDROID</span><a className="cta compact" href="#download">Get the app <ArrowUpRight size={15}/></a><button className="menu" aria-label="Toggle navigation" aria-expanded={menu} onClick={()=>M(!menu)}>{menu?<X/>:<Menu/>}</button></div></header><main id="top"><Stream/><section className="hero wrap"><Reveal><div className="mono lime"><i className="dot"/> THE NEXT GENERATION OF FITNESS / 001</div><h1>Built for the <em>next rep.</em></h1><p className="lead"><WebsiteText field="your_training_your_discipline_your_evolu">Your training. Your discipline. Your evolution. One fitness operating system, built around you.</WebsiteText></p><div className="actions"><a className="cta" href="#download"><Download size={18}/> Download for Android</a><a className="outline" href="#features">Explore the app <ArrowDown size={16}/></a></div><p className="micro"><WebsiteText field="offline_first_training_personalized_expe">OFFLINE-FIRST TRAINING · PERSONALIZED EXPERIENCE</WebsiteText></p></Reveal><Reveal className="hero-visual"><Tilt><Workout/></Tilt></Reveal></section><section className="statement wrap"><Reveal><span className="mono">01 / THE PHILOSOPHY</span><h2>Fitness is more than a <em>workout.</em></h2><p><WebsiteText field="it_s_the_choices_you_make_the_sessions_y">It's the choices you make, the sessions you show up for, and the progress you earn.</WebsiteText></p></Reveal></section><section className="wrap features" id="features"><Reveal><span className="mono lime">THE SYSTEM / 02</span><h2>Everything in <em>your corner.</em></h2></Reveal><div className="feature-grid">{modules.map(([title,desc,Icon],i)=><Reveal key={title}><article className="panel feature"><div className="row"><Icon size={27}/><span className="mono">0{i+1}</span></div><h3>{title}</h3><p>{desc}</p></article></Reveal>)}</div></section><section className="wrap pair" id="training"><Reveal><span className="mono lime">THE TRAINING ENGINE</span><h2>One system. <em>Every split.</em></h2><p className="lead"><WebsiteText field="from_your_first_workout_to_your_next_per">From your first workout to your next personal record, structure your sessions your way. Try the split selector.</WebsiteText></p></Reveal><Reveal><Tilt><SplitPreview/></Tilt></Reveal></section><FoldPlate/><section className="wrap pair" id="progress"><Reveal><Dashboard/></Reveal><Reveal><span className="mono lime">REP EVOLUTION</span><h2>Progress you can <em>actually see.</em></h2><p className="lead"><WebsiteText field="your_work_deserves_more_than_a_number_tr">Your work deserves more than a number. Track activity, nutrition, strength and the milestones that define your journey.</WebsiteText></p></Reveal></section><section className="wrap pair"><Reveal><span className="mono lime">REP INTELLIGENCE</span><h2>Your next move, <em>made clearer.</em></h2><p className="lead"><WebsiteText field="on_device_fitness_guidance_for_your_trai">On-device fitness guidance for your training, nutrition and recovery. Online AI features depend on app configuration and connectivity.</WebsiteText></p></Reveal><Reveal><div className="panel ai"><Orb/><div className="mono lime">REP INTELLIGENCE / 001</div><h3><WebsiteText field="private_on_device_guidance">Private on-device guidance.</WebsiteText></h3></div></Reveal></section><section className="wrap pair"><Reveal><span className="mono lime">TIME CRUNCH / 04</span><h2>Less time. <em>Still show up.</em></h2><p className="lead"><WebsiteText field="a_busy_day_does_not_have_to_mean_skippin">A busy day does not have to mean skipping training. Explore a shorter session with the interactive time meter.</WebsiteText></p></Reveal><Reveal><TimePlanner/></Reveal></section><section id="download" className="wrap"><Reveal><DownloadPanel/></Reveal></section></main><footer className="wrap footer"><div><a className="brand" href="#top"><Mark/> REP CULTURE.</a><p><WebsiteText field="more_than_a_workout">More than a workout.</WebsiteText></p></div><div><span className="mono lime">THE MIND BEHIND THE CULTURE</span><p><WebsiteText field="gaurav_dubey_founder_amp_developer">Gaurav Dubey · Founder &amp; Developer</WebsiteText></p>{INSTA&&/^https:\/\/www\.instagram\.com\/[A-Za-z0-9_.]+\/?$/.test(INSTA)&&<a href={INSTA} rel="noopener noreferrer" target="_blank"><Instagram size={16}/> Follow on Instagram <ArrowUpRight size={14}/></a>}</div><div><a href="#download">Download</a><a href="#features">Explore features</a><small>© 2026 REP CULTURE</small></div></footer></>}
