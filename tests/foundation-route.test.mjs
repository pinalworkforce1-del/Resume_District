import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_SCENES,FOUNDATION_WHAT,FOUNDATION_WHY,normalizeScene,sceneImageFile,nextImmersiveScene,previousImmersiveScene,visibleImmersiveScene} from '../src/foundation-route.ts';
test('new learners encounter the two foundation scenes before existing experience activity',()=>{
 assert.deepEqual(CORE_SCENES,[0,17,18,2,3,5,7,8,9,10,12]);
 for(let i=0;i<CORE_SCENES.length-1;i++)assert.equal(nextImmersiveScene(CORE_SCENES[i]),CORE_SCENES[i+1]);
 assert.equal(nextImmersiveScene(12),undefined);
});
test('backtracking, the bonus scene, and progress labels use the correct order',()=>{
 for(let i=1;i<CORE_SCENES.length;i++)assert.equal(previousImmersiveScene(CORE_SCENES[i]),CORE_SCENES[i-1]);
 assert.equal(previousImmersiveScene(6),5);assert.equal(nextImmersiveScene(6),7);
 assert.equal(visibleImmersiveScene(FOUNDATION_WHAT),2);assert.equal(visibleImmersiveScene(FOUNDATION_WHY),3);assert.equal(visibleImmersiveScene(6),6);
});
test('existing saved scene IDs retain their original place and newly added IDs survive hydration',()=>{
 for(const scene of [0,2,3,5,6,7,8,9,10,12,17,18])assert.equal(normalizeScene(scene),scene);
 assert.equal(normalizeScene(1),0);assert.equal(normalizeScene(4),3);assert.equal(normalizeScene(11),10);assert.equal(normalizeScene(13),12);assert.equal(normalizeScene(16),12);
});

test('clean artwork uses new URLs so prior offline caches do not serve retired HUD images',()=>{
 for(const [scene,n] of [[2,"03"],[3,"04"],[5,"06"],[6,"07"],[7,"08"],[8,"09"],[9,"10"],[12,"13"]])assert.equal(sceneImageFile(scene),`clean-slide-${n}.webp`);
 assert.equal(sceneImageFile(17),"slide-18.webp");assert.equal(sceneImageFile(18),"slide-19.webp");
});
