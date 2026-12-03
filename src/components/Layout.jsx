import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {NavLink,useLocation,useNavigate,Outlet} from 'react-router-dom';
import {LayoutDashboard,Warehouse,PackagePlus,PackageMinus,ArrowRightLeft,ChartNoAxesCombined,Settings,LogOut,Menu,Bell,ChevronDown,ChevronLeft,ChevronRight,FileClock,ListChecks,MapPinned,Thermometer,ClipboardCheck,CalendarRange,Moon,Sun,FilePenLine} from 'lucide-react';
import {warehouseGroups} from '../data/constants';
import {useApp} from '../context/AppContext';
import AutoTablePagination from './AutoTablePagination';
import {clearAuthSession,getAuthSession} from '../utils/auth';

const menu=[['/dashboard','Dashboard',LayoutDashboard],['/warehouse-periods','รอบเดือนคลัง',CalendarRange],['/warehouse-map/all','แผนที่จุดเก็บ',MapPinned],['/icold','อุณหภูมิคลัง (iCold)',Thermometer],['/receive','รับสินค้าเข้าคลัง',PackagePlus],['/issue','จ่ายสินค้าออกจากคลัง',PackageMinus],['/transfer','โอนระหว่างคลัง',ArrowRightLeft],['/drafts','บันทึกแบบร่าง',FilePenLine],['/stock-count','นับสต็อกสินค้า',ClipboardCheck],['/change-requests','รายการแก้ไข',ListChecks],['/audit-log','Audit Log',FileClock],['/settings','ตั้งค่า',Settings]];
const titles={dashboard:'Dashboard','warehouse-periods':'รอบเดือนคลัง',warehouse:'ยอดยกมา','movement-ledger':'รายการเคลื่อนไหว','warehouse-map':'แผนที่จุดเก็บ',icold:'อุณหภูมิคลัง (iCold)',receive:'รับสินค้าเข้าคลัง',issue:'จ่ายสินค้าออกจากคลัง',transfer:'โอนระหว่างคลัง',drafts:'บันทึกแบบร่าง','stock-count':'นับสต็อกสินค้า','stock-card':'Stock Card','lot-balance':'Lot คงเหลือ',products:'ข้อมูลสินค้า',reports:'รายงาน','change-requests':'รายการแก้ไข','audit-log':'Audit Log',settings:'ตั้งค่า'};

export default function Layout(){
  const [collapsed,setCollapsed]=useState(()=>localStorage.getItem('csp_sidebar_collapsed')==='true'),[dark,setDark]=useState(()=>localStorage.getItem('csp_dark_mode')!=='false'),[mobile,setMobile]=useState(false),[wareOpen,setWareOpen]=useState(true),[movementOpen,setMovementOpen]=useState(true),[userOpen,setUserOpen]=useState(false);
  const nav=useNavigate(),loc=useLocation(),{toast,activePeriod,viewingPeriod}=useApp(),currentPeriod=activePeriod||viewingPeriod,locked=!currentPeriod,currentUser=getAuthSession()||{name:'ผู้ใช้งาน',roleLabel:'User'};
  useEffect(()=>{if(locked&&loc.pathname!=='/warehouse-periods')nav('/warehouse-periods',{replace:true})},[locked,loc.pathname,nav]);
  useEffect(()=>{document.documentElement.classList.toggle('dark-theme',dark);localStorage.setItem('csp_dark_mode',String(dark))},[dark]);
  useEffect(()=>{localStorage.setItem('csp_sidebar_collapsed',String(collapsed))},[collapsed]);
  const logout=async()=>{await clearAuthSession();nav('/login')},title=titles[loc.pathname.split('/')[1]]||'CSP Warehouse';


  const audio=useRef(null),voice=useRef(null),prism=useRef(null),frame=useRef(0);

  useEffect(()=>()=>{cancelAnimationFrame(frame.current);audio.current?.close().catch(()=>{})},[]);
  const playDock=async event=>{
    const target=event.target instanceof Element?event.target:event.target.parentElement;
    const link=target?.closest('nav a[href]');
    if(!event.nativeEvent.isTrusted||!link||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const box=link.getBoundingClientRect(),dot=document.createElement('span');
      dot.className='csp-v62-ripple';dot.setAttribute('aria-hidden','true');
      dot.style.left=`${event.detail?event.clientX-box.left:box.width/2}px`;
      dot.style.top=`${event.detail?event.clientY-box.top:box.height/2}px`;
      const old=link.querySelector('.csp-v62-ripple');old?.remove();
      link.append(dot);dot.addEventListener('animationend',()=>dot.remove(),{once:true});
    }
    try{

      const [start,end,duration]=[320,620,.07];
      const ctx=audio.current??(audio.current=new AudioContext());
      if(ctx.state==='suspended')await ctx.resume();
      voice.current?.stop();
      const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
      voice.current=osc;
      osc.frequency.setValueAtTime(start,now);
      osc.frequency.exponentialRampToValueAtTime(end,now+duration);
      gain.gain.setValueAtTime(.16,now);

      gain.gain.exponentialRampToValueAtTime(.001,now+.075);
      osc.connect(gain);gain.connect(ctx.destination);
      osc.onended=()=>{osc.disconnect();gain.disconnect();if(voice.current===osc)voice.current=null};
      osc.start(now);osc.stop(now+duration+.005);
    }catch{/* Audio must never block navigation. */}
  };
  const movePrism=event=>{
    if(event.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const box=event.currentTarget.getBoundingClientRect(),x=(event.clientX-box.left)/box.width,y=(event.clientY-box.top)/box.height;
    cancelAnimationFrame(frame.current);
    frame.current=requestAnimationFrame(()=>{
      const style=prism.current?.style;if(!style)return;
      style.setProperty('--mx',`${x*100}%`);style.setProperty('--my',`${y*100}%`);
      const dock=prism.current?.parentElement?.style;
      dock?.setProperty('--dock-rx',`${Math.max(-4,Math.min(4,(0.5-y)*8))}deg`);
      dock?.setProperty('--dock-ry',`${Math.max(-5,Math.min(5,(x-0.5)*10))}deg`);
    });
  };
  const resetPrism=()=>{
    cancelAnimationFrame(frame.current);
    prism.current?.removeAttribute('style');
    prism.current?.parentElement?.style.removeProperty('--dock-rx');
    prism.current?.parentElement?.style.removeProperty('--dock-ry');
  };
  const [dockTip,setDockTip]=useState(null);
  const showDockTip=event=>{
    if(!collapsed||!matchMedia('(min-width:1024px)').matches||!(event.target instanceof Element))return;
    const item=event.target.closest('.nav-item,.csp-dock-toggle');
    if(!item)return;
    const label=item.getAttribute('aria-label')||item.textContent.trim();
    if(!label)return;
    const box=item.getBoundingClientRect();
    setDockTip({label,left:box.right+16,top:Math.max(18,Math.min(innerHeight-18,box.top+box.height/2))});
  };
  useEffect(()=>{if(!collapsed)setDockTip(null)},[collapsed]);
  const dockNav=useRef(null);
  const [pill,setPill]=useState(null);
  useLayoutEffect(()=>{
    const el=dockNav.current;
    if(!el)return;
    const active=el.querySelector('.nav-item.active:not(.logout),.subnav a.active');
    if(!active){setPill(null);return;}
    const measure=()=>{
      if(!active.getClientRects().length || getComputedStyle(active).visibility==='hidden'){setPill(null);return;}
      const row=active.getBoundingClientRect(), container=el.getBoundingClientRect();
      setPill({y:row.top-container.top+el.scrollTop,height:row.height});
    };
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(el);observer.observe(active);
    for(const group of el.querySelectorAll('.nav-group'))observer.observe(group);
    return ()=>observer.disconnect();
  },[loc.pathname,collapsed,wareOpen,movementOpen,locked,mobile]);
  useEffect(()=>{
    if(!mobile)return;
    const close=event=>{if(event.key==='Escape')setMobile(false)};
    window.addEventListener('keydown',close);
    return ()=>window.removeEventListener('keydown',close);
  },[mobile]);
  const visibleMenu=locked?menu.filter(([to])=>to==='/warehouse-periods'):menu;
  return <div className="app-shell csp-spatial-shell csp-v62-shell"><AutoTablePagination/>
    <aside className={`sidebar ${collapsed?'collapsed':''} ${mobile?'mobile-open':''}`} onPointerMove={movePrism} onPointerLeave={()=>{resetPrism();setDockTip(null)}} onPointerOver={showDockTip} onFocus={showDockTip} onBlur={()=>setDockTip(null)} onClickCapture={playDock}>
      <span className="csp-spatial-prism" ref={prism} aria-hidden="true"/>
      <div className="brand csp-dock-brand"><div className="brand-mark"><Warehouse/></div><div className="csp-dock-brand-copy" aria-hidden={collapsed}><b>CSP Warehouse</b><small>Inventory control center</small></div><button type="button" className="csp-dock-toggle" onClick={()=>setCollapsed(value=>!value)} aria-expanded={!collapsed} aria-controls="csp-dock-navigation" aria-label={collapsed?'เปิดเมนูด้านซ้าย':'ย่อเมนูด้านซ้าย'}>{collapsed?<ChevronRight/>:<ChevronLeft/>}</button><button className="mobile-close" aria-label="ปิดเมนู" onClick={()=>setMobile(false)}><ChevronLeft/></button></div>

      {!collapsed&&<div className="sidebar-profile"><span>{currentUser.name?.slice(0,1)||'ผ'}</span><div><b>{currentUser.name}</b><small>{currentUser.roleLabel} · พร้อมใช้งาน</small></div><i/></div>}
      <nav ref={dockNav} id="csp-dock-navigation" onScroll={()=>setDockTip(null)}>{pill&&<span className="csp-dock-pill" aria-hidden="true" style={{transform:`translateY(${pill.y}px)`,height:pill.height}}/>}{!collapsed&&<p className="nav-section-label">เมนูหลัก</p>}{!locked&&<><NavLink to="/dashboard" aria-label="Dashboard" className={({isActive})=>`nav-item ${isActive?'active':''}`}><LayoutDashboard/><span>Dashboard</span></NavLink><div className={`nav-group ${wareOpen?'open':''}`}><button className="nav-item nav-button" aria-label="ยอดยกมา" aria-expanded={wareOpen&&!collapsed} onClick={()=>{if(collapsed){setCollapsed(false);setWareOpen(true)}else setWareOpen(!wareOpen);setMovementOpen(false)}}><Warehouse/><span>ยอดยกมา</span><ChevronDown className={wareOpen?'rot':''}/></button><div className="csp-dock-accordion" data-open={wareOpen&&!collapsed}><div className="subnav">{warehouseGroups.map(group=><NavLink key={group.id} to={`/warehouse/${group.path}`} className={({isActive})=>isActive?'active':''}>{group.name}</NavLink>)}</div></div></div><div className={`nav-group ${movementOpen?'open':''}`}><button className="nav-item nav-button" aria-label="รายการเคลื่อนไหว" aria-expanded={movementOpen&&!collapsed} onClick={()=>{if(collapsed){setCollapsed(false);setMovementOpen(true)}else setMovementOpen(!movementOpen);setWareOpen(false)}}><ChartNoAxesCombined/><span>รายการเคลื่อนไหว</span><ChevronDown className={movementOpen?'rot':''}/></button><div className="csp-dock-accordion" data-open={movementOpen&&!collapsed}><div className="subnav">{warehouseGroups.map(group=><NavLink key={group.id} to={`/movement-ledger/${group.path}`} className={({isActive})=>isActive?'active':''}>{group.name}</NavLink>)}</div></div></div></>}{visibleMenu.filter(([to])=>!['/dashboard','/change-requests','/audit-log','/settings'].includes(to)).map(([to,label,Icon])=><NavLink key={to} aria-label={label} to={to} className={({isActive})=>`nav-item ${(isActive||(to.startsWith('/warehouse-map')&&loc.pathname.startsWith('/warehouse-map/')))?'active':''}`}><Icon/><span>{label}</span></NavLink>)}{!locked&&<NavLink to="/reports" aria-label="รายงาน" className={`nav-item ${['/reports','/stock-card','/lot-balance'].includes(loc.pathname)?'active':''}`}><ChartNoAxesCombined/><span>รายงาน</span></NavLink>}{!collapsed&&<p className="nav-section-label nav-section-secondary">ระบบ</p>}{visibleMenu.filter(([to])=>['/change-requests','/audit-log','/settings'].includes(to)).map(([to,label,Icon])=><NavLink key={to} aria-label={label} to={to} className={({isActive})=>`nav-item ${isActive?'active':''}`}><Icon/><span>{label}</span></NavLink>)}</nav>
      <button className="nav-item logout" aria-label="ออกจากระบบ" onClick={logout}><LogOut/><span>ออกจากระบบ</span></button>
    </aside>
    {collapsed&&dockTip&&<span className="csp-pill-tooltip" aria-hidden="true" style={{left:dockTip.left,top:dockTip.top}}>{dockTip.label}</span>}
    {mobile&&<div className="drawer-backdrop" onClick={()=>setMobile(false)}/>}<div className="main-wrap"><header><button className="icon-btn mobile-toggle" onClick={()=>setMobile(true)} aria-label="เปิดเมนู"><Menu/></button><div className="header-title"><b>{title}</b><small>CSP Warehouse Management System · {title}</small></div>{activePeriod&&<span className="header-period"><CalendarRange/> รอบ {activePeriod.month}</span>}<div className="header-right"><button className="icon-btn theme-toggle" onClick={()=>setDark(value=>!value)} aria-label={dark?'เปิดโหมดสว่าง':'เปิดโหมดมืด'} aria-pressed={dark} title={dark?'โหมดสว่าง':'Dark Mode'}>{dark?<Sun/>:<Moon/>}</button><button className="icon-btn notify"><Bell/><i>3</i></button><button className="user" onClick={()=>setUserOpen(!userOpen)}><span>{currentUser.name?.slice(0,1)||'ผ'}</span><div><b>{currentUser.name}</b><small>{currentUser.roleLabel}</small></div><ChevronDown/></button>{userOpen&&<div className="user-menu"><button onClick={logout}><LogOut/> ออกจากระบบ</button></div>}</div></header><main><Outlet/></main><footer>© 2026 CSP Foods Supply Co., Ltd.</footer></div>
    {!locked&&<nav className="mobile-bottom-nav" aria-label="เมนูหลักบนมือถือ"><NavLink to="/dashboard"><LayoutDashboard/><span>หน้าหลัก</span></NavLink><NavLink to="/reports"><ChartNoAxesCombined/><span>รายการ</span></NavLink><NavLink to="/warehouse-map/all"><MapPinned/><span>คลัง</span></NavLink><NavLink to="/settings"><Settings/><span>ตั้งค่า</span></NavLink></nav>}{toast&&<div className="toast">✓ {toast}</div>}
  </div>;
}
