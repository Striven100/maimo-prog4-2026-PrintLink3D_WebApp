export type ObjEstimate={grams:number;hours:number;vertices:number;note:string};
export async function inspectObj(file:File):Promise<ObjEstimate>{
 if(!file.name.toLowerCase().endsWith(".obj"))throw Error("Solo se admite un archivo .obj.");
 if(file.size>8*1024*1024)throw Error("Para esta demo elegí un OBJ de hasta 8 MB.");
 const text=await file.text();let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],count=0;
 for(const line of text.split(/\r?\n/)){
  if(!line.startsWith("v "))continue;
  const p=line.trim().split(/\s+/),v=[Number(p[1]),Number(p[2]),Number(p[3])];
  if(v.some(n=>!Number.isFinite(n)))continue;
  for(let i=0;i<3;i++){min[i]=Math.min(min[i],v[i]);max[i]=Math.max(max[i],v[i])}
  count++;
 }
 if(count<4)throw Error("No pudimos estimar el archivo OBJ. Ingresá peso y horas manualmente.");
 const dims=min.map((n,i)=>Math.abs(max[i]-n));
 // OBJ no define unidades. Asumimos milímetros y geometría con 35% del volumen de caja.
 const boxCm3=dims.reduce((a,b)=>a*b,1)/1000;
 if(boxCm3<=0||boxCm3>1e7)throw Error("Dimensiones no válidas para estimación automática.");
 const plasticCm3=boxCm3*.35*.3;
 const grams=Math.max(5,Math.min(1500,Math.round(plasticCm3*1.24)));
 const hours=Math.round(Math.max(.5,grams/18)*10)/10;
 return {grams,hours,vertices:count,note:"Estimación orientativa: unidades OBJ asumidas en mm, 35% de ocupación y 30% de material. No equivale a laminar el archivo."};
}