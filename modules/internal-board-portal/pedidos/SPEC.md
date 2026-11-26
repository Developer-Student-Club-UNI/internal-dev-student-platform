# SPEC & Checkpoint SDD — `internal-board-portal/pedidos`

- **Tipo:** `module`
- **Target:** `modules/internal-board-portal/pedidos`
- **Audiencia / Layout:** `internal` (`internal-dashboard`)
- **Ruta de Montaje:** `/pedidos` (`sidebar-main`, orden `55`)
- **Permiso RBAC (`can()`):** Roles `admin`, `board`, `volunteer`, `member` (Creación de pedidos, cambio de los 5 estados, enlace de entregable y nota de respuesta: `admin`, `board` / `project:write`, `team-unit:write`; Consulta y seguimiento: `volunteer`, `member`)
- **Estado SDD:** `done`

## 1. Requisitos y Alcance (Specs)
- **Incluye:**
  - Migración del Canal Único de Pedidos Inter-Área (`erp-dsc/src/app/pedidos`) al módulo aislado `modules/internal-board-portal/pedidos`.
  - Soporte de los 6 tipos de solicitud inter-área del Playbook DSC UNI (`FLYER_DIFUSION`, `COBERTURA_AV`, `PONENTE_ALIANZA`, `ESPACIO_LOGISTICA`, `CERTIFICADOS_RRHH`, `MENTORIA_CAPACITACION`) con asignación inteligente del área destino (`MKT`, `AV`, `RRPP`, `P&G`, `CAP`).
  - Cálculo y visualización automática de la regla de anticipación del Playbook (`>= 7 días` antes de `requiredDate`: cumple regla vs `< 7 días`: requiere priorización Core).
  - Gestión completa de los 5 estados (`SOLICITADO`, `ACEPTADO`, `EN_CURSO`, `ENTREGADO`, `OBSERVADO`), adjuntando link de entregable (`https://`) y nota de respuesta del área receptora.
  - Cabecera (`PageHeader`), métricas operativas (`StatCard`), filtros por área solicitante/destino, tipo, estado, regla de anticipación y búsqueda, más conmutador entre vista de **Tarjetas** y matriz **Tabla (`DataTable`)**.
- **Fuera de alcance:**
  - Modificación de paquetes núcleo (`packages/*`), otros módulos o uso de colores hexadecimales crudos (`#101920`, `#00D4B2`, `#0B1217`) y controles HTML nativos.
- **Seguridad OWASP (`@repo/security`):**
  - Validación y sanitización obligatoria en búsqueda, creación de pedidos, notas de respuesta y validación de URL segura (`https://`) del entregable usando `validateSafeInput()` y `sanitizeText()` de `@repo/security`.

## 2. Plan de Implementacion por Grupos (Planning & Implement)
<!-- /implement ejecuta UN SOLO GRUPO a la vez y marca [x] -->
### Grupo 1: Contrato del Modulo, Tipos y Datos Semilla ERP (Canal Inter-Area)
- [x] Actualizar `module.config.ts` (`/pedidos`, roles `admin`, `board`, `volunteer`, `member`) y verificar registro en `modules/internal-board-portal/registry.ts`
- [x] Definir tipos de dominio (`InterAreaRequest`, `InterAreaRequestType`, `InterAreaRequestStatus`, `TaskPriority`, áreas y solicitantes), helper de anticipación (`>= 7 días`) y catálogo semilla del ERP DSC UNI en `views/pedidos-view.tsx`

### Grupo 2: Interfaz `@repo/ui` (KPIs, Filtros, Vista Tarjetas y Matriz DataTable)
- [x] Implementar `PageHeader`, tarjetas KPI (`StatCard`), barra de filtros (Área origen/destino, Tipo, Estado, Anticipación `>=7d`, Búsqueda) y selector de vista Tarjetas / Tabla usando exclusivamente tokens semánticos (`bg-surface`, `bg-surface-elevated`, `text-foreground`, `bg-primary`, `status-success`, `status-warning`, `status-danger`, `status-info`, `border-subtle`)
- [x] Construir las tarjetas de pedidos inter-área (indicador de anticipación `>=7 días`, badges de áreas/estado/prioridad, nota de respuesta y link de entregable) y la vista `DataTable`, sin etiquetas nativas `<button>`, `<input>`, `<select>`, `<textarea>`, `<table>`

### Grupo 3: Flujos Operativos RBAC y Seguridad OWASP (`@repo/security`)
- [x] Implementar formulario de Nuevo Pedido Inter-Área (`admin`/`board`) con auto-selección de área destino según tipo y previsualización en vivo del cumplimiento de anticipación (`>= 7 días`)
- [x] Implementar panel de Gestión/Respuesta de Pedido (`admin`/`board`) para cambiar estado (`SOLICITADO`, `ACEPTADO`, `EN_CURSO`, `ENTREGADO`, `OBSERVADO`), adjuntar URL `https://` de entregable y nota de respuesta, validando todas las entradas con `validateSafeInput()` y `sanitizeText()` de `@repo/security`

### Grupo 4: Pruebas y Seguridad (`/test` & `/security-review`)
- [x] Ejecutar `pnpm validate:all && pnpm typecheck && pnpm build` y verificar 0 violaciones Zero-Trust

## 3. Criterios de Validacion (Validation Gate)
- [x] Renderiza sin errores dentro de `@repo/layouts` (`InternalDashboardShell`), `<ModuleErrorBoundary>` y `<RoleGuard>`
- [x] Cero colores crudos de Tailwind/hexadecimales y cero controles HTML nativos fuera de `@repo/ui`
- [x] 0 violaciones en `pnpm validate:all` y auditoría `/security-review` aprobada
