import fs from 'node:fs';

function assert(cond, msg){ if(!cond){ throw new Error(msg); } console.log('PASS:', msg); }

const src = fs.readFileSync('src/ResumeDistrict.tsx','utf8');
const css = fs.readFileSync('src/level-up-standard.css','utf8');
const shell = fs.readFileSync('src/level-up-shell.ts','utf8');
const main = fs.readFileSync('src/main.tsx','utf8');

assert(src.includes('// OPPORTUNITY_CITY_CLEANUP_V1'), 'cleanup transform applied');
const route = fs.readFileSync('src/foundation-route.ts','utf8');
assert(route.includes('[0, FOUNDATION_WHAT, FOUNDATION_WHY, 2, 3, 5, 7, 8, 9, 10, 12]'), 'core Resume route includes the foundation scenes');
assert(src.includes('nextImmersiveScene(scene)'), 'forward routing uses the foundation-aware route');
assert(!src.includes('Interview Arena is now unlocked.'), 'legacy direct Interview unlock copy removed');
assert(!src.includes('Return to District Map'), 'legacy district-map return removed');
assert(src.includes('Return to Opportunity City'), 'completion returns to Opportunity City');
assert(src.includes('Check your professional email'), 'professional email checkpoint moved into retained flow');
assert(src.includes('className="next-world shell-continue-trigger"'), 'learner-facing in-image next hotspot replaced by hidden shell trigger');
assert(src.includes('(scene<12||foundationScene)&&<button className="next-world shell-continue-trigger"'), 'forward shell trigger includes foundation scenes and stops at completion');
assert(main.includes('import "./level-up-standard.css";') && main.includes('import "./level-up-shell";'), 'Level Up UX shell is loaded');
assert(shell.includes('data-shell="continue"') && shell.includes('currentContinue()?.click()'), 'right-rail Continue owns forward movement');
assert(!src.includes('stage-art-fill') && !src.includes('backgroundImage:`url(${ASSETS}/slide-${num}.webp)`'), 'clean scene artwork is rendered directly without duplicate background');
assert(css.includes('.level-up-standard .stage>img{object-fit:cover!important') && css.includes('mask-image:none!important'), 'clean scene artwork fills the stage without the legacy footer mask');
assert(!css.includes('background-size:116% auto!important') && !css.includes('.stage-art-fill'), 'legacy zoom/fill workaround is removed');
assert(css.includes('.level-up-standard .caption-video{object-fit:cover!important'), 'caption/narration layer aligns to the clean 16:9 scene');
assert(css.includes('rgba(0,0,0,.60)') && css.includes('height:11%'), 'caption backdrop uses approved semi-transparent lower strip over the artwork');

const expectedNarration = {
  'public/assets/resume/scenes/narration-01.mp4': 1768076,
  'public/assets/resume/scenes/narration-09.mp4': 602588,
  'public/assets/resume/scenes/narration-13.mp4': 501377,
};
for (const [file,size] of Object.entries(expectedNarration)) {
  assert(fs.existsSync(file), `${file} exists`);
  assert(fs.statSync(file).size === size, `${file} matches replacement upload size`);
}

const expectedCleanScenes = {
  'public/assets/resume/scenes/slide-01.webp': 514066,
  'public/assets/resume/scenes/clean-slide-03.webp': 593490,
  'public/assets/resume/scenes/clean-slide-04.webp': 540810,
  'public/assets/resume/scenes/clean-slide-06.webp': 446178,
  'public/assets/resume/scenes/clean-slide-07.webp': 373366,
  'public/assets/resume/scenes/clean-slide-08.webp': 496280,
  'public/assets/resume/scenes/clean-slide-09.webp': 417680,
  'public/assets/resume/scenes/clean-slide-10.webp': 446054,
  'public/assets/resume/scenes/slide-11.webp': 367218,
  'public/assets/resume/scenes/clean-slide-13.webp': 305862,
  'public/assets/resume/scenes/slide-18.webp': 473884,
  'public/assets/resume/scenes/slide-19.webp': 410694,
};
for (const [file,size] of Object.entries(expectedCleanScenes)) {
  assert(fs.existsSync(file), `${file} exists`);
  assert(fs.statSync(file).size === size, `${file} matches cleaned scene asset`);
}

console.log('\nResume District clean-scene verification passed.');

