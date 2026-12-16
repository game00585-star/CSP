import {useEffect,useRef,useState} from 'react';
import {useNavigate,Navigate} from 'react-router-dom';
import {authenticate,getAuthSession,setAuthSession} from '../utils/auth';
import './loginIntro.css';
import SpatialFacilityLogin from './SpatialFacilityLogin';

const INTRO_1080P='https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/409763c0-95f4-49d3-a601-dc564d55072b.mp4';
const INTRO_FALLBACK='/media/csp-login-intro.mp4';

export default function LoginPage(){
  const [reducedMotion,setReducedMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReducedMotion(media.matches);
    media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[]);
  const [user,setUser]=useState(''),[pass,setPass]=useState(''),[show,setShow]=useState(false),[remember,setRemember]=useState(true),[error,setError]=useState(''),[loading,setLoading]=useState(false);
  const [introVisible,setIntroVisible]=useState(!reducedMotion),[introLeaving,setIntroLeaving]=useState(false),[introSource,setIntroSource]=useState(INTRO_1080P);
  const introVideo=useRef(null);
  const nav=useNavigate();
  const existingSession=getAuthSession();
  const showIntro=introVisible&&!reducedMotion&&!existingSession;
  useEffect(()=>{
    if(reducedMotion)setIntroVisible(false);
  },[reducedMotion]);
  useEffect(()=>{
    if(!showIntro)return undefined;
    const timeout=window.setTimeout(()=>setIntroVisible(false),introLeaving?650:12000);
    return ()=>window.clearTimeout(timeout);
  },[showIntro,introLeaving]);
  useEffect(()=>{
    if(!showIntro||introLeaving)return undefined;
    const video=introVideo.current;
    if(!video)return undefined;
    let active=true;
    video.play()?.catch(error=>{
      if(!active||error?.name==='AbortError')return;
      if(error?.name==='NotAllowedError'||introSource===INTRO_FALLBACK)setIntroVisible(false);
      else setIntroSource(INTRO_FALLBACK);
    });
    return ()=>{active=false};
  },[showIntro,introLeaving,introSource]);
  if(existingSession)return <Navigate to="/warehouse-periods" replace/>;
  const finishIntro=()=>{
    if(introLeaving)return;
    setIntroLeaving(true);
  };
  const submit=event=>{event.preventDefault();setError('');setLoading(true);try{const matched=authenticate(user,pass);setAuthSession(matched,remember);nav('/warehouse-periods')}catch(loginError){setError(loginError?.message||'ไม่สามารถเข้าสู่ระบบได้')}finally{setLoading(false)}};
  return <>
    {showIntro&&<section className={`login-intro${introLeaving?' is-leaving':''}`} aria-label="ภาพเปิดระบบ CSP Warehouse">
      <video key={introSource} ref={introVideo} className="login-intro-video" src={introSource} muted playsInline preload="auto" autoPlay onEnded={finishIntro} onError={()=>{if(introSource!==INTRO_FALLBACK)setIntroSource(INTRO_FALLBACK);else setIntroVisible(false)}}/>
      <button type="button" className="login-intro-skip" onClick={finishIntro}>ข้ามเข้าสู่ระบบ</button>
      <div className="login-intro-progress" aria-hidden="true"/>
    </section>}
    <div className={`login-after-intro${showIntro?' is-waiting':''}`}>
      <SpatialFacilityLogin {...{user,setUser,pass,setPass,show,setShow,remember,setRemember,error,loading,submit}}/>
    </div>
  </>;
}
