# SPEC & Checkpoint SDD — `internal-board-portal/tareas`

- **Tipo:** `module`
- **Target:** `modules/internal-board-portal/tareas`
- **Audiencia / Layout:** `internal` (`internal-dashboard`)
- **Ruta de Montaje:** `/tareas` (`sidebar-main`, orden `25`)
- **Permiso RBAC (`can()`):** Roles `admin`, `board`, `volunteer`, `member` (Creación y validación directiva: `admin`, `board` / `project:write`, `team-unit:write`; Entrega de evidencia: `volunteer`, `member`)
- **Estado SDD:** `done`

## 1. Requisitos y Alcance (Specs)
- **Incluye:**
  - Migración del módulo operativo de Tareas y Entregas (`erp-dsc/src/app/tareas`) al módulo aislado `modules/internal-board-portal/tareas`.
  - Soporte completo de 5 estados (`PENDIENTE`, `EN_PROGRESO`, `EN_REVISION`, `COMPLETADA`, `BLOQUEADA`) y 4 prioridades (`URGENTE`, `ALTA`, `MEDIA`, `BAJA`).
  - Cabecera (`PageHeader`), métricas operativas (`StatCard`), filtros por área/squad, voluntario, búsqueda y filtro rápido "Mis actividades", más selector de vista **Kanban** (5 columnas) y **Lista** (`DataTable`).
  - Creación y asignación de actividades para roles `admin` / `board` (título, área/squad, voluntario, prioridad, fecha límite, horas estimadas, proyecto, descripción y etiquetas).
  - Entrega de evidencia verificable para `volunteer` / `member` (URL `https://` de GitHub/Canva/Drive/Figma, horas invertidas y comentario de avance) cambiando estado a `EN_REVISION`.
  - Revisión directiva para `admin` / `board` permitiendo **Aprobar** (`COMPLETADA`, `+1` aporte verificado y acreditación de horas) u **Observar / Solicitar correcciones** (`EN_PROGRESO` con feedback del director).
- **Fuera de alcance:**
  - Modificación de paquetes núcleo (`packages/*`), otros módulos o colores hexadecimales crudos (`#101920`, `#00D4B2`).
- **Seguridad OWASP (`@repo/security`):**
  - Validación y sanitización obligatoria en búsqueda, creación de actividad, entrega de evidencia y revisión directiva usando `validateSafeInput()` y `sanitizeText()`, además de validación de URL `https://` en evidencias.

## 2. Plan de Implementacion por Grupos (Planning & Implement)
<!-- /implement ejecuta UN SOLO GRUPO a la vez y marca [x] -->
### Grupo 1: Contrato del Modulo, Tipos y Datos Semilla ERP
- [x] Configurar `module.config.ts` (`/tareas`, roles `admin`, `board`, `volunteer`, `member`) y verificar registro en `modules/internal-board-portal/registry.ts`
- [x] Definir tipos de dominio (`Task`, `TaskStatus`, `TaskPriority`, áreas/squads, miembros) y catálogo semilla de actividades del ERP DSC UNI en `views/tareas-view.tsx`

### Grupo 2: Interfaz `@repo/ui` (KPIs, Filtros, Vista Kanban y Vista Lista)
- [x] Implementar `PageHeader`, tarjetas KPI (`StatCard`), barra de filtros (`Select`, `Input`, `Button`) y conmutador de vista Kanban / Lista usando exclusivamente tokens semánticos (`bg-surface`, `text-foreground`, `bg-primary`, `status-success`, `status-warning`, `status-danger`, `border-subtle`)
- [x] Construir el tablero Kanban de 5 estados (`Card`, `Badge`, `Button`) y la vista Lista (`DataTable`) eliminando todo `<button>`, `<input>`, `<select>`, `<textarea>`, `<table>` nativo y estilos hexadecimales

### Grupo 3: Flujos Operativos RBAC y Seguridad OWASP (`@repo/security`)
- [x] Implementar formularios interactivos de Asignar Actividad (`admin`/`board`), Entregar Evidencia con URL, nota y horas (`volunteer`/`member`) y Validar/Observar Entrega con `+1` aporte verificado (`admin`/`board`)
- [x] Integrar `validateSafeInput()` y `sanitizeText()` de `@repo/security` en todos los formularios y entradas de búsqueda con alertas `<Alert>` de `@repo/ui`

### Grupo 4: Pruebas y Seguridad (`/test` & `/security-review`)
- [x] Ejecutar `pnpm validate:all && pnpm typecheck && pnpm build` y verificar 0 violaciones Zero-Trust

## 3. Criterios de Validacion (Validation Gate)
- [x] Renderiza sin errores dentro de `@repo/layouts` (`InternalDashboardShell`), `<ModuleErrorBoundary>` y `<RoleGuard>`
- [x] Cero colores crudos de Tailwind/hexadecimales y cero controles HTML nativos fuera de `@repo/ui`
- [x] 0 violaciones en `pnpm validate:all` y auditoría `/security-review` aprobada
