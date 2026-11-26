import { defineModule } from '@repo/module-sdk';
import { PedidosView } from './views/pedidos-view';

export default defineModule({
  id: 'pedidos',
  targetApp: 'internal-board-portal',
  title: 'Pedidos Inter-Área',
  description:
    'Canal único de coordinación entre áreas de programa y transversales con validación de anticipación mínima de 7 días (Playbook DSC UNI).',
  version: '1.0.0',
  mount: {
    type: 'route',
    path: '/pedidos',
    slot: 'sidebar-main',
    order: 55,
    icon: 'Layers',
  },
  permissions: {
    roles: ['admin', 'board', 'volunteer', 'member'],
  },
  component: PedidosView,
});
