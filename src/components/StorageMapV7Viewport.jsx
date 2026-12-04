import {useCallback,useEffect,useRef} from 'react';

const themeTokens=['fg','muted','border','control','label','shadow','accent','accent-ink','active','glow'];

export default function StorageMapV7Viewport({rows,selectedId,onSelect}){
  const frame=useRef(null);
  const sendTheme=useCallback(()=>{
    const node=frame.current;
    if(!node?.contentWindow)return;
    const style=getComputedStyle(node);
    const tokens=Object.fromEntries(themeTokens.map(key=>[key,style.getPropertyValue(`--spatial-${key}`).trim()]));
    node.contentWindow.postMessage({source:'csp-map-parent',theme:document.documentElement.classList.contains('dark-theme')?'dark':'light',tokens},window.location.origin);
  },[]);
  useEffect(()=>{
    const observer=new MutationObserver(sendTheme);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    sendTheme();
    return ()=>observer.disconnect();
  },[sendTheme]);
  const send=useCallback(()=>frame.current?.contentWindow?.postMessage({source:'csp-map-parent',markers:rows.map(row=>({id:row.id,name:row.name,selected:row.id===selectedId}))},window.location.origin),[rows,selectedId]);
  useEffect(()=>{
    const receive=event=>{
      if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow||event.data?.source!=='csp-map-v7')return;
      if(event.data.ready){sendTheme();send();}
      else if(rows.some(row=>row.id===event.data.selectedId))onSelect(rows.find(row=>row.id===event.data.selectedId));
    };
    window.addEventListener('message',receive);
    send();
    return ()=>window.removeEventListener('message',receive);
  },[onSelect,rows,send,sendTheme]);
  return <iframe ref={frame} title="แผนที่จัดเก็บสินค้า WebGL V7" className="storage-v7-frame" src={`${import.meta.env.BASE_URL}storage-map-v7.html`} onLoad={()=>{sendTheme();send();}}/>;
}
