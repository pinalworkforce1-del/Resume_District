import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1365,height:900}});
 // Never let a synthetic browser write live progress or load real media.
 await page.route("**/functions/v1/levelup-media-links",r=>r.abort());
 await page.addInitScript(()=>localStorage.setItem("level-up-home-world-v1","alternate"));
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:4173/Resume_District/");
 const name=page.locator(".welcome input");await name.fill("Synthetic learner");await name.press("Enter");
 const f=page.frameLocator('iframe[title="Resume District Classic learning journey"]');
 await f.getByRole("heading",{name:"What is a résumé?",exact:true}).waitFor();
 assert.equal(await f.getByRole("switch",{name:"Show Nova’s video"}).isChecked(),true);
 await f.getByRole("switch",{name:"Show Nova’s video"}).uncheck();
 for(let i=0;i<4;i++)await f.getByRole("button",{name:"Continue →",exact:true}).click();
 await f.getByRole("heading",{name:"Recognize the skill in action"}).waitFor();
 const cont=f.getByRole("button",{name:"Continue →",exact:true});
 assert.equal(await cont.isEnabled(),false);
 const skills=["Teamwork","Leadership","Communication","Reliability","Problem Solving"];
 for(let i=0;i<skills.length;i++){
   await f.locator(".activity .info .options").getByRole("button",{name:skills[i],exact:true}).click();
   await f.getByRole("button",{name:/Complete scenario/}).click();
   if(i<4){assert.equal(await cont.isEnabled(),false);await f.getByRole("button",{name:"Keep exploring"}).click();}
 }
 assert.equal(await f.locator("#points").textContent(),"125");assert.equal(await cont.isEnabled(),true);
 await cont.click();await f.getByRole("heading",{name:"Explore your experience"}).waitFor();
 await f.getByRole("button",{name:"No — this doesn’t fit me"}).click();
 assert.equal(await f.locator("#points").textContent(),"175");
 assert.equal(await cont.isEnabled(),false);
 await page.getByRole("button",{name:"Immersive",exact:true}).click();
 await page.locator("main.app").waitFor();
 assert.equal((await page.locator(".hud strong").textContent()).trim(),"175 XP");
 await page.getByRole("button",{name:"Classic",exact:true}).click();
 await f.getByRole("heading",{name:"Explore your experience"}).waitFor();
 assert.equal(await f.locator("#points").textContent(),"175");
 assert.equal(await f.getByRole("switch",{name:"Show Nova’s video"}).isChecked(),false);
 assert.equal(await cont.isEnabled(),false);
 await f.getByRole("button",{name:"No — this doesn’t fit me"}).click();
 assert.equal(await f.locator("#points").textContent(),"175");
 await f.getByRole("button",{name:"Keep exploring"}).click();
 for(let i=0;i<4;i++){
   await f.getByRole("button",{name:"No — this doesn’t fit me"}).click();
   if(i<3)await f.getByRole("button",{name:"Keep exploring"}).click();
 }
 assert.equal(await f.locator("#points").textContent(),"375");
 assert.equal(await cont.isEnabled(),true);
 await page.setViewportSize({width:390,height:844});
 const dims=await f.locator("body").evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));
 assert(dims.scroll<=dims.client+1,JSON.stringify(dims));
 assert.deepEqual(errors,[]);
 console.log("PASS: live React shell + Classic frame: default video, gating, 5 skills, 5 sources, mode switch, points and preference preservation, mobile width.");
}finally{await browser.close()}
