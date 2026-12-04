import {useId,useState} from 'react';
import {Box,Boxes,CalendarDays,Check,Search,TriangleAlert,Warehouse} from 'lucide-react';
import './agrarianStorageBoard.css';

const colors={PK:'#1b365d',IN:'#275e12',RM:'#8b3810','FG-CUT':'#ac7804','FG-PACK':'#087675'};
const formatPercent=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});

export default function AgrarianStorageBoard({groups,locations,metrics,initialGroup,period,renderLocation,onSummary,onAddLocation,actions,children}){
  const [filter,setFilter]=useState(null),[query,setQuery]=useState('');
  const searchId=useId();
  const group=filter??initialGroup??'';
  const term=query.trim().toLocaleLowerCase();
  const matches=location=>!term||location.name.toLocaleLowerCase().includes(term)||location.warehouseGroup.toLocaleLowerCase().includes(term);
  const groupLocations=locations.filter(location=>!group||location.warehouseGroup===group);
  const active=groupLocations.filter(location=>metrics.get(location.id)?.occupied).length;
  const over=groupLocations.filter(location=>metrics.get(location.id)?.state==='over').length;
  const cards=[{id:'all',label:'ทั้งหมด',value:groupLocations.length,Icon:Boxes},{id:'active',label:'ใช้งานอยู่',value:active,Icon:Check},{id:'over',label:'เต็ม / Over Stock',value:over,Icon:TriangleAlert}];
  return <section className="agrarian-board" aria-label="เครื่องมือจัดการจุดเก็บ">
    <header className="agrarian-mast"><Warehouse aria-hidden="true"/><strong>CSP</strong><span>Warehouse<br/>Management System</span></header>
    <div className="agrarian-overview">
      <h2><Boxes aria-hidden="true"/>แผนที่จุดเก็บ</h2>
      <div className="agrarian-period"><CalendarDays aria-hidden="true"/> รอบเดือน <strong>{period?.month||'ไม่ระบุ'}</strong></div>
      <div className="agrarian-kpis">{cards.map(({id,label,value,Icon})=><button type="button" key={id} className={`agrarian-kpi agrarian-kpi-${id}`} onClick={()=>onSummary(id,group)}><span><Icon aria-hidden="true"/>{label}</span><strong>{value}</strong> จุด {id!=='all'&&groupLocations.length>0&&<small>{(value/groupLocations.length*100).toFixed(2)}%</small>}</button>)}</div>
    </div>
    <div className="agrarian-filters" role="group" aria-label="กรองคลังสินค้า">
      {[{id:'',name:'ทุกคลัง'},...groups].map(item=><button type="button" key={item.id} aria-pressed={group===item.id} onClick={()=>setFilter(item.id)}><Box aria-hidden="true"/>{item.name} {locations.filter(location=>!item.id||location.warehouseGroup===item.id).length} จุด</button>)}
    </div>
    <div className="agrarian-grid">
      {groups.filter(item=>!group||group===item.id).map(item=>{
        const all=locations.filter(location=>location.warehouseGroup===item.id);
        const visible=all.filter(matches);
        const used=all.filter(location=>metrics.get(location.id)?.occupied).length;
        return <section key={item.id} className="agrarian-zone" style={{'--zone-color':colors[item.id]||'#69421b'}}>
          <header><h3><Box aria-hidden="true"/>{item.name}</h3><span>{all.length} จุด | ใช้งาน {all.length?Math.round(used/all.length*100):0}%</span></header>
          <div className="agrarian-slots">{visible.map(location=>renderLocation(location,metrics.get(location.id)))}{!visible.length&&(all.length||!onAddLocation?<p>{all.length?'ไม่พบจุดเก็บที่ค้นหา':'ยังไม่มีจุดเก็บ'}</p>:<button type="button" className="agrarian-slot" onClick={()=>onAddLocation(item.id)}>เพิ่มจุดเก็บ</button>)}</div>
        </section>;
      })}
    </div>
    <div className="agrarian-tools"><label htmlFor={searchId}><Search aria-hidden="true"/> ค้นหาจุดเก็บ</label><input id={searchId} type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="เช่น PK-01"/>{actions}</div>
    {children}
  </section>;
}

export function AgrarianLocationLabel({location,metric}){
  const {percent,state,used,compatible}=metric;
  const shown=percent===null?'—':`${formatPercent.format(percent)}%`;
  return <>
    <span className="agrarian-slot-name"><i aria-hidden="true"/>{location.name}{state==='over'&&<TriangleAlert aria-label="เกินความจุ"/>}</span>
    <strong>{shown}</strong>
    {percent!==null&&<progress max={100} value={Math.min(percent,100)} aria-label={`สัดส่วนการใช้ความจุของ ${location.name}`}/>}
    <small>{percent===null?compatible?'ไม่ระบุความจุ':'หน่วยไม่ตรงกัน':`${formatPercent.format(used)} / ${location.capacity} ${location.unit}`}</small>
  </>;
}
