# SPEC & Checkpoint SDD — `internal-board-portal` (Refinamiento UX, Claridad RBAC y Layout)

- **Tipo:** `app`
- **Target:** `apps/internal-board-portal` (Puerto `4320`) + `modules/internal-board-portal/*` + `@repo/auth` / `@repo/layouts` / `@repo/ui` (autorizado por el usuario)
- **Audiencia / Layout:** `internal` / `internal-dashboard`
- **Permiso RBAC (`can()`):** 4 roles del club en el selector (`admin` = Core / Presidencia, `board` = Junta Directiva, `volunteer` = Voluntario, `member` = Miembro; sin `guest` en el selector interno)
- **Estado SDD:** `implement`

## 1. Requisitos y Decisiones Acordadas (Specs)
- **1. Claridad en Selector RBAC y Limpieza del Shell (`@repo/auth` & `@repo/layouts`):**
  - En `packages/auth/src/auth-context.tsx` (`RbacRoleSwitcher`): mostrar únicamente los **4 roles reales del club en español** (`Core / Presidencia`, `Junta Directiva`, `Voluntario`, `Miembro`), quitando `guest` del selector interno y cambiando el rótulo `"Sandbox RBAC:"` por `"Vista como:"`.
  - En `packages/layouts/src/internal-dashboard-shell.tsx`: eliminar la caja técnica del pie del sidebar (`Zero-Trust`, `Roles activos: board, USER`, `Secciones autorizadas`), quitar el link redundante `"Inicio del Panel"` del header y ampliar `<main>` a `min-w-0 w-full max-w-7xl`.
- **2. Corrección de Layout en `PageHeader` y `StatCard` (`@repo/ui`):**
  - En `packages/ui/src/components/page-blocks.tsx`: añadir `shrink-0` al icono, `flex-wrap` al bloque de título y `whitespace-nowrap shrink-0` al `Badge` de `PageHeader` y al `trend` de `StatCard` para evitar saltos de línea rotos.
- **3. Eliminación Total de Fugas de Tokens y Metadata Técnica:**
  - Ocultar `CSRF Token: {csrfToken}` en `apps/internal-board-portal/src/app/page.tsx` y `modules/internal-board-portal/certificates/views/certificates-view.tsx` (manteniendo la validación CSRF en el `onSubmit`).
  - En `certificates-view.tsx`, eliminar el botón de prueba `"Simular Fuga de Token en Excepción"` y el banner técnico OWASP.
  - Quitar textos técnicos `(Capacidad: ...)`, `(PATCH /api/v1/...)`, `Roles Backend: ...` y `Rol activo: ...` en todos los módulos de `modules/internal-board-portal/*`.
- **4. Reducción de Ruido Visual y Controles Duplicados:**
  - En `/okrs`: título corto **`OKRs por Área`**, badge **`Ciclo 2026-II`**, valores cortos en `StatCard` (`6`, `20`, `52`, `310 h/sem`), **eliminar** el bloque fijo gigante de los 5 pasos del proceso y **eliminar** la fila de 9 botones de áreas duplicados debajo del `<Select>`.
  - En `/tareas` y `/pedidos`: títulos cortos, barras de filtro compactas (máximo 3 filtros) sin textos redundantes de rol activo, y grilla Kanban legible (`lg:grid-cols-3 2xl:grid-cols-5`).
  - En `/` (`apps/internal-board-portal/src/app/page.tsx`): separar en **2 pestañas limpias**: **`Resumen Operativo`** (según rol activo) y **`Mi Perfil`**.

## 2. Plan de Implementacion por Grupos (Planning & Implement)
<!-- /implement ejecuta UN SOLO GRUPO a la vez y marca [x] -->
### Grupo 1: Claridad RBAC (`@repo/auth`), Shell (`@repo/layouts`) y Bloques (`@repo/ui`)
- [x] Actualizar `RbacRoleSwitcher` en `packages/auth/src/auth-context.tsx` con los 4 roles en español sin `guest` (`Vista como: Core / Presidencia | Junta Directiva | Voluntario | Miembro`)
- [x] Limpiar `InternalDashboardShell` en `packages/layouts/src/internal-dashboard-shell.tsx` (quitar caja técnica del sidebar, link redundante y ampliar `<main>` a `max-w-7xl`) y corregir `PageHeader` / `StatCard` en `packages/ui/src/components/page-blocks.tsx`

### Grupo 2: Limpieza de Portada (`/`) en 2 Pestañas y Eliminación de Fuga CSRF
- [x] Refactorizar `apps/internal-board-portal/src/app/page.tsx` en 2 pestañas (`Resumen Operativo` vs `Mi Perfil`), eliminar la exposición visual de `CSRF Token: {csrfToken}`, `Roles Backend` y rutas de API

### Grupo 3: Simplificación de `/okrs`, `/tareas` y `/pedidos`
- [x] En `modules/internal-board-portal/okrs/views/okrs-view.tsx`: acortar `PageHeader` y `StatCard`, quitar el bloque fijo de 5 pasos, quitar los botones de área duplicados y el texto de rol activo
- [x] En `modules/internal-board-portal/tareas/views/tareas-view.tsx` y `pedidos/views/pedidos-view.tsx`: simplificar filtros, quitar textos de rol activo y ajustar grilla Kanban

### Grupo 4: Limpieza de Metadata Técnica en Módulos Restantes y Validación Final
- [x] Quitar exposición de `Token CSRF` y botón de simulación en `certificates` y limpiar textos `(Capacidad: ...)` / `(PUT /api/...)` en `panel-*` y `members-directory`
- [x] Ejecutar `pnpm validate:all && pnpm typecheck` y verificar 0 violaciones Zero-Trust

## 3. Criterios de Validacion (Validation Gate)
- [x] 0 tokens CSRF, endpoints HTTP o códigos internos de permisos visibles en la UI
- [x] Sin desbordes ni saltos de línea rotos en `PageHeader`, `StatCard` ni tableros en 1080p
- [x] 0 violaciones en `pnpm validate:all && pnpm typecheck`
