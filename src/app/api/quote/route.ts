import { NextResponse } from "next/server";
import { makeQuote } from "@/lib/orders";
export async function GET(request: Request) {
 const p=new URL(request.url).searchParams;
 const quote=makeQuote(p.get("material")||"PLA",Number(p.get("weightGrams")||85),Number(p.get("printHours")||4),Number(p.get("quantity")||1));
 return NextResponse.json({ok:true,currency:"ARS",estimate:true,quote,warning:"Cotización simulada: peso y tiempo deben confirmarse con un laminador."});
}
