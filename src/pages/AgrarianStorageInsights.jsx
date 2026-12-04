import {useId,useMemo,useState} from 'react';
import {ChartColumn,ChevronLeft,ChevronRight,ClipboardList,Layers,Wheat} from 'lucide-react';
import {Bar,BarChart,CartesianGrid,Cell,Legend,Pie,PieChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {movementLabels} from '../data/constants';
import {convertQuantity,fmt,normalizeUnit,unitsCompatible} from '../utils/helpers';
import './agrarianStorageInsights.css';

const colors={PK:'#12365f',IN:'#1263b5',RM:'#ff681b','FG-CUT':'#eea000','FG-PACK':'#0d9e96'};
const quantitiesColor='#7934e8';
const tick={fill:'var(--insight-ink)',fontSize:12};
const tooltip={background:'var(--insight-paper)',border:'1px solid var(--insight-border)',borderRadius:8,color:'var(--insight-ink)'};
const axis={stroke:'var(--insight-axis)'};

function InsightTitle({id,Icon,children}){
  return <h3 id={id} className="agrarian-insight-heading"><Icon aria-hidden="true"/>{children}<Wheat className="agrarian-wheat" aria-hidden="true"/></h3>;
}

export default function AgrarianStorageInsights({usage,total,groups,locations,lots,products,movements}){
  const prefix=useId();
  const [unitChoice,setUnitChoice]=useState(''),[pageSize,setPageSize]=useState(10),[page,setPage]=useState(1);
  const chart=useMemo(()=>{
    const unitByProduct=new Map(products.map(item=>[item.id,item.unit]));
    const points=new Map(groups.map(item=>[item.id,0]));
    const quantities=new Map(groups.map(item=>[item.id,new Map()]));
    const available=new Set();
    for(const location of locations)if(points.has(location.warehouseGroup))points.set(location.warehouseGroup,points.get(location.warehouseGroup)+1);
    for(const lot of lots){
      const amount=Number(lot.quantityRemaining),rawUnit=unitByProduct.get(lot.productId),byUnit=quantities.get(lot.warehouseGroup);
      if(!byUnit||!Number.isFinite(amount)||amount<=0||!normalizeUnit(rawUnit))continue;
      const unit=unitsCompatible(rawUnit,'กิโลกรัม')?'กิโลกรัม':normalizeUnit(rawUnit);
      available.add(unit);
      byUnit.set(unit,(byUnit.get(unit)||0)+convertQuantity(amount,rawUnit,unit));
    }
    const units=[...available].sort((a,b)=>a.localeCompare(b,'th'));
    if(units.includes('กิโลกรัม'))units.unshift(...units.splice(units.indexOf('กิโลกรัม'),1));
    const unit=units.includes(unitChoice)?unitChoice:units[0]||'';
    return {unit,units,rows:groups.map(({id,name})=>({id,name,points:points.get(id),quantity:quantities.get(id).get(unit)||0,color:colors[id]||'#946129'}))};
  },[groups,locations,lots,products,unitChoice]);
  const pages=Math.max(1,Math.ceil(movements.length/pageSize)),currentPage=Math.min(page,pages);
  const visible=movements.slice((currentPage-1)*pageSize,currentPage*pageSize);
  const donutRows=usage.length?usage:[{name:'ไม่มีจุดจัดเก็บ',value:1,color:'#ada8a0'}];
  return <div className="agrarian-storage-insights">
    <div className="agrarian-insight-grid">
      <section className="agrarian-insight-card" aria-labelledby={`${prefix}-usage`}>
        <InsightTitle id={`${prefix}-usage`} Icon={Layers}>การใช้งานพื้นที่</InsightTitle>
        <div className="map-donut agrarian-donut">
          <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={donutRows} dataKey="value" nameKey="name" innerRadius="67%" outerRadius="91%" paddingAngle={usage.length>1?2:0} stroke="none" isAnimationActive={false}>{donutRows.map(item=><Cell key={item.name} fill={item.color}/>)}</Pie>{usage.length>0&&<Tooltip contentStyle={tooltip} itemStyle={{color:'var(--insight-ink)'}}/>}</PieChart></ResponsiveContainer>
          <div className="agrarian-donut-total"><b>{total}</b><span>จุด</span></div>
        </div>
        <div className="map-chart-legend agrarian-chart-legend">{usage.map(item=><span key={item.name}><i style={{backgroundColor:item.color}}/>{item.name} <b>{item.value}</b></span>)}</div>
      </section>
      <section className="agrarian-insight-card" aria-labelledby={`${prefix}-warehouses`}>
        <InsightTitle id={`${prefix}-warehouses`} Icon={ChartColumn}>สรุปจำนวนจุดและปริมาณสินค้าแยกคลัง</InsightTitle>
        <div className="agrarian-bar">
          <ResponsiveContainer width="100%" height="100%"><BarChart data={chart.rows} margin={{top:10,right:12,left:4,bottom:3}}>
            <CartesianGrid strokeDasharray="4 3" stroke="var(--insight-grid)" vertical={false}/>
            <XAxis dataKey="id" tick={tick} interval={0} axisLine={axis} tickLine={axis}/>
            <YAxis yAxisId="points" width={30} allowDecimals={false} tick={tick} axisLine={axis} tickLine={axis}/>
            <YAxis yAxisId="quantity" width={50} orientation="right" tick={tick} axisLine={axis} tickLine={axis} tickFormatter={value=>Intl.NumberFormat('th',{notation:'compact'}).format(value)}/>
            <Tooltip contentStyle={tooltip} labelStyle={{color:'var(--insight-ink)'}} itemStyle={{color:'var(--insight-ink)'}} labelFormatter={(label,payload)=>payload?.[0]?.payload?.name||label} formatter={(value,name)=>[fmt(value),name]} cursor={{fill:'var(--insight-grid)',opacity:0.25}}/>
            <Legend wrapperStyle={{color:'var(--insight-ink)'}} formatter={value=><span className="agrarian-legend-label">{value}</span>}/>
            <Bar yAxisId="points" dataKey="points" name="จำนวนจุด" fill={colors.PK} radius={[6,6,0,0]} isAnimationActive={false}>{chart.rows.map(item=><Cell key={item.id} fill={item.color}/>)}</Bar>
            <Bar yAxisId="quantity" dataKey="quantity" name={chart.unit?`ปริมาณสินค้า (${chart.unit})`:'ปริมาณสินค้า'} fill={quantitiesColor} radius={[6,6,0,0]} isAnimationActive={false} hide={!chart.unit}/>
          </BarChart></ResponsiveContainer>
        </div>
        {chart.units.length>1&&<label className="agrarian-unit">หน่วยปริมาณ <select value={chart.unit} onChange={event=>setUnitChoice(event.target.value)}>{chart.units.map(unit=><option key={unit}>{unit}</option>)}</select></label>}
      </section>
    </div>
    <section className="agrarian-insight-card agrarian-activity" aria-labelledby={`${prefix}-activity`}>
      <InsightTitle id={`${prefix}-activity`} Icon={ClipboardList}>กิจกรรมล่าสุด</InsightTitle>
      <div className="agrarian-activity-scroll" tabIndex={0} role="region" aria-label="ตารางกิจกรรมล่าสุด">
        <table><thead><tr>{['เวลา','รายการ','คลัง','ตำแหน่ง','โดย'].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{visible.map(item=><tr key={item.id}><td>{item.transactionTime||(item.createdAt?new Date(item.createdAt).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'}):'—')}</td><td>{movementLabels[item.transactionType]||item.transactionType||'—'}</td><td>{item.warehouseGroup||item.toWarehouse||'—'}</td><td>{item.locationName||'—'}</td><td>{item.createdBy||'—'}</td></tr>)}{!visible.length&&<tr><td colSpan={5}>ยังไม่มีกิจกรรม</td></tr>}</tbody>
        </table>
      </div>
      <footer className="agrarian-pagination"><span><Wheat aria-hidden="true"/>ทั้งหมด {movements.length} รายการ</span><div><label>แสดงต่อหน้า <select value={pageSize} onChange={event=>{setPageSize(Number(event.target.value));setPage(1)}}>{[10,25,50].map(size=><option key={size}>{size}</option>)}</select></label><button type="button" aria-label="หน้าก่อนหน้า" disabled={currentPage<=1} onClick={()=>setPage(currentPage-1)}><ChevronLeft/></button><span aria-live="polite">{currentPage} / {pages}</span><button type="button" aria-label="หน้าถัดไป" disabled={currentPage>=pages} onClick={()=>setPage(currentPage+1)}><ChevronRight/></button></div></footer>
    </section>
  </div>;
}
