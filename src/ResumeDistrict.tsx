import { useEffect, useMemo, useRef, useState } from "react";
import "./classic.css";
import {CORE_SCENES,FOUNDATION_WHAT,FOUNDATION_WHY,isFoundationScene,normalizeScene,sceneImageFile,nextImmersiveScene,previousImmersiveScene,visibleImmersiveScene} from "./foundation-route";
import ClassicCourse from "./ClassicCourse";
import { reconcileProgress } from "./progress-reconcile";
import type { Session } from "@supabase/supabase-js";
import { authRedirectUrl, supabase, supabaseConfigured } from "@/lib/supabase";

type Source = "Sports"|"Volunteering"|"School Projects"|"Teamwork"|"Caregiving";
type Answers = {
  experienceSource?:Source; experienceSkills?:string[]; experienceNote?:string;
  experienceResponses?:Partial<Record<Source,{skills:string[];note:string}>>;
  experienceFit?:Partial<Record<Source,"use"|"not-me">>;
  skillReflections?:Record<string,string>;
  task?:string; action?:string; skill?:string; result?:string; bullet?:string;
  recruiterStack?:string; recruiterTakeaway?:string;
  keywordTakeaway?:string; digitalTakeaway?:string; integrityTakeaway?:string; emailTakeaway?:string;
  support?:string; lesson?:string; addThisWeek?:string; nextAction?:string;
};
type Journey={name:string;scene:number;xp:number;completed:string[];answers:Answers;completionDate:string;playbackRate:number;reducedMotion:boolean;largeText:boolean;mazeXpV1?:boolean;classicState?:Record<string,unknown>};
const MODE_KEY="level-up-home-world-v1";
function readClassic(){try{return localStorage.getItem(MODE_KEY)==="alternate"}catch{return false}}
const STORE_BASE="level-up-resume-district-ux-v4";
const storeFor=(userId:string)=>`${STORE_BASE}:${userId}`;
const MODULE_ID="resume-district";
const profileNameKey=(userId:string)=>`level-up-profile-name-v1:${userId}`;
const EMPTY:Journey={name:"",scene:0,xp:0,completed:[],answers:{},completionDate:"",playbackRate:1,reducedMotion:false,largeText:false,mazeXpV1:false};
const ASSETS="assets/resume/scenes";
const PORTAL="https://pinalworkforce1-del.github.io/Level_Up_Portal/";
const RESUME_BUILDER="https://pinalworkforce1-del.github.io/Level-Up-Resume-Staging/?from=resume-district";
const MY_RESUMES="https://pinalworkforce1-del.github.io/Level-Up-Resume-Staging/my-resumes.html";
const titles=["Enter Resume District","The District Map","No Experience? Look Again","Transferable Skills Unlocked","Interview Access","Build the Right Path","Recruiter Perspective","The Keyword Forge","Protect Your Brand","Integrity Unlocked","Your Résumé, Built","Interview Gate Unlocked","Level Up Reflection","Resume District","Interview Arena","First Day Challenge","Money Moves","What Is a Résumé?","Why a Résumé Matters"];
const alts=[
  "A learner enters a neon city where Resume District is the first destination.",
  "A neon Level Up city map shows four career-readiness districts around Opportunity Plaza and a Career Skill Tree.",
  "A learner recognizes sports, volunteering, school projects, teamwork, and caregiving as sources of transferable skills.",
  "A glowing transferable-skills card is surrounded by teamwork, leadership, communication, reliability, and problem-solving icons.",
  "A path opens from Resume District toward Interview Arena.",
  "A résumé dungeon contrasts an ATS-friendly path with common résumé mistakes.",
  "A recruiter sorts résumés into rejected, maybe, strong candidates, and interview-invite stacks.",
  "A learner uses the Keyword Forge to align truthful experience with a job posting.",
  "A learner reviews a professional digital presence.",
  "A learner chooses the honest path toward lasting success.",
  "A guided résumé builder organizes summary, skills, experience, and education.",
  "The Interview Gate opens after résumé-readiness achievements.",
  "The Level Up map displays the Resume District reflection checkpoint.",
  "Resume District completion scene.",
  "Interview Arena preview.",
  "First Day Challenge preview.",
  "Money Moves preview.",
  "Alex and Nova explore a glowing sample résumé surrounded by five symbols for contact details, summary, skills, experience, and education.",
  "Alex and Nova follow a glowing path connecting a job opportunity board, a résumé, and a conversation doorway."
];
const foundationLessons:Record<string,{title:string;body:string}>={
  what:{title:"What is a résumé?",body:"A résumé is a short document that introduces your skills, experience, education, and training to an employer. It highlights what you can offer. You can start one even if you have never held a paid job."},
  contact:{title:"Contact information",body:"Your name, phone number, professional email, and city and state help an employer reach you. You generally do not need to include your full street address or date of birth."},
  summary:{title:"Professional summary",body:"A short, targeted snapshot can introduce what you offer and connect your strengths to an opportunity."},
  skills:{title:"Skills",body:"Skills are abilities you can demonstrate, such as communication, teamwork, organization, or technical skills. Include skills that honestly fit you and the role."},
  experience:{title:"Experience",body:"Experience can come from paid work, school, caregiving, volunteering, and other real responsibilities. Describe what you actually did."},
  education:{title:"Education and training",body:"Include relevant school, courses, training, certifications, or credentials, along with dates when appropriate."},
  why:{title:"Why does a résumé matter?",body:"When an employer requests a résumé, it helps them see how your qualifications connect to the opportunity. A clear, relevant résumé may lead to an interview, but it does not guarantee a job. Not every employer requires a résumé."},
  opportunity:{title:"An opportunity",body:"Alex finds a position that looks interesting. The job posting can help identify the employer's needs and the skills or experiences that are relevant."},
  introduce:{title:"Make an introduction",body:"When a résumé is requested, Alex can use it to introduce real skills, experience, education, and training in relation to the opportunity."},
  conversation:{title:"A possible conversation",body:"A clear résumé may help an employer decide to learn more and invite Alex to an interview. It is an opportunity to be considered, not a promise of an interview or job."},
};
const sourceLessons:Record<Source,{skills:string[];body:string}> = {
  Sports:{skills:["Teamwork","Discipline","Resilience"],body:"Practice, support teammates, follow a plan, and adapt under pressure."},
  Volunteering:{skills:["Service","Initiative","Reliability"],body:"Show up for a cause, help people, solve needs, and work with a team."},
  "School Projects":{skills:["Organization","Research","Communication"],body:"Meet deadlines, divide work, present ideas, and improve with feedback."},
  Teamwork:{skills:["Collaboration","Communication","Problem solving"],body:"Coordinate with others, listen, contribute, and help the group finish."},
  Caregiving:{skills:["Planning","Patience","Responsibility"],body:"Manage real needs, schedules, safety, and communication people depend on."}
};
const sourceOrder:Source[]=["Sports","Volunteering","School Projects","Teamwork","Caregiving"];
const emailCards=[
  ["alex.morgan@gmail.com",true,"Recognizable name, simple format, and no distracting language."],
  ["cooldude420@lol.com",false,"A nickname and unrelated numbers may distract from the professional message."],
  ["tbrady.jobs@outlook.com",true,"A clear name-based address with a job-search purpose."],
  ["partyroyal99@yahoo.com",false,"The identity sounds social rather than professional."],
  ["j.santos2026@gmail.com",true,"A name-based address with a neutral number is generally appropriate."]
] as const;
const tipNames=["Too Long","No Focus","Unprofessional","Confusing Templates","ATS Scanner","ATS Approved","Right Path","Résumé Quest Tip"];
const skillLessons=[
  ["teamwork","Teamwork","Work toward a shared goal, communicate, and support the group.","Employers value people who contribute reliably and make the whole team stronger."],
  ["leadership","Leadership","Take initiative, guide others, and help a group move forward.","Employers value sound judgment, ownership, and positive influence."],
  ["communication","Communication","Listen carefully and share clear information in the right way.","Employers value fewer misunderstandings and stronger customer and team relationships."],
  ["reliability","Reliability","Follow through, arrive prepared, and do what you said you would do.","Employers need teammates they can count on without constant reminders."],
  ["problem","Problem Solving","Notice what is wrong, consider options, and take a practical next step.","Employers value people who can keep work moving when challenges appear."]
] as const;
const mapZones=[
  {id:"resume",label:"Resume District",scene:13,x:28,y:10,w:20,h:31},
  {id:"interview",label:"Interview Arena",scene:14,x:59,y:9,w:20,h:31},
  {id:"first",label:"First Day Challenge",scene:15,x:76,y:26,w:19,h:30},
  {id:"money",label:"Money Moves",scene:16,x:15,y:43,w:22,h:30},
] as const;
const phases=[["Experience",0,3],["Skills",4,7],["Build Résumé",8,10],["Interview Ready",11,12],["District Map",13,16]] as const;

export default function ResumeDistrict(){
  const [j,setJ]=useState<Journey>(EMPTY);
  const [ready,setReady]=useState(false);
  const [session,setSession]=useState<Session|null>(null);
  const [profileName,setProfileName]=useState("");
  const [authReady,setAuthReady]=useState(false);
  const [email,setEmail]=useState("");
  const [sent,setSent]=useState(false);
  const [sync,setSync]=useState<"local"|"saving"|"saved"|"error">("local");
  const [modal,setModal]=useState<string|null>(null);
  const [playing,setPlaying]=useState(false);
  const [started,setStarted]=useState(false);
  const [captionText,setCaptionText]=useState("");
  const [interactionReady,setInteractionReady]=useState(false);
  const [audioOn,setAudioOn]=useState(true);
  const [toast,setToast]=useState("");
  const [online,setOnline]=useState(()=>navigator.onLine);
  const video=useRef<HTMLVideoElement>(null);
  const fxAudio=useRef<AudioContext|null>(null);
  const [effectsOn,setEffectsOn]=useState(()=>{try{return localStorage.getItem("levelup-rd-sfx")!=="off"}catch{return true}});
  useEffect(()=>()=>{void fxAudio.current?.close()},[]);
  function toggleEffects(){setEffectsOn(previous=>{const next=!previous;try{localStorage.setItem("levelup-rd-sfx",next?"on":"off")}catch{}return next})}
  function playEffect(kind:"select"|"award"){
    if(!effectsOn)return;
    try {
      const Ctor=window.AudioContext||(window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
      if(!Ctor)return;
      const ctx=fxAudio.current||(fxAudio.current=new Ctor());
      if(ctx.state==="suspended")void ctx.resume().catch(()=>{});
      const start=ctx.currentTime;
      const tones=kind==="award"?[[680,0,.13],[910,.10,.15],[1180,.20,.22]]:[[590,0,.08],[820,.06,.10]];
      tones.forEach(([frequency,delay,duration])=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="sine";osc.frequency.setValueAtTime(frequency,start+delay);osc.frequency.exponentialRampToValueAtTime(frequency*1.07,start+delay+duration);gain.gain.setValueAtTime(.0001,start+delay);gain.gain.exponentialRampToValueAtTime(kind==="award"?.065:.035,start+delay+.015);gain.gain.exponentialRampToValueAtTime(.0001,start+delay+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start(start+delay);osc.stop(start+delay+duration+.02)})
    }catch{/* Sound effects are optional and never block an activity. */}
  }
  const scene=j.scene;
  const recordedScene:Record<number,string>={0:"01",17:"18",18:"19",2:"03",3:"04",5:"06",6:"07",7:"08",8:"09",9:"10",10:"11",12:"13"};
  const recording=recordedScene[scene];
  const hasNarration=scene<13||Boolean(recording);
  const [classic,setClassic]=useState(readClassic);
  useEffect(()=>{const refresh=()=>{setClassic(readClassic());setModal(null)};window.addEventListener("storage",refresh);window.addEventListener("pageshow",refresh);return()=>{window.removeEventListener("storage",refresh);window.removeEventListener("pageshow",refresh)}},[]);
  function changeMode(next:boolean){if(next===classic)return;video.current?.pause();setModal(null);try{localStorage.setItem(MODE_KEY,next?"alternate":"original")}catch{}setClassic(next)}
  useEffect(()=>{const updateOnline=()=>setOnline(navigator.onLine);window.addEventListener("online",updateOnline);window.addEventListener("offline",updateOnline);return()=>{window.removeEventListener("online",updateOnline);window.removeEventListener("offline",updateOnline)}},[]);
  // Hydrate before enabling writes; on a failed read retain device state but never overwrite cloud.
  const [hydratedUser,setHydratedUser]=useState<string|null>(null);
  const [cloudReadUser,setCloudReadUser]=useState<string|null>(null);
  const userId=session?.user.id;
  const hydrated=ready&&!!userId&&hydratedUser===userId;
  useEffect(()=>{
    if(!authReady||!userId)return;
    let active=true;
    setReady(false);setCloudReadUser(null);setHydratedUser(null);
    let local:Journey={...EMPTY};
    let cachedName="";
    try{cachedName=(localStorage.getItem(profileNameKey(userId))||"").trim();const raw=localStorage.getItem(storeFor(userId));if(raw)local={...EMPTY,...JSON.parse(raw)};}catch{}
    local={...local,name:cachedName||local.name};
    const finish=(chosen:Journey,canonical:string,cloudOK:boolean)=>{
      if(!active)return;
      setJ({...chosen,name:canonical||chosen.name});setProfileName(canonical||cachedName);
      setHydratedUser(userId);setCloudReadUser(cloudOK?userId:null);setSync(cloudOK?"saved":"error");setReady(true);
    };
    if(!supabase){finish(local,cachedName,false);return}
    Promise.all([supabase.from("module_progress").select("journey_state").eq("user_id",userId).eq("module_id",MODULE_ID).maybeSingle(),supabase.from("profiles").select("display_name").eq("user_id",userId).maybeSingle()]).then(([progress,profile])=>{
      if(!active)return;
      if(progress.error||profile.error){finish(local,cachedName,false);return}
      const canonical=(profile.data?.display_name||"").trim();
      if(canonical){try{localStorage.setItem(profileNameKey(userId),canonical)}catch{}}
      const raw=progress.data?.journey_state;
      if(raw){
        const remote={...EMPTY,...raw} as Journey;
        const resolution=reconcileProgress(local,remote);
        finish(resolution.chosen,canonical,resolution.safe);
      }else finish(local,canonical,true);
    }).catch(()=>finish(local,cachedName,false));
    return()=>{active=false};
  },[authReady,userId]);
  useEffect(()=>{
    if(!hydrated||!session)return;
    localStorage.setItem(storeFor(session.user.id),JSON.stringify(j));
    // Do not put an unverified/conflicting snapshot into the shared offline upload queue.
    if(cloudReadUser!==session.user.id)return;
    (window as any).LevelUpOfflineProgress?.save(MODULE_ID,j,{xp:j.xp,isComplete:j.completed.includes("reflection"),completedAt:j.completionDate||null});
  },[j,hydrated,session?.user.id,cloudReadUser]);
  useEffect(()=>{if(!supabase){setAuthReady(true);return}let active=true;const timer=window.setTimeout(()=>{if(active)setAuthReady(true)},2500);supabase.auth.getSession().then(({data})=>{if(!active)return;window.clearTimeout(timer);setSession(data.session);setAuthReady(true)}).catch(()=>{if(active)setAuthReady(true)});const {data}=supabase.auth.onAuthStateChange((_event,next)=>{setSession(next);setAuthReady(true)});return()=>{active=false;window.clearTimeout(timer);data.subscription.unsubscribe()}},[]);
  // Cloud hydration is handled above before persistence.
  useEffect(()=>{if(!hydrated||j.mazeXpV1)return;const legacyTips=tipNames.filter(t=>j.completed.includes("tip-"+slug(t))).length;setJ(v=>({...v,xp:v.xp+(legacyTips*25),mazeXpV1:true}));},[hydrated,j.mazeXpV1]);
  useEffect(()=>{if(!session||!supabase||!hydrated||cloudReadUser!==session.user.id)return;setSync("saving");const timer=setTimeout(async()=>{const done=j.completed.includes("reflection");const {error}=await supabase!.from("module_progress").upsert({user_id:session.user.id,module_id:MODULE_ID,journey_state:j,xp:j.xp,is_complete:done,completed_at:j.completionDate||null},{onConflict:"user_id,module_id"});if(!error)(window as any).LevelUpOfflineProgress?.markSynced(MODULE_ID);setSync(error?"error":"saved")},800);return()=>clearTimeout(timer)},[j,session?.user.id,hydrated,cloudReadUser]);
  useEffect(()=>{video.current?.pause();setPlaying(false);setStarted(false);setCaptionText("");setInteractionReady(scene>=13);video.current?.load();},[scene,classic]);
  useEffect(()=>{if(video.current)video.current.playbackRate=j.playbackRate||1},[j.playbackRate,scene]);
  useEffect(()=>{if(classic||!video.current||!hasNarration)return;const t=setTimeout(()=>video.current?.play().catch(()=>{}),220);return()=>clearTimeout(t)},[scene,classic]);
  const required=useMemo(()=>["experience-source","translator","anatomy","keywords","brand","integrity","builder","reflection"],[]);
  const resumeComplete=j.completed.includes("reflection");
  function update(p:Partial<Journey>){setJ(v=>({...v,...p}))}
  function answer(p:Partial<Answers>){setJ(v=>({...v,answers:{...v.answers,...p}}))}
  function complete(id:string,xp:number){const already=j.completed.includes(id);setJ(v=>({...v,xp:v.completed.includes(id)?v.xp:v.xp+xp,completed:v.completed.includes(id)?v.completed:[...v.completed,id],completionDate:id==="reflection"?(v.completionDate||new Date().toISOString()):v.completionDate}));if(!already&&xp>0){playEffect("award");setToast(`+${xp} XP`);setTimeout(()=>setToast(""),1800)}}
  function next(){if(scene===5)update({scene:7});else if(scene<16)update({scene:scene+1})}
  function previous(){if(scene===7)update({scene:5});else if(scene===6)update({scene:5});else if(scene>0)update({scene:scene-1})}
  function toggle(){if(!video.current||!hasNarration)return;playing?video.current.pause():video.current.play().catch(()=>{})}
  function skip(){if(!video.current)return;video.current.pause();try{video.current.currentTime=video.current.duration||0}catch{}setPlaying(false);setStarted(false);setCaptionText("");setInteractionReady(true)}
  function restart(){if(confirm("Restart Resume District and clear this test progress?"))setJ({...EMPTY,name:j.name})}
  async function magic(){if(!supabase||!email.trim())return;const {error}=await supabase.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:authRedirectUrl()}});if(!error)setSent(true)}
  async function beginWithName(name:string){update({name});if(session&&supabase&&!profileName){const {error}=await supabase.from("profiles").upsert({user_id:session.user.id,display_name:name},{onConflict:"user_id",ignoreDuplicates:true});if(!error)setProfileName(name)}}
  if(!authReady||(session&&!hydrated))return <main className="loading">Loading Resume District…</main>;
  if(supabaseConfigured&&!session)return <main className="welcome auth"><section><div className="brand"><b>LU</b><span>LEVEL UP<small>RESUME DISTRICT</small></span></div><p className="kicker">YOUR NEXT DISTRICT IS OPEN</p><h1>Sign in to continue</h1><p>Your Level Up account saves your progress across devices.</p>{sent?<div className="feedback"><b>Check your email</b><p>Use the secure link to return to Resume District.</p></div>:<><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&magic()}/></label><button className="primary" onClick={magic}>Email my sign-in link</button></>}</section></main>;
  if(!j.name)return <main className="welcome"><section><div className="brand"><b>LU</b><span>LEVEL UP<small>RESUME DISTRICT</small></span></div><p className="kicker">INTERVIEW UNLOCKED • EPISODE 1</p><h1>Show what you can do.</h1><p>Turn work, school, caregiving, service, and life experience into résumé-ready evidence.</p><label>What should we call you?<input autoFocus onKeyDown={e=>{const n=(e.target as HTMLInputElement).value.trim();if(e.key==="Enter"&&n)void beginWithName(n)}}/></label><p className="hint">Enter your name and press Enter to begin.</p></section></main>;
  const num=String(scene+1).padStart(2,"0");
  const foundationScene=isFoundationScene(scene);
  const preview=scene>=13&&!foundationScene;
  const bonus=scene===6;
  const visibleSceneCount=12;
  const visibleScene=scene<=5?scene+1:scene===6?6:scene<=12?scene:12;
  const sourceDone=sourceOrder.filter(s=>j.completed.includes("source-"+slug(s))).length;
  const skillDone=skillLessons.filter(s=>j.completed.includes("skill-"+s[0])).length;
  const tipDone=tipNames.filter(t=>j.completed.includes("tip-"+slug(t))).length;
  const bonusUnlocked=j.completed.includes("anatomy")&&tipDone>=3;
  const modeSelector=<div className="rd-mode" role="group" aria-label="Learning environment"><button type="button" aria-pressed={!classic} onClick={()=>changeMode(false)}>Immersive</button><button type="button" aria-pressed={classic} onClick={()=>changeMode(true)}>Classic</button></div>;
  if(classic){
    // Preserve the Immersive story cursor; Classic owns only its lesson cursor.
    if(session&&!j.mazeXpV1)return <main className="loading">Preparing your saved progress…</main>;
    return <main className="rd-classic-host" style={{height:"100dvh",display:"flex",flexDirection:"column",overflow:"hidden",background:"#070c20"}}>
      <header style={{display:"flex",gap:12,alignItems:"center",justifyContent:"space-between",minHeight:56,padding:"8px 16px",background:"#080d1c",color:"#eef8ff",flexWrap:"wrap",flexShrink:0}}>
        {modeSelector}<span role="status" style={{fontSize:13}}>{!supabaseConfigured?"Integration test · device only":sync==="error"?"Device saved · cloud paused":sync==="saving"?"Saving…":sync==="saved"?"Saved to Level Up":"Local"}</span>
        <a style={{color:"#a9e2d9",fontSize:13}} href={PORTAL+"?from=resume-district"}>← Opportunity City</a>
      </header>
      <ClassicCourse key={userId||"preview"} journey={j} apply={setJ} sync={sync} preview={!supabaseConfigured}/>
    </main>
  }
  return <main className={`app ${j.largeText?"large-text":""} ${j.reducedMotion?"reduce-motion":""}`}>
    <header className="topbar">
      <div className="brand"><b>LU</b><span>LEVEL UP<small>RESUME DISTRICT</small></span></div>
      <div className="hud"><span>{titles[scene]}</span><div><i style={{width:`${Math.min((visibleScene/visibleSceneCount)*100,100)}%`}}/></div><small>{preview?"DISTRICT PREVIEW":bonus?"BONUS SCENE":`SCENE ${visibleScene} OF ${visibleSceneCount}`}</small><strong>{j.xp} XP</strong></div>
      <div className="controls">
        {modeSelector}
        <button className="utility-button city-return" onClick={()=>window.location.assign(PORTAL+"?from=resume-district")} aria-label="Back to Opportunity City" title="Back to Opportunity City"><span aria-hidden="true">←</span><b>Opportunity City</b></button>
        <span className={`sync sync-labeled ${sync}`} title={sync==="saved"?"Progress saved to Level Up":sync==="saving"?"Saving progress":sync==="error"?"Cloud save paused — progress remains on this device":"Progress saved on this device"}><span aria-hidden="true">{sync==="error"?"☁̸":"☁"}</span><b>{sync==="saving"?"Saving":sync==="error"?"Device saved":sync==="saved"?"Saved":"Local"}</b></span>
        <button className="scene-source-control" onClick={preview?()=>update({scene:1}):previous} disabled={scene===0} aria-label={preview?"Back to district map":"Previous scene"}>←</button>
        <button className="resume-library" onClick={()=>online&&window.open(MY_RESUMES,"_blank","noopener")} disabled={!online} aria-label={online?"Open My Résumés":"My Résumés requires an internet connection"} title={online?"Open My Résumés":"Available when you are back online"}>{online?"My Résumés":"My Résumés • Online"}</button>
        <button className="utility-button help-button" onClick={()=>setModal("help")} aria-label="Open Resume District help" title="Help"><span aria-hidden="true">?</span><b>Help</b></button>
        <button className="scene-source-control" onClick={()=>setModal("access")} aria-label="Accessibility and scene description">◉</button>
        <button className="scene-source-control" onClick={toggle} disabled={!hasNarration} aria-label={playing?"Pause narration":"Play narration"}>{playing?"Ⅱ":"▶"}</button>
        <button className="scene-source-control" onClick={()=>setAudioOn(v=>!v)} disabled={!hasNarration} aria-label={audioOn?"Mute narration":"Turn on narration"}>{audioOn?"🔊":"🔇"}</button>
        <button className="utility-button effects-button" onClick={toggleEffects} aria-pressed={effectsOn} aria-label={effectsOn?"Sound effects on; turn off":"Sound effects off; turn on"} title={effectsOn?"Turn sound effects off":"Turn sound effects on"}><span aria-hidden="true">♪</span><b>{effectsOn?"Effects on":"Effects off"}</b></button>
        <button className="utility-button clear-button" onClick={restart} aria-label="Clear Resume District progress" title="Clear Resume District progress"><span aria-hidden="true">↻</span><b>Clear</b></button>
      </div>
    </header>
    <section className={`stage ${started?"narration-active":""}`} aria-label={titles[scene]} onClickCapture={e=>{if((e.target as HTMLElement).closest(".skill-zone,.source-zone,.tip-zone,.activity-trigger,.keyword-zone,.digital-zone,.email-zone,.map-zone,.xp-scroll,.foundation-zone,.foundation-guide"))playEffect("select")}}>
      {scene!==0&&<img src={`${ASSETS}/${sceneImageFile(scene)}`} alt={alts[scene]}/>}
      {hasNarration&&<><div className={`caption-mask ${started?"visible":""}`} aria-hidden="true"/><video key={scene} ref={video} aria-label={scene===0?"Nova welcomes you to Resume District":undefined} className={`caption-video ${scene===0?"nova-opening":""} ${recording?"vtt-captions":""}`} src={scene===0?`${ASSETS}/nova-opening-01.mp4`:`${ASSETS}/narration-${recording||num}.${recording?"mp3":"mp4"}`} playsInline muted={!audioOn} preload="auto" onLoadedMetadata={e=>{e.currentTarget.playbackRate=j.playbackRate||1}} onPlay={e=>{e.currentTarget.playbackRate=j.playbackRate||1;setPlaying(true);setStarted(true)}} onTimeUpdate={e=>{if(recording){const track=e.currentTarget.textTracks[0];if(track){if(track.mode!=="hidden")track.mode="hidden";setCaptionText(Array.from(track.activeCues||[]).map(cue=>cue instanceof VTTCue?cue.text:"").join("\n"))}}}} onPause={()=>setPlaying(false)} onEnded={()=>{setPlaying(false);setStarted(false);setInteractionReady(true)}}>{recording&&<track key={scene} ref={node=>{if(node&&node.track.mode!=="hidden")node.track.mode="hidden"}} kind="captions" src={`${ASSETS}/narration-${recording}.vtt`} srcLang="en" label="English captions" onLoad={e=>{e.currentTarget.track.mode="hidden"}}/>}</video></>}
      {recording&&started&&captionText&&<div className="recorded-captions">{captionText}</div>}
      {hasNarration&&started&&<button className="skip" onClick={skip}>Skip narration</button>}
      {hasNarration&&!started&&!playing&&<button className="play-fallback" onClick={toggle}>▶ Play narration & captions</button>}
      {foundationScene&&<FoundationScene scene={scene} open={id=>setModal("foundation:"+id)}/>}
      {scene===1&&<MapHotspots completed={resumeComplete} go={s=>update({scene:s})} info={()=>setModal("skill-tree")}/>}
      {scene===2&&interactionReady&&<><div className="explore-hint">Select each glowing experience • {sourceDone} of 5 explored</div>{sourceOrder.map((s,i)=><button key={s} className={`image-zone source-zone source-${i} ${j.completed.includes("source-"+slug(s))?"done":""}`} onClick={()=>setModal(`source:${s}`)} aria-label={`Explore ${s} experience`}><span>{s}</span></button>)}</>}
      {scene===3&&interactionReady&&<><div className="explore-hint">Explore each skill • {skillDone} of 5 explored</div>{skillLessons.map((s,i)=><button key={s[0]} className={`skill-zone skill-${i} ${j.completed.includes("skill-"+s[0])?"done":""}`} onClick={()=>setModal("skill:"+s[0])} aria-label={`Explore ${s[1]}`}><span>{s[1]}</span></button>)}<button className="activity-trigger translator" onClick={()=>setModal("translator")}>✦ Build a résumé bullet</button></>}
      {scene===4&&interactionReady&&<button className={`image-zone email-zone ${j.completed.includes("email")?"done":""}`} onClick={()=>setModal("email")} aria-label="Open professional email checkpoint"><span>Professional email checkpoint</span><b>Check your professional email</b></button>}
      {scene===5&&interactionReady&&<>
        {bonusUnlocked&&<button className={`image-zone xp-scroll unlocked ${j.completed.includes("recruiter-bonus")?"done":""}`} onClick={()=>update({scene:6})} aria-label="Open recruiter perspective bonus scene"><span>Bonus recruiter perspective</span><b>Bonus XP</b></button>}
        {j.completed.includes("anatomy")&&tipNames.map((x,i)=><button key={x} className={`tip-zone tip-${i} ${j.completed.includes("tip-"+slug(x))?"done":""}`} onClick={()=>{complete("tip-"+slug(x),25);setModal("tip:"+x)}} aria-label={`Explore tip: ${x}`}><span>{x}</span></button>)}
        <div className="explore-hint">{j.completed.includes("anatomy")?tipDone===8?`Maze cleared • 250 XP path completed`:`Explore 3 résumé clues to unlock bonus scene • ${tipDone} of 8 explored • Full maze = 250 XP`:"Begin with résumé anatomy"}</div>
        <button className="activity-trigger anatomy" onClick={()=>setModal("anatomy")}>✦ {j.completed.includes("anatomy")?"Review":"Explore"} résumé anatomy</button>
      </>}
      {scene===6&&interactionReady&&<button className="activity-trigger recruiter" onClick={()=>setModal("recruiter")}>✦ Sort the recruiter stacks</button>}
      {scene===7&&interactionReady&&<button className={`image-zone keyword-zone visible-cue ${j.completed.includes("keywords")?"done":""}`} onClick={()=>setModal("keywords")} aria-label="Enter the Keyword Forge"><span>Enter Keyword Forge</span><b>Forge your keywords</b></button>}
      {scene===8&&interactionReady&&<button className={`image-zone digital-zone visible-cue ${j.completed.includes("brand")?"done":""}`} onClick={()=>setModal("brand")} aria-label="Explore positive digital presence"><span>Explore positive digital presence</span><b>Explore digital presence</b></button>}
      {scene===9&&interactionReady&&<button className="activity-trigger" onClick={()=>setModal("integrity")}>✦ Test résumé integrity</button>}
      {scene===10&&interactionReady&&<button className="activity-trigger" onClick={()=>setModal("builder")}>✦ Review your résumé plan</button>}
      {scene===12&&interactionReady&&!resumeComplete&&<button className="activity-trigger" onClick={()=>setModal("reflection")}>✦ Complete Resume District reflection</button>}
      {scene===12&&resumeComplete&&<div className="completion-actions"><h2>Reflection Complete ✓</h2><p>Put the evidence to work in Resume Builder. Your Level Up account will keep your working résumé and saved targeted versions.</p><div>{online?<a className="primary-action" href={RESUME_BUILDER}>Open Resume Builder →</a>:<button className="primary-action" type="button" disabled title="Available when you are back online">Resume Builder • Online connection required</button>}{online?<a href={MY_RESUMES}>My Résumés</a>:<button type="button" disabled title="Available when you are back online">My Résumés • Online connection required</button>}<button onClick={()=>setModal("review")}>View Resume District Review</button><button onClick={()=>update({scene:1})}>Return to District Map</button><a href={PORTAL}>Enter Interview Arena</a></div></div>}
      {scene===12&&resumeComplete&&<a className="interview-icon-link" href={PORTAL} aria-label="Interview Arena is available after Resume District"><span>Enter Interview Arena</span></a>}
      {preview&&<button className="preview-back" onClick={()=>update({scene:1})}>← Back to District Map</button>}
      {scene<13&&<button className="next-world" onClick={next} aria-label={scene===5?"Continue to Keyword Forge":"Continue to next scene"}><span>Continue</span></button>}
      {toast&&<div className="toast" role="status">{toast}</div>}
    </section>
    {!preview&&<nav className="phase-nav" aria-label="Resume District levels">{phases.slice(0,4).map(([label,start,end],i)=>{const phaseScene=foundationScene?0:scene;const active=phaseScene>=start&&phaseScene<=end,done=phaseScene>end;return <button key={label} disabled={phaseScene<start} className={active?"active":done?"done":""} onClick={()=>update({scene:start})}><span>{done?"✓":i+1}</span>{label}</button>})}</nav>}
    {modal&&<Modal title={modalTitle(modal)} close={()=>setModal(null)}>{modal==="access"?<AccessibilityPanel j={j} scene={scene} onUpdate={p=>update(p)} close={()=>setModal(null)}/>:renderModal(modal,j,answer,complete,()=>setModal(null),s=>update({scene:s}))}</Modal>}
    <span className="sr-only" aria-live="polite">{required.filter(x=>j.completed.includes(x)).length} of {required.length} required activities complete.</span>
  </main>
}

function MapHotspots({completed,go,info}:{completed:boolean;go:(s:number)=>void;info:()=>void}){
  return <>{mapZones.map(z=><button key={z.id} style={{left:z.x+"%",top:z.y+"%",width:z.w+"%",height:z.h+"%"}} className="map-zone" onClick={()=>go(z.scene)} aria-label={`Open ${z.label}`}><span>{z.label}</span></button>)}<button className="map-zone skill-tree" onClick={info} aria-label="Learn about the Career Skill Tree"><span>{completed?"Explore Career Skill Tree":"Career Skill Tree locked — learn how to unlock"}</span></button></>
}
type FoundationZone={id:string;label:string;left:string;top:string;width:string;height:string};
const foundationWhatZones:FoundationZone[]=[
  {id:"contact",label:"Contact information",left:"22%",top:"8%",width:"14%",height:"18%"},
  {id:"summary",label:"Professional summary",left:"26%",top:"28%",width:"14%",height:"18%"},
  {id:"skills",label:"Skills",left:"71%",top:"15%",width:"15%",height:"20%"},
  {id:"experience",label:"Experience",left:"71%",top:"36%",width:"16%",height:"20%"},
  {id:"education",label:"Education and training",left:"70%",top:"57%",width:"17%",height:"21%"},
];
const foundationWhyZones:FoundationZone[]=[
  {id:"opportunity",label:"Explore an opportunity",left:"24%",top:"8%",width:"23%",height:"49%"},
  {id:"introduce",label:"Introduce your qualifications",left:"54%",top:"18%",width:"18%",height:"37%"},
  {id:"conversation",label:"A possible conversation",left:"79%",top:"12%",width:"19%",height:"40%"},
];
function FoundationScene({scene,open}:{scene:number;open:(id:string)=>void}){
 const zones=scene===FOUNDATION_WHAT?foundationWhatZones:foundationWhyZones;
 const [seen,setSeen]=useState<string[]>([]);
 useEffect(()=>setSeen([]),[scene]);
 return <>
  <div className="foundation-hint"><strong>{scene===FOUNDATION_WHAT?"What is a résumé?":"Why does a résumé matter?"}</strong><span>{scene===FOUNDATION_WHAT?"A résumé introduces your skills and experience to an employer. Select each glowing symbol to explore what it can contain.":"A résumé can help an employer see your fit. Explore the opportunity, résumé, and conversation doorway."}</span><button type="button" className="foundation-guide" onClick={()=>open(scene===FOUNDATION_WHAT?"what":"why")}>Read Nova's guide</button></div>
  {zones.map(z=><button type="button" key={z.id} className={`foundation-zone ${seen.includes(z.id)?"done":""}`} style={{left:z.left,top:z.top,width:z.width,height:z.height}} aria-label={z.label} onClick={()=>{setSeen(v=>v.includes(z.id)?v:[...v,z.id]);open(z.id)}}><span>{z.label}</span></button>)}
  <span className="sr-only" aria-live="polite">{seen.length} of {zones.length} items explored</span>
 </>
}
function Modal({title,close,children}:{title:string;close:()=>void;children:React.ReactNode}){return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}><section className="modal" role="dialog" aria-modal="true" aria-label={title}><header><div><p className="kicker">RESUME DISTRICT • SKILL LAB</p><h2>{title}</h2></div><button className="close" onClick={close} aria-label="Close">×</button></header>{children}</section></div>}
function Choices({label,items,value,onChange,multi=false}:{label:string;items:string[];value?:string|string[];onChange:(v:any)=>void;multi?:boolean}){const chosen=(x:string)=>Array.isArray(value)?value.includes(x):value===x;return <fieldset><legend>{label}</legend><div className="choices">{items.map(x=><button key={x} className={chosen(x)?"selected":""} onClick={()=>multi?onChange(Array.isArray(value)?(chosen(x)?value.filter(v=>v!==x):[...value,x]):[x]):onChange(x)}>{chosen(x)?"✓ ":""}{x}</button>)}</div></fieldset>}
function Field({label,value,onChange,placeholder=""}:{label:string;value?:string;onChange:(v:string)=>void;placeholder?:string}){return <label>{label}<input value={value||""} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/></label>}
function AccessibilityPanel({j,scene,onUpdate,close}:{j:Journey;scene:number;onUpdate:(p:Partial<Journey>)=>void;close:()=>void}){
  return <>
    <div className="scene-description"><strong>Describe this scene</strong><p>{alts[scene]}</p></div>
    <div className="accessibility-options" aria-label="Accessibility preferences">
      <label className="preference-row"><span><strong>Larger interface text</strong><small>Increases controls and readable text without changing the artwork.</small></span><input type="checkbox" checked={j.largeText} onChange={e=>onUpdate({largeText:e.target.checked})}/></label>
      <label className="preference-row"><span><strong>Reduce motion</strong><small>Turns off pulses and decorative movement.</small></span><input type="checkbox" checked={j.reducedMotion} onChange={e=>onUpdate({reducedMotion:e.target.checked})}/></label>
      <fieldset className="speed-options"><legend>Narration speed</legend><div>{[0.75,1,1.25,1.5].map(rate=><button key={rate} type="button" className={j.playbackRate===rate?"selected":""} aria-pressed={j.playbackRate===rate} onClick={()=>onUpdate({playbackRate:rate})}>{rate}×</button>)}</div></fieldset>
    </div>
    <p className="caption-note">Captions are included with narration. You can pause, replay, mute, change speed, or skip narration without losing access to the scene.</p>
    <button className="primary" onClick={close}>Return to Resume District</button>
  </>
}
function renderModal(kind:string,j:Journey,answer:(p:Partial<Answers>)=>void,complete:(id:string,xp:number)=>void,close:()=>void,go:(s:number)=>void){
  const a=j.answers;
  if(kind.startsWith("foundation:")){const lesson=foundationLessons[kind.slice(11)];return lesson?<><div className="micro"><p>{lesson.body}</p></div><button className="primary" onClick={close}>Return to the scene</button></>:null;}
  if(kind.startsWith("source:")){
    const source=kind.slice(7) as Source,l=sourceLessons[source],saved=a.experienceResponses?.[source]||{skills:[],note:""};
    const fit=a.experienceFit?.[source];
    const save=(p:Partial<{skills:string[];note:string}>)=>answer({
      experienceResponses:{...(a.experienceResponses||{}),[source]:{...saved,...p}},
      experienceSource:source,
      experienceSkills:p.skills||saved.skills,
      experienceNote:p.note??saved.note
    });
    const setFit=(choice:"use"|"not-me")=>answer({experienceFit:{...(a.experienceFit||{}),[source]:choice}});
    const finish=(choice:"use"|"not-me")=>{
      answer({experienceFit:{...(a.experienceFit||{}),[source]:choice}});
      complete("source-"+slug(source),50);
      close();
    };
    return <>
      <p>{l.body}</p>
      <div className="source-fit-check">
        <b>Is this part of your experience?</b>
        <div className="source-fit-actions">
          <button className={fit==="use"?"selected":""} onClick={()=>setFit("use")}>Yes — I have experience like this • 50 XP</button>
          <button className="honest-exit" onClick={()=>finish("not-me")}>No — this doesn’t fit me • 50 XP</button>
        </div>
      </div>
      {fit==="use"&&<>
        <Choices label="Which skills can this experience show?" items={l.skills} value={saved.skills} multi onChange={v=>save({skills:v})}/>
        <Field label="What is one example from your experience?" value={saved.note} onChange={v=>save({note:v})} placeholder="A short, truthful example"/>
        <div className="source-outcomes">
          <button className="primary" disabled={!saved.skills.length||!saved.note.trim()} onClick={()=>finish("use")}>Save this experience • 50 XP</button>
        </div>
      </>}
      <p className="source-integrity-note">Exploring every option helps you notice what fits. If it does not fit your experience, choose No and move on—no example is required.</p>
    </>
  }
  if(kind.startsWith("skill:")){const id=kind.slice(6),s=skillLessons.find(x=>x[0]===id)!,reflection=a.skillReflections?.[id]||"";return <><div className="micro"><h3>{s[1]} in action</h3><p>{s[2]}</p><h3>Why employers value it</h3><p>{s[3]}</p></div><p>Have you used this skill?</p><button type="button" aria-pressed={reflection!=="Not used yet"} onClick={()=>answer({skillReflections:{...(a.skillReflections||{}),[id]:reflection==="Not used yet"?"":reflection}})}>Yes — I have used this skill</button><button type="button" aria-pressed={reflection==="Not used yet"} onClick={()=>answer({skillReflections:{...(a.skillReflections||{}),[id]:"Not used yet"}})}>No — I have not used this skill yet</button>{reflection!=="Not used yet"&&<Field label="Where have you used this skill?" value={reflection} onChange={v=>answer({skillReflections:{...(a.skillReflections||{}),[id]:v}})} placeholder="A short example from work, school, home, or your community"/>}<button className="primary" disabled={!reflection.trim()} onClick={()=>{complete("skill-"+id,25);close()}}>Skill explored • 25 XP</button></>}
  if(kind==="translator")return <ExperienceTranslator answers={a} already={j.completed.includes("translator")} save={p=>{answer(p);complete("translator",125);close()}}/>;
  if(kind==="ats")return <ATSActivity completed={j.completed} complete={complete} close={close}/>;
  if(kind.startsWith("tip:")){const t=kind.slice(4),copy:Record<string,string>={"Too Long":"Keep the most relevant evidence easy to scan. More words do not always mean more value.","No Focus":"Aim the résumé at a target role. Relevant evidence helps a recruiter understand your fit quickly.","Unprofessional":"Use consistent formatting, an appropriate email address, and language you would confidently discuss in an interview.","Confusing Templates":"Simple structure helps recruiters—and applicant tracking systems—find your skills and experience.","ATS Scanner":"Applicant tracking systems often look for readable structure and relevant terms from the posting.","ATS Approved":"Clear headings, standard fonts, and truthful job-relevant keywords are safer than decorative complexity.","Right Path":"Choose clarity, evidence, relevance, and honesty at every step.","Résumé Quest Tip":"A strong résumé earns the next conversation. It does not need to tell your whole life story."};return <><div className="micro"><h3>{t}</h3><p>{copy[t]}</p></div><button className="primary" onClick={close}>Got it</button></>}
  if(kind==="email")return <EmailCheckpoint done={()=>{answer({emailTakeaway:"Use a recognizable, name-based email address without jokes, provocative language, or distracting numbers."});complete("email",75);close()}}/>;
  if(kind==="anatomy")return <AnatomyActivity already={j.completed.includes("anatomy")} finish={()=>{complete("anatomy",50);close()}}/>;
  if(kind==="recruiter")return <Recruiter j={j} answer={answer} complete={complete} close={close}/>;
  if(kind==="keywords")return <Challenge prompt="A posting asks for customer service, accurate records, and teamwork. Which bullet is better tailored?" options={["Helped customers and did other tasks.","Assisted customers, maintained accurate order records, and coordinated with teammates during busy shifts."]} correct={1} explain="The second bullet uses relevant language and concrete evidence without making unsupported claims." done={()=>{answer({keywordTakeaway:"Use truthful keywords from the posting and prove them with specific evidence."});complete("keywords",75);close()}}/>;
  if(kind==="brand")return <Challenge prompt="Before applying, what is the strongest next step?" options={["Delete every account immediately.","Review public content, privacy settings, username, and profile information.","Assume employers never search online."]} correct={1} explain="A thoughtful review protects privacy and supports the professional story you want to tell." done={()=>{answer({digitalTakeaway:"Review public content, privacy settings, usernames, and profile information before applying."});complete("brand",50);close()}}/>;
  if(kind==="integrity")return <Challenge prompt="Which résumé choice is honest and strong?" options={["Claim a manager title because you sometimes helped new coworkers.","Say nothing about helping new coworkers.","Supported onboarding by demonstrating routine tasks and answering new-employee questions."]} correct={2} explain="Strengthening truthful experience is good résumé writing. Inventing a title is not." done={()=>{answer({integrityTakeaway:"Describe real contributions strongly without changing titles or inventing authority."});complete("integrity",75);close()}}/>;
  if(kind==="builder")return <><h3>Your résumé evidence</h3><div className="draft"><b>Saved bullet</b><p>{a.bullet||"Return to Transferable Skills to create your first bullet."}</p></div><Choices label="What support would help next?" items={["Start my first résumé","Improve my current résumé","Review keywords","Get Career Coach feedback","Prepare for applications"]} value={a.support} onChange={v=>answer({support:v})}/><button className="primary" disabled={!a.support} onClick={()=>{complete("builder",50);close()}}>Save résumé plan</button></>;
  if(kind==="reflection")return <><Choices label="Which lesson helped you level up most?" items={["My experience counts","Transferable skills","Professional email","Keywords","Tailoring a résumé","Digital presence","Résumé integrity"]} value={a.lesson} onChange={v=>answer({lesson:v})}/><Field label="What experience can you add this week?" value={a.addThisWeek} onChange={v=>answer({addThisWeek:v})}/><Choices label="What are you most likely to do next?" items={["Create my first résumé","Update my résumé","Apply for jobs","Review my social media","Meet with my Career Coach"]} value={a.nextAction} onChange={v=>answer({nextAction:v})}/><button className="primary" disabled={!a.lesson||!a.addThisWeek||!a.nextAction} onClick={()=>{complete("reflection",100);close()}}>Complete Resume District</button></>;
  if(kind==="review")return <Review j={j}/>;
  if(kind==="skill-tree")return <><div className="micro"><h3>Career Skill Tree</h3><p>This future career-exploration pathway will help you connect your interests and strengths with local labor-market opportunities, explore career families, and identify skills worth building next.</p><h3>How it unlocks</h3><p>Complete Resume District, Interview Arena, First Day Challenge, and Money Moves. You can always open this panel to see what is ahead.</p></div><button className="primary" onClick={close}>Back to the map</button></>;
  if(kind==="help")return <><div className="micro help-guide"><h3>Resume District controls</h3><p><b>Opportunity City</b> returns you to the Level Up city without clearing your Resume District progress.</p><p><b>Cloud save</b> shows whether your progress is saved, saving, or temporarily stored on this device.</p><p><b>Glowing hotspots</b> mark places you can select to explore, practice, or complete an activity.</p><p><b>Audio controls</b> let you play or pause narration and turn narration sound on or off. Captions remain available with narrated scenes.</p><p><b>Clear</b> restarts Resume District only after you confirm the reset.</p><p>Your XP tracks completed learning interactions. It is progress—not a score.</p></div><button className="primary" onClick={close}>Got it</button></>;
  return <><h3>Accessibility</h3><p>{alts[j.scene]}</p><p>Narration can be paused, muted, replayed, or skipped. Captions are included in the narrated video. All learning hotspots work by keyboard and touch, with visible focus.</p><button className="primary" onClick={close}>Done</button></>;
}
function EmailCheckpoint({done}:{done:()=>void}){const [index,setIndex]=useState(0),[pick,setPick]=useState<boolean|null>(null),[correct,setCorrect]=useState(0);const card=emailCards[index];function choose(v:boolean){setPick(v);if(v===card[1])setCorrect(c=>c+1)}function advance(){if(index===emailCards.length-1){done();return}setIndex(i=>i+1);setPick(null)}return <><p>Choose whether each fictional address is professional for a job search. Then flip the card to see why.</p><div className="email-progress">{index+1} of {emailCards.length}</div><article className={`email-card ${pick!==null?"flipped":""}`}><div><strong>{card[0]}</strong>{pick===null?<div className="email-actions"><button onClick={()=>choose(true)}>Professional</button><button onClick={()=>choose(false)}>Needs work</button></div>:<div className="email-answer"><b>{pick===card[1]?"✓ Strong call":"Take another look"}</b><p>{card[2]}</p><p>Recommended: <strong>{card[1]?"Professional":"Needs work"}</strong></p></div>}</div></article>{pick!==null&&<button className="primary" onClick={advance}>{index===emailCards.length-1?`Finish checkpoint • ${correct+(pick===card[1]?0:0)} reviewed`:"Next email"}</button>}</>}
function Recruiter({j,answer,complete,close}:{j:Journey;answer:(p:Partial<Answers>)=>void;complete:(id:string,xp:number)=>void;close:()=>void}){
  const stacks=[["Rejected","Too generic, hard to read, or unsupported claims."],["Maybe Candidates","Some relevant evidence, but the fit is not yet clear."],["Strong Candidates","Relevant skills are backed by specific, readable evidence."],["Interview Invites","The résumé makes the recruiter want to learn more."]];
  return <><p>Recruiters make fast comparisons. Explore the stacks, then capture one change that could move a résumé forward.</p><div className="flip-grid">{stacks.map(x=><details key={x[0]}><summary>{x[0]}<small>See the recruiter lens</small></summary><p>{x[1]}</p></details>)}</div><Choices label="Where should a résumé with relevant, specific evidence go?" items={stacks.map(x=>x[0])} value={j.answers.recruiterStack} onChange={v=>answer({recruiterStack:v})}/><Field label="What would move your résumé to the next stack?" value={j.answers.recruiterTakeaway} onChange={v=>answer({recruiterTakeaway:v})} placeholder="One change you can make"/><button className="primary" disabled={j.answers.recruiterStack!=="Strong Candidates"||!j.answers.recruiterTakeaway} onClick={()=>{complete("recruiter-bonus",100);close()}}>Save bonus takeaway • 100 XP</button></>
}
function Challenge({prompt,options,correct,explain,done}:{prompt:string;options:string[];correct:number;explain:string;done:()=>void}){const [pick,setPick]=useState<number|null>(null);return <><h3>{prompt}</h3><div className="challenge">{options.map((x,i)=><button className={pick===i?(i===correct?"right":"wrong"):""} onClick={()=>setPick(i)} key={x}>{x}</button>)}</div>{pick!==null&&<div className="feedback"><b>{pick===correct?"Strong choice":"Look again"}</b><p>{explain}</p></div>}<button className="primary" disabled={pick!==correct} onClick={done}>Save and continue</button></>}
function Review({j}:{j:Journey}){const a=j.answers;const explored=sourceOrder.map(s=>{const r=a.experienceResponses?.[s],fit=a.experienceFit?.[s];if(fit==="not-me")return `${s}: explored — not part of my experience`;return r?.note?`${s}: ${r.skills.join(", ")} — ${r.note}`:""}).filter(Boolean).join(" | ");const skillUses=skillLessons.map(s=>a.skillReflections?.[s[0]]?`${s[1]}: ${a.skillReflections[s[0]]}`:"").filter(Boolean).join(" | ");const rows=[["Experience explored",explored||"Not yet captured"],["Skills in my life",skillUses||"Not yet captured"],["Résumé bullet",a.bullet||"Not yet captured"],["Professional email",a.emailTakeaway||"Not yet captured"],["Recruiter perspective",a.recruiterTakeaway||"Bonus activity not completed"],["Keyword / ATS takeaway",a.keywordTakeaway||"Not yet captured"],["Digital presence",a.digitalTakeaway||"Not yet captured"],["Integrity",a.integrityTakeaway||"Not yet captured"],["Résumé plan",a.support||"Not yet captured"],["Most useful lesson",a.lesson||"Not yet captured"],["Experience to add",a.addThisWeek||"Not yet captured"],["Next step",a.nextAction||"Not yet captured"]];return <div className="review"><div className="review-head"><div><p className="kicker">RESUME DISTRICT REVIEW</p><h3>{j.name}'s next career-coach conversation</h3></div><strong>{j.xp} XP</strong></div><p className="takeaway">You explored how life experience becomes workplace evidence—and how a clear, honest résumé can earn the next conversation.</p><dl>{rows.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><section className="coach"><h3>Career coach conversation starter</h3><p>“Which experience gives us the strongest evidence for the role you want next, and how can we tailor that evidence to a real job posting?”</p></section><footer><span>🏅 Resume District completed {j.completionDate?new Date(j.completionDate).toLocaleDateString():""}</span><button className="primary" onClick={()=>window.print()}>Print / Save as PDF</button></footer></div>}
type TranslatorDrafts={clearDirect:string;skillsForward:string};
function ExperienceTranslator({answers:a,already,save}:{answers:Answers;already:boolean;save:(p:Partial<Answers>)=>void}){
  const [story,setStory]=useState(a.task||"");
  const [details,setDetails]=useState(a.result||"");
  const [question,setQuestion]=useState("");
  const [reply,setReply]=useState("");
  const [followups,setFollowups]=useState(0);
  const [drafts,setDrafts]=useState<TranslatorDrafts|null>(null);
  const [bullet,setBullet]=useState(a.bullet||"");
  const [confirmed,setConfirmed]=useState(false);
  const [manual,setManual]=useState(!supabaseConfigured||!navigator.onLine);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [online,setOnline]=useState(navigator.onLine);
  const mounted=useRef(true);
  const pending=useRef(false);
  useEffect(()=>{mounted.current=true;const change=()=>setOnline(navigator.onLine);window.addEventListener("online",change);window.addEventListener("offline",change);return()=>{mounted.current=false;window.removeEventListener("online",change);window.removeEventListener("offline",change)}},[]);
  const canAI=!!supabase&&online;
  function resetSuggestions(){setQuestion("");setReply("");setFollowups(0);setDrafts(null);setConfirmed(false);setMessage("")}
  function selectBullet(value:string){setBullet(value);setConfirmed(false)}
  async function generate(){
    if(pending.current||!story.trim()||!canAI||!supabase)return;
    if(question&&!reply.trim())return;
    const extra=[details.trim(),question?reply.trim():""].filter(Boolean).join("\n");
    if(question&&reply.trim())setDetails(extra);
    setQuestion("");setReply("");setDrafts(null);setConfirmed(false);setMessage("");setBusy(true);pending.current=true;
    try{
      const {data:auth,error:authError}=await supabase.auth.getSession();
      if(authError||!auth.session)throw new Error("Sign in to use Nova.");
      // The existing authenticated resume-ai bullet mode performs a structured generation and an integrity check.
      const {data,error}=await supabase.functions.invoke("resume-ai",{body:{mode:"bullet",evidence:{story:story.trim(),context:extra,skill:"",targetRole:"",occupationCode:""}}});
      if(!mounted.current)return;
      if(error||!data)throw new Error("Nova is temporarily unavailable.");
      if(data.integrityFailed){setMessage("Nova could not verify the wording against your experience. Add a specific detail or write your own bullet.");return}
      if(data.needsClarification){
        if(followups>=2){setMessage("Nova needs more specific evidence. Add details about your own actions, or finish using the manual option.");return}
        setFollowups(n=>n+1);
        setQuestion(typeof data.question==="string"&&data.question.trim()?data.question.slice(0,260):"What were you personally responsible for doing?");
        return;
      }
      if(typeof data.clearDirect!=="string"||!data.clearDirect.trim()||typeof data.skillsForward!=="string"||!data.skillsForward.trim())throw new Error("Nova did not return two usable drafts.");
      setDrafts({clearDirect:data.clearDirect.trim(),skillsForward:data.skillsForward.trim()});setManual(false);
    }catch{
      if(mounted.current)setMessage("Nova could not generate suggestions right now. Your experience is still here. Try again or write your own bullet.");
    }finally{pending.current=false;if(mounted.current)setBusy(false)}
  }
  return <div className="translator-nova">
    <p>Everyday experiences can show workplace skills. Describe something you actually did; you don't need to know résumé language yet.</p>
    <label>1. Tell us about something you've done.<textarea maxLength={2200} rows={3} disabled={busy} value={story} onChange={e=>{setStory(e.target.value);resetSuggestions()}} placeholder="For example, I built a model airplane or helped organize a school fundraiser."/></label>
    <label>Any additional details or results? (optional)<textarea maxLength={900} rows={2} disabled={busy} value={details} onChange={e=>{setDetails(e.target.value);resetSuggestions()}} placeholder="What did you personally do? How did you do it? What happened?"/></label>
    {question&&<div className="micro"><h3>Nova has a follow-up question</h3><p>{question}</p><label>Your response<textarea rows={2} maxLength={Math.max(0,900-details.length-1)} disabled={busy} value={reply} onChange={e=>setReply(e.target.value)}/></label></div>}
    {canAI?<button type="button" className="primary" disabled={busy||!story.trim()||!!question&&!reply.trim()} onClick={()=>void generate()}>{busy?"Nova is working…":question?"Send details to Nova":drafts?"Generate new suggestions":"Explore my experience with Nova"}</button>:<div className="feedback"><b>Nova is not connected in this session.</b><p>You can still complete this activity by writing your own bullet. AI assistance requires a signed-in, online Level Up session.</p></div>}
    {message&&<div className="feedback" role="status">{message}</div>}
    {drafts&&<div className="translator-options"><h3>2. Choose a suggested résumé bullet</h3><p>Both versions describe the same experience. Pick the wording that best reflects what you actually did.</p>{([["Direct approach",drafts.clearDirect],["Skills-focused approach",drafts.skillsForward]] as const).map(([label,value])=><button key={label} type="button" className="translator-option" aria-pressed={bullet===value} onClick={()=>selectBullet(value)}><b>{label}</b><span>{value}</span><small>{bullet===value?"✓ Selected":"Select this version"}</small></button>)}</div>}
    {!manual&&!drafts&&<button type="button" disabled={busy} onClick={()=>{setManual(true);setConfirmed(false)}}>Write my own bullet instead</button>}
    {(manual||drafts||!!a.bullet)&&<div className="draft"><h3>3. Review your résumé bullet</h3>{manual&&<p>Write one sentence using an action verb, your actual contribution, and a skill or result only when supported. For example: “Organized donated supplies and prepared materials for a school fundraiser.” This is an example, not an AI-generated suggestion for your experience.</p>}<label>Your editable résumé bullet<textarea maxLength={600} rows={3} disabled={busy} value={bullet} onChange={e=>selectBullet(e.target.value)}/></label><label className="translator-confirm"><input type="checkbox" disabled={busy} checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>I confirm this wording accurately describes my own experience.</label><button type="button" className="primary" disabled={busy||!story.trim()||!bullet.trim()||!confirmed} onClick={()=>save({task:story.trim(),result:details.trim(),bullet:bullet.trim()})}>{already?"Save revised résumé bullet":"Save my résumé bullet · 125 XP"}</button></div>}
  </div>
}
function slug(x:string){return x.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function modalTitle(k:string){if(k.startsWith("foundation:"))return foundationLessons[k.slice(11)]?.title||"Resume District";if(k.startsWith("source:"))return k.slice(7)+" Experience";if(k.startsWith("skill:"))return "Transferable Skill";if(k.startsWith("tip:"))return "Résumé Quest Tip";return ({translator:"Experience Translator",email:"Professional Email Checkpoint",anatomy:"Résumé Anatomy",recruiter:"Recruiter Perspective — Bonus",keywords:"Keyword Forge",brand:"Digital Presence Check",integrity:"Integrity Crossroads",builder:"Résumé Readiness",reflection:"Resume District Reflection",review:"Resume District Review",help:"Help",access:"Accessibility","skill-tree":"Career Skill Tree"} as Record<string,string>)[k]||"Resume District"}

const anatomySections=[["Contact","Name, phone, professional email and location—not a full street address.","Jordan Rivera · Phoenix, AZ · jordan@example.com · 555-0100"],["Summary","A targeted snapshot of the value you offer.","Dependable entry-level candidate with experience supporting community projects and coordinating team tasks."],["Skills","Relevant, honest skills that appear in the target posting.","Teamwork · Organization · Communication"],["Experience","Evidence of what you did and the value it created.","Community volunteer — Organized donated supplies and worked with volunteers to prepare distribution tables."],["Education","School, credentials, training and relevant certifications.","High School Diploma · Example High School"]] as const;
function AnatomyActivity({already,finish}:{already:boolean;finish:()=>void}){
 const [seen,setSeen]=useState<string[]>([]);const [active,setActive]=useState("");
 return <><p>Select each section to see where it belongs and why employers need it.</p><div className="rd-anatomy"><div>{anatomySections.map(([name,desc])=><div key={name}><button type="button" aria-pressed={active===name} onClick={()=>{setActive(name);setSeen(v=>v.includes(name)?v:[...v,name])}}>{seen.includes(name)?"✓ ":""}{name}</button>{active===name&&<p>{desc}</p>}</div>)}</div><div className="rd-paper" aria-label="Fictional sample résumé">{anatomySections.map(([name,,example])=><section key={name} data-active={active===name}><h3>{name}</h3><p>{example}</p></section>)}</div></div><p>{seen.length} of 5 sections explored</p><button className="primary" disabled={!already&&seen.length!==5} onClick={finish}>{already?"Close review":"Complete résumé anatomy · 50 XP"}</button></>
}
function ATSActivity({completed,complete,close}:{completed:string[];complete:(id:string,xp:number)=>void;close:()=>void}){
 const [seen,setSeen]=useState<string[]>([]);const ids=["tip-ats-scanner","tip-ats-approved"];const ready=ids.every(id=>completed.includes(id)||seen.includes(id));
 return <><p>Applicant tracking systems vary. Clear, truthful, readable information helps employers find relevant evidence.</p><div className="rd-ats"><section><h3>How ATS works</h3><p>Software may parse résumé text and help recruiters locate qualifications. Use relevant terms honestly.</p><button onClick={()=>setSeen(v=>v.includes(ids[0])?v:[...v,ids[0]])}>{seen.includes(ids[0])||completed.includes(ids[0])?"✓ Reviewed":"Mark reviewed"}</button></section><section><h3>Formatting best practices</h3><p>Use standard headings, a simple single-column layout, readable fonts and the requested file type. Avoid image-only résumés, decorative tables and important details in headers or footers.</p><button onClick={()=>setSeen(v=>v.includes(ids[1])?v:[...v,ids[1]])}>{seen.includes(ids[1])||completed.includes(ids[1])?"✓ Reviewed":"Mark reviewed"}</button></section></div><div className="rd-ats"><section className="rd-paper"><h3>Recommended</h3><p>Jordan Rivera</p><hr/><h3>Experience</h3><p>Organized donated supplies.</p><h3>Skills</h3><p>Teamwork · Planning</p></section><section className="rd-paper"><h3>Avoid unnecessary complexity</h3><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}><div style={{background:"#e0b8cf",padding:8}}>Photo<br/>Icons<br/>Ratings ★★★</div><div style={{background:"#dbe1f3",padding:8}}>Text boxes<br/>Decorative headings<br/>Split content</div></div></section></div><button className="primary" disabled={!ready} onClick={()=>{ids.forEach(id=>complete(id,25));close()}}>Complete both sections</button></>
}


