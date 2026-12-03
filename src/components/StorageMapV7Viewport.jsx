import {useCallback,useEffect,useRef} from 'react';

export default function StorageMapV7Viewport({rows,selectedId,onSelect}){
  const frame=useRef(null);
  const send=useCallback(()=>frame.current?.contentWindow?.postMessage({source:'csp-map-parent',markers:rows.map(row=>({id:row.id,name:row.name,selected:row.id===selectedId}))},window.location.origin),[rows,selectedId]);
  useEffect(()=>{
    const receive=event=>{
      if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow||event.data?.source!=='csp-map-v7')return;
      if(event.data.ready)send();
      else if(rows.some(row=>row.id===event.data.selectedId))onSelect(rows.find(row=>row.id===event.data.selectedId));
    };
    window.addEventListener('message',receive);
    send();
    return ()=>window.removeEventListener('message',receive);
  },[onSelect,rows,send]);
  return <iframe ref={frame} title="แผนที่จัดเก็บสินค้า WebGL V7" className="storage-v7-frame" src={`${import.meta.env.BASE_URL}storage-map-v7.html`} onLoad={send}/>;
}
