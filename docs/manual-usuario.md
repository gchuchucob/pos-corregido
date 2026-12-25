# Manual de usuario: CANO POS

Guía paso a paso para usar el punto de venta en tu tienda.
Está escrita para que el vendedor la siga contigo en persona. Cada sección termina con una prueba rápida para confirmar que ya quedó.

---

## Antes de empezar

Necesitas:

- Un celular, tableta o computadora con navegador (Chrome, Edge o Safari).
- Conexión a internet.
- El catálogo de tus productos (puede ser de la lista que te damos o tu propia lista en Excel/CSV).

**Roles del sistema.** Cada persona tiene un rol y ve solo lo que le corresponde:

| Rol | Qué puede hacer |
|---|---|
| **Encargado** (dueño) | Todo: ventas, inventario, reportes, ganancias, equipo y configuración. |
| **Supervisor** | Vender, manejar inventario, aplicar descuentos, anular ventas y ver reportes. |
| **Cajero** | Vender, registrar clientes, dar de alta artículos y ajustar existencias. |

---

## 1. Crear tu cuenta y entrar

1. Abre la aplicación en tu navegador.
2. Crea tu cuenta con tu correo y una contraseña.
3. Si eres el dueño, la cuenta queda como **Encargado**.
4. Si eres empleado, usa el **código de unión** que te dio el encargado. Tu solicitud queda en espera hasta que el encargado te asigne un rol.

**Si ves "Esperando aprobación":** no es un error. El encargado debe aprobarte desde su cuenta (sección Equipo).

**Si ves "Acceso desactivado":** habla con el encargado de la tienda.

**Prueba:** entras y ves el menú con Vender, Inventario, Ventas y recibos, Clientes y, según tu rol, Reportes, Equipo y Configuración.

---

## 2. Cargar tu catálogo (Inventario)

Puedes cargar muchos productos de una vez con un archivo CSV.

1. Entra a **Inventario**.
2. Haz clic en **Plantilla** para ver el formato correcto.
3. Haz clic en **Importar CSV** y elige tu archivo.
4. Al terminar verás un resumen: **importados**, **repetidos** (se omiten) y **con error**.

**Importante:** los productos importados entran con precio 0 y sin stock. Tienes que completarlos:

1. Entra a cada producto (o usa **Editar**).
2. Pon el **precio de venta**.
3. Pon el **costo** (para que los reportes muestren tu ganancia real).
4. Pon el **stock inicial**.

**Prueba:** el producto aparece en la lista con precio y existencias correctas.

### Dar de alta un producto nuevo

1. En **Inventario**, elige crear producto.
2. Escribe nombre, código de barras (si lo tiene), categoría, precio, costo y stock.
3. Guarda.

---

## 3. Vender (pantalla Vender)

1. Entra a **Vender**.
2. Busca el producto **por nombre** o **escanea su código de barras** (con la cámara del celular o con lector).
3. El producto entra al **carrito**. Si lo escaneas otra vez, sube la cantidad.
4. Revisa el total en el carrito.
5. Si el cliente es frecuente, asígnale su cliente antes de cobrar.
6. Haz clic en **Cobrar**.

**Descuentos:** solo el Encargado o un Supervisor pueden aplicarlos.

**Prueba:** haz una venta de prueba y confirma que el total es correcto.

---

## 4. Cobrar

En la ventana de cobro elige el **método de pago**:

- **Efectivo:** escribe con cuánto paga el cliente. El sistema calcula el **cambio**. Si el dinero no alcanza, no deja confirmar. Hay botones de billetes sugeridos para ir más rápido.
- **Tarjeta:** si lo quieres, escribe el **código de autorización** de la terminal. Queda guardado en la venta.
- **Transferencia:** confirma la venta cuando el dinero ya llegó a tu cuenta.

Confirma la venta. Se genera el **recibo**.

**Prueba:** la venta aparece en **Ventas y recibos** con el método de pago correcto.

---

## 5. Ventas y recibos

1. Entra a **Ventas y recibos** para ver todas las ventas.
2. Abre cualquier venta para ver su detalle y volver a imprimir o consultar el recibo.
3. **Anular una venta:** solo el Encargado o un Supervisor pueden hacerlo. Úsalo solo si la venta fue un error.

---

## 6. Clientes

1. Entra a **Clientes**.
2. Registra clientes frecuentes con su nombre y datos de contacto.
3. Al vender, selecciona el cliente. Así sabes quién compra más.

---

## 7. Ajustar inventario (merma, caducidad, devoluciones)

Cuando un producto se daña, caduca o regresa:

1. Entra a **Inventario** y elige el producto.
2. Usa **Ajustar stock**.
3. Elige si es **entrada** (devolución) o **salida** (merma, caducidad o ajuste).
4. Escribe la cantidad y guarda.

Así tu stock siempre coincide con lo que tienes en el estante.

---

## 8. Reportes (Encargado y Supervisor)

1. Entra a **Reportes**.
2. Revisa tus ventas por periodo.
3. **Ganancias y costos:** solo el Encargado los ve. Para que la ganancia sea real, los productos deben tener costo.

**Consejo:** revisa los reportes cada semana. Ahí descubres qué se vende más, qué no se mueve y en qué días vendes más.

---

## 9. Administrar tu equipo (Encargado)

1. Entra a **Equipo**.
2. Aprueba a las personas que solicitaron unirse.
3. Asígnales su rol: **Supervisor** o **Cajero**.
4. Si alguien ya no trabaja contigo, desactiva su acceso.

---

## 10. Configuración (Encargado)

Desde **Configuración** ajustas los datos de tu negocio y las opciones generales de la tienda.

---

## Preguntas frecuentes

**¿Puedo usar el sistema sin internet?**
Necesitas internet para entrar y sincronizar. Confirma con el equipo qué funciones necesitan conexión antes de depender de ellas en un corte de red.

**Me equivoqué al cobrar. ¿Qué hago?**
Si el Encargado o un Supervisor está disponible, pídele anular la venta y cobra de nuevo.

**No aparece un producto al escanear.**
Búscalo por nombre. Si no existe, dalo de alta en Inventario.

**No veo el menú Reportes o Equipo.**
Esas opciones dependen de tu rol. Pide al Encargado que revise tu permiso.

---

## Glosario rápido

- **Carrito:** lista de productos que vas a cobrar.
- **Merma:** producto dañado o perdido que sale del inventario.
- **Stock / existencias:** cantidad que tienes en tu tienda.
- **Código de barras (EAN-13):** número de 13 dígitos que trae el producto.
- **Código de unión:** clave que te da el encargado para que te unas a su tienda.
