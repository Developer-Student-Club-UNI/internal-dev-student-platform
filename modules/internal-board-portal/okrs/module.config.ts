import { defineModule } from '@repo/module-sdk';
import { OkrsView } from './views/okrs-view';

export default defineModule({
  id: 'okrs',
  targetApp: 'internal-board-portal',
  title: 'OKRs y Playbook',
  description:
    'Módulo gerencial de OKRs por área, capacidad de voluntarios/horas y flujo de 5 etapas de aprobación con Padrinos del Core Team.',
  version: '1.0.0',
  mount: {
    type: 'route',
    path: '/okrs',
    slot: 'sidebar-main',
    order: 45,
    icon: 'Compass',
  },
  permissions: {
    roles: ['admin', 'board', 'volunteer', 'member'],
  },
  component: OkrsView,
});
