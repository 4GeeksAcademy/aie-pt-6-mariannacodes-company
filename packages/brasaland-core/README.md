# @repo/brasaland-core

Capa lógica de procesamiento de datos para el sistema de operaciones de **Brasaland** (Hito 2 — Fundamentos de Programación).

Funciones TypeScript puras y tipadas para filtrar, ordenar, buscar, transformar y validar los datos de las 14 locaciones de Brasaland en Colombia y Florida, en **USD y COP**.

## Estructura

```
packages/brasaland-core/
├── src/
│   ├── types/models.ts          # Interfaces y tipos del dominio
│   ├── utils/
│   │   ├── collections.ts       # Filtrado y ordenamiento
│   │   ├── search.ts            # Búsqueda lineal y binaria
│   │   ├── transformations.ts   # Finanzas, reportes y scoring
│   │   └── validations.ts       # Reglas de negocio
│   ├── data/sampleData.ts       # Datos de ejemplo del BRIEFING
│   └── demo.ts                  # Script que ejecuta todas las funciones
├── package.json
└── tsconfig.json
```

## Cómo ejecutar

Desde `packages/brasaland-core/`:

```bash
npm install          # solo la primera vez
npm run typecheck    # valida los tipos (tsc --noEmit)
npm run demo         # ejecuta src/demo.ts con los datos de ejemplo
```

## Modelos (`types/models.ts`)

`MenuItem`, `SaleTransaction`, `Location`, `WasteRecord`, `Price`, `CountryMetrics` y sus tipos auxiliares (`MenuCategory`, `PaymentMethod`, `Country`, `LocationStatus`, `WasteReason`…), con los nombres exactos del BRIEFING. Además: `Currency`, `SortOrder` y `ValidationResult`.

## Funciones

| Archivo | Funciones |
|---|---|
| `collections.ts` | `filterSalesByLocation`, `filterSalesByDateRange`, `filterMenuItemsByCategory`, `filterActiveLocations`, `sortLocationsByCapacity`, `sortMenuItemsByPrice` |
| `search.ts` | `findLocationById`, `findMenuItemByName` (lineales), `binarySearchLocationByCapacity` (binaria, devuelve índice o `-1`) |
| `transformations.ts` | `calculateDailyRevenue`, `calculateLocationMargin`, `calculateWasteCost`, `convertCurrency`, `countSalesByPaymentMethod`, `calculateAverageTicket`, `findTopSellingItems`, `groupWasteByReason`, `calculateCountryComparison`, `scoreLocationPerformance`, `rankLocationsByPerformance` |
| `validations.ts` | `validateMenuItem`, `validateSaleTransaction`, `validateLocation` → `{ valid, errors }` |

## Decisiones de diseño

- **Funciones puras:** solo trabajan con sus parámetros. Los ordenamientos copian el array (`[...array].sort()`) para no mutar el original.
- **Redondeo:** todos los importes se redondean a 2 decimales con un helper `roundToTwo`.
- **Casos límite:** arrays vacíos, elementos no encontrados (`null` / `-1`) y divisiones entre cero (devuelven `0`).
- **Monedas:** tasa fija `1 USD = 4000 COP`. Las funciones reciben la moneda como parámetro (`"USD" | "COP"`).
- **Scoring:** `scoreLocationPerformance` acepta un parámetro opcional `referenceDate` (por defecto, hoy) para calcular los días operativos. Así el resultado es reproducible en pruebas.
- **Constantes con nombre** en lugar de números sueltos (`USD_TO_COP_RATE`, `MAX_PREP_TIME_MINUTES`…).
