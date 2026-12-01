# PrintLink 3D · Plataforma intermediaria (demo local)
PrintLink recibe una solicitud de impresión 3D, calcula una cotización, la pone a disposición de talleres cercanos y administra el proceso sin que comprador y trabajador se contacten.

## Flujo actual
1. El comprador se registra con email, contraseña, dirección y zona.
2. Crea un pedido desde un modelo del catálogo o selecciona un archivo `.obj`.
3. Define material, color, cantidad, relleno, peso, horas estimadas y fecha límite.
4. El sistema calcula material, tiempo, preparación, comisión del 12% y envío, y publica el pedido.
5. Un taller con material compatible y zona a 18 km o menos **aproximados** puede aceptar el precio fijado.
6. Se genera una notificación interna para que el comprador simule el pago.
7. Una vez confirmado el pago demo, el taller inicia producción.
8. Cuando termina, PrintLink genera seguimiento y entrega ficticios. El comprador confirma recepción de prueba.

**No hay ofertas, negociación ni chat entre usuarios.**

## Limitaciones explícitas de la demo
- Cuentas, pedidos, alertas y portfolio se guardan en `localStorage`; cada navegador y origen tienen datos independientes.
- La sesión usa `sessionStorage`; con dos pestañas del mismo navegador se puede probar cliente y taller.
- No existe backend multiusuario real. Un usuario en otra computadora o navegador no verá las solicitudes.
- Las contraseñas se convierten en un hash SHA-256 con salt local; **no es autenticación segura para usuarios reales**.
- Seleccionar OBJ no sube archivos. La inspección local estima dimensiones a partir de vértices asumiendo milímetros; si falla, hay entrada manual de gramos y horas. No lamina la pieza.
- La estimación de precio depende de los gramos/horas estimados. No constituye presupuesto vinculante.
- La cercanía usa centros aproximados de barrios/localidades, no geocodificación de direcciones.
- Pago, notificaciones y logística operan como simulación local. No se cobran tarjetas ni se genera un envío real.
- **No usar información personal real ni datos bancarios de terceros en la demostración.**

## Cómo ejecutar
```bash
npm install
npm run build
npm run dev
```
Abrir http://localhost:3000. No requiere Firebase ni variables privadas.

## Probar el circuito
1. Crear cuenta de comprador con zona Palermo y una dirección ficticia.
2. En otra pestaña, registrar un taller en Palermo o Belgrano y agregar PLA a materiales.
3. Comprador: crear solicitud PLA, informar fecha futura y publicar.
4. Taller: abrir Trabajos cercanos y aceptar el precio fijo.
5. Comprador: ver la alerta (campana), entrar al pedido y simular pago usando datos ficticios.
6. Taller: iniciar producción y finalizar.
7. Comprador: consultar seguimiento simulado y confirmar entrega.

## URLs del proyecto
- GitHub: https://github.com/Striven100/maimo-prog4-2026-PrintLink3D_WebApp
- Despliegue Vercel: https://maimo-prog4-2026-print-link3-d-web-l3kfcuk6o.vercel.app

## Arquitectura
- Next.js 14 · TypeScript · React 18 · Tailwind CSS
- Catálogo API local: `GET /api/models`, `GET /api/models/[id]`
- Cotizador: `GET /api/quote?material=PLA&weightGrams=125&printHours=8&quantity=1`
- `src/lib/orders.ts`: publicación, asignación, cobro y envío demo, notificaciones locales.
- `src/lib/areas.ts`: zonas y distancias aproximadas.
- `src/lib/objEstimate.ts`: análisis local opcional de vértices de OBJ.
- `src/lib/auth.ts`: registro y sesiones locales.

## Para una versión comercial
Se necesita servidor y base de datos multiusuario, autenticación segura, almacenamiento privado de archivos, validación de geometría/cotizador con slicer, proveedor real de pagos, geocodificación y empresa de logística. Estas piezas **no están implementadas** en la demo.
