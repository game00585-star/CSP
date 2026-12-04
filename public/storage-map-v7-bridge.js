// Presentation-only bridge. The embedded renderer doesn't read or write inventory.
(()=>{
  const markers=document.getElementById('mapMarkers');
  const sheet=document.createElement('link');
  sheet.rel='stylesheet';sheet.href=new URL('storage-map-v7-spatial.css',location.href).href;
  document.head.append(sheet);
  const root=document.documentElement;
  const tokenNames=['fg','muted','border','control','label','shadow','accent','accent-ink','active','glow'];
  const presets=[...document.querySelectorAll('.controls [data-cam]')];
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
  document.getElementById('animateOps').checked=false;
  document.getElementById('showMist').checked=false;
  document.getElementById('showLabels').checked=false;
  camera('iso');notify({ready:true});
})();
