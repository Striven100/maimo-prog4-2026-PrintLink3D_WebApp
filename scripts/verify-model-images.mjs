import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
const source=fs.readFileSync(path.join(root,"src/data/models.ts"),"utf8");
const refs=[...source.matchAll(/imageUrl:\s*"([^"]+)"/g)].map(match=>match[1]);
refs.push("/models/pl3d-001.webp"); // portada
const failures=[];

for(const ref of new Set(refs)){
 if(!ref.startsWith("/models/")){failures.push(ref+" no es una ruta local válida");continue}
 const file=path.join(root,"public",ref.replace(/^\/+/,""));
 if(!fs.existsSync(file)){failures.push(ref+" no existe en public/");continue}
 const stat=fs.statSync(file);
 if(stat.size<100){failures.push(ref+" está vacío o es inválido");continue}
 if(file.endsWith(".webp")){
  const data=fs.readFileSync(file);
  if(data.toString("ascii",0,4)!=="RIFF"||data.toString("ascii",8,12)!=="WEBP")
   failures.push(ref+" no tiene cabecera WebP correcta");
 }
}
if(failures.length){console.error("Errores de imágenes del catálogo:\n"+failures.join("\n"));process.exit(1)}
console.log("Imágenes del catálogo verificadas:",new Set(refs).size);
