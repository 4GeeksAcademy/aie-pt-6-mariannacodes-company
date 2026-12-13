# Propuesta de Arquitectura de Backend — Brasaland

> **Para:** Nicolás Park (CTO) · **De:** Marianna — Brasaland Digital
> **Estado:** Borrador para revisión antes del próximo sprint
> **Alcance:** Cómo estructurar la API central de Brasaland con FastAPI. Este documento no contiene código: explica qué proponemos, por qué, y qué riesgos vemos.

---

## 1. Contexto: qué estamos construyendo

Brasaland es una cadena de **14 restaurantes propios en dos países** (10 en Colombia, 4 en Florida), con unas 115 personas, dos monedas (COP y USD), dos idiomas y un equipo de tecnología pequeño. Hoy no existe **ninguna API interna** ni datos consolidados: los pedidos de ingredientes se hacen por WhatsApp, las compras viven en Excel y la fidelización usa tarjetas de papel.

El mandato del CTO es construir **una API central** que cubra _locales, menús, ventas, clientes y proveedores_, y que sirva de base para:

- el sitio web y la futura app de fidelización (Marketing),
- los dashboards de ventas en tiempo real (Operaciones y Dirección),
- la plataforma de proveedores con historial de precios (Compras),
- el asistente de reposición de ingredientes (mi reto de automatización): un agente de IA que propone pedidos a partir de inventario, recetas, ventas y proveedores.

Lo que ya existe en el monorepo y condiciona la propuesta:

| Carpeta                          | Qué contiene                          | Relación con el backend                                   |
| -------------------------------- | ------------------------------------- | --------------------------------------------------------- |
| `uis/website`                    | Sitio corporativo (Hito 1)            | Cliente de la API (registro Brasa Points)                 |
| `uis/talent-pipeline-tracker`    | App Next.js (Hito 3)                  | Ejemplo de frontend separado que consume una API por HTTP |
| `packages/shared/types`          | Tipos TypeScript compartidos          | Deben reflejar los contratos de la API                    |
| `services/`                      | Vacía (solo README)                   | **Aquí vivirá la API**                                    |
| `agents/`, `workflows/`, `data/` | Agentes, automatizaciones y pipelines | Consumidores futuros de la API                            |

---

## 2. Patrón arquitectónico propuesto

### Decisión

**Monolito modular organizado por dominios, con arquitectura en capas dentro de cada dominio.**

- **Un solo servicio** FastAPI (`services/brasaland-api`) que se despliega como una unidad.
- Dentro, el código se divide en **módulos por dominio de negocio** (locales, menú, ventas, inventario, compras, clientes).
- Cada módulo sigue **las mismas tres capas**:

```
Petición HTTP
   │
   ▼
[ Capa de presentación ]  router.py   → recibe la petición, valida con schemas, responde
   │
   ▼
[ Capa de negocio ]       service.py  → reglas de Brasaland (mínimos de stock, puntos, monedas…)
   │
   ▼
[ Capa de datos ]         models.py   → tablas y acceso a la base de datos
```

Regla de oro: **cada capa solo habla con la de abajo.** Un router nunca consulta la base de datos directamente; un modelo nunca conoce HTTP.

### Por qué encaja con Brasaland

| Característica real de Brasaland                                                                                                                                  | Cómo responde la arquitectura                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Equipo de tecnología pequeño** liderado por el CTO                                                                                                              | Un solo servicio = un solo despliegue, un solo entorno local, un solo pipeline. Microservicios multiplicarían la infraestructura sin gente para mantenerla.                             |
| **Dominios de negocio muy claros**, cada uno con un responsable (Felipe → Operaciones, Lucía → Compras, Camila → Marketing)                                       | Un módulo por dominio. Cuando Lucía pida un cambio en proveedores, el equipo sabe exactamente qué carpeta tocar.                                                                        |
| **Los dominios se cruzan constantemente**: una venta descuenta inventario; el inventario dispara un pedido a un proveedor; una venta suma Brasa Points al cliente | En un monolito, estas operaciones pueden ir en **una misma transacción de base de datos**. Con microservicios necesitaríamos colas y consistencia eventual desde el día uno.            |
| **Reglas de negocio con peso propio**: puntos (1 punto por cada 10.000 COP o 5 USD), mayores de 18, mínimos de stock, dos monedas                                 | La capa de servicio concentra esas reglas en un solo lugar, separadas de HTTP y de la base de datos, y se pueden probar con tests unitarios.                                            |
| **Frontends que ya existen y vendrán más** (web, app de fidelización, dashboards, agentes)                                                                        | La API es el único punto de acceso a los datos. Ningún frontend ni agente toca la base de datos directamente.                                                                           |
| **Crecimiento previsto** (más locales, pedidos online, telemetría)                                                                                                | Si un dominio necesita escalar aparte (por ejemplo, la telemetría de ventas en tiempo real), ya está aislado en su carpeta y se puede extraer como servicio independiente más adelante. |

### Alternativas descartadas

- **MVC clásico:** la "V" (vistas) no tiene sentido aquí, porque el backend **no genera HTML**; las vistas viven en los frontends de `uis/`. Sí conservamos la idea central de MVC (separar datos de presentación) a través de las capas.
- **Microservicios:** exceso de complejidad para el tamaño del equipo y para una empresa que todavía no tiene ni una API. Sería como levantar 14 edificios independientes cuando aún no hemos hecho los cimientos de uno.
- **Serverless puro:** encaja para tareas puntuales (por ejemplo, el **informe semanal de los lunes a las 7:00** para Mariana), pero no para el núcleo: necesitamos alertas continuas, conexiones estables a la base de datos y reglas compartidas entre dominios. Se puede usar más adelante **como complemento**, no como base.

---

## 3. Investigación: cómo se estructuran los proyectos FastAPI

Antes de decidir la estructura revisamos dos fuentes de referencia:

1. **Documentación oficial de FastAPI — "Bigger Applications – Multiple Files"**
   (https://fastapi.tiangolo.com/tutorial/bigger-applications/)
   - Plantea que una aplicación real rara vez cabe en un solo archivo.
   - Introduce `APIRouter` como un "mini FastAPI": cada grupo de rutas vive en su propio archivo con su `prefix` y sus `tags`, y `main.py` los une con `include_router`.
   - Coloca las dependencias comunes en un módulo aparte (`dependencies.py`).

2. **Guía "FastAPI Best Practices" (zhanymkanov)**
   (https://github.com/zhanymkanov/fastapi-best-practices)
   - Propone organizar el código **por dominio, no por tipo de archivo**: todo vive dentro de `src/`, y cada dominio es un paquete con su propio `router.py`, `schemas.py`, `models.py`, `service.py`, `dependencies.py`, `constants.py`, `config.py`, `exceptions.py` y `utils.py`.
   - En la raíz de `src/` quedan solo los elementos globales: `config.py`, `database.py`, `exceptions.py`, `pagination.py` y `main.py`.
   - Cuando un dominio necesita algo de otro, se importa el módulo con un alias explícito (por ejemplo `from src.inventory import service as inventory_service`).

3. **Documentación oficial — Settings y CORS**
   (https://fastapi.tiangolo.com/advanced/settings/ · https://fastapi.tiangolo.com/tutorial/cors/)
   - La configuración se lee de **variables de entorno** con una clase `Settings` basada en `pydantic-settings`, que además valida los tipos.
   - CORS se configura con `CORSMiddleware` y una **lista explícita de orígenes permitidos**.

### Cómo influye en nuestras decisiones

| Convención encontrada                                                               | Origen                                     | Qué adoptamos en Brasaland                                                                              |
| ----------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Un `APIRouter` por grupo de rutas, unidos en `main.py`                              | Docs oficiales                             | Un router por dominio (`locations`, `menu`, `sales`…), incluidos en `src/main.py` con `prefix` y `tags` |
| Organizar por dominio y no por tipo de archivo                                      | Best Practices                             | Carpetas `src/sales/`, `src/inventory/`… en lugar de `routers/`, `models/`, `schemas/` globales         |
| Archivos fijos por dominio (`router`, `schemas`, `models`, `service`…)              | Best Practices                             | Mismos nombres en todos los módulos → cualquier persona del equipo sabe dónde buscar                    |
| `schemas.py` (Pydantic, contrato de la API) separado de `models.py` (base de datos) | Best Practices                             | Así podemos cambiar una tabla sin romper el contrato con los frontends                                  |
| Configuración global en `src/config.py` desde variables de entorno                  | Docs oficiales (Settings) + Best Practices | `Settings` con `pydantic-settings`, valores en `.env` (nunca en Git)                                    |
| Importaciones entre dominios con alias explícito                                    | Best Practices                             | Regla de equipo (ver Riesgos, punto 2)                                                                  |

**Por qué preferimos "por dominio" frente a "por tipo de archivo":** la versión oficial (carpeta `routers/` con todos los routers juntos) es suficiente para proyectos pequeños, pero con seis o más dominios terminaríamos con carpetas `models/`, `schemas/` y `services/` de decenas de archivos mezclados. Organizar por dominio mantiene juntas todas las piezas de una misma área del negocio, igual que en un proyecto de obra los planos se agrupan por especialidad (estructura, eléctrico, sanitario) y no por tipo de papel.

---

## 4. Estructura de carpetas propuesta

```
services/
└── brasaland-api/
    ├── src/
    │   ├── main.py              # Crea la app, registra CORS y los routers
    │   ├── config.py            # Settings globales (variables de entorno)
    │   ├── database.py          # Conexión y sesión de base de datos
    │   ├── exceptions.py        # Errores globales y su formato de respuesta
    │   ├── pagination.py        # Paginación común a todos los listados
    │   ├── common/              # Piezas transversales SIN lógica de negocio
    │   │   ├── money.py         # Importes + moneda (COP / USD)
    │   │   └── i18n.py          # Idioma base ES, EN como ampliación
    │   │
    │   ├── auth/                # Usuarios internos y roles
    │   ├── locations/           # Los 14 locales, países, ciudades, horarios
    │   ├── menu/                # Platos, recetas e ingredientes por plato
    │   ├── sales/               # Ventas y tickets por local (COP / USD)
    │   ├── inventory/           # Stock por local, mínimos y alertas
    │   ├── purchasing/          # Proveedores, precios, pedidos de compra
    │   └── customers/           # Clientes y programa Brasa Points
    │
    ├── tests/                   # Misma estructura que src/ (tests/sales/, tests/inventory/…)
    ├── .env.example             # Plantilla de variables SIN valores reales
    ├── requirements.txt
    └── README.md                # Cómo ejecutar el servicio
```

### Contenido de cada módulo de dominio

Todos los dominios usan **los mismos nombres de archivo**:

| Archivo           | Capa         | Responsabilidad                        | Ejemplo en `inventory/`                                 |
| ----------------- | ------------ | -------------------------------------- | ------------------------------------------------------- |
| `router.py`       | Presentación | Endpoints HTTP; sin reglas de negocio  | `GET /inventory/{location_id}`                          |
| `schemas.py`      | Presentación | Contratos de entrada/salida (Pydantic) | `StockItemOut`, `StockAdjustmentIn`                     |
| `dependencies.py` | Presentación | Validaciones reutilizables por ruta    | "el local existe", "el usuario es gerente de ese local" |
| `service.py`      | Negocio      | Reglas de Brasaland                    | "si el stock baja del mínimo, crear alerta"             |
| `models.py`       | Datos        | Tablas de la base de datos             | `StockItem`, `StockMovement`                            |
| `constants.py`    | —            | Valores fijos y códigos de error       | unidades de medida (kg, l, unidad)                      |
| `exceptions.py`   | —            | Errores propios del dominio            | `InsufficientStock`                                     |

### Criterio de separación

Separamos **por dominio de negocio**, y cada dominio se corresponde con **un área y un responsable** de Brasaland:

| Módulo       | Área / responsable         | Por qué es un dominio propio                                                                              |
| ------------ | -------------------------- | --------------------------------------------------------------------------------------------------------- |
| `locations`  | Operaciones (Felipe)       | Es la referencia de todo: cada venta, stock o empleado pertenece a un local                               |
| `menu`       | Formación y Calidad (Jake) | Las recetas definen **cuánto ingrediente consume cada plato**, que es la base para calcular la reposición |
| `sales`      | Operaciones / Dirección    | Alimenta los dashboards en COP y USD y las alertas de "local sin ventas"                                  |
| `inventory`  | Operaciones (Felipe)       | Stock por local y mínimos: el núcleo del reto de reposición                                               |
| `purchasing` | Compras (Lucía)            | Unos 20 proveedores, historial de precios y pedidos de compra                                             |
| `customers`  | Marketing (Camila)         | Registro de Brasa Points (formulario del Hito 1), puntos y preferencias                                   |
| `auth`       | Tecnología                 | Quién puede ver o modificar qué (CEO, gerente de local, compras…)                                         |

> **Personas y Cultura** (RRHH) y **Formación** (catálogo de recetas y onboarding) quedan fuera de esta primera versión. La estructura permite añadirlos después como `hr/` y `training/` sin tocar los demás módulos.

---

## 5. Organización de endpoints y routers

### Criterios

1. **Un router por dominio**, en su `router.py`, registrado en `main.py` con su `prefix` y su `tag`. Nunca todas las rutas en un único archivo.
2. **Versión en la URL:** todo cuelga de `/api/v1`, para poder cambiar contratos más adelante sin romper los frontends existentes.
3. **Nombres de recursos en inglés y en plural** (`/locations`, `/sales`); el código también va en inglés. La documentación y los textos para el usuario van en español (idioma base).
4. **Verbos HTTP con su significado estándar**: `GET` consulta, `POST` crea, `PATCH` modifica una parte y `DELETE` elimina.
5. Los `tags` agrupan las rutas por dominio en la documentación automática (`/docs`), que funciona como **contrato vivo** con los equipos de frontend.

### Mapa de rutas

| Router (tag)   | Prefijo              | Rutas principales                                                                                                                                             |
| -------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **health**     | `/api/v1/health`     | `GET /` → el servicio está vivo (para despliegue y monitorización)                                                                                            |
| **auth**       | `/api/v1/auth`       | `POST /login` · `GET /me`                                                                                                                                     |
| **locations**  | `/api/v1/locations`  | `GET /` (filtros `country`, `city`) · `GET /{location_id}` · `PATCH /{location_id}` (horarios)                                                                |
| **menu**       | `/api/v1/menu`       | `GET /items` · `GET /items/{item_id}` · `GET /items/{item_id}/recipe` (ingredientes y cantidades) · `POST /items`                                             |
| **sales**      | `/api/v1/sales`      | `POST /` (registrar venta) · `GET /` (filtros `location_id`, `from`, `to`) · `GET /summary` (totales por local en COP y USD)                                  |
| **inventory**  | `/api/v1/inventory`  | `GET /{location_id}` (stock) · `POST /{location_id}/movements` (entrada/salida) · `PATCH /{location_id}/minimums` · `GET /alerts` (ingredientes bajo mínimo)  |
| **purchasing** | `/api/v1/purchasing` | `GET /suppliers` · `GET /suppliers/{supplier_id}/prices` (historial) · `POST /orders` (propuesta de pedido) · `PATCH /orders/{order_id}` (aprobar / rechazar) |
| **customers**  | `/api/v1/customers`  | `POST /` (registro Brasa Points, con las validaciones del Hito 1) · `GET /{customer_id}` · `GET /{customer_id}/points`                                        |

### Ejemplo de flujo que cruza dominios

**Reposición de ingredientes**, el caso de mi agente de IA:

1. Se registra una venta → `POST /sales`.
2. El servicio de `sales` pide al servicio de `inventory` que descuente ingredientes según la receta del plato (`menu`).
3. Si un ingrediente baja del mínimo, `inventory` crea una alerta → visible en `GET /inventory/alerts`.
4. El agente (en `agents/`) consulta **la API, no la base de datos**: alertas, ventas históricas y precios de proveedores.
5. El agente crea una propuesta → `POST /purchasing/orders` con estado `pending_approval`.
6. Una persona responsable la aprueba → `PATCH /purchasing/orders/{id}`. **La IA nunca compra sola.**

El cruce entre dominios ocurre **siempre en la capa de servicio**, nunca entre routers.

---

## 6. Frontend y backend como sistemas separados

### Organización

Mantenemos **un único monorepo con sistemas separados por carpeta**, en lugar de repositorios distintos:

- **Frontends** en `uis/` (Next.js): `website`, `talent-pipeline-tracker` y, en el futuro, la app de fidelización y los dashboards.
- **Backend** en `services/brasaland-api` (FastAPI).
- **Contratos compartidos** en `packages/shared/types`.

Ventajas para Brasaland: un solo lugar para revisar cambios (un PR puede tocar la API y el frontend que la usa), una documentación común en `docs/`, y coherencia con cómo ya se ha construido el proyecto desde el Hito 1. **Cada sistema se ejecuta y se despliega por separado**: comparten repositorio, no proceso.

### Comunicación por API

- Los frontends se comunican con el backend **solo por HTTP**, enviando y recibiendo **JSON**.
- La URL de la API **no se escribe en el código**: cada frontend la lee de una variable de entorno (por ejemplo `NEXT_PUBLIC_API_URL`), con un valor distinto en local y en producción.
- Las respuestas de error siguen **un formato común** definido en `src/exceptions.py`, para que todos los frontends las muestren igual.
- La documentación automática de FastAPI (`/docs`) es la referencia del contrato. Los tipos de `packages/shared/types` deben coincidir con los `schemas.py`.

### CORS

El navegador bloquea las peticiones de un origen (`https://brasaland.com`) a otro distinto (`https://api.brasaland.com`) salvo que el backend lo autorice. Decisiones:

- Configurar `CORSMiddleware` en `main.py` con una **lista explícita de orígenes**, leída de la variable de entorno `CORS_ORIGINS`:
  - local: `http://localhost:3000`
  - producción: los dominios reales de la web y de los dashboards
- **No usar `"*"`** en producción. Además, la documentación oficial indica que **si se permiten credenciales (`allow_credentials=True`), `allow_origins`, `allow_methods` y `allow_headers` no pueden ser `"*"`**: deben especificarse de forma explícita.

### Variables de entorno

| Variable              | Dónde    | Ejemplo / descripción                         |
| --------------------- | -------- | --------------------------------------------- |
| `DATABASE_URL`        | Backend  | Conexión a la base de datos (**secreta**)     |
| `SECRET_KEY`          | Backend  | Firma de sesiones o tokens (**secreta**)      |
| `CORS_ORIGINS`        | Backend  | `http://localhost:3000,https://brasaland.com` |
| `ENVIRONMENT`         | Backend  | `local` / `staging` / `production`            |
| `NEXT_PUBLIC_API_URL` | Frontend | `http://localhost:8000/api/v1` (pública)      |

Reglas:

- Cada sistema tiene su `.env.example` **en el repositorio**, con nombres y sin valores reales; el `.env` real está en `.gitignore`.
- El backend las carga con una clase `Settings` (`pydantic-settings`), que **falla al arrancar** si falta una variable obligatoria. Así el error aparece pronto, no en mitad de una venta.
- **Ningún secreto lleva el prefijo `NEXT_PUBLIC_`**, porque ese prefijo expone el valor en el navegador.

---

## 7. Decisiones técnicas iniciales

| #   | Decisión                                                                       | Justificación                                                                                                                           |
| --- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **FastAPI + Pydantic** para la API                                             | Validación automática de datos (crítica para el registro de Brasa Points) y documentación `/docs` generada sola                         |
| 2   | **Base de datos relacional** (PostgreSQL propuesto, a confirmar con el CTO)    | Los datos de Brasaland son muy relacionales: local → ventas → platos → ingredientes → proveedores                                       |
| 3   | **Importes guardados con su moneda** (`amount` + `currency`: `COP` o `USD`)    | Nunca sumar COP con USD. Los totales consolidados de la cadena se calculan con un tipo de cambio guardado y fechado                     |
| 4   | **Fechas en UTC** en la base de datos                                          | Medellín (UTC-5) y Miami/Orlando (UTC-5/-4 según horario de verano) no siempre coinciden; la conversión a hora local se hace al mostrar |
| 5   | **Español como idioma base**; inglés como ampliación                           | Igual que en el briefing: primero un idioma completo, después el segundo                                                                |
| 6   | **API versionada** (`/api/v1`)                                                 | Los frontends existentes no se rompen cuando evolucione el contrato                                                                     |
| 7   | **Roles desde el principio** (dirección, gerente de local, compras, marketing) | Un gerente de Miami no debe modificar el stock de Bogotá                                                                                |
| 8   | **Los agentes de IA consumen la API**, nunca la base de datos                  | Mismas reglas y permisos para personas y agentes; todo queda trazado                                                                    |
| 9   | **Tests con la misma estructura que `src/`**                                   | Cada dominio prueba sus reglas (puntos, mínimos, monedas) de forma aislada                                                              |

---

## 8. Riesgos y puntos de atención

**1. Lógica de negocio en los routers ("routers gordos").**

- _Qué puede pasar:_ por prisa, alguien calcula los Brasa Points dentro del endpoint en lugar de en `service.py`. Luego el agente o un _workflow_ necesita el mismo cálculo y se copia; las dos copias acaban dando resultados distintos.
- _Mitigación:_ en revisión de PR, cualquier regla de negocio en `router.py` se devuelve. El router solo recibe, delega y responde.

**2. Dependencias cruzadas sin control entre dominios.**

- _Qué puede pasar:_ `sales` importa los modelos de `inventory`, `inventory` los de `purchasing`, y este a su vez los de `sales`. El monolito modular se convierte en una "bola de barro" donde un cambio rompe tres módulos.
- _Mitigación:_ un dominio solo usa **el `service` de otro dominio**, importado con alias explícito (`from src.inventory import service as inventory_service`), nunca sus modelos ni su router. Si dos dominios se necesitan mutuamente, es señal de revisar los límites.

**3. Mezclar monedas en los cálculos.**

- _Qué puede pasar:_ el dashboard de Mariana suma 2.000.000 COP + 500 USD como si fueran la misma unidad y muestra un total absurdo.
- _Mitigación:_ todo importe viaja con su moneda (`common/money.py`); la conversión es una operación explícita y con fecha.

**4. Contratos desincronizados entre frontend y backend.**

- _Qué puede pasar:_ se renombra un campo en `schemas.py` y el tipo de `packages/shared/types` no se actualiza. El frontend compila, pero falla en producción.
- _Mitigación:_ cualquier PR que modifique un `schemas.py` debe actualizar el tipo compartido; `/docs` es la fuente de verdad.

**5. CORS abierto o secretos expuestos.**

- _Qué puede pasar:_ para "desbloquear" un error se pone `allow_origins=["*"]` y se queda así en producción, o se sube un `.env` al repositorio.
- _Mitigación:_ orígenes solo desde `CORS_ORIGINS`; `.env` en `.gitignore` y únicamente `.env.example` versionado; GitHub Push Protection activo.

**6. Confusión de idioma en los nombres.**

- _Qué puede pasar:_ conviven `ventas/` y `sales/`, o `locales` y `locations`. Nadie sabe qué nombre usar.
- _Mitigación:_ **código, rutas y nombres de carpetas en inglés**; documentación y textos de interfaz en español. Este documento fija los nombres de los siete dominios.

---

## 9. Próximos pasos propuestos

1. Revisión de este documento con el CTO y acuerdo sobre la base de datos.
2. Crear el esqueleto de `services/brasaland-api` con `health` y `locations`. Es el dominio más simple y del que dependen todos los demás.
3. Seguir con `inventory`, `menu` y `purchasing`, que forman el núcleo del reto de reposición de ingredientes.
4. Conectar el formulario Brasa Points de `uis/website` a `POST /api/v1/customers`.

---

### Fuentes consultadas

- FastAPI — _Bigger Applications – Multiple Files_: https://fastapi.tiangolo.com/tutorial/bigger-applications/
- FastAPI — _CORS (Cross-Origin Resource Sharing)_: https://fastapi.tiangolo.com/tutorial/cors/
- FastAPI — _Settings and Environment Variables_: https://fastapi.tiangolo.com/advanced/settings/
- zhanymkanov — _FastAPI Best Practices_: https://github.com/zhanymkanov/fastapi-best-practices
- Briefing de Brasaland (`CONTEXT.md` y `company-choice.md` de este repositorio)
