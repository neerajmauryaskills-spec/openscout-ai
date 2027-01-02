"use client";
import { useRef, useState } from "react";
import { Share2 } from "lucide-react";
import { origin } from "./site";
import { recordAction } from "./signals";
import { Copy } from "./share";

export function ShareCard({id,detail,badge}:{id:string;detail:string;badge:string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [file,setFile] = useState<File>();
  const [message,setMessage] = useState("");
  const url = origin+"/repository/"+id;
  function open(){
    const c=canvas.current!;
    const ctx=c.getContext("2d");
    setFile(undefined);
    setMessage("");
    dialog.current?.showModal();
    if(!ctx) return setMessage("Use Copy link to share this repository.");
    const gradient=ctx.createLinearGradient(0,0,1080,1080);
    gradient.addColorStop(0,"#372075");
    gradient.addColorStop(.65,"#10142d");
    gradient.addColorStop(1,"#103c4c");
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,1080,1080);
    function line(text:string,y:number,size:number,color:string){
      ctx!.fillStyle=color;
      ctx!.font="bold "+size+"px system-ui";
      ctx!.fillText(text,76,y,928);
    }
    line("✦  OpenScout AI",138,52,"#78ecff");
    line(id.split("/")[0]+" /",310,39,"#c9caff");
    line(id.split("/")[1],424,96,"white");
    const words=detail.trim().slice(0,500).split(/\s+/);
    ctx.font="bold 42px system-ui";
    for(let n=0;n<4 && words.length;n++){
      let text=words.shift()!;
      while(words.length && ctx.measureText(text+" "+words[0]).width<910) text+=" "+words.shift();
      line(text+(n===3 && words.length?"…":""),540+60*n,42,"#e2e6ff");
    }
    line(badge,853,42,"#86f4db");
    line("openscoutai.online",995,38,"#c3b5ff");
    c.toBlob(blob=>{
      if(blob) setFile(new File([blob],"OpenScout-"+id.split("/")[1]+".png",{type:"image/png"}));
      else setMessage("Image unavailable. Copy the link instead.");
    });
  }
  function download(){
    if(!file) return;
    const a=document.createElement("a");
    a.href=URL.createObjectURL(file);
    a.download=file.name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    recordAction("download");
  }
  return <>
    <button type="button" onClick={open} aria-label={"Share card for "+id}><Share2 aria-hidden="true"/> Share</button>
    <dialog ref={dialog} className="scout-dialog share-sheet" aria-label="Share repository card">
      <div className="between"><strong>Share your discovery</strong><button onClick={()=>dialog.current?.close()} aria-label="Close share card">×</button></div>
      <canvas width="1080" height="1080" ref={canvas} aria-label={id+" · "+badge}/>
      <div className="row">
        <button className="primary" disabled={!file} onClick={download}>Download PNG</button>
        <Copy label="Copy link" text={()=>url} onCopied={()=>recordAction("share")}/>
        {file && navigator.canShare?.({files:[file]}) && <button onClick={async()=>{
          try { await navigator.share({files:[file],text:id+" "+url}); recordAction("share"); }
          catch(e){ if(!(e instanceof Error && e.name==="AbortError")) setMessage("Use Download PNG or Copy link instead."); }
        }}>Share image</button>}
      </div>
      <p role="status">{message}</p>
    </dialog>
  </>;
}
