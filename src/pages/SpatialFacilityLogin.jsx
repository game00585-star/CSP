import {useEffect,useRef,useState} from 'react';
import {ArrowRight,Eye,EyeOff,LockKeyhole,TriangleAlert,UserRound} from 'lucide-react';
import scene from '../assets/csp-spatial-facility.svg';
import logo from '../assets/csp-spatial-logo.svg';
import './spatialFacilityLogin.css';

const company='บริษัท ซีเอสพี ฟู้ดส์ ซัพพลาย จำกัด';
const bangkokClock=new Intl.DateTimeFormat('th-TH',{
  timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',
});

export default function SpatialFacilityLogin({user,setUser,pass,setPass,show,setShow,remember,setRemember,error,loading,submit}){
  const stage=useRef(null),card=useRef(null);
  const [clock,setClock]=useState(()=>bangkokClock.format(new Date()));
  const [caps,setCaps]=useState(false),[help,setHelp]=useState(false);
  useEffect(()=>{
    const timer=window.setInterval(()=>setClock(bangkokClock.format(new Date())),1000);
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0;
    const reset=()=>{
      cancelAnimationFrame(frame);
      stage.current?.style.removeProperty('transform');
      card.current?.style.removeProperty('transform');
    };
    const move=event=>{
      if(motion.matches||event.pointerType!=='mouse')return;
      const x=event.clientX/innerWidth-.5,y=event.clientY/innerHeight-.5;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        if(stage.current)stage.current.style.transform=`translate3d(${-x*22}px,${-y*14}px,0)`;
        if(card.current)card.current.style.transform=`translate3d(${x*10}px,${y*7}px,0)`;
      });
    };
    window.addEventListener('pointermove',move,{passive:true});
    document.documentElement.addEventListener('pointerleave',reset);
    window.addEventListener('blur',reset);
    motion.addEventListener('change',reset);
    return ()=>{
      clearInterval(timer);reset();
      window.removeEventListener('pointermove',move);
      document.documentElement.removeEventListener('pointerleave',reset);
      window.removeEventListener('blur',reset);
      motion.removeEventListener('change',reset);
    };
  },[]);
  const detectCaps=event=>setCaps(event.getModifierState('CapsLock'));
  return <div className="csp-facility-login">
    <div className="csp-facility-sky" aria-hidden="true">
      <div className="csp-facility-sun"/>
      <img ref={stage} src={scene} className="csp-facility-scene" alt="" draggable="false"/>
      <div className="csp-facility-scrim"/>
    </div>
    <div className="csp-facility-hud csp-facility-top"><div className="csp-facility-pill">
      <i/><strong>{company}</strong><span className="csp-facility-divider"/> <span>Warehouse Operations Portal</span>
    </div></div>
    <main className="csp-facility-workspace">
      <div ref={card} className="csp-facility-card">
        <section className="csp-facility-brand">
          <div>
            <div className="csp-facility-logo"><img src={logo} width="118" height="44" alt="CSP Foods Supply"/></div>
            <div><span className="csp-facility-tag">CSP WAREHOUSE OPERATIONS</span></div>
            <h1>Inventory<br/>{' '}Management<br/>{' '}System</h1>
          </div>
          <div className="csp-facility-brand-line"/>
        </section>
        <section className="csp-facility-form-panel" aria-labelledby="csp-facility-welcome">
          <div className="csp-facility-form-heading">
            <span>SECURE ACCESS</span>
            <h2 id="csp-facility-welcome">ยินดีต้อนรับกลับ</h2>
            <p>เข้าสู่ระบบจัดการคลังสินค้า CSP Foods Supply</p>
          </div>
          <form onSubmit={event=>{setHelp(false);submit(event)}} aria-busy={loading}>
            {error&&<p className="csp-facility-error" role="alert">{error}</p>}
            <div>
              <label htmlFor="facility-user">ชื่อผู้ใช้งาน / รหัสพนักงาน</label>
              <div className="csp-facility-field"><UserRound aria-hidden="true"/>
                <input id="facility-user" value={user} onChange={event=>setUser(event.target.value)} autoComplete="username" placeholder="กรอกชื่อผู้ใช้งาน (เช่น CSP-042)" required/>
              </div>
            </div>
            <div>
              <div className="csp-facility-password-label">
                <label htmlFor="facility-password">รหัสผ่าน</label>
                {caps&&<span role="status"><TriangleAlert/> เปิด Caps Lock อยู่</span>}
              </div>
              <div className="csp-facility-field"><LockKeyhole aria-hidden="true"/>
                <input id="facility-password" type={show?'text':'password'} value={pass} onChange={event=>setPass(event.target.value)} onKeyDown={detectCaps} onKeyUp={detectCaps} onBlur={()=>setCaps(false)} autoComplete="current-password" placeholder="กรอกรหัสผ่านของคุณ" required/>
                <button type="button" onClick={()=>setShow(!show)} aria-label="แสดงหรือซ่อนรหัสผ่าน" aria-pressed={show}>{show?<EyeOff/>:<Eye/>}</button>
              </div>
            </div>
            <div className="csp-facility-options">
              <label><input type="checkbox" checked={remember} onChange={event=>setRemember(event.target.checked)}/> จดจำการเข้าสู่ระบบ</label>
              <button type="button" onClick={()=>setHelp(!help)} aria-expanded={help}>ลืมรหัสผ่าน?</button>
            </div>
            {help&&<p className="csp-facility-help" role="status">โปรดติดต่อผู้ดูแลระบบ CSP เพื่อขอความช่วยเหลือเรื่องรหัสผ่าน</p>}
            <button type="submit" className="csp-facility-submit" disabled={loading}>{loading?'กำลังเข้าสู่ระบบ...':'เข้าสู่ระบบ'} <ArrowRight aria-hidden="true"/></button>
          </form>
          <p className="csp-facility-note">ระบบภายในสำหรับพนักงาน <strong>{company}</strong></p>
        </section>
      </div>
    </main>
    <div className="csp-facility-hud csp-facility-bottom">
      <div className="csp-facility-pill"><i/><strong>CSP Main Warehouse</strong><span className="csp-facility-divider"/><time>{clock} น.</time></div>
      <span className="csp-facility-version">CSP WMS</span>
    </div>
  </div>;
}
