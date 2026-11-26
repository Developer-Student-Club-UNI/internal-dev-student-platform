# SPEC & Checkpoint SDD — `internal-board-portal/okrs`

- **Tipo:** `module`
- **Target:** `modules/internal-board-portal/okrs`
- **Audiencia / Layout:** `internal` (`internal-dashboard`)
- **Ruta de Montaje:** `/okrs` (`sidebar-main`, orden `45`)
- **Permiso RBAC (`can()`):** Roles `admin`, `board`, `volunteer`, `member` (Aprobación de las 5 etapas y Notas de Padrino: `admin` / `term:write`, `team-unit:write`; Creación/edición de OKRs, `coreNeeds` y progreso de KRs: `admin`, `board` / `project:write`; Lectura: `volunteer`, `member`)
- **Estado SDD:** `done`

## 1. Requisitos y Alcance (Specs)
- **Incluye:**
  - Migración del módulo gerencial de OKRs, Capacidad y Padrinazgo Core (`erp-dsc/src/app/okrs`) al módulo aislado `modules/internal-board-portal/okrs`.
  - Flujo oficial de 5 etapas de aprobación del Playbook DSC UNI (`1_BORRADOR`, `2_REVISION_PADRINO`, `3_PRESENTACION_JD`, `4_APROBADO_CORE`, `5_REVISION_AVANCE`) con barra de referencia visual y selector de etapa para Core/Padrinos (`admin`).
  - Gestión de Objetivos por Área y Ciclo (`2026-I`), Resultados Clave (`KeyResults` con valor actual, valor meta, unidad, fecha límite y ajuste interactivo `-` / `+`), iniciativas líderes (`initiativesLead`) y de soporte (`initiativesSupport`), capacidad verificada (`capacityVolunteers`, `capacityHoursPerWeek`), dependencias inter-área (`dependencies`), necesidades del Core (`coreNeeds`) y observaciones del Padrino (`padrinoNotes`).
  - Cabecera (`PageHeader`), métricas ejecutivas (`StatCard`), filtros por área, etapa y búsqueda, vista de fichas OKR y tabla resumen (`DataTable`).
  - Formularios interactivos para registrar nuevo OKR/Resultado Clave (`admin`, `board`) y actualizar Observación de Padrino / Necesidades del Core (`admin`, `board`).
- **Fuera de alcance:**
  - Modificación de paquetes núcleo (`packages/*`), otros módulos o uso de colores hexadecimales crudos (`#101920`, `#00D4B2`, `#0B1217`) y controles HTML nativos.
- **Seguridad OWASP (`@repo/security`):**
  - Validación y sanitización obligatoria en búsqueda, creación de OKRs/KRs, edición de `coreNeeds`/`dependencies` y notas de Padrino usando `validateSafeInput()` y `sanitizeText()` de `@repo/security`.

## 2. Plan de Implementacion por Grupos (Planning & Implement)
<!-- /implement ejecuta UN SOLO GRUPO a la vez y marca [x] -->
### Grupo 1: Contrato del Modulo, Tipos y Datos Semilla ERP (Playbook Seccion 3)
- [x] Actualizar `module.config.ts` (`/okrs`, roles `admin`, `board`, `volunteer`, `member`) y verificar registro en `modules/internal-board-portal/registry.ts`
- [x] Definir tipos de dominio (`OKR`, `KeyResult`, `OKRApprovalStage`, áreas y padrinos) y catálogo semilla de OKRs del ERP DSC UNI en `views/okrs-view.tsx`

### Grupo 2: Interfaz `@repo/ui` (Proceso de 5 Pasos, KPIs, Filtros, Fichas OKR y Tabla)
- [x] Implementar `PageHeader`, tarjetas KPI (`StatCard`), barra de referencia de las 5 etapas del Playbook y filtros por Área/Etapa/Búsqueda (`Select`, `Input`, `Button`) usando exclusivamente tokens semánticos (`bg-surface`, `bg-surface-elevated`, `text-foreground`, `bg-primary`, `status-success`, `status-warning`, `status-info`, `border-subtle`)
- [x] Construir las fichas de OKRs con progreso de `KeyResults`, bloques de Iniciativas, Capacidad, Dependencias, `coreNeeds` y `padrinoNotes`, más vista de matriz (`DataTable`), sin etiquetas nativas `<button>`, `<input>`, `<select>`, `<textarea>`, `<table>`

### Grupo 3: Flujos Operativos RBAC y Seguridad OWASP (`@repo/security`)
- [x] Implementar ajuste interactivo de avance de KRs (`-` / `+`), cambio de etapa de aprobación (`1_BORRADOR` a `5_REVISION_AVANCE` para `admin`), formulario de Nuevo OKR + KRs (`admin`/`board`) y edición de Observación de Padrino / `coreNeeds`
- [x] Integrar `validateSafeInput()` y `sanitizeText()` de `@repo/security` en todos los formularios y buscador con retroalimentación `<Alert>` de `@repo/ui`

### Grupo 4: Pruebas y Seguridad (`/test` & `/security-review`)
- [x] Ejecutar `pnpm validate:all && pnpm typecheck && pnpm build` y verificar 0 violaciones Zero-Trust

## 3. Criterios de Validacion (Validation Gate)
- [x] Renderiza sin errores dentro de `@repo/layouts` (`InternalDashboardShell`), `<ModuleErrorBoundary>` y `<RoleGuard>`
- [x] Cero colores crudos de Tailwind/hexadecimales y cero controles HTML nativos fuera de `@repo/ui`
- [x] 0 violaciones en `pnpm validate:all` y auditoría `/security-review` aprobada
