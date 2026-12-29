import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage();
try{
 await page.goto(pathToFileURL(resolve('Resume_District_First_4_Audio_Review.html')).href);
 assert.match(await page.locator('#title').textContent(),/Welcome to Resume District/);
 assert.equal(await page.locator('#steps button').count(),4);
 for(const [i,phrase] of ['Welcome to Resume District','Before we begin','Alex spots an opportunity','When you hear'].entries()){
  await page.locator('#steps button').nth(i).click();
  await page.locator('#audio').evaluate(async a=>{a.currentTime=.5;await a.play()});
  await page.waitForFunction(expected=>document.querySelector('#caption').textContent.includes(expected),phrase);
 }
 console.log('Standalone audio review opens locally and shows captions for all four recordings.');
}finally{await browser.close()}
