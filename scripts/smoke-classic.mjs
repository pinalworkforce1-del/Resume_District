import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage();
 await page.addInitScript(()=>localStorage.setItem("level-up-home-world-v1","alternate"));
 await page.goto("http://127.0.0.1:4173/Resume_District/");
 const name=page.locator(".welcome input");
 await name.fill("Synthetic Test Participant");await name.press("Enter");
 await page.locator(".rd-classic").waitFor();
 const xp=async n=>assert.equal((await page.locator(".rd-controls strong").textContent()).trim(),n+" XP");
 await xp(0);
 for(const width of [1365,390]){
  await page.setViewportSize({width,height:900});
  for(const lesson of ["Professional email","Keywords and job descriptions","Digital presence","Résumé integrity","Your résumé plan","Reflection and next steps","Build a clear résumé"]){
   await page.getByRole("button",{name:lesson,exact:true}).click();
   const layout=await page.locator(".rd-panel").evaluate(panel=>{
    const p=panel.getBoundingClientRect(),footer=panel.querySelector(".rd-actions").getBoundingClientRect();
    return {overflow:[...panel.querySelectorAll(".rd-card")].some(card=>{const r=card.getBoundingClientRect();return r.bottom>p.bottom+1||r.right>p.right+1||r.bottom>footer.top+1||r.height>300&&card.parentElement===panel}),footerContained:footer.bottom<=p.bottom+1};
   });
   assert.equal(layout.overflow,false,`Card overflow: ${lesson} at ${width}px`);
   assert.equal(layout.footerContained,true,`Footer overflow: ${lesson} at ${width}px`);
  }
 }
 await page.setViewportSize({width:1365,height:900});
 console.log("PASS: standalone card and footer containment at desktop and mobile widths");

 await page.getByRole("button",{name:"Your experience counts",exact:true}).click();
 await page.locator(".rd-card").filter({hasText:"Sports"}).click();
 await page.getByRole("button",{name:/No — this doesn.t fit me/}).click();
 await xp(50);
 await page.locator(".rd-card").filter({hasText:"Sports"}).click();
 await page.getByRole("button",{name:/No — this doesn.t fit me/}).click();
 await xp(50);
 await page.getByRole("button",{name:"Immersive",exact:true}).click();
 await page.locator("main.app").waitFor();
 assert.equal((await page.locator(".hud strong").textContent()).trim(),"50 XP");
 await page.getByRole("button",{name:"Classic",exact:true}).click();
 await xp(50);
 await page.locator("#level-up-scene-rail").waitFor({state:"detached"});
 assert.match(await page.locator(".rd-card").filter({hasText:"Sports"}).textContent(),/Completed/);
 await page.getByRole("button",{name:"Build a clear résumé",exact:true}).click();
 await page.locator(".rd-card").filter({hasText:"Résumé anatomy"}).click();
 const finish=page.getByRole("button",{name:"Complete résumé anatomy · 50 XP"});
 assert.equal(await finish.isEnabled(),false);
 for(const name of ["Contact","Summary","Skills","Experience","Education"])await page.getByRole("button",{name,exact:true}).click();
 await finish.click();await xp(100);
 await page.locator(".rd-card").filter({hasText:"ATS: How it works"}).click();
 const review=page.getByRole("button",{name:"Mark reviewed",exact:true});
 const finishATS=page.getByRole("button",{name:"Complete both sections",exact:true});
 assert.equal(await review.count(),2);
 assert.equal(await finishATS.isEnabled(),false);
 await review.first().click();
 assert.equal(await review.count(),1);
 assert.equal(await finishATS.isEnabled(),false);
 await review.first().click();
 assert.equal(await review.count(),0);
 assert.equal(await finishATS.isEnabled(),true);
 await page.getByRole("button",{name:"Complete both sections"}).click();await xp(150);
 await page.getByRole("button",{name:"Immersive",exact:true}).click();
 await page.getByRole("button",{name:"Classic",exact:true}).click();await xp(150);
 assert.match(await page.locator(".rd-card").filter({hasText:"ATS: How it works"}).textContent(),/Completed/);
 console.log("PASS: shared session XP, duplicate protection, mode switching, anatomy and ATS");
}finally{await browser.close()}
