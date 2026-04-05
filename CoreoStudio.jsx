import { useState, useRef, useCallback, useEffect, useMemo, memo } from "react";

/* ══ THEMES / CONSTANTS ══════════════════════════════════════════════════ */
const THEMES = {
  crimson:  { label:"Cremisi",  emoji:"🔴", bg:"#fff0f2",  bg2:"#fff",    bg3:"#ffe0e4",  sidebar:"#fff",    border:"#fcc8cc", accent:"#d42038", accentL:"#ff6b7a", accentPale:"#ffeaec", accentText:"#7a0010", heading:"#2a0008", text:"#3a1018", muted:"#a06070", tagBg:"#ffe0e4", tagText:"#a02030" },
  violet:   { label:"Viola",    emoji:"💜", bg:"#f3f0ff",  bg2:"#fff",    bg3:"#ede8ff",  sidebar:"#fff",    border:"#d0c8f8", accent:"#6c3fe8", accentL:"#9b74ff", accentPale:"#ede8ff", accentText:"#3a1a8a", heading:"#1a0a40", text:"#2a1850", muted:"#7a68a8", tagBg:"#ede8ff", tagText:"#5030b0" },
  teal:     { label:"Oceano",   emoji:"🩵", bg:"#edfaf6",  bg2:"#fff",    bg3:"#d5f5ed",  sidebar:"#fff",    border:"#b0e8d8", accent:"#0d8c6a", accentL:"#2ac898", accentPale:"#d5f5ed", accentText:"#064a38", heading:"#012820", text:"#0a3028", muted:"#4a8a78", tagBg:"#d5f5ed", tagText:"#0a6050" },
  sunset:   { label:"Tramonto", emoji:"🌅", bg:"#fff7ed",  bg2:"#fff",    bg3:"#ffeedd",  sidebar:"#fff",    border:"#fcd8a8", accent:"#e8620a", accentL:"#ff9040", accentPale:"#fff0de", accentText:"#7a2c00", heading:"#2a1000", text:"#3a1a08", muted:"#a07040", tagBg:"#fff0de", tagText:"#a04000" },
  midnight: { label:"Notte",    emoji:"🌙", bg:"#0e1120",  bg2:"#161a2e", bg3:"#0a0d18",  sidebar:"#161a2e", border:"#2a3060", accent:"#5b8ef8", accentL:"#88aaff", accentPale:"#1a2448", accentText:"#a8c4ff", heading:"#e8eeff", text:"#c8d4f0", muted:"#6878a8", tagBg:"#1a2448", tagText:"#88aaff" },
  rose:     { label:"Rosa",     emoji:"🌸", bg:"#fff0f8",  bg2:"#fff",    bg3:"#ffe0f0",  sidebar:"#fff",    border:"#f8c0da", accent:"#d42080", accentL:"#f060a8", accentPale:"#ffe0f0", accentText:"#7a0040", heading:"#280018", text:"#380828", muted:"#a05878", tagBg:"#ffe8f4", tagText:"#a03068" },
  forest:   { label:"Foresta",  emoji:"🌿", bg:"#f0f8f0",  bg2:"#fff",    bg3:"#dff0df",  sidebar:"#fff",    border:"#b8ddb8", accent:"#2d7a3a", accentL:"#4caf58", accentPale:"#dff0df", accentText:"#1a4a22", heading:"#0a2810", text:"#1a3820", muted:"#5a8060", tagBg:"#dff0df", tagText:"#2a6030" },
  gold:     { label:"Oro",      emoji:"✨", bg:"#fdf8ee",  bg2:"#fff",    bg3:"#f8efd0",  sidebar:"#fff",    border:"#e8d080", accent:"#c8900a", accentL:"#f0b830", accentPale:"#fef4d8", accentText:"#6a4400", heading:"#2a1a00", text:"#3a2808", muted:"#907840", tagBg:"#f8efd0", tagText:"#8a5800" },
};
const FLOORS = [
  {id:"wood",   label:"Legno",    c:["#4a2010","#381606","#260e04"]},
  {id:"black",  label:"Nero",     c:["#1a1a1a","#111","#080808"]},
  {id:"blue",   label:"Blu",      c:["#0a1a3a","#061028","#030818"]},
  {id:"green",  label:"Verde",    c:["#0a2a18","#061a10","#030e08"]},
  {id:"maroon", label:"Bordeaux", c:["#2a0a12","#1a060a","#0e0306"]},
  {id:"gray",   label:"Grigio",   c:["#282828","#1e1e1e","#141414"]},
  {id:"red",    label:"Rosso",    c:["#2a0808","#1a0404","#0e0202"]},
  {id:"purple", label:"Viola",    c:["#1a0828","#100418","#08020e"]},
];
const PALETTES = [
  {id:"vivid",  label:"Vivace",   c:["#E24B4A","#e8620a","#0d8c6a","#185FA5","#7a2a8a","#d42080","#c8a020","#1D9E75","#378ADD","#533AB7"]},
  {id:"pastel", label:"Pastello", c:["#f48a88","#f8b060","#78c8a0","#88b8e8","#c8a0e8","#f0a0c8","#e8d060","#80d8c0","#a8c8f8","#c0a8f0"]},
  {id:"neon",   label:"Neon",     c:["#ff1a40","#ff7700","#00e878","#00b8ff","#c400ff","#ff00aa","#ffe000","#00ffcc","#0044ff","#aa00ff"]},
  {id:"earth",  label:"Terra",    c:["#8a3018","#a06020","#4a7830","#2a5870","#5a3870","#7a4038","#808028","#386858","#385880","#583858"]},
  {id:"jewel",  label:"Gioiello", c:["#e040b8","#40b8e0","#b8e040","#e09040","#4040e0","#e04040","#40e090","#9040e0","#40e0d0","#d0e040"]},
];
const BEATS  = [1,2,3,4,5,6,7,8];
const mkId   = () => Date.now() + Math.floor(Math.random()*9999);
const fmt    = s => { const m=Math.floor(s/60); return `${m}:${String(Math.floor(s%60)).padStart(2,"0")}.${Math.floor((s%1)*10)}`; };
const beatLbl= s => !s.beatStart?"":s.beatEnd&&s.beatEnd!==s.beatStart?`${s.beatStart}–${s.beatEnd}`:`${s.beatStart}`;

/* ── global persistent audio element (never recreated) ── */
const AUDIO_EL = typeof window !== "undefined" ? new Audio() : null;

const DEMO = [
  {id:1001,title:"Carmen — Suite",style:"Flamenco Contemporaneo",music:"Bizet · Carmen Suite No. 1",createdAt:"2024-11-12",
   outfitFemaleUrl:null,outfitFemaleNote:"",outfitMaleUrl:null,outfitMaleNote:"",
   audioFileName:null,audioObjectUrl:null,audioMarkers:[],
   dancers:[{id:1,name:"Elena",x:.18,y:.5,col:null},{id:2,name:"Marco",x:.5,y:.5,col:null},{id:3,name:"Sofia",x:.82,y:.5,col:null}],
   steps:[
     {id:1,name:"Entrada Drammatica",beatStart:1,beatEnd:2,formation:"Triangolo",description:"Elena avanza dal fondo. Marco e Sofia incorniciano il palco.",snapshot:[{id:1,x:.5,y:.78},{id:2,x:.2,y:.32},{id:3,x:.8,y:.32}]},
     {id:2,name:"Giro di Fuoco",beatStart:3,beatEnd:4,formation:"Spirale",description:"Pirouette en dehors. Elena al centro.",snapshot:[{id:1,x:.5,y:.44},{id:2,x:.28,y:.7},{id:3,x:.72,y:.7}]},
     {id:3,name:"Pas de Trois",beatStart:5,beatEnd:6,formation:"Diagonale",description:"Grand jeté sulla diagonale.",snapshot:[{id:1,x:.14,y:.24},{id:2,x:.5,y:.5},{id:3,x:.86,y:.76}]},
     {id:4,name:"Abbraccio Finale",beatStart:7,beatEnd:8,formation:"Centro",description:"Convergenza al centro.",snapshot:[{id:1,x:.5,y:.36},{id:2,x:.37,y:.62},{id:3,x:.63,y:.62}]},
   ]},
  {id:1002,title:"Lago dei Cigni",style:"Balletto Classico",music:"Tchaikovsky · Op. 20",createdAt:"2024-12-03",
   outfitFemaleUrl:null,outfitFemaleNote:"",outfitMaleUrl:null,outfitMaleNote:"",
   audioFileName:null,audioObjectUrl:null,audioMarkers:[],
   dancers:[{id:1,name:"Anna",x:.25,y:.5,col:null},{id:2,name:"Pietro",x:.5,y:.3,col:null},{id:3,name:"Giulia",x:.75,y:.5,col:null}],
   steps:[
     {id:1,name:"Arabesque Portée",beatStart:1,beatEnd:4,formation:"Triangolo",description:"Anna porta la gamba in arabesque.",snapshot:[{id:1,x:.25,y:.5},{id:2,x:.5,y:.3},{id:3,x:.75,y:.5}]},
     {id:2,name:"Pas de Deux",beatStart:5,beatEnd:8,formation:"Coppia",description:"Anna e Pietro eseguono pas de deux.",snapshot:[{id:1,x:.38,y:.45},{id:2,x:.55,y:.55},{id:3,x:.8,y:.6}]},
   ]},
];

/* ══ useWinSize ══════════════════════════════════════════════════════════ */
function useWinSize(){
  const [s,set]=useState([window.innerWidth,window.innerHeight]);
  useEffect(()=>{const h=()=>set([window.innerWidth,window.innerHeight]);window.addEventListener("resize",h);return()=>window.removeEventListener("resize",h);},[]);
  return s;
}

/* ══ ANIMATION ENGINE ════════════════════════════════════════════════════
   FIX: exposes BOTH stRef (physics positions) AND dRef (dancer metadata:
   color, name) so the Stage draw loop can look up colors/names without
   needing React state or re-running effects.
══════════════════════════════════════════════════════════════════════════ */
function useAnimEngine(dancers){
  const stRef = useRef([]);
  const dRef  = useRef(dancers);   // ← EXPOSED so Stage draw loop can read color/name
  const rafRef= useRef(null);
  const t0    = useRef(performance.now());
  const drag  = useRef(new Set());

  useEffect(()=>{ dRef.current = dancers; },[dancers]);

  useEffect(()=>{
    const ids=dancers.map(d=>d.id);
    stRef.current=stRef.current.filter(s=>ids.includes(s.id));
    dancers.forEach(d=>{
      if(!stRef.current.find(s=>s.id===d.id))
        stRef.current.push({id:d.id,vx:d.x,vy:d.y,tx:d.x,ty:d.y,phase:Math.random()*Math.PI*2});
    });
  },[dancers]);

  const setTarget    =useCallback((id,x,y)=>{const s=stRef.current.find(s=>s.id===id);if(s){s.tx=x;s.ty=y;}},[]);
  const setDragTarget=useCallback((id,x,y)=>{drag.current.add(id);setTarget(id,x,y);},[setTarget]);
  const endDrag      =useCallback(id=>drag.current.delete(id),[]);

  useEffect(()=>{
    const loop=()=>{
      const t=(performance.now()-t0.current)/1000;
      const OR=.013,OH=.20,SP=.055;
      stRef.current=stRef.current.map(s=>{
        const d=dRef.current.find(d=>d.id===s.id);if(!d)return s;
        const dr=drag.current.has(s.id);
        const ox=dr?0:OR*Math.sin(OH*2*Math.PI*t+s.phase);
        const oy=dr?0:OR*Math.cos(OH*2*Math.PI*t+s.phase*.7);
        const sp=dr?1:SP;
        return{...s,vx:s.vx+(s.tx+ox-s.vx)*sp,vy:s.vy+(s.ty+oy-s.vy)*sp};
      });
      rafRef.current=requestAnimationFrame(loop);
    };
    t0.current=performance.now();
    rafRef.current=requestAnimationFrame(loop);
    return()=>cancelAnimationFrame(rafRef.current);
  },[]);

  return{stRef,dRef,setTarget,setDragTarget,endDrag};
}

/* ══ STAGE ═══════════════════════════════════════════════════════════════
   Two canvases:
     bgRef  = floor (drawn once per floorId/size change)
     fgRef  = dancers (own rAF draw loop, reads engine.stRef + engine.dRef)
   selectedId is kept in a ref so the draw loop sees it without restarting.
══════════════════════════════════════════════════════════════════════════ */
const Stage = memo(function Stage({dancers,engine,selectedId,onSelect,width,floorId="wood",mirror=false}){
  const H      =Math.round(width*(340/580));
  const bgRef  =useRef(null);
  const fgRef  =useRef(null);
  const wrapRef=useRef(null);
  const dragId =useRef(null);
  const selRef =useRef(selectedId);
  const fl     =FLOORS.find(f=>f.id===floorId)||FLOORS[0];

  useEffect(()=>{ selRef.current=selectedId; },[selectedId]);

  /* static floor */
  useEffect(()=>{
    const cv=bgRef.current;if(!cv)return;
    cv.width=width;cv.height=H;
    const ctx=cv.getContext("2d"),W=width;
    const[c0,c1,c2]=fl.c;
    const gr=ctx.createLinearGradient(0,0,0,H);
    gr.addColorStop(0,c0);gr.addColorStop(.5,c1);gr.addColorStop(1,c2);
    ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
    for(let i=0;i<Math.ceil(H/22);i++){
      if(i%2){ctx.fillStyle="rgba(255,255,255,.03)";ctx.fillRect(0,i*22,W,22);}
      ctx.strokeStyle="rgba(0,0,0,.22)";ctx.lineWidth=.7;
      ctx.beginPath();ctx.moveTo(0,i*22+21.5);ctx.lineTo(W,i*22+21.5);ctx.stroke();
    }
    for(let i=0;i<14;i++){
      const gx=(i/13)*W+Math.sin(i*2.1)*9;
      ctx.strokeStyle="rgba(0,0,0,.06)";ctx.lineWidth=.5;
      ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx+Math.sin(i)*4,H);ctx.stroke();
    }
    const tg=ctx.createRadialGradient(W/2,0,0,W/2,0,W*.7);
    tg.addColorStop(0,"rgba(255,255,255,.14)");tg.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=tg;ctx.fillRect(0,0,W,H);
    const vg=ctx.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,H*.8);
    vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.55)");
    ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
    ctx.setLineDash([3,14]);ctx.strokeStyle="rgba(255,255,255,.12)";ctx.lineWidth=.5;
    ctx.beginPath();ctx.moveTo(W/2,H*.12);ctx.lineTo(W/2,H*.88);ctx.stroke();
    ctx.beginPath();ctx.moveTo(W*.12,H/2);ctx.lineTo(W*.88,H/2);ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,.18)";ctx.lineWidth=.8;
    ctx.beginPath();ctx.arc(W/2,H/2,8,0,Math.PI*2);ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle="rgba(255,255,255,.07)";ctx.font="bold 9px system-ui";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("FONDO",W/2,H*.08);ctx.fillText("PLATEA",W/2,H*.94);
    ctx.fillText("SX",W*.04,H/2);ctx.fillText("DX",W*.96,H/2);
  },[floorId,width,H]);

  /* fg dancer loop — reads engine.stRef and engine.dRef directly */
  useEffect(()=>{
    const fgCv=fgRef.current;if(!fgCv)return;
    if(fgCv.width!==width||fgCv.height!==H){fgCv.width=width;fgCv.height=H;}
    const ctx=fgCv.getContext("2d");
    let rafId;
    const draw=()=>{
      const W=width;
      ctx.clearRect(0,0,W,H);
      const vis=engine.stRef.current;   // physics positions
      const dList=engine.dRef.current;  // dancer color/name — FIX: was missing
      const xOf=s=>mirror?(1-s.vx)*W:s.vx*W;
      if(vis.length>1){
        ctx.setLineDash([4,10]);ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=.6;
        for(let i=0;i<vis.length-1;i++){
          ctx.beginPath();ctx.moveTo(xOf(vis[i]),vis[i].vy*H);ctx.lineTo(xOf(vis[i+1]),vis[i+1].vy*H);ctx.stroke();
        }
        ctx.setLineDash([]);
      }
      vis.forEach(s=>{
        const d=dList.find(d=>d.id===s.id);if(!d)return; // ← was crashing here before
        const ax=xOf(s),ay=s.vy*H,r=13;
        ctx.save();ctx.globalAlpha=.28;ctx.fillStyle="#000";
        ctx.beginPath();ctx.ellipse(ax,ay+16,13,4,0,0,Math.PI*2);ctx.fill();ctx.restore();
        const gg=ctx.createRadialGradient(ax,ay,0,ax,ay,r*1.6);
        gg.addColorStop(0,d.color+"55");gg.addColorStop(1,d.color+"00");
        ctx.fillStyle=gg;ctx.beginPath();ctx.arc(ax,ay,r*1.6,0,Math.PI*2);ctx.fill();
        ctx.shadowColor=d.color;ctx.shadowBlur=10;
        ctx.fillStyle=d.color;ctx.beginPath();ctx.arc(ax,ay,r,0,Math.PI*2);ctx.fill();
        ctx.shadowBlur=0;
        ctx.fillStyle="rgba(255,255,255,.20)";ctx.beginPath();ctx.ellipse(ax-3,ay-4,5,3.5,0,0,Math.PI*2);ctx.fill();
        if(selRef.current===d.id){
          ctx.strokeStyle=d.color;ctx.lineWidth=1.5;ctx.setLineDash([5,4]);
          ctx.beginPath();ctx.arc(ax,ay,22,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
        }
        ctx.fillStyle="#fff";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(d.name[0],ax,ay);
        ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.roundRect(ax-22,ay+18,44,14,7);ctx.fill();
        ctx.fillStyle="rgba(255,255,255,.92)";ctx.font="8.5px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(d.name,ax,ay+26);
      });
      rafId=requestAnimationFrame(draw);
    };
    rafId=requestAnimationFrame(draw);
    return()=>cancelAnimationFrame(rafId);
  },[engine,width,H,mirror]);

  const getPos=(cx,cy)=>{
    const r=wrapRef.current.getBoundingClientRect();
    let x=(cx-r.left)/width,y=(cy-r.top)/H;
    if(mirror)x=1-x;
    return{x:Math.max(.03,Math.min(.97,x)),y:Math.max(.05,Math.min(.95,y))};
  };
  const hitTest=(cx,cy)=>{
    const r=wrapRef.current.getBoundingClientRect();
    let px=(cx-r.left)/width,py=(cy-r.top)/H;
    if(mirror)px=1-px;
    for(const s of engine.stRef.current){
      const dvx=mirror?(1-s.vx):s.vx;
      if(Math.abs((dvx-px)*width)<20&&Math.abs((s.vy-py)*H)<20)return s.id;
    }
    return null;
  };
  const pDown=e=>{
    e.preventDefault();
    const cx=e.touches?e.touches[0].clientX:e.clientX;
    const cy=e.touches?e.touches[0].clientY:e.clientY;
    const id=hitTest(cx,cy);
    if(id!=null){dragId.current=id;onSelect(id);const{x,y}=getPos(cx,cy);engine.setDragTarget(id,x,y);}
  };
  const pMove=e=>{
    if(!dragId.current)return;
    const cx=e.touches?e.touches[0].clientX:e.clientX;
    const cy=e.touches?e.touches[0].clientY:e.clientY;
    const{x,y}=getPos(cx,cy);engine.setDragTarget(dragId.current,x,y);
  };
  const pUp=()=>{if(dragId.current){engine.endDrag(dragId.current);dragId.current=null;}};

  return(
    <div ref={wrapRef} style={{position:"relative",width,height:H,borderRadius:12,overflow:"hidden",userSelect:"none",touchAction:"none",cursor:"default"}}
      onMouseDown={pDown} onMouseMove={pMove} onMouseUp={pUp} onMouseLeave={pUp}
      onTouchStart={pDown} onTouchMove={pMove} onTouchEnd={pUp}>
      <canvas ref={bgRef} style={{position:"absolute",inset:0,display:"block"}}/>
      <canvas ref={fgRef} style={{position:"absolute",inset:0,display:"block"}}/>
    </div>
  );
});

/* ══ AUDIO PLAYER ════════════════════════════════════════════════════════ */
const AudioPlayer = memo(function AudioPlayer({audioObjectUrl,audioFileName,audioMarkers,steps,onUpdate,th}){
  const wvRef  =useRef(null);
  const tlRef  =useRef(null);
  const rafRef =useRef(null);
  const [playing,setPlaying]=useState(false);
  const [curT,  setCurT]   =useState(0);
  const [dur,   setDur]    =useState(0);
  const [ready, setReady]  =useState(false);
  const [markers,setMarkers]=useState(audioMarkers||[]);
  const [mMode, setMMode]  =useState("seconds");
  const [editId,setEditId] =useState(null);
  const [vol,   setVol]    =useState(1);
  const [spd,   setSpd]    =useState(1);

  useEffect(()=>setMarkers(audioMarkers||[]),[audioMarkers]);

  useEffect(()=>{
    const el=AUDIO_EL;if(!el)return;
    el.pause();setPlaying(false);setReady(false);setCurT(0);setDur(0);
    if(rafRef.current){cancelAnimationFrame(rafRef.current);rafRef.current=null;}
    if(audioObjectUrl){el.src=audioObjectUrl;el.load();}
    else{el.src="";}
  },[audioObjectUrl]);

  useEffect(()=>{
    const el=AUDIO_EL;if(!el)return;
    const onMeta=()=>{setDur(el.duration||0);setReady(true);};
    const onEnd =()=>{setPlaying(false);if(rafRef.current){cancelAnimationFrame(rafRef.current);rafRef.current=null;}};
    el.addEventListener("loadedmetadata",onMeta);
    el.addEventListener("ended",onEnd);
    return()=>{el.removeEventListener("loadedmetadata",onMeta);el.removeEventListener("ended",onEnd);};
  },[]);

  useEffect(()=>{
    if(!audioObjectUrl||!wvRef.current)return;
    const cv=wvRef.current;
    const W=cv.offsetWidth||300,Hh=56;
    cv.width=W*2;cv.height=Hh*2;
    const ctx=cv.getContext("2d");ctx.scale(2,2);
    ctx.fillStyle=th.bg3;ctx.fillRect(0,0,W,Hh);
    fetch(audioObjectUrl).then(r=>r.arrayBuffer()).then(buf=>{
      const ac=new(window.AudioContext||window.webkitAudioContext)();
      return ac.decodeAudioData(buf).then(d=>{ac.close();return d;});
    }).then(dec=>{
      const data=dec.getChannelData(0),step=Math.ceil(data.length/W);
      ctx.fillStyle=th.bg3;ctx.fillRect(0,0,W,Hh);
      ctx.strokeStyle=th.accent;ctx.lineWidth=1.2;ctx.beginPath();
      for(let i=0;i<W;i++){
        let mn=1,mx=-1;
        for(let j=0;j<step;j++){const v=data[i*step+j]||0;if(v<mn)mn=v;if(v>mx)mx=v;}
        ctx.moveTo(i,(1+mn)/2*Hh);ctx.lineTo(i,(1+mx)/2*Hh);
      }
      ctx.stroke();
    }).catch(()=>{});
  },[audioObjectUrl,th.bg3,th.accent]);

  const startRaf=useCallback(()=>{
    if(rafRef.current)cancelAnimationFrame(rafRef.current);
    const loop=()=>{if(AUDIO_EL)setCurT(AUDIO_EL.currentTime);rafRef.current=requestAnimationFrame(loop);};
    rafRef.current=requestAnimationFrame(loop);
  },[]);
  const stopRaf=useCallback(()=>{if(rafRef.current){cancelAnimationFrame(rafRef.current);rafRef.current=null;}},[]);
  useEffect(()=>()=>stopRaf(),[stopRaf]);

  const toggle=useCallback(()=>{
    const el=AUDIO_EL;if(!el||!audioObjectUrl)return;
    if(playing){el.pause();setPlaying(false);stopRaf();}
    else{el.play().then(()=>{setPlaying(true);startRaf();}).catch(e=>console.warn("play:",e));}
  },[playing,audioObjectUrl,startRaf,stopRaf]);

  const seek=useCallback(e=>{
    if(!AUDIO_EL||!tlRef.current)return;
    const r=tlRef.current.getBoundingClientRect();
    const p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
    AUDIO_EL.currentTime=p*(AUDIO_EL.duration||0);setCurT(AUDIO_EL.currentTime);
  },[]);
  const seekR=useCallback(d=>{if(AUDIO_EL)AUDIO_EL.currentTime=Math.max(0,Math.min(AUDIO_EL.duration||0,AUDIO_EL.currentTime+d));},[]);

  const syncM=useCallback(m=>{setMarkers(m);onUpdate({audioMarkers:m});},[onUpdate]);
  const addM=useCallback(()=>{
    if(!AUDIO_EL||!audioObjectUrl)return;
    const m={id:mkId(),time:AUDIO_EL.currentTime,label:"",stepId:null,type:mMode};
    syncM([...markers,m].sort((a,b)=>a.time-b.time));
  },[markers,mMode,audioObjectUrl,syncM]);
  const updM=useCallback((id,p)=>syncM(markers.map(m=>m.id===id?{...m,...p}:m)),[markers,syncM]);
  const delM=useCallback(id=>syncM(markers.filter(m=>m.id!==id)),[markers,syncM]);
  const jumpM=useCallback(id=>{const m=markers.find(m=>m.id===id);if(m&&AUDIO_EL){AUDIO_EL.currentTime=m.time;setCurT(m.time);}},[markers]);

  const loadFile=useCallback(e=>{
    const f=e.target.files[0];if(!f)return;
    if(audioObjectUrl?.startsWith("blob:"))URL.revokeObjectURL(audioObjectUrl);
    onUpdate({audioFileName:f.name,audioObjectUrl:URL.createObjectURL(f)});
    e.target.value="";
  },[audioObjectUrl,onUpdate]);

  const pct=dur>0?(curT/dur)*100:0;
  const iSt={width:"100%",background:th.bg,border:`1px solid ${th.border}`,borderRadius:6,padding:"7px 10px",color:th.text,fontSize:12,outline:"none",boxSizing:"border-box"};

  if(!audioObjectUrl) return(
    <div style={{padding:20,flex:1,display:"flex",alignItems:"center"}}>
      <label style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8,padding:"48px 20px",border:`2px dashed ${th.border}`,borderRadius:14,background:th.bg3,cursor:"pointer",color:th.muted,width:"100%"}}>
        <span style={{fontSize:40}}>🎵</span>
        <span style={{fontWeight:500,color:th.text,fontSize:13}}>Carica traccia audio</span>
        <span style={{fontSize:11}}>MP3 · WAV · OGG · AAC · FLAC</span>
        <input type="file" accept="audio/*" style={{display:"none"}} onChange={loadFile}/>
      </label>
    </div>
  );

  return(
    <div style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden"}}>
      <div style={{background:th.bg2,borderBottom:`1px solid ${th.border}`,padding:"14px 20px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
          <div style={{width:36,height:36,borderRadius:8,background:th.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>🎵</div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:13,fontWeight:500,color:th.heading,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{audioFileName||"Traccia audio"}</div>
            <div style={{fontSize:11,color:th.muted}}>{ready?fmt(dur):"caricamento…"} · {spd}x</div>
          </div>
          <label style={{padding:"5px 12px",borderRadius:7,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:11,cursor:"pointer",flexShrink:0}}>
            Cambia<input type="file" accept="audio/*" style={{display:"none"}} onChange={loadFile}/>
          </label>
        </div>
        <div style={{position:"relative",marginBottom:12,borderRadius:8,overflow:"hidden",height:56,background:th.bg3}}>
          <canvas ref={wvRef} style={{display:"block",width:"100%",height:"100%"}}/>
          <div ref={tlRef} onMouseDown={seek} style={{position:"absolute",inset:0,cursor:"pointer"}}>
            <div style={{position:"absolute",left:0,top:0,bottom:0,width:pct+"%",background:`${th.accent}38`,pointerEvents:"none"}}/>
            <div style={{position:"absolute",top:-3,bottom:-3,width:2,background:th.accent,borderRadius:2,left:pct+"%",transform:"translateX(-50%)",pointerEvents:"none"}}/>
            {markers.map(mk=>(
              <div key={mk.id} onClick={e=>{e.stopPropagation();jumpM(mk.id);}} title={mk.label||fmt(mk.time)}
                style={{position:"absolute",top:0,bottom:0,width:3,background:th.accentL,borderRadius:1.5,left:`${(mk.time/Math.max(dur,1))*100}%`,transform:"translateX(-50%)",cursor:"pointer",zIndex:2}}>
                <div style={{position:"absolute",bottom:"100%",left:"50%",transform:"translateX(-50%)",background:th.accent,color:"#fff",fontSize:8,padding:"1px 5px",borderRadius:4,whiteSpace:"nowrap",marginBottom:2,pointerEvents:"none"}}>
                  {mk.label||fmt(mk.time)}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
          <button onClick={()=>seekR(-5)} style={{width:34,height:34,borderRadius:"50%",border:`1px solid ${th.border}`,background:th.bg3,color:th.text,fontSize:12,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}>⏮</button>
          <button onClick={toggle} style={{width:40,height:40,borderRadius:"50%",border:"none",background:th.accent,color:"#fff",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}>{playing?"⏸":"▶"}</button>
          <button onClick={()=>seekR(5)}  style={{width:34,height:34,borderRadius:"50%",border:`1px solid ${th.border}`,background:th.bg3,color:th.text,fontSize:12,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}>⏭</button>
          <span style={{fontSize:13,color:th.text,fontVariantNumeric:"tabular-nums",marginLeft:4}}>{fmt(curT)}<span style={{color:th.muted}}> / </span>{fmt(dur)}</span>
          <div style={{display:"flex",alignItems:"center",gap:4,marginLeft:"auto",flexWrap:"wrap"}}>
            {[0.5,0.75,1,1.25,1.5].map(s=>(
              <button key={s} onClick={()=>{setSpd(s);if(AUDIO_EL)AUDIO_EL.playbackRate=s;}}
                style={{padding:"3px 7px",borderRadius:5,border:`1px solid ${spd===s?th.accent:th.border}`,background:spd===s?th.accentPale:"transparent",color:spd===s?th.accent:th.muted,fontSize:10,cursor:"pointer",fontWeight:spd===s?700:400}}>
                {s}x
              </button>
            ))}
            <span style={{fontSize:13,marginLeft:4}}>🔊</span>
            <input type="range" min="0" max="1" step=".01" value={vol}
              onChange={e=>{setVol(+e.target.value);if(AUDIO_EL)AUDIO_EL.volume=+e.target.value;}}
              style={{width:70,accentColor:th.accent}}/>
          </div>
        </div>
      </div>
      <div style={{padding:"10px 20px",background:th.bg2,borderBottom:`1px solid ${th.border}`,display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",flexShrink:0}}>
        <div style={{display:"flex",borderRadius:8,overflow:"hidden",border:`1px solid ${th.border}`}}>
          {["seconds","beats"].map(m=>(
            <button key={m} onClick={()=>setMMode(m)} style={{padding:"6px 14px",border:"none",background:mMode===m?th.accent:"transparent",color:mMode===m?"#fff":th.muted,fontSize:11,fontWeight:mMode===m?600:400,cursor:"pointer"}}>
              {m==="seconds"?"Secondi":"Battiti"}
            </button>
          ))}
        </div>
        <button onClick={addM} style={{padding:"7px 16px",borderRadius:8,border:"none",background:th.accent,color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer"}}>+ Marker ({fmt(curT)})</button>
      </div>
      <div style={{flex:1,overflowY:"auto",background:th.bg}}>
        <div style={{padding:"14px 20px 8px",fontSize:10,fontWeight:600,color:th.muted,letterSpacing:.8,textTransform:"uppercase"}}>Marker ({markers.length})</div>
        {markers.length===0&&<div style={{textAlign:"center",padding:"24px 20px",color:th.muted,fontSize:12,fontStyle:"italic"}}>Nessun marker — premi "+ Marker" durante la riproduzione.</div>}
        <div style={{padding:"0 20px 20px",display:"flex",flexDirection:"column",gap:6}}>
          {markers.map(mk=>{
            const linked=steps.find(s=>s.id===mk.stepId);const isE=editId===mk.id;
            return(
              <div key={mk.id} style={{borderRadius:10,border:`1px solid ${isE?th.accent:th.border}`,background:isE?th.accentPale:th.bg3,overflow:"hidden"}}>
                <div style={{display:"flex",alignItems:"center",gap:8,padding:"9px 12px"}}>
                  <button onClick={()=>jumpM(mk.id)} style={{width:28,height:28,borderRadius:6,background:th.accent,border:"none",color:"#fff",fontSize:11,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}>▶</button>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:12,fontWeight:600,color:th.heading}}>{mk.label||"(senza nome)"}</div>
                    <div style={{fontSize:10,color:th.muted}}>{fmt(mk.time)}{linked?` · ${linked.name}`:""}</div>
                  </div>
                  <button onClick={()=>setEditId(isE?null:mk.id)} style={{padding:"3px 10px",borderRadius:6,border:`1px solid ${th.border}`,background:"transparent",color:th.accent,fontSize:11,cursor:"pointer"}}>{isE?"Chiudi":"✏"}</button>
                  <button onClick={()=>delM(mk.id)} style={{background:"none",border:"none",color:th.muted,cursor:"pointer",fontSize:15,padding:"0 4px",lineHeight:1}}>×</button>
                </div>
                {isE&&(
                  <div style={{padding:"0 12px 12px",borderTop:`1px solid ${th.border}`,paddingTop:10,display:"flex",flexDirection:"column",gap:8}}>
                    <div>
                      <div style={{fontSize:10,color:th.muted,marginBottom:4}}>Etichetta</div>
                      <input value={mk.label} onChange={e=>updM(mk.id,{label:e.target.value})} placeholder="es. Ritornello…" style={iSt}/>
                    </div>
                    <div>
                      <div style={{fontSize:10,color:th.muted,marginBottom:4}}>Formazione</div>
                      <select value={mk.stepId||""} onChange={e=>updM(mk.id,{stepId:e.target.value?parseInt(e.target.value):null})} style={{...iSt,cursor:"pointer"}}>
                        <option value="">— Nessuna —</option>
                        {steps.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

/* ══ OUTFIT ══════════════════════════════════════════════════════════════ */
const OutfitSlot = memo(function OutfitSlot({gender,url,note,onUpdate,th}){
  const icon=gender==="female"?"👗":"👔";
  const lab =gender==="female"?"Femminile":"Maschile";
  const load=useCallback(e=>{
    const f=e.target.files[0];if(!f)return;
    onUpdate(gender==="female"?{outfitFemaleUrl:URL.createObjectURL(f)}:{outfitMaleUrl:URL.createObjectURL(f)});
    e.target.value="";
  },[gender,onUpdate]);
  const noteChange=useCallback(e=>{
    onUpdate(gender==="female"?{outfitFemaleNote:e.target.value}:{outfitMaleNote:e.target.value});
  },[gender,onUpdate]);
  return(
    <div style={{flex:1,minWidth:220}}>
      <div style={{fontSize:13,fontWeight:600,color:th.heading,marginBottom:8}}>{icon} {lab}</div>
      {!url?(
        <label style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8,padding:"32px 16px",border:`2px dashed ${th.border}`,borderRadius:12,background:th.bg3,cursor:"pointer",color:th.muted}}>
          <span style={{fontSize:36}}>{icon}</span>
          <span style={{fontWeight:500,color:th.text,fontSize:13}}>Carica foto</span>
          <span style={{fontSize:11}}>JPG · PNG · WEBP</span>
          <input type="file" accept="image/*" style={{display:"none"}} onChange={load}/>
        </label>
      ):(
        <div style={{borderRadius:12,overflow:"hidden",border:`1px solid ${th.border}`}}>
          <div style={{position:"relative",background:"#111",minHeight:180,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <img src={url} alt="" style={{maxWidth:"100%",maxHeight:280,objectFit:"contain"}}/>
            <label style={{position:"absolute",bottom:8,right:8,padding:"4px 10px",borderRadius:7,background:"rgba(0,0,0,.55)",color:"#fff",fontSize:11,cursor:"pointer"}}>
              Cambia<input type="file" accept="image/*" style={{display:"none"}} onChange={load}/>
            </label>
          </div>
          <div style={{padding:"10px 12px"}}>
            <textarea defaultValue={note} onChange={noteChange} placeholder="Note…" rows={3}
              style={{width:"100%",background:th.bg,border:`1px solid ${th.border}`,borderRadius:7,padding:"8px 10px",color:th.text,fontSize:12,resize:"vertical",outline:"none",boxSizing:"border-box",fontFamily:"system-ui"}}/>
          </div>
        </div>
      )}
    </div>
  );
});
const OutfitPanel = memo(function OutfitPanel({choreo,onUpdate,th}){
  return(
    <div style={{padding:20,display:"flex",gap:16,flexWrap:"wrap"}}>
      <OutfitSlot gender="female" url={choreo.outfitFemaleUrl} note={choreo.outfitFemaleNote} onUpdate={onUpdate} th={th}/>
      <OutfitSlot gender="male"   url={choreo.outfitMaleUrl}   note={choreo.outfitMaleNote}   onUpdate={onUpdate} th={th}/>
    </div>
  );
});

/* ══ STATS ════════════════════════════════════════════════════════════════ */
const StatsPanel = memo(function StatsPanel({choreo,th}){
  const beats=choreo.steps.reduce((a,s)=>a+((s.beatEnd||s.beatStart||1)-(s.beatStart||1)+1),0);
  const forms=[...new Set(choreo.steps.filter(s=>s.formation).map(s=>s.formation))];
  const S=({label,value,emoji})=>(
    <div style={{background:th.bg3,borderRadius:10,padding:"12px 14px",border:`1px solid ${th.border}`,display:"flex",alignItems:"center",gap:10}}>
      <span style={{fontSize:22}}>{emoji}</span>
      <div><div style={{fontSize:20,fontWeight:700,color:th.heading,lineHeight:1}}>{value}</div><div style={{fontSize:10,color:th.muted,marginTop:2}}>{label}</div></div>
    </div>
  );
  return(
    <div style={{flex:1,overflowY:"auto",padding:20,background:th.bg}}>
      <div style={{fontSize:13,fontWeight:600,color:th.heading,marginBottom:14}}>Statistiche</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:10,marginBottom:20}}>
        <S emoji="👤" label="Ballerini"   value={choreo.dancers.length}/>
        <S emoji="🎭" label="Passi"       value={choreo.steps.length}/>
        <S emoji="♩"  label="Battute"    value={beats}/>
        <S emoji="⬡"  label="Formazioni" value={forms.length}/>
        <S emoji="🎙" label="Marker"      value={(choreo.audioMarkers||[]).length}/>
        <S emoji="👗" label="Outfit"      value={`${(choreo.outfitFemaleUrl?1:0)+(choreo.outfitMaleUrl?1:0)}/2`}/>
      </div>
      {forms.length>0&&(
        <div style={{marginBottom:16}}>
          <div style={{fontSize:11,fontWeight:600,color:th.muted,letterSpacing:.7,textTransform:"uppercase",marginBottom:8}}>Formazioni</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
            {forms.map(f=><span key={f} style={{padding:"4px 12px",borderRadius:20,background:th.accentPale,border:`1px solid ${th.border}`,color:th.accentText,fontSize:12,fontWeight:500}}>⬡ {f}</span>)}
          </div>
        </div>
      )}
      {choreo.steps.length>0&&(
        <div>
          <div style={{fontSize:11,fontWeight:600,color:th.muted,letterSpacing:.7,textTransform:"uppercase",marginBottom:8}}>Sequenza</div>
          <div style={{display:"flex",flexDirection:"column",gap:4}}>
            {choreo.steps.map((s,i)=>(
              <div key={s.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 12px",borderRadius:8,background:th.bg3,border:`1px solid ${th.border}`}}>
                <div style={{width:22,height:22,borderRadius:"50%",background:th.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:"#fff",flexShrink:0}}>{i+1}</div>
                <div style={{flex:1,minWidth:0}}><div style={{fontSize:12,fontWeight:500,color:th.heading}}>{s.name}</div>{s.formation&&<div style={{fontSize:10,color:th.muted}}>{s.formation}</div>}</div>
                {s.beatStart&&<span style={{fontSize:10,color:th.accent,fontWeight:600,flexShrink:0}}>♩{beatLbl(s)}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

/* ══ STEP EDITOR ══════════════════════════════════════════════════════════ */
const StepEditor = memo(function StepEditor({step,onSave,onCancel,th}){
  const [f,setF]=useState({...step});
  const iS={width:"100%",background:th.bg,border:`1px solid ${th.border}`,borderRadius:7,padding:"7px 10px",color:th.text,fontSize:12,outline:"none",boxSizing:"border-box",marginBottom:7};
  return(
    <div style={{padding:"10px 12px",background:th.accentPale,border:`1px solid ${th.accent}66`,borderRadius:10,marginBottom:6}}>
      <input value={f.name} onChange={e=>setF(p=>({...p,name:e.target.value}))} placeholder="Nome *" style={iS}/>
      <div style={{display:"flex",gap:8,marginBottom:7,alignItems:"center"}}>
        <span style={{fontSize:11,color:th.muted,flexShrink:0}}>Battute</span>
        <select value={f.beatStart||1} onChange={e=>setF(p=>({...p,beatStart:+e.target.value}))} style={{background:th.bg,border:`1px solid ${th.border}`,borderRadius:6,padding:"5px 7px",color:th.text,fontSize:11,outline:"none",cursor:"pointer"}}>
          {BEATS.map(b=><option key={b} value={b}>{b}</option>)}
        </select>
        <span style={{color:th.muted}}>–</span>
        <select value={f.beatEnd||1} onChange={e=>setF(p=>({...p,beatEnd:+e.target.value}))} style={{background:th.bg,border:`1px solid ${th.border}`,borderRadius:6,padding:"5px 7px",color:th.text,fontSize:11,outline:"none",cursor:"pointer"}}>
          {BEATS.map(b=><option key={b} value={b}>{b}</option>)}
        </select>
      </div>
      <input value={f.formation||""} onChange={e=>setF(p=>({...p,formation:e.target.value}))} placeholder="Formazione" style={iS}/>
      <textarea value={f.description||""} onChange={e=>setF(p=>({...p,description:e.target.value}))} placeholder="Descrizione" rows={2} style={{...iS,resize:"vertical",fontFamily:"system-ui",marginBottom:8}}/>
      <div style={{display:"flex",gap:6}}>
        <button onClick={()=>onSave(f)} style={{padding:"6px 16px",borderRadius:7,border:"none",background:th.accent,color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer"}}>Salva</button>
        <button onClick={onCancel} style={{padding:"6px 12px",borderRadius:7,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:12,cursor:"pointer"}}>Annulla</button>
      </div>
    </div>
  );
});

/* ══ SETTINGS ════════════════════════════════════════════════════════════ */
const Sect=({label,children})=><div style={{marginBottom:22}}><div style={{fontSize:10,fontWeight:600,letterSpacing:.8,textTransform:"uppercase",opacity:.6,marginBottom:10}}>{label}</div>{children}</div>;
const SBtn=({active,onClick,th,children})=>(
  <button onClick={onClick} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,padding:"10px 6px",borderRadius:10,cursor:"pointer",border:`2px solid ${active?th.accent:th.border}`,background:active?th.accentPale:th.bg3,flex:"0 0 auto"}}>
    {children}
  </button>
);
const SettingsModal = memo(function SettingsModal({th,themeId,setThemeId,floorId,setFloorId,palId,setPalId,onClose}){
  return(
    <div style={{position:"fixed",inset:0,zIndex:200,background:"rgba(0,0,0,.5)",display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:th.bg2,borderRadius:16,padding:24,border:`1px solid ${th.border}`,width:"100%",maxWidth:520,maxHeight:"85vh",overflowY:"auto",boxShadow:"0 20px 60px rgba(0,0,0,.3)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
          <span style={{fontSize:16,fontWeight:700,color:th.heading}}>⚙ Impostazioni</span>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,color:th.muted,cursor:"pointer"}}>×</button>
        </div>
        <Sect label="Tema">
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            {Object.entries(THEMES).map(([id,t])=>(
              <SBtn key={id} active={themeId===id} onClick={()=>setThemeId(id)} th={th}>
                <span style={{fontSize:22}}>{t.emoji}</span><span style={{fontSize:10,fontWeight:600}}>{t.label}</span>
              </SBtn>
            ))}
          </div>
        </Sect>
        <Sect label="Colore Palco">
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {FLOORS.map(f=>(
              <SBtn key={f.id} active={floorId===f.id} onClick={()=>setFloorId(f.id)} th={th}>
                <div style={{width:36,height:24,borderRadius:6,background:`linear-gradient(to bottom,${f.c[0]},${f.c[2]})`,border:"1px solid rgba(0,0,0,.2)"}}/>
                <span style={{fontSize:10,fontWeight:600}}>{f.label}</span>
              </SBtn>
            ))}
          </div>
        </Sect>
        <Sect label="Colori Ballerini">
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {PALETTES.map(p=>(
              <SBtn key={p.id} active={palId===p.id} onClick={()=>setPalId(p.id)} th={th}>
                <div style={{display:"flex",gap:2}}>{p.c.slice(0,5).map((c,i)=><div key={i} style={{width:13,height:13,borderRadius:"50%",background:c}}/>)}</div>
                <span style={{fontSize:10,fontWeight:600}}>{p.label}</span>
              </SBtn>
            ))}
          </div>
        </Sect>
      </div>
    </div>
  );
});

/* ══ COLOR PICKER ════════════════════════════════════════════════════════ */
const ColorPicker = memo(function ColorPicker({dancer,palColor,th,onSet,onClose}){
  const COLS=["#E24B4A","#e8620a","#0d8c6a","#185FA5","#7a2a8a","#d42080","#c8a020","#1D9E75","#533AB7","#f48a88","#78c8a0","#88b8e8","#ff1a40","#00e878","#00b8ff","#c400ff","#ff00aa","#ffe000","#808080","#2a2a2a"];
  return(
    <div style={{position:"fixed",inset:0,zIndex:300,background:"rgba(0,0,0,.4)",display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:th.bg2,borderRadius:14,padding:20,border:`1px solid ${th.border}`,width:280,boxShadow:"0 16px 48px rgba(0,0,0,.3)"}}>
        <div style={{fontSize:14,fontWeight:600,color:th.heading,marginBottom:14}}>🎨 {dancer.name}</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:12}}>
          {COLS.map(c=><button key={c} onClick={()=>onSet(dancer.id,c)} style={{width:30,height:30,borderRadius:"50%",background:c,border:`3px solid ${dancer.col===c?"#fff":"transparent"}`,cursor:"pointer"}}/>)}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <input type="color" value={dancer.col||palColor} onChange={e=>onSet(dancer.id,e.target.value)} style={{width:40,height:34,borderRadius:8,border:`1px solid ${th.border}`,cursor:"pointer",padding:2}}/>
          <span style={{fontSize:11,color:th.muted,flex:1}}>Colore libero</span>
          {dancer.col&&<button onClick={()=>onSet(dancer.id,null)} style={{padding:"4px 10px",borderRadius:6,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:11,cursor:"pointer"}}>Reset</button>}
        </div>
      </div>
    </div>
  );
});

/* ══ PRESENTATION MODE ═══════════════════════════════════════════════════
   Full-screen slideshow — restored from previous version.
   Uses its own local animation engine so it doesn't interfere with editor.
══════════════════════════════════════════════════════════════════════════ */
const PresentationMode = memo(function PresentationMode({choreo,dancers,floorId,th,onClose}){
  const [W]=useWinSize();
  const [idx,setIdx]=useState(0);
  const engine=useAnimEngine(dancers);
  const step=choreo.steps[idx]||null;
  const sw=Math.min(W*.74,720);

  useEffect(()=>{
    if(step?.snapshot)step.snapshot.forEach(s=>engine.setTarget(s.id,s.x,s.y));
  },[idx,step,engine]);

  return(
    <div style={{position:"fixed",inset:0,zIndex:500,background:"#070810",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16}}>
      <button onClick={onClose} style={{position:"absolute",top:16,right:20,background:"rgba(255,255,255,.1)",border:"none",color:"#fff",borderRadius:8,padding:"6px 14px",fontSize:12,cursor:"pointer"}}>✕ Esci</button>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:10,letterSpacing:2,color:"rgba(255,255,255,.4)",textTransform:"uppercase",marginBottom:6}}>{choreo.title}{choreo.style?` · ${choreo.style}`:""}</div>
        {step&&<div style={{fontSize:24,fontWeight:700,color:"#fff"}}>{step.name}</div>}
        {step?.formation&&<div style={{fontSize:13,color:"rgba(255,255,255,.5)",marginTop:3}}>{step.formation}</div>}
      </div>
      <div style={{borderRadius:16,overflow:"hidden",boxShadow:"0 0 0 1px rgba(255,255,255,.06),0 20px 60px rgba(0,0,0,.8)"}}>
        <Stage dancers={dancers} engine={engine} selectedId={null} onSelect={()=>{}} width={sw} floorId={floorId}/>
      </div>
      {step?.description&&<div style={{maxWidth:sw,textAlign:"center",fontSize:14,color:"rgba(255,255,255,.6)",lineHeight:1.7,padding:"0 20px"}}>{step.description}</div>}
      <div style={{display:"flex",alignItems:"center",gap:16}}>
        <button onClick={()=>setIdx(i=>Math.max(0,i-1))} disabled={idx===0}
          style={{width:44,height:44,borderRadius:"50%",border:"1px solid rgba(255,255,255,.15)",background:"rgba(255,255,255,.06)",color:idx===0?"rgba(255,255,255,.2)":"#fff",fontSize:20,cursor:idx===0?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>‹</button>
        <div style={{display:"flex",gap:6}}>
          {choreo.steps.map((_,i)=>(
            <button key={i} onClick={()=>setIdx(i)}
              style={{width:8,height:8,borderRadius:"50%",border:"none",background:i===idx?"#fff":"rgba(255,255,255,.25)",cursor:"pointer",padding:0,transition:"background .2s"}}/>
          ))}
        </div>
        <button onClick={()=>setIdx(i=>Math.min(choreo.steps.length-1,i+1))} disabled={idx===choreo.steps.length-1}
          style={{width:44,height:44,borderRadius:"50%",border:"1px solid rgba(255,255,255,.15)",background:"rgba(255,255,255,.06)",color:idx===choreo.steps.length-1?"rgba(255,255,255,.2)":"#fff",fontSize:20,cursor:idx===choreo.steps.length-1?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>›</button>
      </div>
      <div style={{fontSize:11,color:"rgba(255,255,255,.25)"}}>Passo {idx+1} di {choreo.steps.length}</div>
    </div>
  );
});

/* ══ EXPORT / IMPORT ═════════════════════════════════════════════════════ */
const ExportModal = memo(function ExportModal({choreo,th,onClose}){
  const dl=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;a.click();URL.revokeObjectURL(u);};
  const safe=choreo.title.replace(/\s+/g,"-");
  const expJSON=()=>dl(new Blob([JSON.stringify({...choreo,audioObjectUrl:null,outfitFemaleUrl:null,outfitMaleUrl:null},null,2)],{type:"application/json"}),`${safe}.json`);
  const expTXT=()=>{let t=`COREOGRAFIA: ${choreo.title}\nStile: ${choreo.style||"—"}\nMusica: ${choreo.music||"—"}\n\nBALLERINI:\n`;choreo.dancers.forEach(d=>{t+=`  • ${d.name}\n`;});t+=`\nPASSI:\n`;choreo.steps.forEach((s,i)=>{t+=`\n${i+1}. ${s.name}${s.beatStart?` [Battute ${beatLbl(s)}]`:""}${s.formation?` — ${s.formation}`:""}\n`;if(s.description)t+=`   ${s.description}\n`;});dl(new Blob([t],{type:"text/plain"}),`${safe}.txt`);};
  const expCSV=()=>{let c="Passo,Battute,Formazione,Descrizione\n";choreo.steps.forEach(s=>{c+=`"${s.name}","${beatLbl(s)}","${s.formation||""}","${(s.description||"").replace(/"/g,"'")}"\n`;});dl(new Blob([c],{type:"text/csv"}),`${safe}.csv`);};
  const Btn=({icon,label,sub,onClick})=>(
    <button onClick={onClick} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 16px",borderRadius:12,border:`1px solid ${th.border}`,background:th.bg3,cursor:"pointer",textAlign:"left",width:"100%"}}
      onMouseEnter={e=>e.currentTarget.style.borderColor=th.accent} onMouseLeave={e=>e.currentTarget.style.borderColor=th.border}>
      <span style={{fontSize:28,flexShrink:0}}>{icon}</span>
      <div><div style={{fontSize:13,fontWeight:600,color:th.heading}}>{label}</div><div style={{fontSize:11,color:th.muted,marginTop:2}}>{sub}</div></div>
    </button>
  );
  return(
    <div style={{position:"fixed",inset:0,zIndex:200,background:"rgba(0,0,0,.5)",display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:th.bg2,borderRadius:16,padding:24,border:`1px solid ${th.border}`,width:"100%",maxWidth:400,boxShadow:"0 20px 60px rgba(0,0,0,.3)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
          <span style={{fontSize:16,fontWeight:700,color:th.heading}}>📤 Esporta</span>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,color:th.muted,cursor:"pointer"}}>×</button>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <Btn icon="📄" label="Testo (.txt)"  sub="Schema leggibile" onClick={expTXT}/>
          <Btn icon="📊" label="CSV (.csv)"    sub="Excel / Google Sheets" onClick={expCSV}/>
          <Btn icon="📦" label="JSON (.json)"  sub="Dati completi CoreoStudio" onClick={expJSON}/>
        </div>
      </div>
    </div>
  );
});

const ImportModal = memo(function ImportModal({th,onImport,onClose}){
  const [err,setErr]=useState("");const [info,setInfo]=useState("");const [dragging,setDragging]=useState(false);const [prev,setPrev]=useState(null);
  const blank=(t={})=>({id:mkId(),title:"Importata",style:"",music:"",createdAt:new Date().toISOString().slice(0,10),dancers:[],steps:[],audioMarkers:[],outfitFemaleUrl:null,outfitFemaleNote:"",outfitMaleUrl:null,outfitMaleNote:"",audioFileName:null,audioObjectUrl:null,...t});
  const pJSON=txt=>{const d=JSON.parse(txt);if(!d.title)throw new Error("'title' mancante");return blank({...d,id:mkId(),audioObjectUrl:null,outfitFemaleUrl:null,outfitMaleUrl:null,dancers:(d.dancers||[]).map(x=>({...x,col:x.col||null})),steps:d.steps||[],audioMarkers:d.audioMarkers||[]});};
  const pTXT=txt=>{const lines=txt.split("\n");const get=p=>{const l=lines.find(l=>l.startsWith(p));return l?l.slice(p.length).trim():"";};const title=get("COREOGRAFIA: ")||"Importata";const style=get("Stile: ");const music=get("Musica: ");const dancers=[];let inD=false;for(const l of lines){if(/BALLERINI/i.test(l)){inD=true;continue;}if(inD){const m=l.match(/^\s*[•\-]\s*(.+)/);if(m)dancers.push({id:mkId(),name:m[1].trim(),x:.5,y:.5,col:null});else if(/^[A-Z]/.test(l.trim()))inD=false;}}const steps=[];for(let i=0;i<lines.length;i++){const m=lines[i].match(/^(\d+)\.\s+(.+)/);if(!m)continue;const raw=m[2];const bm=raw.match(/\[Battute\s+(\d+)[–\-]?(\d+)?\]/);const fm=raw.match(/—\s*([^\[]+)/);const name=raw.replace(/\[.*?\]/g,"").replace(/—.*/,"").trim();let desc="";if(lines[i+1]?.match(/^\s{2,}/))desc=lines[i+1].trim();steps.push({id:mkId(),name,beatStart:bm?+bm[1]:null,beatEnd:bm?+(bm[2]||bm[1]):null,formation:fm?fm[1].trim():"",description:desc,snapshot:[]});}return blank({title,style,music,dancers,steps});};
  const pCSV=txt=>{const rows=txt.split("\n").filter(Boolean);const hdr=rows[0].toLowerCase();const start=/passo|step|nome/i.test(hdr)?1:0;const steps=rows.slice(start).map(row=>{const fields=[];let cur="",inQ=false;for(const ch of row){if(ch==='"'){inQ=!inQ;}else if(ch===","&&!inQ){fields.push(cur.trim());cur="";}else cur+=ch;}fields.push(cur.trim());const[name="",beats="",formation="",description=""]=fields;const bm=beats.match(/(\d+)[–\-]?(\d+)?/);return{id:mkId(),name:name||"Passo",beatStart:bm?+bm[1]:null,beatEnd:bm?+(bm[2]||bm[1]):null,formation,description,snapshot:[]};}).filter(s=>s.name&&s.name!=="Passo");return blank({title:"Da CSV",steps});};
  const process=(txt,fn="")=>{setErr("");setInfo("");setPrev(null);try{const ext=(fn.split(".").pop()||"").toLowerCase();const tr=txt.trim();let c;if(ext==="json"||tr.startsWith("{"))c=pJSON(txt);else if(ext==="csv")c=pCSV(txt);else if(tr.includes(",")&&!tr.includes("COREOGRAFIA"))c=pCSV(txt);else c=pTXT(txt);setPrev(c);setInfo(`"${c.title}" · ${c.dancers.length} ballerini · ${c.steps.length} passi`);}catch(ex){setErr("Impossibile leggere: "+ex.message);}};
  const readFile=f=>{const r=new FileReader();r.onload=e=>process(e.target.result,f.name);r.readAsText(f);};
  return(
    <div style={{position:"fixed",inset:0,zIndex:200,background:"rgba(0,0,0,.55)",display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} onPaste={e=>process(e.clipboardData.getData("text"),"paste.txt")} tabIndex={0}
        style={{background:th.bg2,borderRadius:16,padding:24,border:`1px solid ${th.border}`,width:"100%",maxWidth:480,boxShadow:"0 20px 60px rgba(0,0,0,.3)",outline:"none"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
          <span style={{fontSize:16,fontWeight:700,color:th.heading}}>📥 Importa</span>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,color:th.muted,cursor:"pointer"}}>×</button>
        </div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
          {[["📦","JSON","CoreoStudio"],["📊","CSV","Excel/Sheets"],["📄","TXT","Schema testuale"]].map(([e,l,s])=>(
            <div key={l} style={{flex:"1 1 100px",padding:"10px",borderRadius:10,background:th.bg3,border:`1px solid ${th.border}`,textAlign:"center"}}>
              <div style={{fontSize:20,marginBottom:3}}>{e}</div>
              <div style={{fontSize:12,fontWeight:700,color:th.heading}}>{l}</div>
              <div style={{fontSize:10,color:th.muted,marginTop:2}}>{s}</div>
            </div>
          ))}
        </div>
        <label onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)}
          onDrop={e=>{e.preventDefault();setDragging(false);const f=e.dataTransfer.files[0];if(f)readFile(f);}}
          style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8,padding:"28px 20px",border:`2px dashed ${dragging?th.accent:th.border}`,borderRadius:12,background:dragging?th.accentPale:th.bg3,cursor:"pointer",color:th.muted,marginBottom:12}}>
          <span style={{fontSize:36}}>{dragging?"📂":"📁"}</span>
          <span style={{fontWeight:600,color:th.text,fontSize:13}}>Trascina qui il file</span>
          <span style={{fontSize:11}}>oppure clicca · JSON, CSV, TXT</span>
          <input type="file" accept=".json,.csv,.txt" style={{display:"none"}} onChange={e=>{const f=e.target.files[0];if(f)readFile(f);e.target.value="";}}/>
        </label>
        <div style={{textAlign:"center",fontSize:11,color:th.muted,marginBottom:14}}>💡 Puoi anche <strong>incollare</strong> il testo (Ctrl+V)</div>
        {err&&<div style={{padding:"10px 14px",borderRadius:8,background:"#fee8e8",border:"1px solid #fcc",color:"#c00",fontSize:12,marginBottom:12}}>⚠ {err}</div>}
        {info&&<div style={{padding:"10px 14px",borderRadius:8,background:th.accentPale,border:`1px solid ${th.accent}44`,color:th.accentText,fontSize:12,marginBottom:14}}>✅ {info}</div>}
        {prev&&<button onClick={()=>{onImport(prev);onClose();}} style={{width:"100%",padding:"11px",borderRadius:10,border:"none",background:th.accent,color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer"}}>Importa "{prev.title}"</button>}
      </div>
    </div>
  );
});

/* ══ EDITOR SIDEBAR ══════════════════════════════════════════════════════ */
const EditorSidebar = memo(function EditorSidebar({choreo,dancers,selStepId,playIdx,engine,onSelectStep,onAddDancer,onDelDancer,onAddStep,onDelStep,onEditStep,onReorderStep,onSetCpDancer,th}){
  const dancerNameRef=useRef(null);
  const stepNameRef  =useRef(null);
  const stepFormRef  =useRef(null);
  const stepDescRef  =useRef(null);
  const stepBsRef    =useRef(null);
  const stepBeRef    =useRef(null);
  const [showAD,setShowAD]=useState(false);
  const [showAS,setShowAS]=useState(false);
  const dragSRef=useRef(null);

  const BM=useMemo(()=>{const m={};choreo.steps.forEach(s=>{for(let b=(s.beatStart||1);b<=(s.beatEnd||s.beatStart||1);b++)m[b]=s;});return m;},[choreo.steps]);

  const handleAddDancer=useCallback(()=>{
    const name=dancerNameRef.current?.value.trim();if(!name)return;
    onAddDancer(name);if(dancerNameRef.current)dancerNameRef.current.value="";setShowAD(false);
  },[onAddDancer]);

  const handleAddStep=useCallback(()=>{
    const name=stepNameRef.current?.value.trim();if(!name)return;
    onAddStep({name,beatStart:parseInt(stepBsRef.current?.value)||1,beatEnd:parseInt(stepBeRef.current?.value)||1,formation:stepFormRef.current?.value.trim()||"",description:stepDescRef.current?.value.trim()||""});
    if(stepNameRef.current)stepNameRef.current.value="";
    if(stepFormRef.current)stepFormRef.current.value="";
    if(stepDescRef.current)stepDescRef.current.value="";
    setShowAS(false);
  },[onAddStep]);

  const iS={width:"100%",background:th.bg3,border:`1px solid ${th.border}`,borderRadius:7,padding:"7px 10px",color:th.text,fontSize:12,outline:"none",boxSizing:"border-box",marginBottom:7};
  const Tag=({label,color})=><span style={{display:"inline-flex",alignItems:"center",padding:"2px 7px",borderRadius:20,fontSize:10,background:color?`${color}18`:th.tagBg,border:`1px solid ${color?color+"44":th.border}`,color:color||th.tagText}}>{label}</span>;

  return(
    <div style={{width:"100%",background:th.sidebar,display:"flex",flexDirection:"column",overflow:"hidden",height:"100%"}}>
      <div style={{padding:"14px 16px 0",borderBottom:`1px solid ${th.border}`,flexShrink:0}}>
        <div style={{fontSize:14,fontWeight:700,color:th.heading,marginBottom:1}}>{choreo.title}</div>
        {choreo.style&&<div style={{fontSize:11,color:th.accent,marginBottom:1,fontWeight:600}}>{choreo.style}</div>}
        {choreo.music&&<div style={{fontSize:11,color:th.muted,marginBottom:10}}>♪ {choreo.music}</div>}
        <div style={{fontSize:9,fontWeight:600,color:th.muted,letterSpacing:.8,textTransform:"uppercase",marginBottom:7}}>Timeline — 8 battute</div>
        <div style={{display:"flex",gap:3,marginBottom:14}}>
          {BEATS.map(b=>{const s=BM[b];const act=s&&selStepId===s.id;const isp=s&&choreo.steps[playIdx]?.id===s.id;return(
            <div key={b} onClick={()=>s&&onSelectStep(s.id)}
              style={{flex:1,height:36,borderRadius:6,background:isp?th.accent:s?(act?th.accent:th.accentPale):"rgba(0,0,0,.05)",border:`1px solid ${s?(act||isp?th.accent:th.border):"rgba(0,0,0,.08)"}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:s?"pointer":"default",transition:"all .15s"}}>
              <span style={{fontSize:11,fontWeight:600,lineHeight:1,color:s?(act||isp?"#fff":th.accentText):"#aaa"}}>{b}</span>
              {s&&<span style={{fontSize:7,marginTop:1,color:(act||isp)?"rgba(255,255,255,.78)":th.accentText,maxWidth:"100%",overflow:"hidden",whiteSpace:"nowrap",padding:"0 2px",textOverflow:"ellipsis"}}>{s.name.split(" ")[0]}</span>}
            </div>);})}
        </div>
      </div>

      <div style={{padding:"12px 16px",borderBottom:`1px solid ${th.border}`,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
          <span style={{fontSize:10,fontWeight:600,color:th.muted,letterSpacing:.8,textTransform:"uppercase"}}>Ballerini ({choreo.dancers.length})</span>
          <button onClick={()=>setShowAD(v=>!v)} style={{width:24,height:24,borderRadius:"50%",border:`1px solid ${th.border}`,background:showAD?th.accentPale:"transparent",color:th.accent,cursor:"pointer",fontSize:17,display:"flex",alignItems:"center",justifyContent:"center",padding:0}}>+</button>
        </div>
        {showAD&&(
          <div style={{display:"flex",gap:6,marginBottom:10}}>
            <input ref={dancerNameRef} placeholder="Nome" defaultValue="" style={{...iS,marginBottom:0,flex:1}} onKeyDown={e=>e.key==="Enter"&&handleAddDancer()}/>
            <button onClick={handleAddDancer} style={{padding:"8px 12px",borderRadius:8,border:"none",background:th.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer",flexShrink:0}}>+</button>
          </div>
        )}
        <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
          {dancers.map(d=>(
            <div key={d.id} style={{display:"flex",alignItems:"center",gap:4,background:th.bg3,border:`1px solid ${th.border}`,borderRadius:20,padding:"3px 8px 3px 4px"}}>
              <button onClick={()=>onSetCpDancer(d)} style={{width:18,height:18,borderRadius:"50%",background:d.color,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:600,color:"#fff",flexShrink:0}}>{d.name[0]}</button>
              <span style={{fontSize:12,color:th.text}}>{d.name}</span>
              <button onClick={()=>onDelDancer(d.id)} style={{background:"none",border:"none",color:th.muted,cursor:"pointer",fontSize:13,padding:0,lineHeight:1,marginLeft:1}}>×</button>
            </div>
          ))}
        </div>
      </div>

      <div style={{padding:"12px 16px",flex:1,overflowY:"auto"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
          <span style={{fontSize:10,fontWeight:600,color:th.muted,letterSpacing:.8,textTransform:"uppercase"}}>Passi ({choreo.steps.length})</span>
          <button onClick={()=>setShowAS(v=>!v)} style={{width:24,height:24,borderRadius:"50%",border:`1px solid ${th.border}`,background:showAS?th.accentPale:"transparent",color:th.accent,cursor:"pointer",fontSize:17,display:"flex",alignItems:"center",justifyContent:"center",padding:0}}>+</button>
        </div>
        {showAS&&(
          <div style={{background:th.bg3,borderRadius:10,padding:13,border:`1px solid ${th.border}`,marginBottom:10}}>
            <input ref={stepNameRef} placeholder="Nome *" defaultValue="" style={iS}/>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:7}}>
              <span style={{fontSize:11,color:th.muted}}>Battute</span>
              <select ref={stepBsRef} defaultValue={1} style={{background:th.bg,border:`1px solid ${th.border}`,borderRadius:6,padding:"5px 7px",color:th.text,fontSize:11,outline:"none",cursor:"pointer"}}>
                {BEATS.map(b=><option key={b} value={b}>{b}</option>)}
              </select>
              <span style={{color:th.muted}}>–</span>
              <select ref={stepBeRef} defaultValue={2} style={{background:th.bg,border:`1px solid ${th.border}`,borderRadius:6,padding:"5px 7px",color:th.text,fontSize:11,outline:"none",cursor:"pointer"}}>
                {BEATS.map(b=><option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <input ref={stepFormRef} placeholder="Formazione" defaultValue="" style={iS}/>
            <textarea ref={stepDescRef} placeholder="Descrizione" rows={2} defaultValue="" style={{...iS,resize:"vertical",fontFamily:"system-ui",marginBottom:8}}/>
            <button onClick={handleAddStep} style={{width:"100%",padding:"8px",borderRadius:8,border:"none",background:th.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer"}}>Aggiungi</button>
          </div>
        )}
        {choreo.steps.map((s,i)=>{
          const act=selStepId===s.id,isp=choreo.steps[playIdx]?.id===s.id;
          return(
            <div key={s.id} draggable
              onDragStart={e=>{dragSRef.current=s.id;e.dataTransfer.effectAllowed="move";}}
              onDragOver={e=>e.preventDefault()}
              onDrop={e=>{e.preventDefault();if(dragSRef.current&&dragSRef.current!==s.id)onReorderStep(dragSRef.current,s.id);}}
              onClick={()=>onSelectStep(s.id)}
              style={{padding:"9px 11px",marginBottom:5,borderRadius:10,border:`1px solid ${isp?th.accent:(act?th.accent+"aa":th.border)}`,background:isp?th.accent:(act?th.accentPale:th.bg3),cursor:"pointer",transition:"all .15s",userSelect:"none"}}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:3}}>
                <span style={{color:isp?"rgba(255,255,255,.5)":th.muted,fontSize:10,cursor:"grab",flexShrink:0}}>⠿</span>
                <div style={{width:18,height:18,borderRadius:"50%",flexShrink:0,background:isp?"rgba(255,255,255,.25)":(act?th.accent:"transparent"),border:`1px solid ${isp?"rgba(255,255,255,.4)":(act?th.accent:th.border)}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:600,color:isp||act?"#fff":th.muted}}>{i+1}</div>
                <span style={{flex:1,fontSize:12,fontWeight:600,color:isp?"#fff":(act?th.accentText:th.text),overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.name}</span>
                <button onClick={e=>{e.stopPropagation();onEditStep(s.id);}} style={{background:"none",border:"none",color:isp?"rgba(255,255,255,.6)":th.muted,cursor:"pointer",fontSize:12,padding:0,lineHeight:1,flexShrink:0}}>✏</button>
                <button onClick={e=>{e.stopPropagation();onDelStep(s.id);}} style={{background:"none",border:"none",color:isp?"rgba(255,255,255,.6)":th.muted,cursor:"pointer",fontSize:14,padding:"0 2px",lineHeight:1,flexShrink:0}}>×</button>
              </div>
              <div style={{display:"flex",gap:5,marginLeft:25,flexWrap:"wrap"}}>
                {(s.beatStart||s.beatEnd)&&<Tag label={`♩ ${beatLbl(s)}`} color={isp?"#fff":th.accent}/>}
                {s.formation&&<Tag label={s.formation}/>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

/* ══ HOME PAGE ═══════════════════════════════════════════════════════════ */
const HomePage = memo(function HomePage({choreos,onCreate,onOpen,onDelete,onImport,th}){
  const [W]=useWinSize();const mob=W<600;
  const [showNew,setShowNew]=useState(false);
  const [showImp,setShowImp]=useState(false);
  const [search,setSearch]=useState("");
  const titleRef=useRef(null);const styleRef=useRef(null);const musicRef=useRef(null);

  const create=useCallback(()=>{
    const title=titleRef.current?.value.trim();if(!title)return;
    onCreate({id:mkId(),title,style:styleRef.current?.value.trim()||"",music:musicRef.current?.value.trim()||"",createdAt:new Date().toISOString().slice(0,10),dancers:[],steps:[],outfitFemaleUrl:null,outfitFemaleNote:"",outfitMaleUrl:null,outfitMaleNote:"",audioFileName:null,audioObjectUrl:null,audioMarkers:[]});
    if(titleRef.current)titleRef.current.value="";if(styleRef.current)styleRef.current.value="";if(musicRef.current)musicRef.current.value="";
    setShowNew(false);
  },[onCreate]);

  const filtered=choreos.filter(c=>!search||(c.title+c.style+c.music).toLowerCase().includes(search.toLowerCase()));
  const iS={width:"100%",background:th.bg3,border:`1px solid ${th.border}`,borderRadius:8,padding:"9px 12px",color:th.text,fontSize:13,outline:"none",boxSizing:"border-box",marginBottom:8};

  return(
    <div style={{flex:1,overflowY:"auto",padding:mob?"16px":"32px 40px",background:th.bg}}>
      <div style={{background:`linear-gradient(135deg,${th.accent},${th.accentL})`,borderRadius:20,padding:mob?"20px":"32px 36px",marginBottom:28,color:"#fff",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-20,right:-20,width:160,height:160,borderRadius:"50%",background:"rgba(255,255,255,.07)",pointerEvents:"none"}}/>
        <div style={{fontSize:mob?22:30,fontWeight:800,marginBottom:4}}>🩰 CoreoStudio</div>
        <div style={{fontSize:mob?13:15,opacity:.85,marginBottom:22}}>Crea, organizza e visualizza le tue coreografie digitali</div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          <button onClick={()=>setShowNew(true)} style={{background:"rgba(255,255,255,.22)",border:"2px solid rgba(255,255,255,.65)",borderRadius:10,padding:"10px 22px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer"}}>+ Nuova</button>
          <button onClick={()=>setShowImp(true)} style={{background:"transparent",border:"2px solid rgba(255,255,255,.35)",borderRadius:10,padding:"10px 18px",color:"rgba(255,255,255,.85)",fontSize:13,fontWeight:600,cursor:"pointer"}}>📥 Importa</button>
        </div>
      </div>
      {showNew&&(
        <div style={{background:th.bg2,borderRadius:14,padding:20,border:`1px solid ${th.border}`,marginBottom:24}}>
          <div style={{fontSize:15,fontWeight:700,color:th.heading,marginBottom:14}}>✨ Nuova Coreografia</div>
          <input ref={titleRef} placeholder="Titolo *" defaultValue="" style={iS} onKeyDown={e=>e.key==="Enter"&&create()}/>
          <input ref={styleRef} placeholder="Stile (es. Flamenco)" defaultValue="" style={iS}/>
          <input ref={musicRef} placeholder="Musica" defaultValue="" style={iS}/>
          <div style={{display:"flex",gap:8,marginTop:4}}>
            <button onClick={create} style={{padding:"9px 22px",borderRadius:8,border:"none",background:th.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer"}}>Crea</button>
            <button onClick={()=>setShowNew(false)} style={{padding:"9px 18px",borderRadius:8,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:13,cursor:"pointer"}}>Annulla</button>
          </div>
        </div>
      )}
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14,flexWrap:"wrap"}}>
        <div style={{flex:1,minWidth:180,position:"relative"}}>
          <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:th.muted,fontSize:14,pointerEvents:"none"}}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cerca…" style={{width:"100%",background:th.bg2,border:`1px solid ${th.border}`,borderRadius:8,padding:"8px 12px 8px 32px",color:th.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
        </div>
        <span style={{fontSize:12,color:th.muted,flexShrink:0}}>{filtered.length}/{choreos.length}</span>
      </div>
      {filtered.length===0?(
        <div style={{textAlign:"center",padding:"48px 20px",background:th.bg2,borderRadius:16,border:`1px dashed ${th.border}`,color:th.muted}}>
          <div style={{fontSize:40,marginBottom:12}}>{choreos.length===0?"🩰":"🔍"}</div>
          <div style={{fontSize:14}}>{choreos.length===0?"Nessuna coreografia. Creane una!":"Nessun risultato."}</div>
        </div>
      ):(
        <div style={{display:"grid",gridTemplateColumns:mob?"1fr":"repeat(auto-fill,minmax(270px,1fr))",gap:16}}>
          {filtered.map(c=>(
            <div key={c.id} style={{background:th.bg2,borderRadius:14,border:`1px solid ${th.border}`,overflow:"hidden",boxShadow:"0 2px 12px rgba(0,0,0,.06)",display:"flex",flexDirection:"column",transition:"box-shadow .2s,transform .2s"}}
              onMouseEnter={e=>{e.currentTarget.style.boxShadow="0 6px 24px rgba(0,0,0,.12)";e.currentTarget.style.transform="translateY(-2px)";}}
              onMouseLeave={e=>{e.currentTarget.style.boxShadow="0 2px 12px rgba(0,0,0,.06)";e.currentTarget.style.transform="none";}}>
              <div style={{height:5,background:`linear-gradient(to right,${th.accent},${th.accentL})`}}/>
              <div style={{padding:"14px 16px",flex:1}}>
                <div style={{fontSize:15,fontWeight:700,color:th.heading,marginBottom:3}}>{c.title}</div>
                {c.style&&<div style={{fontSize:11,color:th.accent,marginBottom:2,fontWeight:600}}>{c.style}</div>}
                {c.music&&<div style={{fontSize:11,color:th.muted,marginBottom:10}}>♪ {c.music}</div>}
                <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                  {[`👤 ${c.dancers.length}`,`🎭 ${c.steps.length} passi`,...(c.outfitFemaleUrl||c.outfitMaleUrl?["👗"]:[]),...((c.audioMarkers||[]).length?[`🎙 ${c.audioMarkers.length}`]:[])].map(t=>(
                    <span key={t} style={{fontSize:11,padding:"2px 8px",borderRadius:20,background:th.tagBg,color:th.tagText,border:`1px solid ${th.border}`}}>{t}</span>
                  ))}
                </div>
              </div>
              <div style={{padding:"10px 16px",borderTop:`1px solid ${th.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <span style={{fontSize:10,color:th.muted}}>{c.createdAt}</span>
                <div style={{display:"flex",gap:6}}>
                  <button onClick={()=>onDelete(c.id)} style={{padding:"5px 10px",borderRadius:6,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:11,cursor:"pointer"}}>🗑</button>
                  <button onClick={()=>onOpen(c.id)} style={{padding:"5px 16px",borderRadius:6,border:"none",background:th.accent,color:"#fff",fontSize:11,fontWeight:700,cursor:"pointer"}}>Apri →</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {showImp&&<ImportModal th={th} onImport={onImport} onClose={()=>setShowImp(false)}/>}
    </div>
  );
});

/* ══ EDITOR PAGE ═════════════════════════════════════════════════════════ */
function EditorPage({choreo,setChoreo,th,floorId,palId,onBack}){
  const [W]=useWinSize();const mob=W<700;
  const pal   =PALETTES.find(p=>p.id===palId)||PALETTES[0];
  const dancers=useMemo(()=>choreo.dancers.map((d,i)=>({...d,color:d.col||pal.c[i%pal.c.length]})),[choreo.dancers,pal]);

  const TABS=[["stage","🎭 Palco"],["steps","📋 Dettagli"],["stats","📊 Info"],["outfit","👗 Outfit"],["audio","🎙 Audio"]];
  const [tab,    setTab]    =useState("stage");
  const [selSId, setSelSId] =useState(null);
  const [selD,   setSelD]   =useState(null);
  const [editSId,setEditSId]=useState(null);
  const [cpD,    setCpD]    =useState(null);
  const [playing,setPlay]   =useState(false);
  const [playIdx,setPIdx]   =useState(-1);
  const [showExp,setShowExp]=useState(false);
  const [mirror, setMirror] =useState(false);
  const [showPres,setShowPres]=useState(false);  // ← RESTORED
  const playRef=useRef(null);

  const engine=useAnimEngine(dancers);
  const sw=mob?Math.min(W-16,540):Math.min(W-280-48,640);

  const upd=useCallback(p=>setChoreo(c=>({...c,...p})),[setChoreo]);

  const loadSnap=useCallback(step=>{
    if(!step?.snapshot)return;
    step.snapshot.forEach(s=>engine.setTarget(s.id,s.x,s.y));
  },[engine]);

  const selStep=choreo.steps.find(s=>s.id===selSId)||null;

  const onSelectStep=useCallback(id=>{
    setSelSId(prev=>{
      const nx=prev===id?null:id;
      if(nx){const s=choreo.steps.find(s=>s.id===nx);loadSnap(s);}
      return nx;
    });
  },[choreo.steps,loadSnap]);

  const saveSnap=useCallback(()=>{
    if(!selSId)return;
    const snap=engine.stRef.current.map(d=>({id:d.id,x:d.vx,y:d.vy}));
    upd({steps:choreo.steps.map(s=>s.id===selSId?{...s,snapshot:snap}:s)});
  },[selSId,engine,upd,choreo.steps]);

  const onAddStep=useCallback(({name,beatStart,beatEnd,formation,description})=>{
    const snap=engine.stRef.current.map(d=>({id:d.id,x:d.vx,y:d.vy}));
    upd({steps:[...choreo.steps,{id:mkId(),name,beatStart,beatEnd,formation,description,snapshot:snap}]});
  },[engine,upd,choreo.steps]);

  const onDelStep=useCallback(id=>{
    upd({steps:choreo.steps.filter(s=>s.id!==id)});
    setSelSId(p=>p===id?null:p);
  },[upd,choreo.steps]);

  const onEditStep=useCallback(id=>setEditSId(id),[]);
  const onSaveEdit=useCallback(f=>{upd({steps:choreo.steps.map(s=>s.id===f.id?f:s)});setEditSId(null);},[upd,choreo.steps]);
  const onAddDancer=useCallback(name=>upd({dancers:[...choreo.dancers,{id:mkId(),name,x:.5,y:.5,col:null}]}),[upd,choreo.dancers]);
  const onDelDancer=useCallback(id=>upd({dancers:choreo.dancers.filter(d=>d.id!==id)}),[upd,choreo.dancers]);
  const onSetDancerColor=useCallback((id,col)=>upd({dancers:choreo.dancers.map(d=>d.id===id?{...d,col}:d)}),[upd,choreo.dancers]);
  const onReorderStep=useCallback((fromId,toId)=>{
    const ss=[...choreo.steps];const fi=ss.findIndex(s=>s.id===fromId),ti=ss.findIndex(s=>s.id===toId);
    const[m]=ss.splice(fi,1);ss.splice(ti,0,m);upd({steps:ss});
  },[upd,choreo.steps]);

  const startPlay=useCallback(()=>{
    if(!choreo.steps.length)return;setPlay(true);setTab("stage");let i=0;
    const tick=()=>{if(i>=choreo.steps.length){setPlay(false);setPIdx(-1);return;}
      setSelSId(choreo.steps[i].id);setPIdx(i);loadSnap(choreo.steps[i]);i++;
      playRef.current=setTimeout(tick,2800);};tick();
  },[choreo.steps,loadSnap]);
  const stopPlay=useCallback(()=>{clearTimeout(playRef.current);setPlay(false);setPIdx(-1);},[]);

  const Tag=({label,color})=><span style={{display:"inline-flex",alignItems:"center",padding:"2px 8px",borderRadius:20,fontSize:11,background:color?`${color}18`:th.tagBg,border:`1px solid ${color?color+"44":th.border}`,color:color||th.tagText}}>{label}</span>;

  const stageContent=(
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",padding:mob?"10px 8px":"20px",gap:12,overflowY:"auto",background:th.bg}}>
      {selStep&&(
        <div style={{width:"100%",maxWidth:sw,padding:"9px 14px",borderRadius:10,background:th.bg2,border:`1px solid ${th.border}`,display:"flex",alignItems:"center",flexWrap:"wrap",gap:8}}>
          <span style={{fontSize:14,fontWeight:600,color:th.heading}}>{selStep.name}</span>
          {(selStep.beatStart||selStep.beatEnd)&&<Tag label={`♩ ${beatLbl(selStep)}`} color={th.accent}/>}
          {selStep.formation&&<Tag label={selStep.formation}/>}
        </div>
      )}
      <div style={{borderRadius:14,overflow:"hidden",boxShadow:"0 8px 32px rgba(0,0,0,.30),0 0 0 1px rgba(0,0,0,.18)",width:sw,flexShrink:0}}>
        <Stage dancers={dancers} engine={engine} selectedId={selD} onSelect={setSelD} width={sw} floorId={floorId} mirror={mirror}/>
      </div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center"}}>
        <button onClick={saveSnap} disabled={!selSId}
          style={{padding:"8px 18px",borderRadius:8,border:"none",background:selSId?th.accent:th.border,color:selSId?"#fff":th.muted,fontSize:12,fontWeight:600,cursor:selSId?"pointer":"not-allowed"}}>
          💾 Salva posizioni
        </button>
        <button onClick={()=>choreo.dancers.forEach(d=>engine.setTarget(d.id,d.x,d.y))}
          style={{padding:"8px 16px",borderRadius:8,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:12,cursor:"pointer"}}>
          ↺ Reset
        </button>
        <button onClick={()=>setMirror(v=>!v)}
          style={{padding:"8px 16px",borderRadius:8,border:`1px solid ${mirror?th.accent:th.border}`,background:mirror?th.accentPale:"transparent",color:mirror?th.accent:th.muted,fontSize:12,cursor:"pointer"}}>
          🪞 Specchio
        </button>
        {/* ── RESTORED: Presenta button ── */}
        {choreo.steps.length>0&&(
          <button onClick={()=>setShowPres(true)}
            style={{padding:"8px 16px",borderRadius:8,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:12,cursor:"pointer"}}>
            🎬 Presenta
          </button>
        )}
      </div>
      <p style={{fontSize:11,color:th.muted,textAlign:"center",margin:0,lineHeight:1.8}}>Trascina i ballerini · Seleziona un passo per caricare la formazione</p>
    </div>
  );

  const detailsContent=(
    <div style={{flex:1,overflowY:"auto",padding:mob?"16px 14px":"28px",background:th.bg}}>
      {editSId&&choreo.steps.find(s=>s.id===editSId)?(
        <StepEditor step={choreo.steps.find(s=>s.id===editSId)} onSave={onSaveEdit} onCancel={()=>setEditSId(null)} th={th}/>
      ):!selStep?(
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:260,gap:12}}>
          <div style={{width:48,height:48,borderRadius:"50%",background:th.accentPale,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🩰</div>
          <p style={{color:th.muted,fontSize:13,textAlign:"center",margin:0,lineHeight:1.8}}>Seleziona un passo<br/>per vedere i dettagli</p>
        </div>
      ):(
        <div style={{maxWidth:560}}>
          <div style={{background:th.bg2,borderRadius:12,border:`1px solid ${th.border}`,overflow:"hidden",marginBottom:14}}>
            <div style={{padding:"16px 20px",borderBottom:`1px solid ${th.border}`,background:th.accentPale}}>
              <div style={{fontSize:19,fontWeight:700,color:th.heading,marginBottom:6}}>{selStep.name}</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {(selStep.beatStart||selStep.beatEnd)&&<Tag label={`♩ Battute ${beatLbl(selStep)}`} color={th.accent}/>}
                {selStep.formation&&<Tag label={`⬡ ${selStep.formation}`}/>}
              </div>
            </div>
            {selStep.description&&<div style={{padding:"16px 20px",borderBottom:`1px solid ${th.border}`}}>
              <div style={{fontSize:10,fontWeight:600,color:th.muted,letterSpacing:.8,textTransform:"uppercase",marginBottom:8}}>Descrizione</div>
              <p style={{fontSize:13,color:th.text,lineHeight:1.8,margin:0}}>{selStep.description}</p>
            </div>}
            {selStep.snapshot?.length>0&&<div style={{padding:"16px 20px"}}>
              <div style={{fontSize:10,fontWeight:600,color:th.muted,letterSpacing:.8,textTransform:"uppercase",marginBottom:10}}>Posizioni salvate</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {selStep.snapshot.map(s=>{const d=dancers.find(d=>d.id===s.id);return d?(
                  <div key={s.id} style={{display:"flex",alignItems:"center",gap:5,background:th.bg3,border:`1px solid ${th.border}`,borderRadius:20,padding:"3px 10px 3px 4px"}}>
                    <div style={{width:14,height:14,borderRadius:"50%",background:d.color,flexShrink:0}}/>
                    <span style={{fontSize:11,color:th.text}}>{d.name}</span>
                    <span style={{fontSize:10,color:th.muted}}>{Math.round(s.x*100)}%·{Math.round(s.y*100)}%</span>
                  </div>
                ):null;})}
              </div>
            </div>}
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setTab("stage")} style={{padding:"8px 20px",borderRadius:8,border:"none",background:th.accent,color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer"}}>→ Vai al palco</button>
            <button onClick={()=>setEditSId(selSId)} style={{padding:"8px 16px",borderRadius:8,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:12,cursor:"pointer"}}>✏ Modifica</button>
          </div>
        </div>
      )}
    </div>
  );

  const tabContent={
    stage: stageContent,
    steps: detailsContent,
    stats: <StatsPanel choreo={choreo} th={th}/>,
    outfit:<OutfitPanel choreo={choreo} onUpdate={upd} th={th}/>,
    audio: <AudioPlayer
      key={`audio-${choreo.id}`}
      audioObjectUrl={choreo.audioObjectUrl}
      audioFileName={choreo.audioFileName}
      audioMarkers={choreo.audioMarkers||[]}
      steps={choreo.steps}
      onUpdate={upd}
      th={th}/>,
  };

  const sidebarEl=(
    <EditorSidebar
      choreo={choreo} dancers={dancers} selStepId={selSId} playIdx={playIdx} engine={engine}
      onSelectStep={onSelectStep} onAddDancer={onAddDancer} onDelDancer={onDelDancer}
      onAddStep={onAddStep} onDelStep={onDelStep} onEditStep={onEditStep}
      onReorderStep={onReorderStep} onSetCpDancer={setCpD} th={th}/>
  );
  const tabBar=(
    <div style={{display:"flex",borderBottom:`1px solid ${th.border}`,background:th.sidebar,flexShrink:0,overflowX:"auto"}}>
      {TABS.map(([k,l])=>(
        <button key={k} onClick={()=>setTab(k)} style={{flexShrink:0,padding:mob?"9px 11px":"10px 16px",border:"none",background:"transparent",borderBottom:`2px solid ${tab===k?th.accent:"transparent"}`,color:tab===k?th.accent:th.muted,cursor:"pointer",fontSize:mob?10:12,fontWeight:tab===k?700:400,whiteSpace:"nowrap"}}>
          {l}
        </button>
      ))}
    </div>
  );

  return(
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",background:th.bg}}>
      <div style={{padding:mob?"8px 12px":"8px 18px",borderBottom:`1px solid ${th.border}`,background:th.sidebar,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0,gap:8}}>
        <div style={{display:"flex",alignItems:"center",gap:8,minWidth:0,flex:1}}>
          <button onClick={onBack} style={{padding:"5px 10px",borderRadius:7,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:11,cursor:"pointer",flexShrink:0}}>← Home</button>
          <span style={{fontSize:13,fontWeight:700,color:th.heading,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{choreo.title}</span>
        </div>
        <div style={{display:"flex",gap:6,flexShrink:0}}>
          <button onClick={()=>setShowExp(true)} style={{padding:"6px 12px",borderRadius:7,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:11,cursor:"pointer"}}>📤</button>
          <button onClick={playing?stopPlay:startPlay} style={{display:"inline-flex",alignItems:"center",gap:5,padding:"6px 14px",borderRadius:7,border:"none",background:playing?"rgba(0,0,0,.08)":th.accent,color:playing?th.muted:"#fff",cursor:"pointer",fontSize:11,fontWeight:600}}>
            <span>{playing?"⏹":"▶"}</span><span style={{display:mob?"none":"inline"}}>{playing?"Stop":"Play"}</span>
          </button>
        </div>
      </div>

      {mob?(
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div style={{maxHeight:"38vh",overflowY:"auto",flexShrink:0,borderBottom:`1px solid ${th.border}`}}>{sidebarEl}</div>
          {tabBar}
          <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>{tabContent[tab]}</div>
        </div>
      ):(
        <div style={{flex:1,display:"flex",overflow:"hidden",minHeight:0}}>
          <div style={{width:280,borderRight:`1px solid ${th.border}`,overflow:"hidden",flexShrink:0}}>{sidebarEl}</div>
          <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0,overflow:"hidden"}}>
            {tabBar}
            <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>{tabContent[tab]}</div>
          </div>
        </div>
      )}

      {showExp&&<ExportModal choreo={choreo} th={th} onClose={()=>setShowExp(false)}/>}
      {cpD&&<ColorPicker dancer={cpD} palColor={pal.c[choreo.dancers.findIndex(d=>d.id===cpD.id)%pal.c.length]} th={th} onSet={(id,c)=>{onSetDancerColor(id,c);setCpD(null);}} onClose={()=>setCpD(null)}/>}
      {/* ── RESTORED: Presentation modal ── */}
      {showPres&&<PresentationMode choreo={choreo} dancers={dancers} floorId={floorId} th={th} onClose={()=>setShowPres(false)}/>}
    </div>
  );
}

/* ══ ROOT ════════════════════════════════════════════════════════════════ */
export default function App(){
  const [themeId,setThemeId]=useState("crimson");
  const [floorId,setFloorId]=useState("wood");
  const [palId,  setPalId]  =useState("vivid");
  const [choreos,setChoreos]=useState(DEMO);
  const [openId, setOpenId] =useState(null);
  const [showSet,setShowSet]=useState(false);
  const th=THEMES[themeId]||THEMES.crimson;
  const open=choreos.find(c=>c.id===openId);
  const setC=useCallback(fn=>setChoreos(p=>p.map(c=>c.id===openId?(typeof fn==="function"?fn(c):{...c,...fn}):c)),[openId]);
  const imp=useCallback(c=>{setChoreos(p=>[...p,c]);setOpenId(c.id);},[]);
  return(
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",background:th.bg,color:th.text,fontFamily:"system-ui,sans-serif",overflow:"hidden"}}>
      <style>{`*{box-sizing:border-box;}::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:transparent;}::-webkit-scrollbar-thumb{background:${th.border};border-radius:4px;}input::placeholder,textarea::placeholder{color:${th.muted};}input:focus,textarea:focus{outline:none!important;border-color:${th.accent}!important;box-shadow:0 0 0 3px ${th.accent}22!important;}select:focus{outline:none;}button{font-family:system-ui,sans-serif;}`}</style>
      {!openId&&(
        <header style={{padding:"10px 20px",borderBottom:`1px solid ${th.border}`,background:th.sidebar,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0,boxShadow:"0 1px 12px rgba(0,0,0,.06)"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:32,height:32,borderRadius:8,background:th.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>🩰</div>
            <div>
              <div style={{fontSize:15,fontWeight:800,color:th.heading,lineHeight:1}}>CoreoStudio</div>
              <div style={{fontSize:10,color:th.muted,marginTop:1,letterSpacing:.5}}>Coreografia digitale</div>
            </div>
          </div>
          <button onClick={()=>setShowSet(true)} style={{padding:"6px 14px",borderRadius:8,border:`1px solid ${th.border}`,background:"transparent",color:th.muted,fontSize:12,cursor:"pointer",display:"flex",alignItems:"center",gap:5}}>⚙ Impostazioni</button>
        </header>
      )}
      <div style={{flex:1,display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden"}}>
        {openId&&open
          ?<EditorPage choreo={open} setChoreo={setC} th={th} floorId={floorId} palId={palId} onBack={()=>setOpenId(null)}/>
          :<HomePage choreos={choreos} onCreate={c=>setChoreos(p=>[...p,c])} onOpen={setOpenId} onDelete={id=>setChoreos(p=>p.filter(c=>c.id!==id))} onImport={imp} th={th}/>
        }
      </div>
      {showSet&&<SettingsModal th={th} themeId={themeId} setThemeId={setThemeId} floorId={floorId} setFloorId={setFloorId} palId={palId} setPalId={setPalId} onClose={()=>setShowSet(false)}/>}
    </div>
  );
}
