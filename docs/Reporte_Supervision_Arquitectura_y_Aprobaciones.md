# Punto de Venta Cano: reporte de arquitectura, datos y procesos de aprobación

**Documento para revisión de supervisión de software**
Fecha de corte: 27 de diciembre de 2026
Repositorio: `gchuchucob/pos-corregido` (rama `main`)
Último commit incluido: `c193a27`
Estado: versión de revisión, sin cambios de código en este documento

---

## Índice

1. Resumen ejecutivo
2. Qué es el sistema y para quién es
3. Stack tecnológico y justificación
4. Arquitectura por capas
5. Estructura de carpetas y archivos clave
6. Modelo de datos (base de datos)
7. Modelo de seguridad y roles
8. Proceso de aprobación de negocios (encargado y plataforma)
9. Proceso de aprobación de empleados
10. Flujos de operación: venta, inventario y granel
11. Alternativas evaluadas y decisiones tomadas
12. Problemas encontrados y cómo se resolvieron
13. Calidad y pruebas: qué está verificado
14. Riesgos abiertos antes del lanzamiento
15. Recomendaciones y siguientes pasos
16. Glosario
17. Preguntas guía para tu práctica

---

## 1. Resumen ejecutivo

Punto de Venta Cano es una aplicación web de punto de venta (POS) pensada para tiendas pequeñas, como abarrotes. Permite vender, controlar inventario (incluidos productos a granel por kilo o litro), registrar clientes, consultar ventas y reportes, y administrar el equipo de trabajo. Varias tiendas pueden usar la misma aplicación, pero cada una ve solo sus propios datos.

El sistema tiene tres piezas principales:

- **Interfaz (frontend):** una aplicación React que corre en el navegador o se instala como app en el teléfono (PWA).
- **Autenticación y base de datos:** Firebase Authentication para las cuentas y Cloud Firestore para los datos, alojados en Firebase.
- **Reglas de seguridad del servidor:** un archivo (`firestore.rules`) que Firebase aplica en sus servidores. Es la última barrera: aunque alguien modifique la interfaz, la base de datos rechaza lo que no esté permitido.

Hay un flujo de **doble aprobación** para que un negocio nuevo pueda operar:

1. El **administrador de la plataforma** aprueba el negocio.
2. El **encargado** aprueba a sus empleados y les asigna un rol.

Estado al corte:

| Indicador | Resultado |
|---|---|
| Pruebas unitarias (Vitest) | 50 de 51 pasan. La que falla es un caso de registro de negocio que ya fallaba antes de los cambios recientes y no se ha corregido. |
| Pruebas de reglas de seguridad (Firestore emulator) | 20 de 20 pasan. |
| Compilación de producción (`npm run build`) | Correcta. |
| Verificación de tipos (`tsc --noEmit`) | Correcta. |
| Commits en el repositorio | 3 en total. El último, `c193a27`, sube todo el trabajo reciente. |
| Despliegue | Hosting y reglas desplegados en Firebase (proyecto `inventario2027-d6316`). |

**Lo más importante para la revisión:**
- La aprobación de negocios y empleados está bien separada y se aplica en el servidor, no solo en pantalla.
- Hay riesgos abiertos que conviene resolver antes de vender a terceros: cierre de la lectura pública de códigos de invitación, validación del total de las ventas, relación entre el stock y las ventas del cajero, y el proceso manual para crear administradores de plataforma. La sección 14 los detalla con prioridad.

---

## 2. Qué es el sistema y para quién es

### 2.1 Problema que resuelve
Una tienda pequeña necesita cobrar rápido, saber cuánto stock tiene, cuánto gana en cada producto y quién vendió qué. Muchas tiendas llevan esto en libretas o en hojas de cálculo, lo que provoca errores de inventario y de cobro.

### 2.2 Usuarios
| Usuario | Qué hace en el sistema |
|---|---|
| **Administrador de la plataforma** (el dueño del producto) | Aprueba o rechaza negocios nuevos. |
| **Encargado** (dueño de la tienda) | Configura la tienda, aprueba empleados, ve todo. |
| **Supervisor** | Vende, maneja inventario, anula ventas, ve reportes. No administra el equipo ni la configuración. |
| **Cajero** | Vende, registra clientes, da de alta artículos, ajusta stock en casos específicos. |

### 2.3 Alcance funcional actual
- Venta en mostrador con búsqueda, escáner de código de barras (cámara), carrito, descuentos, IVA por producto, formas de pago y recibo.
- Venta a granel: por cantidad (kilos) o por monto (pesos).
- Inventario: altas, edición, eliminación, ajustes de entrada y salida, entrada por costal con costo promedio, alertas de stock mínimo.
- Clientes con puntos de lealtad y total gastado.
- Ventas y recibos con anulación (solo encargado o supervisor).
- Reportes de ventas y utilidades (utilidades solo para el encargado).
- Equipo: aprobación y gestión de empleados.
- Configuración: datos de la tienda, tema claro u oscuro, paleta de colores.
- Páginas legales públicas: aviso de privacidad y términos.
- Modo sin internet: la caja sigue funcionando y sincroniza al volver la conexión.

---

## 3. Stack tecnológico y justificación

| Tecnología | Para qué se usa | Por qué se eligió |
|---|---|---|
| **React 19 + TypeScript** | Construir la interfaz con componentes tipados. | Muy extendido, muchos desarrolladores lo conocen, TypeScript evita errores de tipos. |
| **Vite 8** | Compilar y servir la aplicación. | Arranque rápido y compilación sencilla. |
| **Tailwind CSS 4** | Estilos. | Estilos directos en el componente, sin archivos CSS separados por pantalla. |
| **React Router 7** | Navegación entre pantallas (`/`, `/inventory`, `/team`, etc.). | Estándar de facto para rutas en React. |
| **lucide-react** | Iconos. | Ligero y consistente. |
| **Firebase Authentication** | Cuentas con correo y contraseña, recuperación de contraseña. | Seguridad de contraseñas administrada, sin construir un sistema de login propio. |
| **Cloud Firestore** | Base de datos en tiempo real con soporte sin conexión. | Actualiza las pantallas en vivo y guarda ventas offline. |
| **Firebase Hosting** | Publicar la aplicación en internet con HTTPS. | Simple y se integra con Auth y Firestore. |
| **Firestore Security Rules** | Reglas de acceso aplicadas en el servidor. | La seguridad no depende del código del navegador. |
| **Vitest + Testing Library** | Pruebas unitarias y de componentes. | Compatible con Vite, rápido. |
| **Firebase Emulator** | Probar las reglas de seguridad sin tocar datos reales. | Permite probar permisos de forma aislada y repetible. |
| **PWA (manifest + service worker `sw.js`)** | Instalar la app en el teléfono y funcionar con conexión irregular. | Evita una app nativa y su proceso de tiendas de aplicaciones. |

**Nota para la revisión:** el proyecto puede correr en **modo local** (sin Firebase) guardando todo en el navegador. Sirve para pruebas en un solo dispositivo. Tiene una diferencia importante que se explica en la sección 11: en modo local el negocio nace aprobado automáticamente, así que el flujo de aprobación real solo se prueba en modo Firebase y con las reglas del emulador.

---

## 4. Arquitectura por capas

### 4.1 Diagrama general

```mermaid
flowchart TD
    U[Usuario en navegador o teléfono] --> UI[Pantallas React<br/>src/pages, src/components]
    UI --> AUTH[AuthContext<br/>¿quién soy y puedo operar?]
    UI --> STORE[StoreContext<br/>reglas del POS: carrito, ventas, permisos]
    AUTH --> BE[Interfaz Backend<br/>src/services/backend/types.ts]
    STORE --> BE
    BE --> FB[firebase.ts<br/>producción]
    BE --> LOC[local.ts<br/>pruebas en un dispositivo]
    FB --> FA[Firebase Auth]
    FB --> FS[(Cloud Firestore)]
    FS --> RULES{firestore.rules<br/>el servidor decide}
    RULES -->|permitido| DATA[(Datos del negocio)]
    RULES -->|rechazado| ERR[Error de permiso]
```

### 4.2 Las cinco capas, explicadas

**Capa 1. Pantallas (UI).** Archivos en `src/pages` y `src/components`. Solo muestran información y capturan acciones. Por ejemplo, `InventoryPage.tsx` muestra la tabla de productos y `PosPage.tsx` la pantalla de venta.

**Capa 2. Contextos (estado y reglas de negocio).**
- `AuthContext.tsx` decide en qué estado está el usuario (ver sección 8).
- `StoreContext.tsx` contiene las reglas del POS: qué puede hacer cada rol, cómo se arma el carrito, cómo se registra una venta y cómo se mueve el stock.

**Capa 3. Interfaz de backend.** `src/services/backend/types.ts` define las operaciones que la aplicación necesita (iniciar sesión, leer productos, confirmar una venta, aprobar un empleado). Esto es un **contrato**: las pantallas no saben si los datos vienen de Firebase o del modo local.

**Capa 4. Implementaciones del backend.**
- `firebase.ts`: la implementación real con Firebase.
- `local.ts`: la implementación de prueba que guarda todo en el navegador.
- `index.ts`: decide cuál usar según las variables de entorno (`VITE_FIREBASE_*`). Si no hay configuración de Firebase, usa el modo local.

**Capa 5. Reglas de seguridad del servidor.** `firestore.rules` se evalúa en los servidores de Google antes de guardar o leer cualquier dato. Es la capa que realmente protege la información.

### 4.3 Puerta de entrada: el "Gate"

`src/App.tsx` contiene un componente llamado `Gate`. Antes de mostrar el POS, revisa el estado del usuario y decide qué pantalla mostrar:

| Estado (AuthStatus) | Qué ve el usuario |
|---|---|
| `loading` | Pantalla de carga. |
| `signed_out` | Pantalla para iniciar sesión o registrarse. |
| `no_profile` | Mensaje de cuenta sin negocio. |
| `pending` | "Esperando aprobación" (empleado). |
| `disabled` | "Acceso desactivado". |
| `platform_pending` | "Registro en revisión" (negocio). |
| `platform_rejected` | "Solicitud rechazada". |
| `ready` | El POS completo, con las rutas según el rol. |

Las páginas legales (`/aviso-de-privacidad` y `/terminos`) se revisan antes que todo lo demás, así son públicas con o sin sesión.

Al cambiar de negocio se reinicia el contexto de la tienda (`key={business?.id}`), para que no se mezclen datos entre negocios.

### 4.4 Flujo de arranque

1. `main.tsx` carga la app y el service worker.
2. `loadBackend()` decide el backend (Firebase o local).
3. `AuthProvider` escucha la sesión con `onSessionChange`.
4. Si hay sesión, se suscribe al perfil del usuario (`users/{uid}`).
5. Si el usuario es encargado o empleado activo, se suscribe al negocio (`businesses/{id}`).
6. Con esos datos calcula el estado y `Gate` muestra la pantalla correcta.
7. En estado `ready`, `StoreProvider` se suscribe a productos, clientes y ventas del negocio.

### 4.5 Operación sin internet

Firebase guarda una copia local de los datos (`persistentLocalCache`). En el mostrador se puede vender sin conexión: la venta queda en el dispositivo y se sube sola cuando vuelve la señal. Esto es importante en tiendas con internet inestable.

Limitación: la aprobación de cuentas nuevas sí necesita conexión, porque consulta y escribe en el servidor.

---

## 5. Estructura de carpetas y archivos clave

```
pos-limpio/
├── firebase.json            Configuración de Hosting (reglas de caché, redirecciones) y ruta de firestore.rules
├── firestore.rules          Reglas de seguridad de la base de datos (125 líneas)
├── index.html               Página base; carga la app
├── public/
│   ├── manifest.json        Datos para instalar la PWA (nombre, íconos)
│   ├── sw.js                Service worker: permite funcionar sin conexión
│   └── logo.svg, logo.png, iconos  Imágenes de marca
├── rules-tests/
│   └── firestore.rules.test.ts  20 pruebas de permisos contra el emulador
├── docs/                    Manual de usuario y este reporte
├── catalogo/                Catálogo de productos de ejemplo (CSV)
└── src/
    ├── main.tsx             Punto de entrada
    ├── App.tsx              Rutas y Gate (puerta de estados)
    ├── types/index.ts       Definición de todos los datos (Product, Transaction, Business, etc.)
    ├── context/
    │   ├── AuthContext.tsx  Sesión, perfil, negocio y estado de aprobación
    │   └── StoreContext.tsx Carrito, ventas, inventario, permisos (411 líneas)
    ├── services/backend/
    │   ├── types.ts         Contrato del backend (qué operaciones existen)
    │   ├── firebase.ts      Implementación con Firebase (235 líneas)
    │   ├── local.ts         Implementación local para pruebas (246 líneas)
    │   └── index.ts         Selección de backend
    ├── lib/                 Lógica pura, sin pantallas
    │   ├── permissions.ts   Qué puede hacer cada rol
    │   ├── cartMath.ts      Cálculos del carrito en centavos
    │   ├── bulk.ts          Cálculos de granel (kilos, costales, montos)
    │   ├── inventory.ts     Alertas y valores de inventario
    │   ├── businessTypes.ts Giros de negocio (abarrotes, etc.)
    │   ├── theme.ts         Tema claro u oscuro y paleta
    │   ├── csv.ts, importCsv.ts  Exportar e importar CSV
    │   ├── defaults.ts, format.ts, storage.ts  Valores por defecto, formato, códigos
    ├── pages/
    │   ├── AuthPage.tsx     Iniciar sesión y registro (encargado o empleado)
    │   ├── AccessStatusPage.tsx  Pantallas de espera, desactivado, rechazado
    │   ├── AdminPage.tsx    Aprobación de negocios (solo administrador de la plataforma)
    │   ├── PosPage.tsx      Pantalla de venta
    │   ├── InventoryPage.tsx, TransactionsPage.tsx, CustomersPage.tsx
    │   ├── AnalyticsPage.tsx, TeamPage.tsx, SettingsPage.tsx
    │   └── LegalPage.tsx    Aviso de privacidad y términos
    └── components/
        ├── pos/             Carrito, tarjeta de producto, cobro, recibo, venta a granel, escáner
        ├── inventory/       Formulario de producto, ajuste de stock
        ├── layout/          Barra lateral, barra superior, navegación inferior
        └── shared/          Componentes reutilizables (escáner de captura)
```

**Dato útil:** `src/lib/` concentra la lógica sin interfaz, y es la parte que tiene más pruebas unitarias (bulk, cartMath, csv, importCsv, inventory, permissions). Eso facilita revisar la lógica sin abrir las pantallas.

---

## 6. Modelo de datos (base de datos)

### 6.1 Vista general

Firestore guarda documentos agrupados en colecciones. Hay colecciones de primer nivel y colecciones dentro de cada negocio (subcolecciones).

```mermaid
erDiagram
    USERS ||--o| BUSINESSES : "pertenece a (businessId)"
    BUSINESSES ||--o{ PRODUCTS : contiene
    BUSINESSES ||--o{ CUSTOMERS : contiene
    BUSINESSES ||--o{ TRANSACTIONS : contiene
    BUSINESSES ||--|| JOINCODES : "tiene un código"
    TRANSACTIONS }o--o| CUSTOMERS : "customerId"
    TRANSACTIONS }o--|| USERS : "cashierId"
    PLATFORMADMINS ||--|| USERS : "mismo uid, solo lectura"
```

### 6.2 Colecciones

#### `users/{uid}`: perfil de cada persona
Un documento por cuenta. El identificador es el mismo `uid` que da Firebase Auth.

| Campo | Tipo | Significado |
|---|---|---|
| `uid` | texto | Identificador de la cuenta. |
| `name` | texto | Nombre visible. |
| `email` | texto | Correo de la cuenta. |
| `businessId` | texto | Negocio al que pertenece. |
| `role` | `owner` \| `supervisor` \| `cashier` | Rol dentro del negocio. |
| `status` | `pending` \| `active` \| `disabled` | Estado de aprobación. |
| `joinCode` | texto (opcional) | Código que usó el empleado para entrar. |
| `createdAt` | fecha ISO | Cuándo se creó el perfil. |

#### `businesses/{businessId}`: el negocio
| Campo | Tipo | Significado |
|---|---|---|
| `name` | texto | Nombre del negocio. |
| `ownerId` | texto | `uid` del encargado. Define quién es dueño. |
| `joinCode` | texto | Código de invitación del negocio. |
| `profile` | objeto | Datos de la tienda: `storeName`, `legalName`, `taxNumber`, `address`, `phone`, `currency`, `currencySymbol`, `receiptFooter`, `defaultTaxRate`. |
| `createdAt` | fecha ISO | Alta del negocio. |
| `platformStatus` | `pending_review` \| `approved` \| `rejected` | Aprobación del administrador de la plataforma. |
| `businessType` | texto | Giro (por ejemplo, abarrotes). |

#### `businesses/{businessId}/products/{productId}`: inventario
| Campo | Tipo | Significado |
|---|---|---|
| `id`, `name`, `sku`, `barcode` | texto | Identificación del producto. |
| `category`, `location`, `description` | texto | Clasificación y notas. |
| `price` | número | Precio de venta (por pieza, o por kilo/litro si es granel). |
| `cost` | número | Costo de compra. Solo lo ve el encargado. |
| `stock` | número | Existencias. Admite decimales para granel (hasta 3 decimales). |
| `minStock` | número | Umbral para alerta de stock bajo. |
| `unit` | `pz` \| `kg` \| `lt` | Unidad de venta. |
| `taxRate` | número | Porcentaje de IVA (0 = exento). |

#### `businesses/{businessId}/customers/{customerId}`: clientes
| Campo | Tipo | Significado |
|---|---|---|
| `name`, `email`, `phone`, `taxId`, `address` | texto | Datos de contacto y fiscales. |
| `loyaltyPoints` | número | Puntos acumulados. |
| `totalSpent` | número | Total comprado históricamente. |

#### `businesses/{businessId}/transactions/{transactionId}`: ventas
| Campo | Tipo | Significado |
|---|---|---|
| `orderNumber` | texto | Folio visible en el recibo. |
| `timestamp` | fecha ISO | Cuándo se hizo. |
| `items` | lista | Cada línea: el producto (copia del momento de la venta), cantidad, descuento, `amountOverride` si fue venta por monto. |
| `subtotal`, `tax`, `discount`, `total` | número | Importes. |
| `paymentMethod` | `cash` \| `card` \| `qr` \| `transfer` | Forma de pago. |
| `amountTendered`, `change` | número | Efectivo recibido y cambio. |
| `status` | `completed` \| `voided` | Venta vigente o anulada. |
| `cashierId`, `cashierName` | texto | Quién vendió. |
| `customerId`, `customerName` | texto (opcional) | Cliente asignado. |

**Decisión de diseño:** cada línea de venta guarda una **copia del producto** tal como estaba al vender. Así, si después cambia el precio, el recibo histórico no cambia. Es una práctica común en punto de venta.

#### `joinCodes/{code}`: códigos de invitación
| Campo | Tipo | Significado |
|---|---|---|
| (ID del documento) | texto de 6 caracteres | Código que comparte el encargado. |
| `businessId` | texto | Negocio al que lleva. |
| `businessName` | texto | Nombre que se muestra al empleado para confirmar. |

#### `platformAdmins/{uid}`: administradores de la plataforma
Un documento por administrador. Su existencia es lo que le da ese rol. **No hay pantalla para crearlos:** se agregan a mano en la consola de Firebase. Las reglas no permiten escribirlos desde la aplicación.

### 6.3 Por qué subcolecciones por negocio
Los productos, clientes y ventas viven dentro de `businesses/{id}/...`. Esto hace que:
- Las reglas sean más simples: basta revisar a qué negocio pertenece la persona.
- Una consulta nunca mezcle datos de dos tiendas.
- Borrar o exportar un negocio sea más directo.

---

## 7. Modelo de seguridad y roles

### 7.1 Dos capas de permisos
1. **En la interfaz** (`permissions.ts` y `StoreContext.can`): oculta menús y bloquea botones. Mejora la experiencia, pero **no es seguridad**, porque el código del navegador puede modificarse.
2. **En el servidor** (`firestore.rules`): rechaza las escrituras no permitidas. Esta es la seguridad real.

Regla de oro para la revisión: **toda restricción importante debe existir en las reglas**, no solo en la pantalla.

### 7.2 Matriz de permisos por rol

| Acción | Cajero | Supervisor | Encargado |
|---|:---:|:---:|:---:|
| Vender | Sí | Sí | Sí |
| Registrar clientes | Sí | Sí | Sí |
| Dar de alta productos | Sí | Sí | Sí |
| Ajustar stock (entrada o salida) | Sí | Sí | Sí |
| Editar o borrar productos | No | Sí | Sí |
| Aplicar descuentos | No | Sí | Sí |
| Anular ventas | No | Sí | Sí |
| Ver reportes | No | Sí | Sí |
| Ver costos y utilidades | No | No | Sí |
| Administrar equipo (aprobar, roles) | No | No | Sí |
| Cambiar configuración de la tienda | No | No | Sí |

Fuente: `ROLE_PERMISSIONS` en `src/lib/permissions.ts`.

### 7.3 Reglas del servidor, en lenguaje sencillo

- **Nadie se hace encargado de un negocio ajeno.** Un encargado nuevo debe ser el `ownerId` del negocio que crea.
- **Un empleado no se aprueba solo.** Su perfil nace en estado `pending` y solo el encargado puede cambiarlo.
- **Nadie se da un rol superior.** Ni un empleado ni un supervisor pueden convertir a alguien en encargado.
- **Un negocio nuevo nace pendiente.** La regla exige `platformStatus == 'pending_review'` al crearlo.
- **Un negocio no aprobado no opera.** Productos, clientes y ventas exigen `platformStatus == 'approved'` (función `isOperational`).
- **Un cajero solo mueve stock.** Puede cambiar el campo `stock` de un producto, y debe ser un número mayor o igual a cero.
- **Las ventas no se borran.** Solo se pueden anular (cambiar `status` a `voided`) y solo encargado o supervisor lo hacen.
- **Un cajero registra ventas a su nombre.** `cashierId` debe ser su propio `uid`.
- **Los códigos no se listan.** Cualquiera puede consultar un código si conoce su valor, pero nadie puede pedir la lista completa.

### 7.4 Funciones auxiliares de las reglas

| Función | Qué comprueba |
|---|---|
| `signedIn()` | Hay sesión iniciada. |
| `isActiveMember(bid)` | El perfil existe, pertenece al negocio y está `active`. |
| `hasRole(bid, roles)` | Es miembro activo y su rol está en la lista. |
| `isOperational(bid)` | Es miembro activo **y** el negocio está `approved`. |
| `opRole(bid, roles)` | Es operativo **y** tiene uno de los roles. |
| `isPlatformAdmin()` | Existe `platformAdmins/{uid}`. |

---

## 8. Proceso de aprobación de negocios (encargado y plataforma)

Este es el flujo que se pidió revisar a detalle. Tiene **dos niveles**: primero la plataforma aprueba el negocio, y después el encargado aprueba a su equipo.

### 8.1 Pasos del encargado (registro del negocio)

1. En la pantalla de acceso, el usuario elige **"Soy encargado"**.
2. Captura: nombre, correo, contraseña, nombre del negocio y **giro** (obligatorio). Marca la casilla de aceptar aviso de privacidad y términos.
3. La aplicación ejecuta `registerOwner` (`firebase.ts`):
   - Crea la cuenta en Firebase Auth.
   - Genera el ID del negocio y un **código de invitación** de 6 caracteres.
   - En **un solo lote atómico** escribe tres documentos:
     - `businesses/{id}` con `platformStatus: 'pending_review'`.
     - `joinCodes/{código}` con el negocio.
     - `users/{uid}` con `role: 'owner'` y `status: 'active'`.
   - Si el lote falla, borra la cuenta recién creada para que la persona pueda reintentar sin quedar con una cuenta inútil.
4. Como el encargado queda `active` pero el negocio está `pending_review`, al entrar la app muestra **"Registro en revisión"** (`platform_pending`).

**Por qué un lote atómico:** si la aplicación se cerrara a mitad del registro, sin el lote podrían existir un usuario sin negocio o un negocio sin dueño. Con el lote, todo se guarda o nada se guarda.

### 8.2 Pasos del administrador de la plataforma

1. El administrador entra a la aplicación con su propia cuenta. Su cuenta debe tener un negocio **aprobado** para que la aplicación le permita llegar a `/admin` (ver riesgo R-6).
2. En `/admin` la app comprueba que su `uid` esté en `platformAdmins`. Si no, muestra "Acceso restringido".
3. La pantalla escucha en tiempo real los negocios con `platformStatus == 'pending_review'`.
4. Para cada solicitud ve: nombre, fecha de registro, giro e ID.
5. Puede **Aprobar** (cambia a `approved`) o **Rechazar** (pide confirmación y cambia a `rejected`).
6. La regla del servidor solo permite al administrador cambiar el campo `platformStatus` y nada más del negocio.

### 8.3 Qué ve el encargado mientras espera

| Momento | Estado | Pantalla |
|---|---|---|
| Recién registrado | `platform_pending` | "Registro en revisión". La pantalla se actualiza sola cuando hay cambios. |
| Aprobado | `ready` | Entra al POS sin recargar. |
| Rechazado | `platform_rejected` | "Solicitud rechazada". Muestra contacto del administrador. |

### 8.4 Diagrama del flujo del negocio

```mermaid
sequenceDiagram
    participant E as Encargado
    participant APP as Aplicación
    participant AUTH as Firebase Auth
    participant DB as Firestore
    participant A as Administrador plataforma

    E->>APP: Registro (nombre, correo, clave, negocio, giro)
    APP->>AUTH: Crear cuenta
    AUTH-->>APP: uid
    APP->>DB: Lote: negocio pending_review + código + perfil owner active
    DB-->>APP: Confirmado (o se borra la cuenta si falla)
    APP-->>E: "Registro en revisión"
    A->>APP: Entra a /admin
    APP->>DB: Lista negocios pending_review
    A->>APP: Aprobar
    APP->>DB: platformStatus = approved
    DB-->>APP: Cambio en vivo
    APP-->>E: Acceso al POS
```

### 8.5 Estados posibles de un negocio

```mermaid
stateDiagram-v2
    [*] --> pending_review: registro del encargado
    pending_review --> approved: administrador aprueba
    pending_review --> rejected: administrador rechaza
    approved --> [*]: operación normal
    rejected --> [*]: sin reintento desde la app (ver R-5)
```

---

## 9. Proceso de aprobación de empleados

### 9.1 Pasos del empleado
1. Elige **"Soy empleado"** en la pantalla de acceso.
2. Captura nombre, correo, contraseña y el **código del negocio** que le dio el encargado.
3. La aplicación consulta `joinCodes/{código}`. Si no existe, muestra "Ese código de negocio no existe".
4. Crea la cuenta en Firebase Auth y escribe `users/{uid}` con `role: 'cashier'` y `status: 'pending'`.
5. Ve la pantalla "Esperando aprobación" con el nombre del negocio. Esta pantalla se abre sola cuando el encargado lo aprueba.

### 9.2 Pasos del encargado
1. Entra a **Equipo**. Las solicitudes pendientes aparecen arriba, con el texto "Por aprobar".
2. Para cada solicitud puede:
   - **Aprobar como cajero:** cambia `status` a `active` y `role` a `cashier`.
   - **Rechazar:** cambia `status` a `disabled`.
3. Puede cambiar después el rol de un empleado activo (cajero o supervisor), y activar o desactivar su acceso.

### 9.3 Reglas que protegen este proceso
- El empleado **no puede** ponerse `active` ni cambiar su rol.
- Solo el encargado de **ese** negocio puede modificar a sus empleados (la regla compara el `businessId`).
- Un empleado `disabled` pierde el acceso de inmediato: la aplicación lo manda a la pantalla "Acceso desactivado" y las reglas le niegan leer o escribir datos del negocio.
- Ningún cambio puede convertir a un empleado en encargado.

### 9.4 Diagrama del flujo del empleado

```mermaid
sequenceDiagram
    participant C as Empleado
    participant APP as Aplicación
    participant DB as Firestore
    participant E as Encargado

    C->>APP: Registro con código del negocio
    APP->>DB: Leer joinCodes/código
    DB-->>APP: businessId
    APP->>DB: users/uid = cashier, pending
    APP-->>C: "Esperando aprobación"
    E->>DB: Equipo: Aprobar como cajero (active, cashier)
    DB-->>APP: Cambio en vivo
    APP-->>C: Acceso al POS
```

### 9.5 Estados de un empleado

```mermaid
stateDiagram-v2
    [*] --> pending: se une con código
    pending --> active: encargado aprueba
    pending --> disabled: encargado rechaza
    active --> disabled: encargado desactiva
    disabled --> active: encargado reactiva
```

---

## 10. Flujos de operación: venta, inventario y granel

### 10.1 Venta
1. La cajera busca o escanea un producto. Si es granel, se abre la ventana de venta a granel.
2. El carrito calcula los importes en **centavos enteros** (`cartMath.ts`). Esto evita errores de redondeo de punto flotante (por ejemplo, 0.1 + 0.2).
3. Al cobrar, `processSale` arma un lote con:
   - La venta en `transactions` (con `cashierId` = usuario actual).
   - Un **incremento** de stock negativo en cada producto vendido (`increment` de Firestore).
4. El incremento se hace en el servidor, así dos cajas que venden el mismo producto no se pisan el stock.

### 10.2 Anulación
Solo encargado o supervisor. Se cambia `status` a `voided` y se devuelve el stock en el mismo lote. La regla impide cambiar otros campos de la venta, como el total.

### 10.3 Granel: venta por cantidad o por monto
- **Por cantidad:** el cajero elige 1/4, 1/2, 1 o 2 kg, o escribe la cantidad.
- **Por monto:** el cliente pide "$20 de frijol". El sistema calcula los kilos (20 ÷ precio por kilo, redondeado a 3 decimales) y **cobra exactamente $20**. Esto se guarda con `amountOverride` para que el cobro no dependa del redondeo de los kilos.

Ejemplo verificado en pruebas locales: frijol a $40/kg, venta de $20 → 0.5 kg y $20.00 cobrados. Subir una vez con "+" lleva a 0.75 kg y $30.00.

### 10.4 Entrada por costal
Desde el ajuste de stock, el encargado o supervisor registra costales comprados, kilos por costal y costo por costal. El sistema calcula:
- Kilos que entran = costales × kilos por costal.
- Costo por kilo = costo por costal ÷ kilos por costal.
- **Costo promedio ponderado** = (stock actual × costo actual + kilos que entran × costo nuevo) ÷ (stock actual + kilos que entran).

Ejemplo verificado: 10 kg a $30 + 25 kg a $36 = 35 kg a $34.29.

Un cajero puede ajustar kilos, pero no cambiar el costo, porque el costo es información de utilidades.

### 10.5 Inventario y utilidades
La tabla muestra precio, costo, ganancia por unidad y porcentaje. Para granel, todo se muestra por kilo o litro.

---

## 11. Alternativas evaluadas y decisiones tomadas

Esta sección es la que más sirve para tu práctica: cada decisión tiene alternativas reales y una razón.

| # | Tema | Decisión tomada | Alternativas consideradas | Por qué se eligió la decisión |
|---|---|---|---|---|
| D-1 | Dónde viven las reglas de acceso | En `firestore.rules`, aplicadas por Google | Validar solo en la pantalla; servidor propio (Node/Express) | Las reglas se aplican en el servidor sin mantener infraestructura. Una validación solo en pantalla se puede saltar. |
| D-2 | Backend | Firebase (Auth + Firestore) | Supabase/PostgreSQL; backend propio | Auth y base en tiempo real sin servidor propio; buen soporte sin conexión. Costo: dependencia de Google. |
| D-3 | Aprobación de negocios | Un administrador de plataforma en `/admin` | Aprobación manual en la consola de Firebase; aprobación automática | `/admin` evita editar datos a mano y deja rastro de quién aprueba. La aprobación automática no protegería la plataforma. |
| D-4 | Administradores de plataforma | Documento `platformAdmins/{uid}` creado a mano | Pantalla para nombrar administradores; lista en código | Sin pantalla, nadie puede nombrarse administrador desde la app. Costo: hay que agregarlos en la consola. |
| D-5 | Aprobación de empleados | El encargado aprueba en su pantalla de Equipo | Código de invitación que se acepta solo; aprobación del administrador de plataforma | El encargado conoce a su gente. El código solo ubica el negocio; quien aprueba es el dueño. |
| D-6 | Estado por defecto de un negocio nuevo | `pending_review` (fallar cerrado) | `approved` por defecto | Si algo falla, el negocio queda bloqueado en lugar de abierto. Es lo más seguro para venta a terceros. |
| D-7 | Registro del encargado | Lote atómico (negocio + código + perfil) | Escrituras separadas | Evita datos huérfanos si se corta la conexión. |
| D-8 | Cuenta sin datos tras error | Borrar la cuenta de Auth si el lote falla | Dejarla para reintentar | Evita cuentas inservibles que bloquean el correo para siempre. |
| D-9 | Montos de dinero | Enteros en centavos | Números decimales (`float`) | Los decimales de punto flotante acumulan errores de centavos. |
| D-10 | Stock al vender | `increment` del servidor | Leer, restar y escribir desde el cliente | Dos cajas simultáneas no pierden movimientos. |
| D-11 | Venta a granel por monto | Guardar el importe fijo (`amountOverride`) | Calcular el cobro como kilos × precio | Garantiza que el cliente pague exactamente lo pedido. |
| D-12 | Costo de granel | Costo promedio ponderado | Último costo; costo fijo | Refleja la mezcla real de lotes comprados y mantiene congruente la utilidad. |
| D-13 | Copia del producto en la venta | Guardar el producto como estaba al vender | Referenciar solo el ID | El historial no cambia si el precio cambia después. |
| D-14 | Caché sin conexión | `persistentLocalCache` | Sin caché (requiere internet siempre) | Las tiendas pierden internet; no se puede dejar de cobrar. |
| D-15 | Modo local para pruebas | Mismo contrato de backend con implementación local | Solo Firebase Emulator | Permite probar la interfaz rápido en un dispositivo. Costo: en local el negocio nace aprobado (ver R-7). |
| D-16 | Textos legales | Páginas públicas con casilla de aceptación en el registro | Solo enlace externo | Se muestran sin sesión y el registro no avanza sin marcar la casilla. Pero la aceptación **no se guarda** en la base de datos (ver R-9). Los datos reales siguen pendientes. |
| D-17 | Idioma de correos de Firebase | `auth.languageCode = 'es'` y enlace al app | Personalizar plantillas | Las plantillas personalizadas fueron bloqueadas por Firebase en este proyecto (ver P-8). |

---

## 12. Problemas encontrados y cómo se resolvieron

Historial real de la construcción. Cada problema tiene causa, solución y lección.

### P-1. Cajero sin permiso para dar de alta productos
- **Síntoma:** el cajero no podía crear productos desde Inventario.
- **Causa:** el permiso no existía para ese rol, y la regla del servidor exigía encargado o supervisor para crear.
- **Solución:** se agregó el permiso `create_product` al cajero en `permissions.ts`, y en las reglas la creación se permite a cualquier miembro operativo. Se mantiene que editar y borrar sea solo de encargado o supervisor.
- **Lección:** los permisos deben cambiarse en dos lugares (interfaz y reglas) y probarse en ambos.

### P-2. Auditoría de seguridad con hallazgos reales
Se corrió una auditoría con una herramienta de revisión de seguridad. Se corrigieron tres hallazgos:
- **Alto: bypass de aprobación de negocio.** Antes, el cliente trataba un estado desconocido como aprobado (falla abierto), y las reglas no revisaban la aprobación. **Solución:** el cliente falla cerrado (`platform_pending` si no es `approved`) y las reglas exigen `isOperational`.
- **Medio: cajero con stock arbitrario.** Un cajero podía escribir cualquier valor en stock. **Solución:** las reglas exigen número mayor o igual a cero. *Parcial:* no se vincula cada cambio de stock a una venta real (ver R-3).
- **Medio: descuentos sin permiso.** Un cajero podía aplicar descuentos. **Solución:** `apply_discount` solo para supervisor y encargado.

**Lección:** la auditoría encontró que la aprobación del negocio existía en la pantalla pero no en el servidor. Ese tipo de hallazgo es el más importante en un sistema vendido a terceros.

### P-3. Escáner que se reiniciaba en cada lectura
- **Síntoma:** al escanear, la cámara se cerraba y volvía a abrir; el usuario perdía el ritmo de venta.
- **Causa:** la función de arranque de la cámara dependía de la función que procesaba el código, y esa función cambiaba cada vez que cambiaba el carrito. React reiniciaba la cámara en cada cambio.
- **Solución:** se guardan las funciones en referencias (`useRef`), de modo que la cámara arranca una sola vez. Además, un mismo código no se vuelve a agregar mientras sigue en el encuadre (ventana de 800 ms).
- **Lección:** en React, las dependencias de un efecto pueden provocar reinicios costosos. Las referencias evitan esto cuando el efecto no debe repetirse.

### P-4. Correo de restablecer contraseña en inglés y sin marca
- **Síntoma:** el correo llegaba en inglés, con el nombre técnico del proyecto y sin logo.
- **Solución parcial:** `auth.languageCode = 'es'` y enlace de regreso a la app (`url: origin + '/'`).
- **Limitación:** Firebase no permitió editar la plantilla en este proyecto ("no se pueden actualizar las plantillas… comunícate con Asistencia de Firebase"). El nombre público del proyecto se cambia en la consola (Configuración del proyecto > General), y es un paso manual.
- **Lección:** algunas configuraciones de Firebase requieren soporte o están limitadas por proyecto; conviene validarlas antes de comprometer una fecha.

### P-5. Enlace de contraseña "expirado o ya usado"
- **Causa:** solo el enlace más reciente es válido. Algunos servicios de correo o antivirus abren los enlaces para revisarlos antes que el usuario, y eso puede consumirlo (hipótesis común; no se confirmó en este caso).
- **Solución:** explicación al usuario y pedir un nuevo enlace. No hay cambio de código porque es comportamiento del correo.

### P-6. Pruebas de reglas fallando por lotes denegados
- **Síntoma:** una prueba nueva de creación de producto por cajero no quedó guardada.
- **Causa:** un lote de comandos fue rechazado y las pruebas siguientes no se aplicaron.
- **Solución:** se reaplicó el cambio y las 20 pruebas pasaron.
- **Lección:** una prueba que "pasa" sin confirmar el resultado puede dar falsa seguridad. Hay que mirar el resultado, no solo que el comando termine.

### P-7. Venta a granel con redondeo de centavos
- **Síntoma potencial:** "$20 de frijol" podía cobrarse $19.99 o $20.01 si el cobro se calculaba como kilos redondeados × precio.
- **Solución:** el monto pedido se guarda como importe fijo de la línea (`amountOverride`).
- **Lección:** cuando el cliente pide dinero, el cobro debe ser el dinero, no el resultado de un cálculo redondeado.

### P-8. Plantillas de correo bloqueadas
Ver P-4.

### P-9. Registro de empleado sin casilla marcada en pruebas
- **Síntoma:** las pruebas de registro fallaban porque el formulario exige aceptar términos.
- **Solución:** las pruebas ahora marcan la casilla antes de enviar.

### P-10. Prueba de registro de negocio fallando (sin resolver)
- **Estado:** `src/App.test.tsx`, "el encargado crea su negocio y entra al POS vacío". Falla desde antes de los cambios recientes.
- **Causa probable:** la prueba selecciona el giro de negocio y el formulario cambió. No se ha revisado a fondo.
- **Recomendación:** corregirla antes de lanzar, porque es justamente el flujo de registro de negocios.

### P-11. Importación de catálogo y botones innecesarios
- **Situación:** se importó un catálogo y luego se revirtió por petición del usuario. Los botones "Plantilla", "Importar CSV" y "Eliminar importados" se quitaron de la pantalla.
- **Estado del código:** la lógica de importación sigue en `importCsv.ts` con pruebas, aunque no tiene botón. Puede retirarse en una limpieza futura.

### P-12. Seguridad de pago visible en el checkout
- **Hallazgo de auditoría:** la pantalla de cobro tiene una CLABE fija en el código. Eso puede ser un riesgo de negocio si los clientes pagan a una cuenta que no es la del dueño de la tienda. Debe confirmarse y, si no corresponde, retirarse o hacerla configurable.

---

## 13. Calidad y pruebas: qué está verificado

### 13.1 Pruebas automáticas

| Suite | Qué prueba | Resultado al corte |
|---|---|---|
| `src/lib/*.test.ts` | Lógica pura: granel, carrito, CSV, importación, inventario, permisos. | Pasan. |
| `src/context/StoreContext.test.tsx` | Reglas del contexto del POS. | Pasan. |
| `src/App.test.tsx` | Flujo de registro y entrada al POS. | 1 falla (P-10). |
| `rules-tests/firestore.rules.test.ts` | Permisos del servidor contra el emulador. | 20 de 20 pasan. |

Las pruebas de reglas cubren, entre otros casos:
- Un encargado crea negocio, código y perfil en un solo lote.
- Nadie se hace encargado de un negocio ajeno.
- Un empleado con código válido entra como cajero pendiente.
- Un empleado no puede darse un rol ni activarse solo.
- Un código se consulta sin sesión pero no se lista.
- El encargado aprueba y cambia el rol; el supervisor no.
- Nadie convierte a un empleado en encargado.
- Un pendiente o un extraño no lee nada.
- Un negocio nuevo nace pendiente.
- Un negocio pendiente o rechazado no deja operar aunque el perfil esté activo.
- Un cajero no pone stock negativo ni texto.
- Un cajero vende, da de alta artículos, y no cambia precios, borra productos ni anula ventas.
- Nadie cambia el total de una venta.
- Un empleado desactivado pierde el acceso.

### 13.2 Qué no está probado todavía
- El flujo de aprobación **completo en producción** con dos cuentas reales (encargado y administrador). Se probó con reglas y en local.
- Pruebas en teléfono real del escáner y de la venta a granel.
- Recuperación de contraseña de punta a punta.
- Carga: cuántas cajas simultáneas soporta el plan gratuito o de pago.
- Accesibilidad completa (lectores de pantalla, contraste en todas las pantallas).

### 13.3 Prueba manual reciente (granel)
En el navegador local, con datos de prueba: se creó un producto a granel, se vendió por monto ($20 → 0.5 kg), se usó el botón de aumentar, y se registró una entrada por costal. Los resultados coincidieron con el cálculo esperado.

---

## 14. Riesgos abiertos antes del lanzamiento

Ordenados por prioridad para lanzar a terceros. Prioridad A = bloquea el lanzamiento; B = conviene resolver antes; C = mejora posterior.

| ID | Prioridad | Riesgo | Impacto | Recomendación |
|---|:---:|---|---|---|
| R-1 | A | **Códigos de invitación legibles por cualquiera.** La regla `joinCodes/{code}` permite `get` sin sesión. Un atacante que pruebe códigos puede ubicar negocios. | Un tercero podría pedir unirse a un negocio ajeno (queda pendiente, pero genera ruido y riesgo). | Mover la validación a una función de servidor, o exigir sesión para consultar, y rotar códigos. |
| R-2 | A | **Ventas sin validar el total.** Las reglas revisan cajero y estado, pero no que `total` y `subtotal` coincidan con los artículos. | Un cliente modificado podría registrar una venta con un total falso. | Validar en la regla que el total corresponda, o calcular totales en una función de servidor. |
| R-3 | A | **Stock de cajero sin vínculo a ventas.** El cajero puede poner cualquier número mayor o igual a cero, sin que coincida con una venta. | Ajustes de stock no auditables. | Exigir que cada cambio de stock de un cajero venga con un movimiento registrado. |
| R-4 | A | **Clientes modificables por cajeros.** Los puntos de lealtad y el total gastado pueden alterarse. | Manipulación de puntos y de historial. | Restringir esos campos a funciones de servidor o al encargado. |
| R-5 | B | **Negocio rechazado sin reintento.** Un negocio rechazado desaparece de `/admin` y el encargado no puede volver a enviar su solicitud. | Un error de captura deja la cuenta bloqueada. | Permitir reenviar, o que el administrador vea y reabra rechazados. |
| R-6 | B | **El administrador debe tener un negocio aprobado para entrar a `/admin`.** El Gate solo deja pasar a estado `ready`. | Si la cuenta de administrador no tiene negocio aprobado, no puede aprobar a nadie. | Permitir acceso a `/admin` para cuentas de plataforma sin negocio, o crear una cuenta de administrador separada. |
| R-7 | B | **El modo local aprueba automáticamente.** `local.ts` deja `platformStatus: 'approved'`. | Las pruebas locales no ejercitan la aprobación real. | Probar siempre en el emulador o en un proyecto de pruebas antes de cada lanzamiento. |
| R-8 | B | **Sin rotación ni vencimiento de códigos.** El código de un negocio sirve para siempre. | Si se filtra, cualquiera puede pedir unirse. | Permitir regenerar el código y un vencimiento opcional. |
| R-9 | B | **Datos legales pendientes y aceptación no guardada.** Los textos tienen marcadores (razón social, RFC, domicilio, correo de privacidad, precio, IVA, días, ciudad, fecha, correo de soporte). Además, la casilla de aceptación solo bloquea el formulario; no queda registro en la base de datos de qué versión aceptó cada persona y cuándo. | Documentos incompletos, y falta de evidencia si un cliente reclama. | Completar con datos reales, revisión de un abogado, y guardar versión y fecha de aceptación en el perfil. |
| R-10 | B | **Cabeceras de seguridad faltantes.** No hay `frame-ancestors` ni `X-Frame-Options` en `firebase.json`. | La app podría montarse en un marco de otro sitio (clickjacking). | Agregar cabeceras en la configuración de Hosting. |
| R-11 | B | **CLABE fija en el cobro.** Ver P-12. | Pagos a una cuenta que podría no ser la del negocio. | Confirmar la titularidad y hacerla configurable por negocio. |
| R-12 | B | **Datos sensibles en caché tras cerrar sesión.** La caché sin conexión puede conservar datos de un negocio en un dispositivo compartido. | Otra persona en la misma computadora podría ver datos. | Limpiar la caché local al cerrar sesión. |
| R-13 | C | **Inyección de fórmulas en CSV con espacios al inicio.** El exportador ya antepone un apóstrofe a celdas que empiezan con `=`, `+`, `-`, `@` o tabulador, pero no detecta celdas que empiezan con espacios antes del signo (por ejemplo, ` =HYPERLINK(...)`). | Riesgo de fórmula al abrir el CSV en Excel. | Quitar espacios iniciales antes de revisar el primer carácter. |
| R-14 | C | **Dependencias con avisos de seguridad.** La auditoría reportó 39 avisos en dependencias de desarrollo; ninguno de nivel medio o alto en producción. | Bajo para producción; revisar en el mantenimiento. | Actualizar dependencias periódicamente. |
| R-15 | C | **Reportes sin unidades de granel.** Algunas gráficas siguen mostrando "unidades" en lugar de kilos. | Lectura confusa de reportes de granel. | Ajustar etiquetas en Reportes y Ventas. |
| R-16 | C | **Importador CSV sin soporte de decimales de granel.** | Importar productos a granel por CSV podría fallar. | Ajustar el importador si se vuelve a usar. |
| R-17 | C | **Regla de cajero: entrada de costo.** El cajero no ve costos; el costo promedio solo lo cambia encargado o supervisor. | Ninguno si se mantiene. | Mantener y documentar. |

---

## 15. Recomendaciones y siguientes pasos

### 15.1 Antes del primer cliente externo (obligatorio)
1. Resolver R-1 a R-4: cerrar la lectura pública de códigos, validar totales, vincular el stock del cajero y proteger los campos de clientes.
2. Corregir la prueba fallida de registro (P-10).
3. Completar los datos legales (R-9) y tener revisión de abogado.
4. Probar el flujo completo en Firebase con dos cuentas reales: registro de encargado, aprobación del administrador, registro de empleado, aprobación del encargado, venta, anulación.
5. Confirmar la CLABE y la titularidad de cualquier cuenta de cobro (R-11).

### 15.2 Antes de crecer (recomendado)
1. Crear una pantalla para administrar administradores de plataforma, o al menos un procedimiento documentado (ver D-4).
2. Permitir reenviar o reabrir negocios rechazados (R-5).
3. Permitir regenerar el código de invitación (R-8).
4. Limpiar la caché local al cerrar sesión (R-12).
5. Agregar cabeceras de seguridad (R-10).
6. Configurar alertas de error en Firebase para saber cuando algo falla en producción.

### 15.3 Operación del negocio
1. Registrar en un documento interno a quién se aprueba y cuándo (hoy no hay bitácora).
2. Tener un respaldo de la base (exportación periódica de Firestore).
3. Definir el procedimiento de soporte para "no me llega el correo" y "mi código no funciona".

### 15.4 Control de versiones
1. Hacer commits pequeños y descriptivos (el último commit ya sigue ese criterio).
2. Antes de cada despliegue: `npm run build`, `npx vitest run`, `npm run test:rules`, y después `firebase deploy`.
3. Mantener un registro de cada despliegue con fecha y versión.

---

## 16. Glosario

| Término | Significado |
|---|---|
| **POS** | Punto de venta: sistema para cobrar. |
| **PWA** | Aplicación web que se instala en el teléfono y funciona como app. |
| **Firebase** | Plataforma de Google con autenticación, base de datos y hosting. |
| **Firestore** | Base de datos de Firebase, organizada en colecciones y documentos. |
| **Reglas de seguridad** | Código que Firebase evalúa en sus servidores para permitir o negar cada lectura y escritura. |
| **Emulador** | Copia local de Firebase para probar sin tocar datos reales. |
| **UID** | Identificador único de cada cuenta de usuario. |
| **Lote (batch)** | Varias escrituras que se aplican todas o ninguna. |
| **Increment** | Operación que suma o resta sobre el valor guardado en el servidor. |
| **Estado de aprobación** | Situación de un negocio o empleado: pendiente, aprobado, rechazado, activo o desactivado. |
| **Gate** | Componente que decide qué pantalla mostrar según el estado del usuario. |
| **Granel** | Producto que se vende por peso o volumen (kilos o litros), no por pieza. |
| **Costal** | Saco de producto a granel, por ejemplo de frijol de 25 kg. |
| **Costo promedio ponderado** | Costo unitario calculado con el peso de cada compra. |
| **Falla cerrado (fail-closed)** | Si algo no se puede verificar, se niega el acceso. |
| **Falla abierto (fail-open)** | Si algo no se puede verificar, se permite el acceso. Es lo que se debe evitar. |
| **Caché persistente** | Copia de datos en el dispositivo para trabajar sin internet. |
| **Hosting** | Servicio que publica la aplicación en una dirección web con HTTPS. |
| **Auditoría de seguridad** | Revisión sistemática de posibles fallas de seguridad. |
| **Clickjacking** | Ataque que embebe la aplicación en otro sitio para engañar al usuario. |

---

## 17. Preguntas guía para tu práctica

Para aprender del sistema, intenta responder estas preguntas antes de leer las respuestas en el código:

1. ¿Por qué el negocio nace en `pending_review` y no en `approved`? ¿Qué pasaría si fuera al revés?
2. Si un empleado modifica el código de su propia app para volverse `active`, ¿qué lo detiene? ¿Dónde está esa protección?
3. ¿Por qué la aprobación de empleados la hace el encargado y no el administrador de la plataforma? ¿Qué ventaja y qué riesgo tiene cada opción?
4. ¿Qué diferencia hay entre ocultar un botón en la pantalla y bloquear una acción en las reglas? Da un ejemplo de cada una.
5. ¿Por qué el registro del encargado se hace en un lote y no en tres escrituras separadas?
6. ¿Por qué se guardan los montos en centavos enteros?
7. Explica con tus palabras por qué el stock se suma y se resta con `increment` y no leyendo el valor y volviéndolo a escribir.
8. Si un administrador rechaza a un negocio por error, ¿qué puede hacer el encargado hoy? ¿Qué cambiarías?
9. ¿Qué riesgo tiene que los códigos de invitación se puedan consultar sin sesión?
10. ¿Cómo se verificaría que la aprobación de negocios funciona en producción sin usar datos reales de clientes?

---

**Fin del reporte.**

*Documento generado a partir del código del repositorio al corte del 27 de diciembre de 2026. Las cifras de pruebas corresponden a la última ejecución: `npx vitest run` (50 de 51) y `npm run test:rules` (20 de 20).*
