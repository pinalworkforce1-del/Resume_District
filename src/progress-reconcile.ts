// Never choose a snapshot solely by XP when it would discard participant answers.
type ProgressSnapshot={xp:number;completed:string[];answers:object;completionDate:string};
export type Reconciliation<T>={chosen:T;safe:boolean;reason:string};
function covers(a:unknown,b:unknown):boolean{
  if(b===undefined||b===null||b==="")return true;
  if(Array.isArray(b))return Array.isArray(a)&&JSON.stringify(a)===JSON.stringify(b);
  if(typeof b==="object"){
    if(!a||typeof a!=="object"||Array.isArray(a))return false;
    return Object.entries(b).every(([key,value])=>covers((a as Record<string,unknown>)[key],value));
  }
  return a===b;
}
function preserves(a:ProgressSnapshot,b:ProgressSnapshot){
  const ids=new Set(a.completed);
  return a.xp>=b.xp&&b.completed.every(id=>ids.has(id))&&(!b.completionDate||!!a.completionDate)&&covers(a.answers,b.answers);
}
export function reconcileProgress<T extends ProgressSnapshot>(local:T,remote:T):Reconciliation<T>{
  const localPreserves=preserves(local,remote),remotePreserves=preserves(remote,local);
  if(localPreserves&&remotePreserves)return {chosen:remote,safe:true,reason:"equivalent progress"};
  if(localPreserves)return {chosen:local,safe:true,reason:"local preserves cloud progress"};
  if(remotePreserves)return {chosen:remote,safe:true,reason:"cloud preserves device progress"};
  return {chosen:local,safe:false,reason:"conflicting progress or answers"};
}
