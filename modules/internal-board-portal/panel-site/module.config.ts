import { defineModule } from '@repo/module-sdk';
import { PanelSiteView } from './views/panel-site-view';

export default defineModule({
  id: 'panel-site',
  targetApp: 'internal-board-portal',
  title: 'Configuración',
  description:
    'Configuración general del sitio público, ciclos académicos y buzón de mensajes de contacto.',
  version: '1.0.0',
  mount: {
    type: 'route',
    path: '/sitio',
    slot: 'sidebar-main',
    order: 60,
    icon: 'Globe',
  },
  permissions: {
    roles: ['admin', 'board'],
  },
  component: PanelSiteView,
});
