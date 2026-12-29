import {useEffect,useRef,useState} from "react";
import {classicSnapshot,mergeClassic} from "./classic-progress";
type Snapshot=Parameters<typeof classicSnapshot>[0];
type Props<T extends Snapshot>={journey:T;apply:(merge:(previous:T)=>T)=>void;sync:string;preview:boolean};
export default function ClassicCourse<T extends Snapshot>({journey,apply,sync,preview}:Props<T>){
  const frame=useRef<HTMLIFrameElement>(null);
  const nonce=useRef(crypto.randomUUID());
  const latest=useRef(journey);latest.current=journey;
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    let initialized=false,seq=0;
    const receive=(event:MessageEvent)=>{
      if(event.origin!==location.origin||event.source!==frame.current?.contentWindow)return;
      const msg=event.data;
      if(!msg||msg.channel!=="levelup-rd-classic-v1"||msg.nonce!==nonce.current)return;
      if(msg.type==="ready"){
        if(initialized)return;
        initialized=true;setReady(true);
        frame.current?.contentWindow?.postMessage({channel:msg.channel,nonce:nonce.current,type:"init",snapshot:classicSnapshot(latest.current),preview},location.origin);
      }else if(initialized&&msg.type==="save"&&Number.isSafeInteger(msg.seq)&&msg.seq>seq){
        seq=msg.seq;apply(prev=>mergeClassic(prev,msg.snapshot));
      }
    };
    window.addEventListener("message",receive);
    const timer=window.setTimeout(()=>{if(!initialized)setFailed(true)},12000);
    return()=>{window.removeEventListener("message",receive);clearTimeout(timer)};
  },[apply,preview]);
  useEffect(()=>{
    if(ready)frame.current?.contentWindow?.postMessage({channel:"levelup-rd-classic-v1",nonce:nonce.current,type:"status",sync},location.origin);
  },[sync,ready]);
  return <>{!ready&&<div role="status" style={{padding:"1rem",color:"#d9e5ef",background:"#0d172b"}}>{failed?"Classic could not load. Switch to Immersive, then back to Classic to retry.":"Loading your saved Classic learning journey…"}</div>}
    <iframe ref={frame} title="Resume District Classic learning journey" src={import.meta.env.BASE_URL+"classic-course.html#"+nonce.current} allow="autoplay; fullscreen" style={{display:"block",width:"100%",height:0,flex:"1 1 0",minHeight:0,border:0,visibility:ready?"visible":"hidden",background:"#070c20"}}/></>;
}
