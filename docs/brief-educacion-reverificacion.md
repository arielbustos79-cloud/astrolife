# Brief — Re-verificación y ajustes de /educacion

**Fecha:** 18-12-2026
**Origen:** revisión de `/educacion` en producción hecha por Cowork. Aplica sobre `lib/educacion.ts` y `app/educacion/page.tsx`.

## Objetivo
Dejar el catálogo vigente y corregir cuatro detalles detectados. No cambiar la estructura de la página ni los 7 temas.

---

## 1. Re-verificar todas las entradas

Todas las entradas muestran `fechaVerificacion: 2026-08-21`. La política vigente era Udemy mensual y el resto trimestral; ambas vencieron.

- Correr `scripts/verify-urls.mjs` sobre todo el catálogo.
- Comprobar además, entrada por entrada, que el título y el costo siguen siendo los indicados.
- Actualizar `fechaVerificacion` solo en las entradas efectivamente verificadas hoy.
- Si una URL falla o el curso ya no es gratuito, sacarla del catálogo. No dejar links rotos.

Ya verificado por Cowork el 18-12-2026 (responden 200 y figuran gratis): Udemy "Curso de Inglés: Vocabulario Base para Principiantes", Udemy "Conceptos Bilingües Básicos de Tecnología de la Información" y Coursera "Gestión Empresarial Exitosa para Pymes".

Sin verificar por Cowork: Udemy "Finanzas Personales: Curso básico expreso GRATIS", Coursera Anáhuac "Gestión del estrés y Mindfulness", SENCE, YouTube (Academia Play y "Aprende a usar WhatsApp"), Santander Open Academy y PUCV.

---

## 2. Coursera "Competencias digitales de ofimática: Microsoft Excel" (UAB)

El dato estructurado de la página lo marca como oferta "Subscription", a diferencia del curso de Pymes, que figura "Free". No se pudo confirmar que ofrezca modalidad de auditoría gratuita.

- Verificar a mano si al inscribirse aparece la opción de auditar sin costo.
- Si **no** la ofrece: sacarlo del catálogo.
- Si la ofrece: mantenerlo con la aclaración actual ("contenido gratuito en modalidad auditoría; el certificado tiene costo").

El mismo criterio aplica a Coursera Anáhuac y Coursera PUC: confirmar que la auditoría sigue disponible.

---

## 3. Completar Idiomas

El tema Idiomas tiene una sola opción (Udemy). Santander Open Academy declara idiomas en su descripción, pero solo aparece en Habilidades digitales.

- Verificar si Santander Open Academy ofrece cursos de idiomas gratuitos con registro y, si es así, agregarlo también en Idiomas.
- Buscar una o dos opciones verificadas adicionales (YouTube, universidades o plataformas del catálogo actual).
- No agregar nada que no haya sido verificado por HTTP y por contenido.
- Si no aparecen opciones verificables, dejar Idiomas como está. Es preferible un tema con una opción confiable a uno con links dudosos.

---

## 4. Ajustes menores de UI

**4.1 PUCV repetido.** La entrada "Masterclass gratuitas PUCV" aparece en 5 de los 7 temas con el mismo portal. Mantenerla solo donde el portal tenga eventos reales de ese tema, o mostrarla una sola vez en un bloque aparte al final ("Más oportunidades"). Elegir la opción más simple de implementar.

**4.2 Enlace "← Volver".** Hoy apunta siempre a `/dashboard`. La página también se abre desde la landing pública. Propuesta: volver a la página anterior (historial) con `/` como respaldo cuando no haya historial.

---

## 5. Consultas para Code (responder en el reporte, sin construir nada)

- ¿Existe la tabla `educacion_interes` en Supabase y la lee el panel `/admin`? El formulario de interés con Cajas de Compensación (brief v1) no está en la página. Si la sección del panel queda vacía, ocultarla o indicar "sin formulario activo".
- ¿Existe algún mecanismo que avise cuando una `fechaVerificacion` supera el plazo? Si no, agregar a `verify-urls.mjs` una advertencia por consola cuando una entrada de Udemy supere 30 días o el resto supere 90 días. Es opcional y debe ser pequeño.

---

## Fuera de alcance
- Cambiar los 7 temas o el diseño.
- Reconstruir el formulario de interés con Cajas de Compensación.
- Agregar LinkedIn Learning.

---

## Checklist antes de commit
- [ ] `verify-urls.mjs` sin errores sobre todo el catálogo
- [ ] `fechaVerificacion` actualizada solo donde se verificó hoy
- [ ] Coursera Excel confirmado o retirado
- [ ] Ningún tema queda vacío tras retirar entradas
- [ ] Idiomas revisado (ampliado o confirmado con una sola opción)
- [ ] PUCV ya no se repite en todos los temas
- [ ] "← Volver" funciona desde la landing y desde el dashboard
- [ ] Responsive en móvil (320px+)
- [ ] Sin `console.error` en producción
- [ ] Reporte final con las respuestas de la sección 5
