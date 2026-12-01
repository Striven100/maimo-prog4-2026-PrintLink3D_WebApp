"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import Image from "next/image";
import {ArrowRight,CheckCircle2,Clock3,MapPin,PackagePlus,PackageCheck,ShieldCheck,Truck,Wallet,Bell} from "lucide-react";
import {AppShell} from "@/components/AppShell";
import {useAuth} from "@/components/AuthProvider";
import {Badge,Panel} from "@/components/UI";
import {nearbyOpenOrders,subscribeOrders,money,statusText,type Order} from "@/lib/orders";
import {models} from "@/data/models";
function Stats({label,value,hint}:{label:string;value:number;hint?:string}){return <Panel className="min-h-32 p-5"><p className="text-sm font-bold text-paper/55">{label}</p><div className="mt-3 text-4xl font-black text-paper">{value}</div>{hint&&<p className="mt-1 text-xs text-paper/40">{hint}</p>}</Panel>}
export default function Dashboard(){
 const {user,profile}=useAuth(),[all,setAll]=useState<Order[]>([]);
 useEffect(()=>subscribeOrders(setAll),[]);
 const worker=profile?.role==="worker",mine=user?all.filter(o=>worker?o.workerId===user.uid:o.clientId===user.uid):[];
 const open=worker&&user?nearbyOpenOrders(user.uid):[];
 const payment=mine.filter(o=>o.status==="awaiting_payment").length;
 const active=mine.filter(o=>["paid","in_production","shipping"].includes(o.status)).length;
 const completed=mine.filter(o=>o.status==="delivered").length;
 return <AppShell>
  <div className="mb-8"><Badge tone="cyan">Gestión centralizada de pedidos</Badge><h1 className="mt-4 text-4xl font-black tracking-[-.055em] md:text-5xl">Hola, {profile?.role==="worker"?profile.studioName||profile.name:profile?.name||"bienvenido"}.</h1><p className="mt-3 text-paper/60">{worker?"Gestioná tu producción y aceptá trabajos compatibles cerca de tu taller.":"Cotizá una pieza, publicá un pedido y seguí su producción sin contactos externos."}</p></div>
  <div className="grid gap-4 sm:grid-cols-3"><Stats label={worker?"Trabajos disponibles":"Mis solicitudes"} value={worker?open.length:mine.length} hint={worker?"Dentro de la cobertura":"Publicadas desde esta cuenta"}/><Stats label={worker?"En producción / tránsito":"Acciones pendientes"} value={worker?active:payment} hint={worker?"Pedidos que estás gestionando":"Pedidos con pago pendiente"}/><Stats label="Entregados" value={completed} hint="Cerrados en la demo"/></div>
  <div className="mt-7 grid gap-6 xl:grid-cols-[1.22fr_.78fr]">
   <Panel className="relative overflow-hidden border-cyanLink/20 bg-gradient-to-br from-cyanLink/[.12] via-paper/[.035] to-printOrange/[.07] p-7 md:p-9">
    <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-cyanLink/10 blur-3xl"/>
    <Badge tone="orange">{worker?"Nueva oportunidad":"Tu próxima impresión empieza acá"}</Badge>
    <h2 className="relative mt-5 max-w-2xl text-4xl font-black leading-[1.04] tracking-[-.06em] md:text-5xl">{worker?"Encontrá trabajos listos para producir.":"De tu archivo o idea a un pedido en minutos."}</h2>
    <p className="relative mt-4 max-w-xl leading-relaxed text-paper/65">{worker?"PrintLink filtra por cercanía y material. Aceptá el precio publicado; la plataforma gestiona el cobro antes de habilitarte la producción.":"Subí tu OBJ o elegí una referencia. Calculamos el precio antes de publicar y te avisamos cuando un impresor se haga cargo."}</p>
    <div className="relative mt-7 flex flex-wrap gap-3"><Link href={worker?"/jobs":"/jobs/new"} className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-printOrange px-5 font-black text-ink">{worker?"Ver trabajos cercanos":"Crear solicitud"}<ArrowRight size={17}/></Link>{!worker&&<Link href="/models" className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-paper/15 bg-paper/[.06] px-5 font-bold text-paper">Explorar modelos</Link>}</div>
   </Panel>
   <Panel className="p-6"><div className="flex items-center gap-2 text-cyanSoft"><ShieldCheck size={20}/><h3 className="text-xl font-black">Cómo funciona PrintLink</h3></div><div className="mt-5 space-y-5">{(worker?[["1","Encontrás solicitudes cercanas"],["2","Aceptás el precio fijo"],["3","Esperás la confirmación de pago"],["4","Producís; PrintLink simula el envío"]]:[["1","Cargás la pieza y sus especificaciones"],["2","Recibís una cotización estimada"],["3","Esperás la asignación y simulás el pago"],["4","Seguís la fabricación y el envío"]]).map(([num,label])=><div key={num} className="flex items-center gap-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-cyanLink/25 bg-cyanLink/10 text-sm font-black text-cyanSoft">{num}</span><span className="text-sm leading-relaxed text-paper/70">{label}</span></div>)}</div><p className="mt-6 rounded-2xl bg-paper/[.04] p-3 text-xs leading-relaxed text-paper/45">Versión demostrativa: cuentas, pedidos y notificaciones se guardan solo en este navegador. No se procesan pagos ni se contratan envíos.</p></Panel>
  </div>
  <div className="mt-9 flex items-end justify-between gap-4"><div><h2 className="text-2xl font-black"> {worker?"Oportunidades en tu zona":"Pedidos recientes"}</h2><p className="mt-1 text-sm text-paper/45">{worker?"Disponibles según la zona y materiales configurados":"Tus solicitudes y su estado actual"}</p></div><Link href="/jobs" className="text-sm font-extrabold text-cyanSoft">Ver todos →</Link></div>
  <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{(worker?open:mine).slice(0,3).map(o=><Link key={o.id} href={"/jobs/"+o.id}><Panel className="h-full overflow-hidden p-0 transition hover:-translate-y-1 hover:border-cyanLink/25">{o.imageUrl&&<div className="relative aspect-[16/7]"><Image src={o.imageUrl} alt={o.title} fill className="object-cover"/></div>}<div className="p-5"><Badge tone={o.status==="awaiting_payment"?"orange":"cyan"}>{statusText[o.status]}</Badge><h3 className="mt-3 line-clamp-2 text-lg font-black">{o.title}</h3><p className="mt-2 text-sm text-paper/50">{o.material} · {o.area}</p><div className="mt-4 flex justify-between border-t border-paper/10 pt-4"><strong className="text-cyanSoft">{money(o.quote.total)}</strong><ArrowRight size={18} className="text-paper/45"/></div></div></Panel></Link>)}</div>
  {(worker?open:mine).length===0&&<Panel className="mt-4 text-center"><div className="grid min-h-32 place-items-center"><div><PackagePlus className="mx-auto text-cyanLink" size={28}/><h3 className="mt-3 text-lg font-bold">{worker?"No hay pedidos compatibles por ahora":"Todavía no hiciste pedidos"}</h3><p className="mt-2 text-sm text-paper/50">{worker?"Revisá tu zona y materiales en Mi cuenta.":"Empezá con un modelo o creá una solicitud nueva."}</p></div></div></Panel>}
  {!worker&&<div className="mt-10"><h2 className="mb-4 text-2xl font-black">Inspirate en el catálogo</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{models.slice(0,4).map(m=><Link key={m.id} href={"/models/"+m.id} className="group overflow-hidden rounded-3xl border border-paper/10 bg-paper/[.04] transition hover:-translate-y-1 hover:border-cyanLink/30"><div className="relative aspect-[4/3]"><Image src={m.imageUrl} alt={m.name} fill className="object-cover transition group-hover:scale-105"/></div><div className="p-4"><strong className="line-clamp-1 text-sm">{m.name}</strong><p className="mt-2 text-xs text-paper/50">{m.material} · {m.weightGrams} g</p></div></Link>)}</div></div>}
 </AppShell>;
}