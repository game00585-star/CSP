// UI bridge for the original renderer. This file never reads or writes inventory.
(()=>{
  const markers=document.getElementById('mapMarkers');
  const sheet=document.createElement('link');
  sheet.rel='stylesheet';sheet.href=new URL('storage-map-v7-spatial.css',location.href).href;
  document.head.append(sheet);
  const root=document.documentElement;
  const tokenNames=['fg','muted','border','control','label','shadow','accent','accent-ink','active','glow'];
  const presets=[...document.querySelectorAll('.controls [data-cam]')];
  const scene=document.getElementById('view');
  const ops=document.createElement('details');
  ops.className='spatial-live-ops';
  const summary=document.createElement('summary');
  summary.textContent=gl?'ควบคุมโมเดล':'ควบคุมโมเดล · CPU fallback';
  const panel=document.createElement('div');
  panel.className='spatial-live-panel';
  ops.append(summary,panel);
  scene.append(ops);
  const status=document.createElement('p');
  status.className='spatial-render-status';
  status.textContent=gl?'WebGL · Live Operations':'CPU fallback · เริ่มแบบหยุดนิ่งเพื่อให้หมุนได้ลื่นขึ้น เปิดแอนิเมชันได้ด้านล่าง';
  panel.append(status);
  const addGroup=(title,nodes)=>{
    const heading=document.createElement('h2');
    heading.textContent=title;
    panel.append(heading,...nodes.filter(Boolean));
  };
  const control=id=>document.getElementById(id);
  const toggles=ids=>ids.map(id=>control(id)?.closest('label'));
  addGroup('01 / BUILDING MODE',[document.querySelector('[data-mode]')?.parentElement]);
  addGroup('02 / CAMERA', [control('zoomIn')?.parentElement]);
  addGroup('03 / STORAGE LEVEL',[control('level'),...toggles(['auto','showLabels','cargo'])]);
  addGroup('03B / LIVE OPERATIONS',toggles(['animateOps','showMist','showWorkers','showForks','moveCranes']));
  addGroup('05 / PERFORMANCE',[control('quality'),control('perfStatus')]);
  control('level').setAttribute('aria-label','ระดับชั้นจัดเก็บ');
  control('quality').setAttribute('aria-label','คุณภาพการแสดงผล');
  const modeNotice=document.createElement('small');
  modeNotice.className='spatial-render-status';
  modeNotice.textContent='การเดิน รถโฟล์คลิฟต์ และไอเย็นแสดงในมุมเปิดผนังหรือชั้นวางทุกระดับ ตามข้อจำกัดของโมเดลเดิม';
  panel.append(modeNotice);
  const markPreset=name=>presets.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.cam===name)));
  presets.forEach(button=>button.addEventListener('click',()=>markPreset(button.dataset.cam)));
  markPreset('iso');
  const anchors=[[-5.8,13.5,6.95],[.82,13.5,6.95],[5.8,13.5,6.95],[-5.8,5.5,6.95],[.82,5.5,6.95],[5.8,5.5,6.95]];
  const notify=message=>parent.postMessage({source:'csp-map-v7',...message},location.origin);
  window.cspProjectMarkers=(project,width,height)=>{
    for(const node of markers.children){
      const p=project(anchors[Number(node.dataset.index)]);
      const visible=p&&p[0]>24&&p[0]<width-24&&p[1]>68&&p[1]<height-36;
      node.hidden=!visible;
      if(visible){node.style.left=`${p[0]}px`;node.style.top=`${p[1]}px`;}
    }
  };
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==parent||event.data?.source!=='csp-map-parent')return;
    if(event.data.theme==='light'||event.data.theme==='dark'){
      root.dataset.spatialTheme=event.data.theme;
      for(const key of tokenNames){
        const value=event.data.tokens?.[key];
        if(typeof value==='string'&&value)root.style.setProperty(`--spatial-${key}`,value);
      }
      dirty=true;
    }
    if(!Array.isArray(event.data.markers))return;
    markers.replaceChildren(...event.data.markers.slice(0,anchors.length).map((row,index)=>{
      const button=document.createElement('button');
      button.type='button';button.className='marker';button.dataset.index=index;button.textContent=String(row.name);
      button.hidden=true;button.setAttribute('aria-pressed',String(row.selected===true));
      button.addEventListener('click',()=>notify({selectedId:row.id}));return button;
    }));
    dirty=true;
  });
  // Keep the engine's CPU default and capped loop; override only the old embedding defaults.
  animateOps.checked=Boolean(gl)&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(gl&&!animateOps.checked)status.textContent='WebGL · เริ่มแบบหยุดนิ่งตามการตั้งค่าลดการเคลื่อนไหว เปิดแอนิเมชันได้ด้านล่าง';
  document.getElementById('showLabels').checked=false;
  camera('iso');notify({ready:true});
})();
