// App.jsx — PH Real Assets Intelligence Dashboard
// Stack: Vite + React. Map: Leaflet + OSM. Hosting: Vercel.
// Color system:
//   D  = #0A2463  dark blue   — primary, nav, headings
//   M  = #2563EB  medium blue — secondary, links, active states
//   G  = #F1F3F7  light grey  — page background
//   G2 = #6B7280  grey        — muted text
//   G3 = #DDE3ED  grey        — borders
//   O  = #EA580C  orange      — accent, progress bars, CTA
//   SC = sector colors        — ONLY for legend dots, map markers, left borders, badges

import { useState, useEffect, useRef } from "react";
import PROJ from "./data/projects.json";
import { useNews } from "./hooks/useNews";

const D="#0A2463",M="#2563EB",G="#F1F3F7",G2="#6B7280",G3="#DDE3ED",O="#EA580C",W="#FFFFFF";

const SC={airport:"#C8102E",transport:"#6D28D9",industrial:"#D97706",estate:"#0369A1",power:"#B45309",infrastructure:"#065F46"};
const TC={"Real Estate":{bg:"#EEF2FF",tx:"#3730A3"},"Power":{bg:"#FFF7ED",tx:"#92400E"},"Infrastructure":{bg:"#ECFDF5",tx:"#065F46"},"Finance":{bg:"#F5F3FF",tx:"#5B21B6"},"Transport":{bg:"#FFF1F2",tx:"#9F1239"},"Industrial":{bg:"#FFFBEB",tx:"#92400E"}};
const AL={airport:"Airport",transport:"Transport",industrial:"Industrial",estate:"Estate",power:"Power",infrastructure:"Infrastructure"};
const PS={"Pre-Development":{bg:"#EFF6FF",tx:M,dot:M},"Development":{bg:"#FFF7ED",tx:O,dot:O},"Operational":{bg:"#ECFDF5",tx:"#065F46",dot:"#10B981"}};

function Btn({active,color,onClick,children}){
  return(
    <button onClick={onClick} style={{fontSize:11,padding:"4px 11px",border:`1px solid ${active?(color||D):G3}`,background:active?(color||D):W,color:active?W:G2,cursor:"pointer",borderRadius:3,fontFamily:"inherit",letterSpacing:"0.04em",display:"flex",alignItems:"center",gap:4}}>
      {children}
    </button>
  );
}

function NewsPage(){
  const[filter,setFilter]=useState("All");
  const{news,loading,error}=useNews();
  const cats=["All","Real Estate","Power","Infrastructure","Finance","Transport","Industrial"];
  const list=filter==="All"?news:news.filter(n=>n.tags.includes(filter));
  const stats=[
    {l:"Stories Today",v:news.length,c:D},
    {l:"Power Updates",v:news.filter(n=>n.tags.includes("Power")).length,c:O},
    {l:"Infrastructure",v:news.filter(n=>n.tags.includes("Infrastructure")).length,c:M},
    {l:"Finance Deals",v:news.filter(n=>n.tags.includes("Finance")).length,c:G2}
  ];
  return(
    <div style={{maxWidth:1080,margin:"0 auto",padding:24}}>
      <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:4}}>
        <span style={{fontSize:17,fontWeight:800,color:D}}>Daily News</span>
        <span style={{fontSize:11,color:G2,letterSpacing:"0.06em",textTransform:"uppercase"}}>Philippines - Real Assets</span>
      </div>
      <p style={{fontSize:12,color:G2,marginBottom:18}}>BusinessWorld · Philippine Star · Inquirer · Manila Bulletin · DOE · DPWH · DOTR</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:20}}>
        {stats.map(s=>(
          <div key={s.l} style={{background:W,border:`1px solid ${G3}`,borderTop:`3px solid ${s.c}`,padding:"12px 14px"}}>
            <div style={{fontSize:24,fontWeight:800,color:s.c}}>{s.v}</div>
            <div style={{fontSize:10,color:G2,marginTop:3,letterSpacing:"0.07em",textTransform:"uppercase"}}>{s.l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16}}>
        {cats.map(c=>(
          <Btn key={c} active={filter===c} color={filter===c&&c!=="All"?M:D} onClick={()=>setFilter(c)}>{c}</Btn>
        ))}
      </div>
      {loading&&(
        <div style={{padding:30,textAlign:"center",color:G2,fontSize:12,background:W,border:`1px solid ${G3}`}}>Loading latest news…</div>
      )}
      {error&&!loading&&(
        <div style={{padding:30,textAlign:"center",color:O,fontSize:12,background:W,border:`1px solid ${G3}`}}>{error}</div>
      )}
      {!loading&&!error&&(
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {list.length===0&&<div style={{padding:20,textAlign:"center",color:G2,fontSize:12}}>No stories match this filter.</div>}
          {list.map(item=>(
            <div key={item.id} style={{background:W,border:`1px solid ${G3}`,borderLeft:`3px solid ${M}`,display:"flex",overflow:"hidden"}}>
              <div style={{flex:1,padding:"13px 17px"}}>
                <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:6,flexWrap:"wrap"}}>
                  <a href={item.url} target="_blank" rel="noopener" style={{fontSize:10,fontWeight:700,color:M,letterSpacing:"0.07em",textTransform:"uppercase"}}>{item.src} ↗</a>
                  <span style={{fontSize:10,color:G2}}>·</span>
                  <span style={{fontSize:10,color:G2}}>{item.ago}</span>
                  <div style={{marginLeft:"auto",display:"flex",gap:4}}>
                    {item.tags.map(t=>(
                      <span key={t} style={{fontSize:10,padding:"2px 7px",borderRadius:2,fontWeight:600,letterSpacing:"0.04em",textTransform:"uppercase",background:TC[t]?.bg,color:TC[t]?.tx}}>{t}</span>
                    ))}
                  </div>
                </div>
                <div style={{fontSize:13,fontWeight:700,color:D,marginBottom:4,lineHeight:1.4}}>{item.ttl}</div>
                <div style={{fontSize:12,color:G2,lineHeight:1.6,marginBottom:7}}>{item.sum}</div>
                <a href={item.url} target="_blank" rel="noopener" style={{fontSize:11,fontWeight:600,color:O,letterSpacing:"0.04em"}}>Read source ↗</a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MapView({projects,onSelect}){
  const ref=useRef(null);
  const mapRef=useRef(null);
  const markersRef=useRef([]);
  useEffect(()=>{
    function init(){
      if(!ref.current||mapRef.current)return;
      const L=window.L;
      const m=L.map(ref.current,{zoomControl:true,scrollWheelZoom:true}).setView([12.5,122.0],6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"&copy; OpenStreetMap contributors",maxZoom:18}).addTo(m);
      mapRef.current=m;
    }
    if(window.L){
      init();
    }else{
      const link=document.createElement("link");
      link.rel="stylesheet";
      link.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
      document.head.appendChild(link);
      const script=document.createElement("script");
      script.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
      script.onload=init;
      document.head.appendChild(script);
    }
  },[]);

  useEffect(()=>{
    const m=mapRef.current;
    if(!m||!window.L)return;
    const L=window.L;
    markersRef.current.forEach(mk=>m.removeLayer(mk));
    markersRef.current=[];
    projects.forEach(p=>{
      const col=SC[p.tp];
      const ico=L.divIcon({className:"",html:`<div style="width:28px;height:28px;border-radius:50%;background:${W};border:2.5px solid ${col};display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.2);font-size:10px;font-weight:800;color:${col}">${AL[p.tp][0]}</div>`,iconSize:[28,28],iconAnchor:[14,14],popupAnchor:[0,-16]});
      const ph=PS[p.st];
      const mk=L.marker([p.lat,p.lng],{icon:ico}).addTo(m);
      mk.bindPopup(`<b style="font-size:12px;color:${D}">${p.nm}</b><br/><span style="font-size:10px;color:${G2}">${p.loc}</span><br/><span style="font-size:10px;background:${ph.bg};color:${ph.tx};padding:2px 6px;border-radius:2px;display:inline-block;margin:4px 0;font-weight:700">${p.st}</span><br/><span style="font-size:11px;color:${D};font-weight:600">${p.dv}</span> · <span style="font-size:11px;color:${O};font-weight:700">${p.cx}</span><br/><a href="${p.su}" target="_blank" style="font-size:10px;color:${M};font-weight:700">Official Source ↗</a>`);
      mk.on("click",()=>onSelect(p.id));
      markersRef.current.push(mk);
    });
  },[projects]);

  return <div ref={ref} style={{height:500,border:`1px solid ${G3}`,borderRadius:3}} />;
}

function TrackerPage(){
  const[af,setAf]=useState("all");
  const[pf,setPf]=useState("All Phases");
  const[sel,setSel]=useState(null);
  const types=["all","airport","transport","industrial","estate","power","infrastructure"];
  const phases=["All Phases","Pre-Development","Development","Operational"];
  const list=PROJ.filter(p=>(af==="all"||p.tp===af)&&(pf==="All Phases"||p.st===pf));
  return(
    <div style={{maxWidth:1180,margin:"0 auto",padding:24}}>
      <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:4}}>
        <span style={{fontSize:17,fontWeight:800,color:D}}>Development Projects</span>
        <span style={{fontSize:11,color:G2,letterSpacing:"0.06em",textTransform:"uppercase"}}>Philippines - Major Projects</span>
      </div>
      <p style={{fontSize:12,color:G2,marginBottom:16}}>Airports · Industrial · Estate · Transport · Power · Infrastructure</p>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16,alignItems:"center"}}>
        {types.map(t=>(
          <Btn key={t} active={af===t} color={af===t&&t!=="all"?SC[t]:D} onClick={()=>setAf(t)}>
            {t==="all"?"All Sectors":AL[t]}
          </Btn>
        ))}
        <div style={{width:1,background:G3,height:18,margin:"0 4px"}} />
        {phases.map(s=>{
          const ph=PS[s];
          const on=pf===s;
          return(
            <button key={s} onClick={()=>setPf(s)} style={{fontSize:11,padding:"4px 11px",border:`1px solid ${on&&ph?ph.dot:G3}`,background:on&&ph?ph.bg:W,color:on&&ph?ph.tx:G2,cursor:"pointer",borderRadius:3,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}>
              {ph&&<span style={{width:6,height:6,borderRadius:"50%",background:on?ph.dot:G3,display:"inline-block"}} />}
              {s}
            </button>
          );
        })}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 340px",gap:14}}>
        <div>
          <MapView projects={list} onSelect={id=>setSel(sel===id?null:id)} />
          <div style={{display:"flex",gap:14,flexWrap:"wrap",padding:"8px 2px"}}>
            {Object.keys(AL).map(t=>(
              <div key={t} style={{display:"flex",alignItems:"center",gap:5}}>
                <div style={{width:12,height:12,borderRadius:"50%",background:SC[t]}} />
                <span style={{fontSize:10,color:G2,letterSpacing:"0.04em",textTransform:"uppercase"}}>{AL[t]}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:7,maxHeight:540,overflowY:"auto"}}>
          {list.length===0&&<div style={{padding:20,textAlign:"center",color:G2,fontSize:12}}>No projects match filters.</div>}
          {list.map(p=>{
            const ph=PS[p.st];
            const col=SC[p.tp];
            const on=p.id===sel;
            return(
              <div key={p.id} onClick={()=>setSel(sel===p.id?null:p.id)} style={{background:W,border:`1px solid ${on?M:G3}`,borderLeft:`3px solid ${col}`,cursor:"pointer",padding:"11px 12px",transition:"border-color .15s"}}>
                <div style={{fontSize:12,fontWeight:700,color:D,marginBottom:4,lineHeight:1.3}}>{p.nm}</div>
                <div style={{display:"flex",alignItems:"center",gap:5,flexWrap:"wrap",marginBottom:4}}>
                  <span style={{fontSize:9,padding:"2px 6px",background:ph.bg,color:ph.tx,fontWeight:700,letterSpacing:"0.05em",textTransform:"uppercase",borderRadius:2,display:"inline-flex",alignItems:"center",gap:3}}>
                    <span style={{width:5,height:5,borderRadius:"50%",background:ph.dot,display:"inline-block"}} />{p.st}
                  </span>
                  <span style={{fontSize:10,color:G2}}>{p.loc}</span>
                </div>
                {p.st==="Development"&&p.pc>0&&(
                  <div style={{marginTop:5}}>
                    <div style={{height:4,background:G,overflow:"hidden",margin:"4px 0 3px",borderRadius:2}}>
                      <div style={{height:"100%",width:`${p.pc}%`,background:O,borderRadius:2}} />
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between"}}>
                      <span style={{fontSize:10,color:G2}}>{p.s0}</span>
                      <span style={{fontSize:10,fontWeight:700,color:O}}>{p.pc}%</span>
                      <span style={{fontSize:10,color:G2}}>{p.s1}</span>
                    </div>
                  </div>
                )}
                {on&&(
                  <div style={{marginTop:8,paddingTop:8,borderTop:`1px solid ${G3}`}}>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"5px 10px",marginBottom:8}}>
                      {[["Developer",p.dv],["CapEx",p.cx],["Start",p.s0],["Target",p.s1]].map(([k,v])=>(
                        <div key={k}>
                          <div style={{fontSize:9,color:G2,fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",marginBottom:1}}>{k}</div>
                          <div style={{fontSize:11,fontWeight:600,color:D}}>{v}</div>
                        </div>
                      ))}
                    </div>
                    <a href={p.su} target="_blank" rel="noopener" onClick={e=>e.stopPropagation()} style={{fontSize:10,color:M,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",border:`1px solid ${M}`,padding:"3px 8px",display:"inline-block",borderRadius:2}}>Official Source ↗</a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App(){
  const[page,setPage]=useState("news");
  return(
    <div style={{fontFamily:"system-ui,sans-serif",background:G,minHeight:"100vh",color:D}}>
      <div style={{background:D,borderBottom:`2px solid ${O}`,height:52,display:"flex",alignItems:"center",gap:20,padding:"0 24px",position:"sticky",top:0,zIndex:1000}}>
        <div>
          <div style={{color:W,fontSize:13,fontWeight:800,letterSpacing:"0.1em",textTransform:"uppercase"}}>PH Real Assets</div>
          <div style={{color:"#7A9CC4",fontSize:9,letterSpacing:"0.15em",textTransform:"uppercase"}}>Intelligence Platform</div>
        </div>
        <div style={{width:1,background:"#1E3A6E",height:22}} />
        {[["news","Daily News"],["tracker","Development Projects"]].map(([p,l])=>(
          <button key={p} onClick={()=>setPage(p)} style={{background:"none",border:"none",borderBottom:`2px solid ${page===p?O:"transparent"}`,color:page===p?W:"#7A9CC4",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:page===p?700:500,height:52,letterSpacing:"0.06em",padding:"0 4px",textTransform:"uppercase"}}>
            {l}
          </button>
        ))}
        <div style={{flex:1}} />
        <span style={{width:6,height:6,borderRadius:"50%",background:"#10B981",display:"inline-block",marginRight:5}} />
        <span style={{color:"#7A9CC4",fontSize:10,letterSpacing:"0.07em",textTransform:"uppercase"}}>
          {new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
        </span>
      </div>
      {page==="news"?<NewsPage/>:<TrackerPage/>}
    </div>
  );
}
