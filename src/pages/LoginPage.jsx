import {useEffect,useRef,useState} from 'react';
import {useNavigate,Navigate} from 'react-router-dom';
import {authenticate,getAuthSession,setAuthSession} from '../utils/auth';
import './loginIntro.css';
import SpatialFacilityLogin from './SpatialFacilityLogin';

const INTRO_1080P='https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/409763c0-95f4-49d3-a601-dc564d55072b.mp4';
const INTRO_FALLBACK='/media/csp-login-intro.mp4';

export default function LoginPage(){
  const [desktop,setDesktop]=useState(()=>window.matchMedia('(min-width: 1024px)').matches);
  useEffect(()=>{
    const media=window.matchMedia('(min-width: 1024px)');
    const update=()=>setDesktop(media.matches);
    media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[]);
  const [user,setUser]=useState(''),[pass,setPass]=useState(''),[show,setShow]=useState(false),[remember,setRemember]=useState(true),[error,setError]=useState(''),[loading,setLoading]=useState(false);
  const [introVisible,setIntroVisible]=useState(true),[introLeaving,setIntroLeaving]=useState(false),[introError,setIntroError]=useState(false),[introSource,setIntroSource]=useState(INTRO_1080P);
  const introVideo=useRef(null);
  useEffect(()=>{
    if(desktop||!introVisible||introLeaving)return undefined;
    const timeout=window.setTimeout(()=>setIntroVisible(false),12000);
    return ()=>window.clearTimeout(timeout);
  },[desktop,introVisible,introLeaving]);
  const nav=useNavigate();
  const existingSession=getAuthSession();
  useEffect(()=>{
    if(desktop||existingSession)return undefined;
    const video=introVideo.current;
    if(!video)return undefined;
    const play=video.play();
    if(play?.catch)play.catch(()=>setIntroError(true));
    return undefined;
  },[desktop,existingSession,introSource]);
  if(existingSession)return <Navigate to="/warehouse-periods" replace/>;
  const finishIntro=()=>{
    if(introLeaving)return;
    setIntroLeaving(true);
    window.setTimeout(()=>setIntroVisible(false),650);
  };
  const submit=event=>{event.preventDefault();setError('');setLoading(true);try{const matched=authenticate(user,pass);setAuthSession(matched,remember);nav('/warehouse-periods')}catch(loginError){setError(loginError?.message||'ไม่สามารถเข้าสู่ระบบได้')}finally{setLoading(false)}};
  if(desktop)return <SpatialFacilityLogin {...{user,setUser,pass,setPass,show,setShow,remember,setRemember,error,loading,submit}}/>;
  return <>
    {introVisible&&<section className={`login-intro${introLeaving?' is-leaving':''}`} aria-label="ภาพเปิดระบบ CSP Warehouse">
      <video key={introSource} ref={introVideo} className="login-intro-video" src={introSource} muted playsInline preload="auto" autoPlay onCanPlay={()=>setIntroError(false)} onEnded={finishIntro} onError={()=>{if(introSource!==INTRO_FALLBACK)setIntroSource(INTRO_FALLBACK);else setIntroError(true)}}/>
      {introError&&<div className="login-intro-fallback" role="status"><strong>วิดีโอพร้อมเล่น</strong><span>กดเพื่อดำเนินการต่อเข้าสู่ระบบ</span></div>}
      <button type="button" className="login-intro-skip" onClick={finishIntro}>{introError?'เข้าสู่หน้า Login':'ข้ามเข้าสู่ระบบ'}</button>
      <div className="login-intro-progress" aria-hidden="true"/>
    </section>}
    <div className={`login-after-intro${introVisible?' is-waiting':''}`}>
      <SpatialFacilityLogin {...{user,setUser,pass,setPass,show,setShow,remember,setRemember,error,loading,submit}}/>
    </div>
  </>;
}
