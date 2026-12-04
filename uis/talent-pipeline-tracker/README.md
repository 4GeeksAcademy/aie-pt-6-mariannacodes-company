# Talent Pipeline Tracker · Brasaland

Herramienta interna del equipo **People & Talent de Brasaland** para gestionar el proceso de selección del puesto **Asistente de Dirección** (sede corporativa, Medellín). Sustituye la hoja de cálculo compartida por un frontend conectado a la API REST del pipeline de candidaturas.

Contexto completo del encargo: [BRIEFING.es.md](./BRIEFING.es.md).

## 🚀 Cómo ejecutar

```bash
cd uis/talent-pipeline-tracker
cp .env.example .env.local
npm install
npm run dev
```

Abre http://localhost:3000

Variable de entorno (ver `.env.example`):

```
NEXT_PUBLIC_API_URL=https://playground.4geeks.com/tracker/api/v1
```

## 🗺️ Rutas

| Ruta | Descripción | API |
|---|---|---|
| `/` | Listado con filtros por estado y etapa (query params) y búsqueda por nombre o email | `GET /records` |
| `/candidates/[id]` | Detalle, cambio de estado/etapa y notas internas | `GET`, `PATCH /records/:id` · `GET`, `POST`, `DELETE /records/:id/notes` |
| `/candidates/new` | Registro de una nueva candidatura | `POST /records` |
| `/candidates/[id]/edit` | Edición de los datos de una candidatura | `PUT /records/:id` |

## ✨ Funcionalidades

- **Listado** con nombre, puesto, estado, etapa y fecha de aplicación.
- **Filtros en la URL** (`?status=…&stage=…&search=…`): enlaces compartibles y prerrellenado al cargar.
- **Búsqueda con debounce** (300 ms) para no lanzar una petición por cada tecla.
- **Contexto del listado:** al volver desde el detalle se conservan los filtros activos.
- **Cambio de estado y etapa con una sola interacción** (`PATCH`), con feedback de guardado.
- **Notas internas** visibles solo en el detalle: añadir y eliminar.
- **Formulario reutilizable** para alta (`POST`) y edición (`PUT`) con validación por campo.
- **Estados de carga, éxito y error** en todas las operaciones asíncronas (`async/await`).

## 🏷️ Etiquetas del dominio (BRIEFING)

Los valores de la API nunca se muestran en la interfaz; se traducen en `lib/labels.ts`:

| Estado (API → UI) | Etapa (API → UI) |
|---|---|
| `received` → Recibida | `pending` → Pendiente de revisión |
| `in_progress` → En proceso | `review` → En revisión |
| `selected` → Seleccionada | `personal_interview` → Entrevista personal |
| `discarded` → Descartada | `technical_interview` → Entrevista técnica |
| | `offer_presented` → Oferta presentada |

## 🧩 Estructura

```
app/          → rutas (App Router) con <Suspense> para los componentes que leen la URL
components/   → UI (tabla, filtros, badges, detalle, notas, formulario…)
hooks/        → useCandidateFilters, useCandidates, useCandidate, useNotes, useCandidateForm
services/     → api.ts: todas las llamadas fetch y la traducción de errores
lib/          → labels.ts (etiquetas y formato de fechas) y validation.ts
types/        → tipos TypeScript de la API (Candidate, Note, CandidateInput…)
```

**Sin prop drilling:** cada sección gestiona su estado con su propio hook (por ejemplo, `NotesSection` usa `useNotes` y solo recibe el `id`). Sin librerías externas de estado.

## 🛠️ Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS