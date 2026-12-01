# GitHub + Vercel · PrintLink 3D

El repositorio ya está conectado a Vercel. Cualquier push a la rama `main` lanza un nuevo despliegue de producción cuando la integración Git está habilitada.

## Desarrollar
```bash
npm install
npm run dev
npm run build
```

Esta variante no usa Firebase ni requiere `.env.local`.

## Demostración
Abrí dos pestañas del **mismo navegador y dominio**. Registrá comprador en una y taller en otra, con zonas cercanas. Las cuentas comparten datos mediante `localStorage`, pero cada pestaña mantiene su sesión en `sessionStorage`.

**Vercel sirve el código, no almacena datos de pedidos.** Los visitantes de diferentes dispositivos no comparten pedidos. Este prototipo no realiza pagos, geocodificación, impresión ni envíos reales.

## Producción real
Antes de aceptar pedidos de terceros, incorporar una base de datos de servidor, cuentas seguras, archivos privados, pagos con proveedor autorizado, validación de precios y una integración logística real. No presentar el formulario de pago simulado como pasarela real.
