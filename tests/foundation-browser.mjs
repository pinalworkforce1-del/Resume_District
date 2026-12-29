import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}});
try {
 await page.goto('http://127.0.0.1:4173/Resume_District/',{waitUntil:'domcontentloaded'});
 const name=page.getByLabel('Name for your Level Up profile');
 await name.waitFor({timeout:20000}); await name.fill('Test Learner'); await name.press('Enter');
 const stage=page.locator('.stage'); await stage.waitFor();
 const next=page.locator('[data-shell="continue"]');
 await next.waitFor({state:'visible'}); await next.click();
 await page.locator('.stage[aria-label="What Is a Résumé?"]').waitFor({timeout:10000});
 assert.match(await stage.locator('img').getAttribute('src'),/slide-18\.webp$/);
 assert.equal(await page.locator('.foundation-zone').count(),5);
 for(const button of await page.locator('.foundation-zone').all()){
   await button.click(); await page.getByRole('dialog').waitFor(); await page.getByRole('button',{name:'Close',exact:true}).click();
 }
 await next.click();
 await page.locator('.stage[aria-label="Why a Résumé Matters"]').waitFor({timeout:10000});
 assert.match(await stage.locator('img').getAttribute('src'),/slide-19\.webp$/);
 assert.equal(await page.locator('.foundation-zone').count(),3);
 for(const button of await page.locator('.foundation-zone').all()){
   await button.click(); await page.getByRole('dialog').waitFor(); await page.getByRole('button',{name:'Close',exact:true}).click();
 }
 await next.click();
 await page.locator('.stage[aria-label="No Experience? Look Again"]').waitFor({timeout:10000});
 await page.locator('[data-shell="previous"]').click();
 await page.locator('.stage[aria-label="Why a Résumé Matters"]').waitFor();
 console.log('Foundation scenes, hotspots, and forward/back navigation passed.');
} finally {await browser.close()}
