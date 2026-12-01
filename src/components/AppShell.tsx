"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {Bell,Boxes,BriefcaseBusiness,LayoutDashboard,LogOut,PackagePlus,Search,Store,UserRound,ChevronRight,ShieldCheck} from "lucide-react";
import {Logo} from "@/components/Logo";
import {useAuth} from "@/components/AuthProvider";
import {logoutUser} from "@/lib/auth";
import {readAlerts,subscribeAlerts,type Alert} from "@/lib/orders";
export function AppShell({children}:{children:React.ReactNode}){
 const {user,profile,loading}=useAuth(),pathname=usePathname(),router=useRouter();
 const [alerts,setAlerts]=useState<Alert[]>([]),[open,setOpen]=useState(false);
 useEffect(()=>{if(!loading&&!user)router.replace("/login")},[loading,user,router]);
 useEffect(()=>user?subscribeAlerts(user.uid,setAlerts):undefined,[user]);
 if(loading||!user||!profile)return <main className="grid min-h-screen place-items-center text-paper/60">Cargando PrintLink…</main>;
 const worker=profile.role==="worker";
 const nav=worker?
  [["/dashboard","Panel de taller",LayoutDashboard],["/jobs","Trabajos cercanos",BriefcaseBusiness],["/portfolio","Mi portfolio",Store],["/profile","Mi cuenta",UserRound]] as const:
  [["/dashboard","Inicio",LayoutDashboard],["/jobs/new","Crear solicitud",PackagePlus],["/jobs","Mis pedidos",BriefcaseBusiness],["/models","Catálogo",Search],["/profile","Mi cuenta",UserRound]] as const;
 async function logout(){await logoutUser();router.replace("/")}
 return <div className="min-h-screen lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
  <aside className="z-20 border-b border-paper/10 bg-[#111e25]/95 px-4 py-5 backdrop-blur-xl lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r lg:px-5 lg:py-8">
   <div className="px-2"><Logo/></div>
   <p className="mt-7 hidden px-4 text-[10px] font-extrabold uppercase tracking-[.22em] text-paper/35 lg:block">Navegación</p>
   <nav className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
    {nav.map(([href,label,Icon])=>{const active=pathname===href||(href!=="/dashboard"&&href!=="/jobs/new"&&pathname.startsWith(href+"/"));
     return <Link key={href} href={href} className={"group flex min-h-12 items-center gap-3 rounded-2xl px-3 text-sm font-bold transition-all duration-200 lg:px-4 "+(active?"border border-cyanLink/25 bg-cyanLink/[.11] text-cyanSoft":"border border-transparent text-paper/55 hover:bg-paper/[.06] hover:text-paper")}>
      <Icon size={18}/><span>{label}</span>{active&&<ChevronRight size={15} className="ml-auto hidden lg:block"/>}
     </Link>})}
   </nav>
   <div className="mt-6 hidden rounded-3xl border border-cyanLink/15 bg-cyanLink/[.05] p-4 lg:block"><div className="flex gap-2 text-cyanSoft"><ShieldCheck size={18}/><strong className="text-sm">PrintLink se encarga</strong></div><p className="mt-2 text-xs leading-relaxed text-paper/50">Una plataforma, un precio, un seguimiento. Sin contacto directo entre las partes.</p></div>
   <div className="mt-auto hidden pt-6 lg:block"><div className="rounded-3xl border border-paper/10 bg-paper/[.04] p-4"><div className="flex items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-cyanLink to-printOrange font-black text-ink">{profile.name.slice(0,1).toUpperCase()}</span><div className="min-w-0"><strong className="block truncate text-sm">{worker?profile.studioName||profile.name:profile.name}</strong><small className="block truncate text-paper/45">{profile.area||"Sin zona asignada"}</small></div></div><button onClick={logout} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-paper/[.06] px-4 py-2.5 text-xs font-extrabold text-paper/75 hover:bg-paper/10"><LogOut size={15}/>Cerrar sesión</button></div></div>
  </aside>
  <div className="min-w-0">
   <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-3 border-b border-paper/10 bg-ink/90 px-5 backdrop-blur-xl lg:px-9">
    <div className="min-w-0"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-cyanLink">PrintLink <span className="text-printOrange">3D</span></p><p className="mt-0.5 truncate text-sm text-paper/50">{worker?"Centro de producción":"Centro de pedidos"} · {profile.area||"Completá tu ubicación"}</p></div>
    <div className="flex items-center gap-2">
     <span className="hidden rounded-full border border-printOrange/20 bg-printOrange/[.08] px-3 py-2 text-xs font-extrabold text-orange-200 sm:inline-flex">Demo local</span>
     <div className="relative">
      <button aria-label="Notificaciones" onClick={()=>{setOpen(!open);if(!open)readAlerts(user.uid)}} className="relative grid h-11 w-11 place-items-center rounded-2xl border border-paper/10 bg-paper/[.05] text-paper/75 hover:border-cyanLink/30 hover:text-cyanSoft"><Bell size={19}/>{alerts.some(a=>!a.read)&&<span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-printOrange ring-2 ring-ink"/>}</button>
      {open&&<div className="absolute right-0 top-14 z-50 w-[min(350px,88vw)] overflow-hidden rounded-3xl border border-paper/15 bg-[#1b2b34] p-4 shadow-2xl"><div className="mb-3 flex items-center justify-between"><strong>Notificaciones</strong><button className="text-xs text-paper/50" onClick={()=>setOpen(false)}>Cerrar</button></div><div className="max-h-80 space-y-2 overflow-y-auto">{alerts.length?alerts.slice(0,8).map(a=><Link key={a.id} onClick={()=>setOpen(false)} href={"/jobs/"+a.orderId} className="block rounded-2xl border border-paper/10 bg-paper/[.05] p-3 hover:border-cyanLink/25"><strong className="text-sm text-cyanSoft">{a.title}</strong><p className="mt-1 text-xs leading-relaxed text-paper/60">{a.body}</p></Link>):<p className="py-8 text-center text-sm text-paper/50">No hay notificaciones nuevas</p>}</div></div>}
     </div>
     <Link href="/profile" aria-label="Mi cuenta" className="grid h-11 w-11 place-items-center rounded-2xl border border-paper/10 bg-paper/[.05] hover:border-cyanLink/30"><UserRound size={19}/></Link>
     <button onClick={logout} aria-label="Cerrar sesión" className="grid h-11 w-11 place-items-center rounded-2xl border border-paper/10 bg-paper/[.05] text-paper/65 hover:text-paper lg:hidden"><LogOut size={19}/></button>
    </div>
   </header>
   <main className="mx-auto w-full max-w-[1500px] px-5 pb-24 pt-7 md:px-8 lg:px-10 lg:pt-10">
    <div className="animate-rise">{children}</div>
    <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-paper/10 pt-6 text-xs text-paper/35"><span>PrintLink 3D · Plataforma intermediaria</span><span>Prototipo: cuentas y pedidos solo en este navegador · Pagos y envíos ficticios</span></div>
   </main>
  </div>
 </div>;
}