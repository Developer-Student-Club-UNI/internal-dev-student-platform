import { defineModule } from '@repo/module-sdk';
import { TareasView } from './views/tareas-view';

export default defineModule({
  id: 'tareas',
  targetApp: 'internal-board-portal',
  title: 'Tareas y Entregas',
  description:
    'Control operativo de actividades, entrega de evidencia verificable y acreditación de aportes según el Playbook DSC UNI.',
  version: '1.0.0',
  mount: {
    type: 'route',
    path: '/tareas',
    slot: 'sidebar-main',
    order: 25,
    icon: 'CheckCircle2',
  },
  permissions: {
    roles: ['admin', 'board', 'volunteer', 'member'],
  },
  component: TareasView,
});
