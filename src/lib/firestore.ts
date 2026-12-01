import { AUTH_EVENT,getStoredProfile,getStoredProfiles,updateStoredProfile } from "@/lib/auth";
import type { PortfolioItem,UserProfile } from "@/types";
// Persistencia local exclusiva de perfiles y portfolio.
// El flujo de pedidos y notificaciones está en lib/orders.ts.
const KEY="printlink3d_local_database_v1",EVENT="printlink3d:data-changed";
function safe(){return typeof window!=="undefined"&&typeof localStorage!=="undefined"}
function read(){if(!safe())return {} as Record<string,unknown>;try{return JSON.parse(localStorage.getItem(KEY)||"{}") as Record<string,unknown>}catch{return {}}}
function uid(){return typeof crypto!=="undefined"&&"randomUUID" in crypto?crypto.randomUUID():String(Date.now())}
function emit(data:Record<string,unknown>){localStorage.setItem(KEY,JSON.stringify(data));window.dispatchEvent(new Event(EVENT))}
export async function getUserProfile(userId:string):Promise<UserProfile|null>{return getStoredProfile(userId)}
export async function updateUserProfile(userId:string,patch:Partial<UserProfile>){updateStoredProfile(userId,patch)}
export function subscribeWorkers(cb:(items:UserProfile[])=>void):()=>void{
 const next=()=>cb(getStoredProfiles().filter(p=>p.role==="worker"));
 if(!safe()){cb([]);return ()=>{}}
 const store=(e:StorageEvent)=>{if(!e.key||e.key==="printlink3d_local_users_v1")next()};
 window.addEventListener(AUTH_EVENT,next);window.addEventListener("storage",store);next();
 return ()=>{window.removeEventListener(AUTH_EVENT,next);window.removeEventListener("storage",store)};
}
export function subscribePortfolio(workerId:string,cb:(items:PortfolioItem[])=>void):()=>void{
 const next=()=>cb(((read().portfolioItems||[]) as PortfolioItem[]).filter(p=>p.workerId===workerId).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
 if(!safe()){cb([]);return ()=>{}}
 const store=(e:StorageEvent)=>{if(e.key===KEY)next()};
 window.addEventListener(EVENT,next);window.addEventListener("storage",store);next();
 return ()=>{window.removeEventListener(EVENT,next);window.removeEventListener("storage",store)};
}
export async function createPortfolioItem(input:Omit<PortfolioItem,"id"|"createdAt">){
 const d=read(),list=(d.portfolioItems||[]) as PortfolioItem[];
 d.portfolioItems=[{...input,id:uid(),createdAt:new Date().toISOString()},...list];emit(d);
}
export async function deletePortfolioItem(itemId:string){const d=read();d.portfolioItems=((d.portfolioItems||[]) as PortfolioItem[]).filter(i=>i.id!==itemId);emit(d)}
