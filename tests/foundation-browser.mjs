import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'chrome'});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
async function checkNarration(number, words){
 const video=page.locator('.caption-video');
 await video.waitFor();
 assert.match(await video.getAttribute('src'),number==='01'?/nova-opening-01\.mp4$/:new RegExp(`narration-${number}\\.mp3$`));
 assert.match(await video.locator('track').getAttribute('src'),new RegExp(`narration-${number}\\.vtt$`));
 try{await page.waitForFunction(()=>{const v=document.querySelector('.caption-video');return v && v.readyState>=1 && v.textTracks.length && v.textTracks[0].cues?.length>0},null,{timeout:10000})}catch(e){console.log('media diagnostics',await video.evaluate(v=>({src:v.currentSrc,readyState:v.readyState,networkState:v.networkState,error:v.error?.message,code:v.error?.code,trackMode:v.textTracks[0]?.mode,cues:v.textTracks[0]?.cues?.length,trackReady:v.querySelector('track')?.readyState,canPlay:v.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')})));throw e}
 await video.evaluate(async v=>{v.currentTime=.5;await v.play()});
 await page.waitForFunction(expected=>document.querySelector('.recorded-captions')?.textContent?.includes(expected),words);
 const state=await video.evaluate(v=>({paused:v.paused,duration:v.duration,cues:v.textTracks[0].cues.length}));
 assert.equal(state.paused,false);assert.ok(state.duration>1);assert.ok(state.cues>0);
}
try {
 await page.goto('http://127.0.0.1:4173/Resume_District/',{waitUntil:'domcontentloaded'});
 const name=page.getByLabel('Name for your Level Up profile');
 await name.waitFor({timeout:20000}); await name.fill('Test Learner'); await name.press('Enter');
 const stage=page.locator('.stage'); await stage.waitFor();
 const next=page.locator('[data-shell="continue"]');
 await next.waitFor({state:'visible'});
 await checkNarration('01','Welcome to Resume District');
 assert.ok(await page.locator('.nova-opening').evaluate(v=>v.videoWidth>0));
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.nova-opening')).opacity==='1');
 await page.locator('[data-shell="audio"]').click(); assert.equal(await page.locator('.caption-video').evaluate(v=>v.muted),true);
 await page.locator('[data-shell="audio"]').click(); assert.equal(await page.locator('.caption-video').evaluate(v=>v.muted),false);
 await page.locator('[data-shell="play"]').click(); assert.equal(await page.locator('.caption-video').evaluate(v=>v.paused),true);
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
 await checkNarration('03','When you hear');
 await page.locator('[data-shell="skip"]').click(); await page.locator('.source-zone').first().waitFor();
 await page.locator('[data-shell="previous"]').click();
 await page.locator('.stage[aria-label="Why a Résumé Matters"]').waitFor();
 assert.deepEqual(errors,[]);
 console.log('Four narrations and timed captions, playback controls, hotspots, skip, and scene navigation passed.');
} finally {await browser.close()}
