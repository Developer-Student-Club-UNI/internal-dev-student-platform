import type { ModuleConfig } from '@repo/module-sdk';
import panelEventsModule from './panel-events/module.config';
import panelProjectsModule from './panel-projects/module.config';
import membersDirectoryModule from './members-directory/module.config';
import panelUnitsModule from './panel-units/module.config';
import panelSiteModule from './panel-site/module.config';
import panelUsersModule from './panel-users/module.config';
import certificatesModule from './certificates/module.config';
import tareasModule from './tareas/module.config';
import okrsModule from './okrs/module.config';
import pedidosModule from './pedidos/module.config';

/**
 * Registro declarativo de módulos activos en `internal-board-portal`.
 * Ciclos, Datos del Sitio y Mensajes de Contacto están consolidados en `panel-site` ("Configuración").
 */
export const internalBoardPortalModules: ModuleConfig[] = [
  tareasModule,
  okrsModule,
  pedidosModule,
  panelProjectsModule,
  panelEventsModule,
  membersDirectoryModule,
  panelUnitsModule,
  certificatesModule,
  panelSiteModule,
  panelUsersModule,
];

export default internalBoardPortalModules;
