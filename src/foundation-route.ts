/** Existing scene IDs remain stable so saved immersive and Classic progress continue to work. */
export const FOUNDATION_WHAT = 17;
export const FOUNDATION_WHY = 18;
export const CORE_SCENES = [0, FOUNDATION_WHAT, FOUNDATION_WHY, 2, 3, 5, 7, 8, 9, 10, 12] as const;
export function isFoundationScene(scene:number){return scene===FOUNDATION_WHAT||scene===FOUNDATION_WHY}
export function normalizeScene(scene:number){
  if(isFoundationScene(scene))return scene;
  if(scene===1)return 0;
  if(scene===4)return 3;
  if(scene===11)return 10;
  if(scene>=13)return 12;
  return scene;
}
const next:Record<number,number>={0:FOUNDATION_WHAT,[FOUNDATION_WHAT]:FOUNDATION_WHY,[FOUNDATION_WHY]:2,2:3,3:5,5:7,6:7,7:8,8:9,9:10,10:12};
const previous:Record<number,number>={[FOUNDATION_WHAT]:0,[FOUNDATION_WHY]:FOUNDATION_WHAT,2:FOUNDATION_WHY,3:2,5:3,6:5,7:5,8:7,9:8,10:9,12:10};
export const nextImmersiveScene=(scene:number)=>next[scene];
export const previousImmersiveScene=(scene:number)=>previous[scene];
export function visibleImmersiveScene(scene:number){return scene===6?6:Math.max(1,CORE_SCENES.indexOf(scene as (typeof CORE_SCENES)[number])+1)}

/** Fresh paths avoid serving outdated scene artwork from an existing offline cache. */
export function sceneImageFile(scene:number){
 const num=String(scene+1).padStart(2,"0");
 return `${[2,3,5,6,7,8,9,12].includes(scene)?"clean-slide":"slide"}-${num}.webp`;
}
