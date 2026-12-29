import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'chrome'});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
async function checkNarration(number, words){
 const video=page.locator('.caption-video');
 await video.waitFor();
 assert.equal(await video.locator('track').evaluate(el=>el.track.mode),'hidden');
 assert.equal(await video.locator('track').getAttribute('default'),null);
 assert.match(await video.getAttribute('src'),number==='01'?/nova-opening-01\.mp4$/:new RegExp(`narration-${number}\\.mp3$`));
 assert.match(await video.locator('track').getAttribute('src'),new RegExp(`narration-${number}\\.vtt$`));
 try{await page.waitForFunction(()=>{const v=document.querySelector('.caption-video');return v && v.readyState>=1 && v.textTracks.length && v.textTracks[0].cues?.length>0},null,{timeout:10000})}catch(e){console.log('media diagnostics',await video.evaluate(v=>({src:v.currentSrc,readyState:v.readyState,networkState:v.networkState,error:v.error?.message,code:v.error?.code,trackMode:v.textTracks[0]?.mode,cues:v.textTracks[0]?.cues?.length,trackReady:v.querySelector('track')?.readyState,canPlay:v.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')})));throw e}
 await video.evaluate(async v=>{v.currentTime=.5;await v.play()});
 await page.waitForFunction(expected=>document.querySelector('.recorded-captions')?.textContent?.includes(expected),words);
 const state=await video.evaluate(v=>({paused:v.paused,duration:v.duration,cues:v.textTracks[0].cues.length}));
 assert.equal(state.paused,false);assert.ok(state.duration>1);assert.ok(state.cues>0);
 assert.equal(await video.locator('track').evaluate(el=>el.track.mode),'hidden');
}
try {
 await page.goto('http://127.0.0.1:4173/Resume_District/',{waitUntil:'domcontentloaded'});
 const name=page.getByLabel('Name for your Level Up profile');
 await name.waitFor({timeout:20000}); await name.fill('Test Learner'); await name.press('Enter');
 const stage=page.locator('.stage'); await stage.waitFor();
 const next=page.locator('[data-shell="continue"]');
 await next.waitFor({state:'visible'});
 assert.equal(await stage.locator('img').count(),0);
 await page.waitForFunction(()=>{const v=document.querySelector('.nova-opening');return v && v.readyState>=2 && getComputedStyle(v).opacity==='1'});
 await checkNarration('01','Welcome to Resume District');
 assert.ok(await page.locator('.nova-opening').evaluate(v=>v.videoWidth>0));
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.nova-opening')).opacity==='1');
 await page.locator('[data-shell="audio"]').click(); assert.equal(await page.locator('.caption-video').evaluate(v=>v.muted),true);
 await page.locator('[data-shell="audio"]').click(); assert.equal(await page.locator('.caption-video').evaluate(v=>v.muted),false);
 await page.locator('[data-shell="play"]').click(); assert.equal(await page.locator('.caption-video').evaluate(v=>v.paused),true);
 assert.equal(await stage.locator('img').count(),0);
 assert.equal(await page.locator('.nova-opening').evaluate(v=>getComputedStyle(v).opacity),'1');
 await page.locator('[data-shell="replay"]').click(); await page.waitForFunction(()=>!document.querySelector('.caption-video').paused);
 await next.click();
 await page.locator('.stage[aria-label="What Is a Résumé?"]').waitFor({timeout:10000});
 assert.match(await stage.locator('img').getAttribute('src'),/slide-18\.webp$/);
 await checkNarration('18','Before we begin');
 assert.equal(await page.locator('.foundation-zone').count(),5);
 for(const button of await page.locator('.foundation-zone').all()){
   await button.click(); await page.getByRole('dialog').waitFor(); await page.getByRole('button',{name:'Close',exact:true}).click();
 }
 await next.click();
 await page.locator('.stage[aria-label="Why a Résumé Matters"]').waitFor({timeout:10000});
 assert.match(await stage.locator('img').getAttribute('src'),/slide-19\.webp$/);
 await checkNarration('19','Alex spots an opportunity');
 assert.equal(await page.locator('.foundation-zone').count(),3);
 for(const button of await page.locator('.foundation-zone').all()){
   await button.click(); await page.getByRole('dialog').waitFor(); await page.getByRole('button',{name:'Close',exact:true}).click();
 }
 await next.click();
 await page.locator('.stage[aria-label="No Experience? Look Again"]').waitFor({timeout:10000});
 assert.match(await stage.locator('img').getAttribute('src'),/clean-slide-03\.webp$/);
 await checkNarration('03','When you hear');
 await page.locator('[data-shell="skip"]').click(); await page.locator('.source-zone').first().waitFor();
 await page.locator('[data-shell="previous"]').click();
 await page.locator('.stage[aria-label="Why a Résumé Matters"]').waitFor();
 await next.click();
 await page.locator('.stage[aria-label="No Experience? Look Again"]').waitFor();
 await next.click();
 await page.locator('.stage[aria-label="Transferable Skills Unlocked"]').waitFor();
 await checkNarration('04','Skills don’t belong');
 await next.click();
 await page.locator('.stage[aria-label="Build the Right Path"]').waitFor();
 await checkNarration('06','Alex has reached');
 await page.locator('[data-shell="skip"]').click();
 await page.getByRole('button',{name:'Explore résumé anatomy'}).click();
 for(const label of ['Contact','Summary','Skills','Experience','Education']) await page.getByRole('dialog').getByRole('button',{name:label,exact:true}).click();
 await page.getByRole('button',{name:'Complete résumé anatomy · 50 XP'}).click();
 for(const label of ['Too Long','No Focus','Unprofessional']){
   await page.getByRole('button',{name:`Explore tip: ${label}`}).click();
   await page.getByRole('dialog').getByRole('button',{name:'Close'}).click();
 }
 await page.getByRole('button',{name:'Open recruiter perspective bonus scene'}).click();
 await page.locator('.stage[aria-label="Recruiter Perspective"]').waitFor();
 await checkNarration('07','Bonus opportunity');
 await next.click();
 for(const [title,num,phrase] of [
  ['The Keyword Forge','08','Welcome to the Keyword Forge'],
  ['Protect Your Brand','09','Your professional story'],
  ['Integrity Unlocked','10','A strong résumé'],
  ['Your Résumé, Built','11','Look how far Alex']]){
   await page.locator(`.stage[aria-label="${title}"]`).waitFor();
   await checkNarration(num,phrase); await next.click();
 }
 await page.locator('.stage[aria-label="Level Up Reflection"]').waitFor();
 await checkNarration('13','Before you leave Resume District');
 assert.deepEqual(errors,[]);
 console.log('Four narrations and timed captions, playback controls, hotspots, skip, and scene navigation passed.');
} finally {await browser.close()}
