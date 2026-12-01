"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import Image from "next/image";
import {Plus,MapPin,ArrowUpRight,CalendarDays,SlidersHorizontal,BriefcaseBusiness} from "lucide-react";
import {AppShell} from "@/components/AppShell";
import {useAuth} from "@/components/AuthProvider";
import {PageHeader} from "@/components/PageHeader";
import {Badge,Panel,EmptyState} from "@/components/UI";
import {subscribeOrders,visibleForWorker,statusText,money,type Order,type OrderStatus} from "@/lib/orders";
import {distanceKm,MATCH_RADIUS_KM} from "@/lib/areas";
function Card({order,worker}:{order:Order;worker:boolean}){
 const active=order.status==="published";
 return <Link href={"/jobs/"+order.id} className="group block">
  <Panel className="overflow-hidden p-0 transition duration-200 hover:-translate-y-1 hover:border-cyanLink/40 hover:shadow-glowCyan">
   <div className="grid sm:grid-cols-[205px_minmax(0,1fr)]">
    <div className="relative min-h-48 overflow-hidden bg-ink3">{order.imageUrl?<Image src={order.imageUrl} alt={order.title} fill className="object-cover transition duration-500 group-hover:scale-105"/>:<div className="grid h-full min-h-48 place-items-center bg-gradient-to-br from-ink3 via-cyanLink/10 to-printOrange/10 text-cyanLink"><BriefcaseBusiness size={50}/></div>}</div>
    <div className="p-5 md:p-6">
     <div className="flex flex-wrap items-center justify-between gap-3"><Badge tone={order.status==="delivered"?"green":order.status==="awaiting_payment"?"orange":"cyan"}>{statusText[order.status]}</Badge><ArrowUpRight size={20} className="text-paper/40 transition group-hover:text-cyanLink"/></div>
     <h3 className="mt-3 text-xl font-black tracking-tight">{order.title}</h3><p className="mt-2 line-clamp-2 text-sm leading-relaxed text-paper/60">{order.description}</p>
     <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-paper/65"><span className="rounded-full bg-paper/[.07] px-3 py-1.5">{order.material}</span><span className="rounded-full bg-paper/[.07] px-3 py-1.5">{order.quantity} unidades</span><span className="rounded-full bg-paper/[.07] px-3 py-1.5">{order.area}</span></div>
     <div className="mt-5 flex flex-wrap items-end justify-between gap-2 border-t border-paper/10 pt-4"><div><p className="text-xs text-paper/50">Precio fijo</p><p className="text-2xl font-black text-cyanSoft">{money(order.quote.total)}</p></div><div className="text-right text-xs text-paper/45"><CalendarDays size={14} className="mb-1 ml-auto"/>Entrega antes de {order.dueDate}</div></div>
    </div>
   </div>
  </Panel>
 </Link>
}
export default function JobsPage(){
 const {user,profile}=useAuth(),[all,setAll]=useState<Order[]>([]),[filter,setFilter]=useState("all");
 useEffect(()=>subscribeOrders(setAll),[]);
 const worker=profile?.role==="worker";
 const jobs=useMemo(()=>{
  if(!user)return [];
  if(!worker)return all.filter(o=>o.clientId===user.uid);
  const own=all.filter(o=>o.workerId===user.uid);
  const open=all.filter(o=>o.status==="published"&&visibleForWorker(o,user.uid).allowed);
  return [...open,...own.filter(o=>!open.some(p=>p.id===o.id))].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
 },[all,user,worker]);
 const filtered=jobs.filter(o=>filter==="all"||filter==="open"&&o.status==="published"||filter==="active"&&!["published","delivered","cancelled"].includes(o.status)||filter==="done"&&o.status==="delivered");
 return <AppShell>
  <PageHeader title={worker?"Oportunidades cerca de tu taller":"Mis pedidos"} subtitle={worker?"Solicitudes que coinciden con tu zona y materiales. Aceptás a precio fijo, sin ofertas ni chat.":"Seguimiento, pagos simulados y entregas gestionadas por PrintLink."} action={!worker?<Link href="/jobs/new" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-printOrange px-5 font-black text-ink"><Plus size={17}/>Nuevo pedido</Link>:undefined}/>
  {worker&&<div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-cyanLink/20 bg-cyanLink/[.06] p-4 text-sm text-paper/65"><MapPin size={18} className="text-cyanLink"/>{profile?.area?"Tu zona: "+profile.area+" · radio aprox. "+MATCH_RADIUS_KM+" km · materiales: "+(profile.materials||[]).join(", "):"Completá tu dirección y zona en Mi cuenta para ver oportunidades."}<Link href="/profile" className="ml-auto font-bold text-cyanSoft">Editar zona →</Link></div>}
  <div className="mb-5 flex flex-wrap items-center gap-2"><SlidersHorizontal size={17} className="mr-1 text-paper/50"/>{[["all","Todos"],["open",worker?"Disponibles":"Buscando taller"],["active","En proceso"],["done","Entregados"]].map(([v,l])=><button key={v} onClick={()=>setFilter(v)} className={"rounded-full border px-4 py-2 text-sm font-bold transition "+(filter===v?"border-cyanLink bg-cyanLink text-ink":"border-paper/10 bg-paper/5 text-paper/65 hover:text-paper")}>{l}</button>)}<span className="ml-auto text-sm text-paper/40">{filtered.length} solicitudes</span></div>
  <div className="grid gap-4 xl:grid-cols-2">{filtered.map(o=><Card key={o.id} order={o} worker={worker}/>)}</div>
  {!filtered.length&&<EmptyState title={worker?"No hay trabajos compatibles en este momento":"Aún no hay solicitudes en esta sección"} body={worker?"Las solicitudes deben estar dentro del radio de cobertura y usar un material configurado en tu perfil.":"Creá un nuevo pedido para cotizarlo y publicarlo en la plataforma."} action={!worker?<Link href="/jobs/new" className="inline-flex rounded-2xl bg-cyanLink px-5 py-3 font-black text-ink">Crear pedido</Link>:<Link href="/profile" className="font-bold text-cyanSoft">Revisar mi zona y materiales →</Link>}/>}
 </AppShell>;
}