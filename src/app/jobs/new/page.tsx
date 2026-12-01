"use client";
import { Suspense,useMemo,useState,useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams,useRouter } from "next/navigation";
import { ArrowLeft,FileUp,Info,PackageCheck,Calculator,MapPin,CalendarDays } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { models } from "@/data/models";
import { Field,Button,Badge,Panel,inputClass,selectClass } from "@/components/UI";
import { makeQuote,money,publishOrder } from "@/lib/orders";
import { inspectObj } from "@/lib/objEstimate";
function Form(){
 const {user,profile}=useAuth(), router=useRouter(), params=useSearchParams();
 const model=useMemo(()=>models.find(m=>m.id===params.get("model")),[params]);
 const [title,setTitle]=useState(model?.name||"");
 const [description,setDescription]=useState(model?.description||"");
 const [material,setMaterial]=useState<string>(model?.material||"PLA"),[color,setColor]=useState("Negro");
 const [quantity,setQuantity]=useState(1),[infill,setInfill]=useState(20);
 const [grams,setGrams]=useState(model?.weightGrams||85);
 const [hours,setHours]=useState(model?Math.round(model.printTimeMinutes/6)/10:4);
 const [dueDate,setDueDate]=useState("");
 const [objFileName,setObjFileName]=useState(""),[objFileSize,setObjFileSize]=useState(0);
 const [fileNote,setFileNote]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const quote=makeQuote(material,grams,hours,quantity);
 useEffect(()=>{if(model){setTitle(model.name);setDescription(model.description);setMaterial(model.material);setGrams(model.weightGrams);setHours(Math.round(model.printTimeMinutes/6)/10)}},[model]);
 async function onFile(file?:File){
  if(!file)return;setError("");
  if(!file.name.toLowerCase().endsWith(".obj")){setError("Seleccioná un archivo .obj");return}
  setObjFileName(file.name);setObjFileSize(file.size);
  try{const estimate=await inspectObj(file);setGrams(estimate.grams);setHours(estimate.hours);setFileNote(estimate.note)}
  catch(e){setFileNote(e instanceof Error?e.message:"Ingresá peso y horas manualmente.")}
 }
 function submit(e:React.FormEvent){
  e.preventDefault();if(!user||profile?.role!=="client")return;
  if(!profile?.area||!profile?.address){setError("Antes de publicar, completá dirección y zona en Mi cuenta.");return}
  setBusy(true);setError("");
  try{
   const o=publishOrder({title,description,material,color,quantity,infill,grams,hours,dueDate,
    address:profile.address,area:profile.area,
    modelId:model?.id,imageUrl:model?.imageUrl,objFileName:objFileName||undefined,objFileSize:objFileSize||undefined});
   router.push("/jobs/"+o.id);
  }catch(e){setError(e instanceof Error?e.message:"No se pudo publicar el pedido.");setBusy(false)}
 }
 return <AppShell>
  <Link href="/jobs" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-paper/60 hover:text-cyanLink"><ArrowLeft size={16}/>Mis pedidos</Link>
  <div className="mb-7"><Badge tone="cyan">Paso 1 de 3 · Solicitud</Badge><h1 className="mt-4 text-4xl font-black tracking-[-.055em] md:text-5xl">Contanos qué necesitás imprimir</h1><p className="mt-3 max-w-3xl text-paper/65">PrintLink calcula un precio orientativo y publica tu pedido para impresores cercanos. No tenés que contactar ni negociar con nadie.</p></div>
  <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_380px]">
   <Panel className="p-6 md:p-8">
    <form onSubmit={submit} className="grid gap-6">
     {error&&<div role="alert" className="rounded-2xl border border-alert/40 bg-alert/10 p-4 text-sm text-red-100">{error}</div>}
     <div><h2 className="text-xl font-extrabold">01 · Pieza o archivo</h2><p className="mt-1 text-sm text-paper/55">Podés usar un modelo del catálogo o adjuntar tu propio OBJ.</p></div>
     <Field label="Nombre de la pieza"><input required maxLength={100} value={title} onChange={e=>setTitle(e.target.value)} className={inputClass} placeholder="Ej. Soporte para notebook"/></Field>
     <Field label="Descripción y detalles"><textarea required minLength={10} rows={4} className={inputClass+" py-3"} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Detalles técnicos, tamaño, acabado, utilidad..."/></Field>
     <label className="group flex cursor-pointer items-center gap-4 rounded-3xl border border-dashed border-cyanLink/40 bg-cyanLink/[.06] p-5 transition hover:border-cyanLink hover:bg-cyanLink/[.09]">
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-cyanLink/15 text-cyanLink"><FileUp size={24}/></span>
      <span className="min-w-0 flex-1"><strong className="block truncate text-base">{objFileName||"Adjuntar archivo .OBJ"}</strong><small className="mt-1 block text-paper/55">Demo: selecciona y analiza vértices en tu navegador; el archivo no se envía ni almacena.</small></span>
      <input type="file" accept=".obj" className="sr-only" onChange={e=>onFile(e.target.files?.[0])}/>
     </label>
     {fileNote&&<p className="flex gap-2 rounded-2xl bg-paper/5 p-3 text-sm leading-relaxed text-paper/65"><Info size={18} className="shrink-0 text-cyanLink"/>{fileNote}</p>}
     <div className="border-t border-paper/10 pt-6"><h2 className="text-xl font-extrabold">02 · Configuración</h2><p className="mt-1 text-sm text-paper/55">Estos valores determinan la cotización automática.</p></div>
     <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Material"><select required value={material} onChange={e=>setMaterial(e.target.value)} className={selectClass}>{["PLA","PETG","Resina","TPU","ABS"].map(v=><option key={v}>{v}</option>)}</select></Field>
      <Field label="Color"><select required value={color} onChange={e=>setColor(e.target.value)} className={selectClass}>{["Negro","Blanco","Gris","Rojo","Azul","Verde","Amarillo","Transparente","A definir"].map(v=><option key={v}>{v}</option>)}</select></Field>
      <Field label="Cantidad"><input required type="number" min="1" max="100" className={inputClass} value={quantity} onChange={e=>setQuantity(Number(e.target.value))}/></Field>
      <Field label="Relleno aproximado"><select value={infill} onChange={e=>setInfill(Number(e.target.value))} className={selectClass}>{[10,15,20,30,50,100].map(v=><option key={v} value={v}>{v}%</option>)}</select></Field>
      <Field label="Peso estimado (g) por pieza"><input type="number" required min="1" max="15000" step=".1" className={inputClass} value={grams} onChange={e=>setGrams(Number(e.target.value))}/></Field>
      <Field label="Horas estimadas por pieza"><input type="number" required min=".2" max="500" step=".1" className={inputClass} value={hours} onChange={e=>setHours(Number(e.target.value))}/></Field>
      <Field label="Fecha límite de recepción"><input required type="date" min={new Date().toISOString().slice(0,10)} className={inputClass} value={dueDate} onChange={e=>setDueDate(e.target.value)}/></Field>
      <Field label="Dirección de entrega"><div className="flex min-h-12 items-center gap-2 rounded-2xl border border-paper/10 bg-paper/5 px-4 text-sm"><MapPin size={16} className="text-cyanLink"/>{profile?.address&&profile?.area?profile.address+", "+profile.area:"Falta completar dirección"}</div></Field>
     </div>
     <p className="text-xs leading-relaxed text-paper/45">El peso y las horas son aproximaciones editables, no resultados de un laminador. Para una pieza OBJ asumimos medidas en mm si podemos inspeccionarla.</p>
     <Button type="submit" tone="orange" className="w-full py-4 text-base" disabled={busy}>{busy?"Publicando…":"Publicar solicitud por "+money(quote.total)}</Button>
    </form>
   </Panel>
   <div className="space-y-5 xl:sticky xl:top-8 xl:self-start">
    {model&&<Panel className="overflow-hidden p-0"><div className="relative aspect-[16/9] bg-ink3"><Image src={model.imageUrl} alt={model.name} fill className="object-cover"/></div><div className="p-4 text-sm text-paper/70">Modelo de referencia: <strong className="text-paper">{model.name}</strong></div></Panel>}
    <Panel className="border-cyanLink/25 bg-gradient-to-b from-cyanLink/[.10] to-paper/[.04] p-6">
     <div className="flex items-center gap-2 text-cyanSoft"><Calculator size={19}/><strong>Presupuesto estimado</strong></div>
     <div className="mt-4 text-4xl font-black tracking-tight text-paper">{money(quote.total)}</div>
     <div className="mt-1 text-sm text-paper/50">Cotización inicial · ARS</div>
     <div className="my-5 border-t border-paper/10"/>
     <div className="space-y-3 text-sm">{[["Material",quote.materialCost],["Tiempo de máquina",quote.machineCost],["Preparación",quote.service],["Gestión PrintLink (12%)",quote.platformFee],["Envío estimado",quote.shipping]].map(([k,v])=><div key={String(k)} className="flex justify-between gap-3 text-paper/60"><span>{k}</span><b className="text-paper">{money(Number(v))}</b></div>)}</div>
     <div className="mt-5 rounded-2xl bg-ink/60 p-4 text-sm leading-relaxed text-paper/65"><CalendarDays size={17} className="mr-2 inline text-printOrange"/>Publicás ahora, esperás a que un taller acepte y <strong className="text-paper">recién entonces pagás</strong>.</div>
    </Panel>
    <Panel className="flex gap-3"><PackageCheck size={22} className="shrink-0 text-cyanLink"/><p className="text-sm leading-relaxed text-paper/65">PrintLink coordina la asignación y simula la entrega. No hay mensajería entre usuarios.</p></Panel>
   </div>
  </div>
 </AppShell>;
}
export default function NewJobPage(){return <Suspense fallback={<div className="p-8">Cargando formulario…</div>}><Form/></Suspense>}
