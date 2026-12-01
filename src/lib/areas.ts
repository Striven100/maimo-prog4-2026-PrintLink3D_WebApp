export type Area = { name: string; lat: number; lng: number };
// Centros aproximados de zonas para el matching DEMO; no son direcciones geocodificadas.
export const AREAS: Area[] = [
 {name:"Palermo",lat:-34.588,lng:-58.425},{name:"Belgrano",lat:-34.563,lng:-58.458},
 {name:"Recoleta",lat:-34.590,lng:-58.397},{name:"Caballito",lat:-34.621,lng:-58.442},
 {name:"Almagro",lat:-34.606,lng:-58.420},{name:"Villa Urquiza",lat:-34.570,lng:-58.484},
 {name:"Villa Devoto",lat:-34.598,lng:-58.515},{name:"Flores",lat:-34.629,lng:-58.463},
 {name:"San Telmo",lat:-34.621,lng:-58.371},{name:"Barracas",lat:-34.645,lng:-58.380},
 {name:"Boedo",lat:-34.630,lng:-58.418},{name:"Balvanera",lat:-34.609,lng:-58.405},
 {name:"Liniers",lat:-34.642,lng:-58.529},{name:"Vicente López",lat:-34.530,lng:-58.479},
 {name:"San Isidro",lat:-34.472,lng:-58.521},{name:"Tigre",lat:-34.424,lng:-58.579},
 {name:"Avellaneda",lat:-34.663,lng:-58.366},{name:"Lanús",lat:-34.701,lng:-58.392},
 {name:"Quilmes",lat:-34.728,lng:-58.263},{name:"Lomas de Zamora",lat:-34.761,lng:-58.403},
 {name:"Morón",lat:-34.651,lng:-58.619},{name:"Ramos Mejía",lat:-34.641,lng:-58.566}
];
export const MATCH_RADIUS_KM=18;
export function distanceKm(a?:string,b?:string): number | null {
 const from=AREAS.find(p=>p.name===a),to=AREAS.find(p=>p.name===b);
 if(!from||!to)return null;
 const rad=(n:number)=>n*Math.PI/180;
 const dLat=rad(to.lat-from.lat),dLon=rad(to.lng-from.lng);
 const h=Math.sin(dLat/2)**2+Math.cos(rad(from.lat))*Math.cos(rad(to.lat))*Math.sin(dLon/2)**2;
 return Math.round(6371*2*Math.asin(Math.min(1,Math.sqrt(h)))*10)/10;
}
export function isNearby(a?:string,b?:string){const d=distanceKm(a,b);return d!==null&&d<=MATCH_RADIUS_KM}
