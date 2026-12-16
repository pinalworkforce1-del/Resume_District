import assert from "node:assert/strict";
import test from "node:test";
import {CLASSIC_AWARDS,classicSnapshot,mergeClassic} from "../src/classic-progress.ts";
import {reconcileProgress} from "../src/progress-reconcile.ts";
const empty=()=>({name:"Synthetic",scene:7,xp:0,completed:[],answers:{skillReflections:{teamwork:"A prior reflection"}},completionDate:"",mazeXpV1:true});
test("exact 1,275 available points across canonical activity IDs",()=>assert.equal(Object.values(CLASSIC_AWARDS).reduce((a,b)=>a+b),1275));
test("mode switches preserve story scene, answers and earned points; replay is idempotent",()=>{
 let j=empty(),s=classicSnapshot(j);
 s.page=4;s.xp=99999;s.completed=["skill-teamwork","bogus"];s.answers.skillRecognition={teamwork:1};
 j=mergeClassic(j,s);assert.equal(j.xp,25);assert.equal(j.scene,7);assert.equal(j.answers.skillReflections.teamwork,"A prior reflection");assert.deepEqual(j.completed,["skill-teamwork"]);
 const saved=classicSnapshot(j);assert.equal(saved.page,4);assert.equal(saved.answers.skillRecognition.teamwork,1);assert.equal(mergeClassic(j,saved).xp,25);
});
test("legacy completions unlock review without fabricating answers",()=>{
 let j={...empty(),xp:300,completed:["source-sports","anatomy","tip-too-long","reflection"],completionDate:"2026-11-01T00:00:00.000Z"};
 let s=classicSnapshot(j);assert(s.legacy.includes("source-sports"));assert.equal(s.answers.experienceFit.Sports,undefined);assert.deepEqual(s.anatomySeen,[0,1,2,3,4]);
 j=mergeClassic(j,s);assert.equal(j.xp,300);assert.equal(j.completionDate,"2026-11-01T00:00:00.000Z");
});
test("validated skill and source awards; honest no is equal credit",()=>{
 let j=empty(),s=classicSnapshot(j);s.completed=["skill-teamwork","source-sports","source-volunteering"];s.answers.skillRecognition={teamwork:0};s.answers.experienceFit={Sports:"not-me",Volunteering:"use"};s.answers.experienceResponses={Volunteering:{skills:["Service"],note:"Helped visitors"}};
 j=mergeClassic(j,s);assert.equal(j.xp,50);assert.deepEqual(j.completed,["source-sports"]);s.savedSources.Volunteering=true;s.answers.skillRecognition.teamwork=1;
 j=mergeClassic(j,s);assert.equal(j.xp,125);assert.equal(j.answers.experienceResponses.Volunteering.note,"Helped visitors");
});
test("reflection cannot mark completion prematurely",()=>{
 const j=empty(),s=classicSnapshot(j);s.completed=["reflection"];s.answers.lesson="Test";s.answers.addThisWeek="Test";s.answers.nextAction="Test";const next=mergeClassic(j,s);assert.equal(next.completionDate,"");assert.equal(next.xp,0);
});
test("all approved required awards, optional recruiter and feedback, canonical completion",()=>{
 let j=empty(),s=classicSnapshot(j);s.completed=Object.keys(CLASSIC_AWARDS);s.page=16;s.answers.skillRecognition={teamwork:1,leadership:0,communication:2,reliability:1,problem:0};s.answers.experienceFit=Object.fromEntries(["Sports","Volunteering","School Projects","Teamwork","Caregiving"].map(n=>[n,"not-me"]));s.anatomySeen=[0,1,2,3,4];s.emailPicks={0:0,1:0,2:0,3:1,4:1};s.quizPicks=Object.fromEntries(s.completed.filter(i=>i.startsWith("tip-")).map(i=>[i,1]));s.comparisonSeen=[0,1,2];s.answers.lesson="Skills";s.answers.addThisWeek="Volunteer work";s.answers.nextAction="Build a résumé";s.survey={ratings:[5,4,5],comment:"Synthetic feedback",status:"saved"};
 j=mergeClassic(j,s);assert.equal(j.xp,1275);assert(j.completed.includes("reflection"));assert(j.completionDate);assert.equal(j.classicState.survey.comment,"Synthetic feedback");assert.equal(mergeClassic(j,s).xp,1275);
});
test("Classic state never silently discarded in cloud reconciliation",()=>{
 const remote=empty(),s=classicSnapshot(remote);s.comparisonSeen=[0,1];s.page=9;s.video=false;
 const local=mergeClassic(remote,s);const r=reconcileProgress(local,remote);assert(r.safe);assert.equal(r.chosen.classicState.page,9);assert.equal(r.chosen.classicState.video,false);
});
