import { getCurrentUser, getStoredProfile } from "@/lib/auth";
import { distanceKm, MATCH_RADIUS_KM } from "@/lib/areas";
export type OrderStatus="published"|"awaiting_payment"|"paid"|"in_production"|"shipping"|"delivered"|"cancelled";
export type Quote={materialCost:number;machineCost:number;service:number;shipping:number;platformFee:number;total:number;weight:number;hours:number};
export type Order={
 id:string; clientId:string;clientName:string;title:string;description:string;material:string;color:string;
 quantity:number;infill:number;grams:number;hours:number;dueDate:string;address:string;area:string;
 modelId?:string;imageUrl?:string;objFileName?:string;objFileSize?:number;quote:Quote;
 status:OrderStatus;workerId?:string;workerName?:string;tracking?:string;eta?:string;
 createdAt:string;updatedAt:string
};
export type Alert={id:string;userId:string;orderId:string;title:string;body:string;createdAt:string;read:boolean};
type Data={orders?:Order[];alerts?:Alert[];[key:string]:unknown};
const KEY="printlink3d_local_database_v1",EVENT="printlink3d:data-changed";
function storage(){return typeof window!=="undefined"&&typeof localStorage!=="undefined"}
function read():Data{if(!storage())return {orders:[],alerts:[]};try{return JSON.parse(localStorage.getItem(KEY)||"{}") as Data}catch{return {orders:[],alerts:[]}}}
function write(d:Data){if(!storage())throw Error("Datos locales no disponibles");localStorage.setItem(KEY,JSON.stringify(d));window.dispatchEvent(new Event(EVENT))}
const id=()=>typeof crypto!=="undefined"&&"randomUUID" in crypto?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2);
function current(role?:"client"|"worker"){const user=getCurrentUser();if(!user)throw Error("Iniciá sesión para continuar.");const p=getStoredProfile(user.uid);if(!p||role&&p.role!==role)throw Error("No tenés permiso para esta acción.");return {user,profile:p}}
export const statusText:Record<OrderStatus,string>={
 published:"Buscando impresor",awaiting_payment:"Pendiente de pago",paid:"Pago confirmado",in_production:"En producción",
 shipping:"En camino",delivered:"Entregado",cancelled:"Cancelado"
};
const pricePerGram:Record<string,number>={PLA:250,PETG:320,Resina:500,TPU:420,ABS:330};
export function makeQuote(material:string,grams:number,hours:number,quantity:number):Quote{
 const qty=Math.max(1,Math.floor(quantity)||1),w=Math.max(1,grams),h=Math.max(.2,hours);
 const materialCost=Math.round(w*(pricePerGram[material]||250)*qty);
 const machineCost=Math.round(h*(material==="Resina"?950:700)*qty);
 const service=1900,shipping=4200;
 const platformFee=Math.round((materialCost+machineCost+service)*.12);
 return {materialCost,machineCost,service,shipping,platformFee,total:materialCost+machineCost+service+shipping+platformFee,weight:w*qty,hours:h*qty};
}
function list():Order[]{return read().orders||[]}
function notify(d:Data,userId:string,orderId:string,title:string,body:string){
 d.alerts=[{id:id(),userId,orderId,title,body,createdAt:new Date().toISOString(),read:false},...(d.alerts||[])];
}
export function subscribeOrders(cb:(items:Order[])=>void):()=>void{
 const emit=()=>cb(list().sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
 if(!storage()){cb([]);return ()=>{}}
 const onStorage=(e:StorageEvent)=>{if(e.key===KEY)emit()};
 window.addEventListener(EVENT,emit);window.addEventListener("storage",onStorage);emit();
 return ()=>{window.removeEventListener(EVENT,emit);window.removeEventListener("storage",onStorage)};
}
export function subscribeAlerts(uid:string,cb:(alerts:Alert[])=>void){
 const emit=()=>cb((read().alerts||[]).filter(a=>a.userId===uid).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
 if(!storage()){cb([]);return ()=>{}}
 const onStorage=(e:StorageEvent)=>{if(e.key===KEY)emit()};
 window.addEventListener(EVENT,emit);window.addEventListener("storage",onStorage);emit();
 return ()=>{window.removeEventListener(EVENT,emit);window.removeEventListener("storage",onStorage)};
}
export function readAlerts(uid:string){
 const d=read();d.alerts=(d.alerts||[]).map(a=>a.userId===uid?{...a,read:true}:a);write(d);
}
export function visibleForWorker(o:Order,workerId:string):{allowed:boolean;distance:number|null;reason:string}{
 const p=getStoredProfile(workerId),distance=distanceKm(o.area,p?.area);
 if(!p?.area)return {allowed:false,distance,reason:"Completá tu zona en Mi cuenta."};
 if(distance===null)return {allowed:false,distance,reason:"No hay una zona compatible."};
 if(distance>MATCH_RADIUS_KM)return {allowed:false,distance,reason:"Fuera del radio de cobertura."};
 if(!p.materials?.includes(o.material))return {allowed:false,distance,reason:"Material no disponible en tu taller."};
 return {allowed:true,distance,reason:"Dentro de tu zona de cobertura"};
}
export function nearbyOpenOrders(workerId:string):Order[]{return list().filter(o=>o.status==="published"&&visibleForWorker(o,workerId).allowed)}
export type OrderDraft=Omit<Order,"id"|"clientId"|"clientName"|"quote"|"status"|"createdAt"|"updatedAt"|"workerId"|"workerName"|"tracking"|"eta">;
export function publishOrder(draft:OrderDraft):Order{
 const {user,profile}=current("client");if(!profile.address||!profile.area)throw Error("Completá tu dirección y zona desde Mi cuenta.");
 if(!draft.title.trim()||!draft.description.trim()||!draft.color.trim()||!draft.dueDate||!draft.material||draft.quantity<1||draft.grams<=0||draft.hours<=0)throw Error("Completá todos los campos del pedido.");
 const due=new Date(draft.dueDate+"T23:59:00");if(due<new Date())throw Error("Elegí una fecha futura.");
 const now=new Date().toISOString();const order:Order={...draft,clientId:user.uid,clientName:profile.name,address:profile.address,area:profile.area,id:id(),quote:makeQuote(draft.material,draft.grams,draft.hours,draft.quantity),status:"published",createdAt:now,updatedAt:now};
 const data=read();data.orders=[order,...(data.orders||[])];write(data);return order;
}
function transition(orderId:string,allowed:OrderStatus[],next:OrderStatus,role:"client"|"worker",mutate?:(o:Order,d:Data)=>void){
 const {user}=current(role),d=read(),o=(d.orders||[]).find(x=>x.id===orderId);
 if(!o)throw Error("No encontramos el pedido.");
 if(!allowed.includes(o.status))throw Error("El pedido cambió de estado. Actualizá la página.");
 if(role==="client"&&o.clientId!==user.uid||role==="worker"&&o.workerId!==user.uid)throw Error("Esta acción no te corresponde.");
 o.status=next;o.updatedAt=new Date().toISOString();mutate?.(o,d);write(d);return o;
}
export function acceptWork(idOrder:string):Order{
 const {user,profile}=current("worker"),data=read(),o=(data.orders||[]).find(x=>x.id===idOrder);
 if(!o||o.status!=="published")throw Error("El trabajo ya no está disponible.");
 const eligible=visibleForWorker(o,user.uid);if(!eligible.allowed)throw Error(eligible.reason);
 if(!profile.address)throw Error("Completá la dirección del taller.");
 o.workerId=user.uid;o.workerName=profile.studioName||profile.name;o.status="awaiting_payment";o.updatedAt=new Date().toISOString();
 notify(data,o.clientId,o.id,"¡Encontramos un impresor!","Tu pedido fue aceptado. Realizá el pago de demostración para iniciar la producción.");
 write(data);return o;
}
export function simulatePayment(idOrder:string){
 return transition(idOrder,["awaiting_payment"],"paid","client",(o,d)=>notify(d,o.workerId||"",o.id,"Pago registrado","PrintLink confirmó el pago simulado. Ya podés iniciar el trabajo."));
}
export function beginWork(idOrder:string){return transition(idOrder,["paid"],"in_production","worker",(o,d)=>notify(d,o.clientId,o.id,"Tu impresión comenzó","El taller asignado empezó a producir tu pedido."))}
export function finishWork(idOrder:string){
 return transition(idOrder,["in_production"],"shipping","worker",(o,d)=>{
   o.tracking="PL-"+o.id.slice(0,8).toUpperCase();const date=new Date();date.setDate(date.getDate()+3);o.eta=date.toISOString().slice(0,10);
   notify(d,o.clientId,o.id,"Envío coordinado por PrintLink","Tu pieza está lista. Simulamos la logística y generamos un seguimiento.");
 });
}
export function confirmDelivery(idOrder:string){return transition(idOrder,["shipping"],"delivered","client")}
export function cancelOrder(idOrder:string){return transition(idOrder,["published"],"cancelled","client")}
export function isMine(o:Order,uid:string){return o.clientId===uid||o.workerId===uid}
export function money(n:number){return new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0}).format(n)}
