'use client';

import * as React from 'react';
import { useAuth } from '@repo/auth';
import {
  isSafeEgressUrl,
  sanitizeText,
  sanitizeUrl,
  validateSafeInput,
} from '@repo/security';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataTable,
  Icon,
  Input,
  ModalDialog,
  PageHeader,
  Select,
  Textarea,
  type BadgeVariant,
  type DataTableColumn,
} from '@repo/ui';

export type TaskStatus =
  | 'PENDIENTE'
  | 'EN_PROGRESO'
  | 'EN_REVISION'
  | 'COMPLETADA'
  | 'BLOQUEADA';

export type TaskPriority = 'URGENTE' | 'ALTA' | 'MEDIA' | 'BAJA';

export interface ErpAreaSummary {
  id: string;
  code: string;
  shortName: string;
  category: 'PROGRAMA' | 'TRANSVERSAL' | 'SQUAD';
}

export interface ErpMemberSummary {
  id: string;
  name: string;
  roleTitle: string;
  hierarchy: 'CORE' | 'JUNTA_DIRECTIVA' | 'VOLUNTARIO';
  areaId: string;
  verifiedContributions: number;
  extracurricularHours: number;
}

export interface ErpProjectSummary {
  id: string;
  title: string;
  areaId: string;
}

export interface ErpTaskItem {
  id: string;
  code: string;
  title: string;
  description: string;
  areaId: string;
  projectId?: string;
  assignedToId: string;
  assignedById: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  estimatedHours: number;
  loggedHours: number;
  evidenceUrl?: string;
  evidenceNote?: string;
  directorFeedback?: string;
  verifiedAt?: string;
  verifiedById?: string;
  isVerifiedContribution: boolean;
  tags: string[];
}

export const ERP_AREAS: ErpAreaSummary[] = [
  { id: 'area-cap', code: 'CAP', shortName: 'Capacitación y Empleabilidad', category: 'PROGRAMA' },
  { id: 'area-atid', code: 'ATID', shortName: 'Competencias e Innovación', category: 'PROGRAMA' },
  { id: 'area-proy', code: 'PROY', shortName: 'Proyectos Estudiantiles', category: 'PROGRAMA' },
  { id: 'area-mkt', code: 'MKT', shortName: 'Marketing y Diseño', category: 'TRANSVERSAL' },
  { id: 'area-av', code: 'AV', shortName: 'Audiovisual y Redes', category: 'TRANSVERSAL' },
  { id: 'area-rrpp', code: 'RRPP', shortName: 'Relaciones Públicas', category: 'TRANSVERSAL' },
  { id: 'area-pyg', code: 'PYG', shortName: 'People and Growth', category: 'TRANSVERSAL' },
  { id: 'squad-aws', code: 'AWS', shortName: 'Squad AWS SBG', category: 'SQUAD' },
  { id: 'squad-google', code: 'GOOGLE', shortName: 'Squad Google Dev', category: 'SQUAD' },
  { id: 'squad-msft', code: 'MSFT', shortName: 'Squad Microsoft & Azure', category: 'SQUAD' },
];

export const INITIAL_MEMBERS: ErpMemberSummary[] = [
  {
    id: 'mem-johanna',
    name: 'Johanna (Presidenta Core)',
    roleTitle: 'Presidenta DSC UNI',
    hierarchy: 'CORE',
    areaId: 'CORE',
    verifiedContributions: 12,
    extracurricularHours: 96,
  },
  {
    id: 'mem-eduardo',
    name: 'Eduardo (Tesorero Core & Dir. CAP)',
    roleTitle: 'Director de Capacitación',
    hierarchy: 'CORE',
    areaId: 'area-cap',
    verifiedContributions: 10,
    extracurricularHours: 84,
  },
  {
    id: 'mem-gerson',
    name: 'Gerson (Director PROY)',
    roleTitle: 'Director de Proyectos Estudiantiles',
    hierarchy: 'JUNTA_DIRECTIVA',
    areaId: 'area-proy',
    verifiedContributions: 9,
    extracurricularHours: 72,
  },
  {
    id: 'mem-cristhian',
    name: 'Cristhian (Subdirector PROY)',
    roleTitle: 'Subdirector de Proyectos Estudiantiles',
    hierarchy: 'JUNTA_DIRECTIVA',
    areaId: 'area-proy',
    verifiedContributions: 8,
    extracurricularHours: 64,
  },
  {
    id: 'mem-fernando',
    name: 'Fernando (Director ATID)',
    roleTitle: 'Director de Competencias e Innovación',
    hierarchy: 'JUNTA_DIRECTIVA',
    areaId: 'area-atid',
    verifiedContributions: 8,
    extracurricularHours: 60,
  },
  {
    id: 'mem-amir',
    name: 'Amir (Director MKT)',
    roleTitle: 'Director de Marketing y Diseño',
    hierarchy: 'JUNTA_DIRECTIVA',
    areaId: 'area-mkt',
    verifiedContributions: 9,
    extracurricularHours: 68,
  },
  {
    id: 'mem-maria',
    name: 'María (Directora AV)',
    roleTitle: 'Directora de Audiovisual y Redes',
    hierarchy: 'JUNTA_DIRECTIVA',
    areaId: 'area-av',
    verifiedContributions: 7,
    extracurricularHours: 54,
  },
  {
    id: 'mem-elena',
    name: 'Elena (Directora RRPP)',
    roleTitle: 'Directora de Relaciones Públicas',
    hierarchy: 'JUNTA_DIRECTIVA',
    areaId: 'area-rrpp',
    verifiedContributions: 8,
    extracurricularHours: 58,
  },
  {
    id: 'mem-bruno',
    name: 'Bruno (Director P&G)',
    roleTitle: 'Director de People and Growth',
    hierarchy: 'JUNTA_DIRECTIVA',
    areaId: 'area-pyg',
    verifiedContributions: 8,
    extracurricularHours: 62,
  },
  {
    id: 'mem-cesar',
    name: 'César (Director Squad AWS)',
    roleTitle: 'Director de Academia AWS',
    hierarchy: 'JUNTA_DIRECTIVA',
    areaId: 'squad-aws',
    verifiedContributions: 7,
    extracurricularHours: 52,
  },
  {
    id: 'mem-vol-jeanpier',
    name: 'Jeanpier Mendoza',
    roleTitle: 'Project Manager (PM) · PROY',
    hierarchy: 'VOLUNTARIO',
    areaId: 'area-proy',
    verifiedContributions: 4,
    extracurricularHours: 34,
  },
  {
    id: 'mem-vol-jheisson',
    name: 'Jheisson Quispe',
    roleTitle: 'Voluntario Data & IA · PROY',
    hierarchy: 'VOLUNTARIO',
    areaId: 'area-proy',
    verifiedContributions: 3,
    extracurricularHours: 28,
  },
  {
    id: 'mem-vol-lucia',
    name: 'Lucía Paredes',
    roleTitle: 'Brander (Diseño Canva) · MKT',
    hierarchy: 'VOLUNTARIO',
    areaId: 'area-mkt',
    verifiedContributions: 4,
    extracurricularHours: 30,
  },
  {
    id: 'mem-vol-gianella',
    name: 'Gianella Torres',
    roleTitle: 'Coordinadora Empleabilidad · CAP',
    hierarchy: 'VOLUNTARIO',
    areaId: 'area-cap',
    verifiedContributions: 5,
    extracurricularHours: 38,
  },
  {
    id: 'mem-vol-mateo',
    name: 'Mateo Huamán',
    roleTitle: 'Líder Concursables · ATID',
    hierarchy: 'VOLUNTARIO',
    areaId: 'area-atid',
    verifiedContributions: 3,
    extracurricularHours: 24,
  },
  {
    id: 'mem-vol-camila',
    name: 'Camila Ríos',
    roleTitle: 'Editora Reels & Podcast · AV',
    hierarchy: 'VOLUNTARIO',
    areaId: 'area-av',
    verifiedContributions: 3,
    extracurricularHours: 22,
  },
  {
    id: 'mem-vol-sebastian',
    name: 'Sebastián Vega',
    roleTitle: 'Gestor Alianzas Corporativas · RRPP',
    hierarchy: 'VOLUNTARIO',
    areaId: 'area-rrpp',
    verifiedContributions: 4,
    extracurricularHours: 29,
  },
  {
    id: 'mem-vol-andrea',
    name: 'Andrea Lozano',
    roleTitle: 'Analista Clima & Certificados · P&G',
    hierarchy: 'VOLUNTARIO',
    areaId: 'area-pyg',
    verifiedContributions: 3,
    extracurricularHours: 25,
  },
  {
    id: 'mem-vol-kevin',
    name: 'Kevin Castro',
    roleTitle: 'Voluntario Cloud · Squad AWS',
    hierarchy: 'VOLUNTARIO',
    areaId: 'squad-aws',
    verifiedContributions: 2,
    extracurricularHours: 16,
  },
  {
    id: 'mem-vol-rodrigo',
    name: 'Rodrigo Salinas',
    roleTitle: 'Voluntario Desarrollo Web · CAP',
    hierarchy: 'VOLUNTARIO',
    areaId: 'area-cap',
    verifiedContributions: 1,
    extracurricularHours: 12,
  },
];

export const ERP_PROJECTS: ErpProjectSummary[] = [
  { id: 'proj-1', title: 'Bootcamp Data Sprint & Tech Round 2026', areaId: 'area-cap' },
  { id: 'proj-2', title: 'TrikaWeb & Generador de Horarios FIEE-UNI', areaId: 'area-proy' },
  { id: 'proj-3', title: 'Hackathon CISxDSC & Preparación Concursables', areaId: 'area-atid' },
  { id: 'proj-4', title: 'Campaña Oficial de Polos & Merchandising DSC UNI', areaId: 'area-mkt' },
  { id: 'proj-5', title: 'Ruta de Certificación Academia Oficial AWS SBG', areaId: 'squad-aws' },
  { id: 'proj-6', title: 'Podcast DSC UNI & Visitas Técnicas Corporativas', areaId: 'area-rrpp' },
  { id: 'proj-7', title: 'DevFest / Demo Day DSC UNI & Certificación 2026', areaId: 'area-pyg' },
  { id: 'proj-8', title: 'Chatbot IA Universitario & Línea Piloto Investigación', areaId: 'area-proy' },
];

export const INITIAL_TASKS: ErpTaskItem[] = [
  {
    id: 'task-101',
    code: 'PROY-101',
    title: 'Implementar módulo de exportación PDF en Generador de Horarios FIEE',
    description:
      'Desarrollar el endpoint y componente de descarga de horario en formato PDF con el logo oficial de DSC UNI y validación de cruces.',
    areaId: 'area-proy',
    projectId: 'proj-2',
    assignedToId: 'mem-vol-jeanpier',
    assignedById: 'mem-gerson',
    status: 'EN_REVISION',
    priority: 'ALTA',
    dueDate: '2026-11-18',
    createdAt: '2026-11-01',
    updatedAt: '2026-11-05',
    estimatedHours: 8,
    loggedHours: 7.5,
    evidenceUrl: 'https://github.com/dsc-uni/trikaweb-horarios/pull/42',
    evidenceNote:
      'PR #42 listo con pruebas unitarias y previsualización responsiva del horario exportado.',
    isVerifiedContribution: false,
    tags: ['Next.js', 'TypeScript', 'Entregable Sprint'],
  },
  {
    id: 'task-102',
    code: 'MKT-201',
    title: 'Diseñar pack de 4 flyers en Canva para Bootcamp Data Sprint y Tech Round',
    description:
      'Elaborar el flyer principal de ponencia, flyer de suspenso y plantillas de stories siguiendo el Manual de Identidad DSC UNI.',
    areaId: 'area-mkt',
    projectId: 'proj-1',
    assignedToId: 'mem-vol-lucia',
    assignedById: 'mem-amir',
    status: 'EN_REVISION',
    priority: 'URGENTE',
    dueDate: '2026-11-17',
    createdAt: '2026-10-30',
    updatedAt: '2026-11-05',
    estimatedHours: 5,
    loggedHours: 5,
    evidenceUrl: 'https://www.canva.com/design/DAFv5nFMQKc/view',
    evidenceNote:
      'Plantillas listas en Canva con tendencias actuales y formatos oficiales de difusión.',
    isVerifiedContribution: false,
    tags: ['Canva', 'Flyers', 'Tendencias'],
  },
  {
    id: 'task-103',
    code: 'CAP-104',
    title: 'Estructurar sesión práctica Cómo armar tu CV Tech + Simulacro de Entrevista',
    description:
      'Preparar presentación, rúbrica de revisión de CVs y coordinar con 3 mentores de la industria para las salas de feedback en vivo.',
    areaId: 'area-cap',
    projectId: 'proj-1',
    assignedToId: 'mem-vol-gianella',
    assignedById: 'mem-eduardo',
    status: 'COMPLETADA',
    priority: 'ALTA',
    dueDate: '2026-11-03',
    createdAt: '2026-10-25',
    updatedAt: '2026-11-03',
    estimatedHours: 6,
    loggedHours: 6,
    evidenceUrl: 'https://drive.google.com/drive/folders/dsc-uni-empleabilidad-cv',
    evidenceNote:
      'Slides, guía de CV ATS-friendly y confirmación de 3 mentores Senior Data Engineers completada.',
    directorFeedback:
      'Excelente estructura Gianella, los participantes calificaron la sesión con 4.9/5.',
    verifiedAt: '2026-11-04',
    verifiedById: 'mem-eduardo',
    isVerifiedContribution: true,
    tags: ['Empleabilidad', 'Habilidades Blandas', 'Mentoría'],
  },
  {
    id: 'task-104',
    code: 'PROY-102',
    title: 'Configurar pipeline de ingesta vectorial para el Chatbot IA en AWS',
    description:
      'Integrar embeddings y base de datos vectorial para responder consultas de trámites y sílabos UNI con baja latencia.',
    areaId: 'area-proy',
    projectId: 'proj-8',
    assignedToId: 'mem-vol-jheisson',
    assignedById: 'mem-cristhian',
    status: 'EN_PROGRESO',
    priority: 'ALTA',
    dueDate: '2026-11-20',
    createdAt: '2026-11-01',
    updatedAt: '2026-11-05',
    estimatedHours: 10,
    loggedHours: 6,
    evidenceUrl: 'https://github.com/dsc-uni/chatbot-ia-rag',
    evidenceNote: 'Avance al 60%, falta calibrar el chunking de documentos PDF.',
    isVerifiedContribution: false,
    tags: ['Python', 'IA', 'AWS', 'RAG'],
  },
  {
    id: 'task-105',
    code: 'ATID-101',
    title: 'Consolidar calendario de Hackathons y conformar 4 equipos concursables',
    description:
      'Registrar las competencias de noviembre-diciembre y asignar mentores técnicos a los 4 equipos seleccionados de DSC UNI.',
    areaId: 'area-atid',
    projectId: 'proj-3',
    assignedToId: 'mem-vol-mateo',
    assignedById: 'mem-fernando',
    status: 'EN_REVISION',
    priority: 'ALTA',
    dueDate: '2026-11-18',
    createdAt: '2026-10-28',
    updatedAt: '2026-11-05',
    estimatedHours: 6,
    loggedHours: 6,
    evidenceUrl: 'https://docs.google.com/spreadsheets/d/dsc-uni-hackathons-2026',
    evidenceNote:
      'Equipos conformados (4 equipos de 4 integrantes cada uno) con roles de Pitch, Frontend, Backend/IA.',
    isVerifiedContribution: false,
    tags: ['Hackathons', 'Equipos', 'ATID'],
  },
  {
    id: 'task-106',
    code: 'AV-101',
    title: 'Editar Reel Recap de la 3ra Sesión Cloud Study Jam y Podcast Ep. 2',
    description:
      'Producir corte vertical dinámico de 45 segundos con subtítulos y cortinilla animada de DSC UNI para Instagram y TikTok.',
    areaId: 'area-av',
    projectId: 'proj-6',
    assignedToId: 'mem-vol-camila',
    assignedById: 'mem-maria',
    status: 'EN_PROGRESO',
    priority: 'MEDIA',
    dueDate: '2026-11-19',
    createdAt: '2026-11-02',
    updatedAt: '2026-11-05',
    estimatedHours: 5,
    loggedHours: 3,
    isVerifiedContribution: false,
    tags: ['Reels', 'Edición', 'Podcast'],
  },
  {
    id: 'task-107',
    code: 'RRPP-101',
    title: 'Confirmar visita técnica presencial y 2 sponsors para Hackathon CISxDSC',
    description:
      'Enviar dossier de patrocinio y cerrar fecha de visita técnica guiada para 25 miembros activos de DSC UNI.',
    areaId: 'area-rrpp',
    projectId: 'proj-6',
    assignedToId: 'mem-vol-sebastian',
    assignedById: 'mem-elena',
    status: 'COMPLETADA',
    priority: 'ALTA',
    dueDate: '2026-11-04',
    createdAt: '2026-10-22',
    updatedAt: '2026-11-04',
    estimatedHours: 7,
    loggedHours: 7,
    evidenceUrl: 'https://drive.google.com/drive/folders/convenios-visita-tecnica-dsc',
    evidenceNote: 'Confirmada visita técnica para el 20/11 y 2 empresas aliadas como jurado.',
    directorFeedback: 'Gran gestión Sebastián, alianza asegurada dentro del plazo.',
    verifiedAt: '2026-11-04',
    verifiedById: 'mem-elena',
    isVerifiedContribution: true,
    tags: ['Alianzas', 'Visita Técnica', 'Sponsors'],
  },
  {
    id: 'task-108',
    code: 'PYG-101',
    title: 'Validar padrón de horas extracurriculares y elegir Voluntario del Mes',
    description:
      'Cruzar los aportes verificables (>=3 en 4 semanas) de cada área, emitir reporte de satisfacción bimensual y preparar certificados.',
    areaId: 'area-pyg',
    projectId: 'proj-7',
    assignedToId: 'mem-vol-andrea',
    assignedById: 'mem-bruno',
    status: 'EN_PROGRESO',
    priority: 'ALTA',
    dueDate: '2026-11-21',
    createdAt: '2026-11-01',
    updatedAt: '2026-11-05',
    estimatedHours: 6,
    loggedHours: 4,
    isVerifiedContribution: false,
    tags: ['Certificados', 'Horas Extracurriculares', 'Clima'],
  },
  {
    id: 'task-109',
    code: 'AWS-101',
    title: 'Preparar laboratorio guiado: Despliegue de Web App en EC2 y S3',
    description:
      'Documentar paso a paso la guía práctica para la sesión del viernes del Squad AWS SBG y verificar vouchers de práctica.',
    areaId: 'squad-aws',
    projectId: 'proj-5',
    assignedToId: 'mem-vol-kevin',
    assignedById: 'mem-cesar',
    status: 'PENDIENTE',
    priority: 'ALTA',
    dueDate: '2026-11-22',
    createdAt: '2026-11-03',
    updatedAt: '2026-11-03',
    estimatedHours: 5,
    loggedHours: 0,
    isVerifiedContribution: false,
    tags: ['AWS', 'Cloud', 'Laboratorio'],
  },
  {
    id: 'task-110',
    code: 'CAP-105',
    title: 'Actualizar repositorio de ejercicios HTML/CSS/React para Back to School',
    description:
      'Subir el código base y ejercicios resueltos de las sesiones 1 y 2 de introducción al desarrollo web.',
    areaId: 'area-cap',
    projectId: 'proj-1',
    assignedToId: 'mem-vol-rodrigo',
    assignedById: 'mem-eduardo',
    status: 'BLOQUEADA',
    priority: 'MEDIA',
    dueDate: '2026-11-16',
    createdAt: '2026-11-02',
    updatedAt: '2026-11-05',
    estimatedHours: 4,
    loggedHours: 1.5,
    directorFeedback: 'Pendiente confirmación de acceso al repositorio de organización GitHub.',
    isVerifiedContribution: false,
    tags: ['Desarrollo Web', 'React', 'Back to School'],
  },
];

export const STATUS_COLUMNS: {
  status: TaskStatus;
  label: string;
  badgeVariant: BadgeVariant;
}[] = [
  { status: 'PENDIENTE', label: 'Pendientes', badgeVariant: 'outline' },
  { status: 'EN_PROGRESO', label: 'En Progreso', badgeVariant: 'info' },
  { status: 'EN_REVISION', label: 'En Revisión', badgeVariant: 'warning' },
  { status: 'COMPLETADA', label: 'Completadas', badgeVariant: 'success' },
];

export const PRIORITY_BADGE_MAP: Record<TaskPriority, BadgeVariant> = {
  URGENTE: 'danger',
  ALTA: 'warning',
  MEDIA: 'info',
  BAJA: 'default',
};

export const STATUS_BADGE_MAP: Record<TaskStatus, BadgeVariant> = {
  PENDIENTE: 'outline',
  EN_PROGRESO: 'info',
  EN_REVISION: 'warning',
  COMPLETADA: 'success',
  BLOQUEADA: 'danger',
};

export function TareasView() {
  const { user } = useAuth();
  const currentRole = user.role;
  const isDirectorOrCore = currentRole === 'admin' || currentRole === 'board';

  // Asociar usuario del sandbox RBAC a un miembro operativo del ERP por defecto
  const defaultCurrentMemberId = React.useMemo(() => {
    if (currentRole === 'admin') return 'mem-johanna';
    if (currentRole === 'board') return 'mem-gerson';
    return 'mem-vol-jeanpier';
  }, [currentRole]);

  const [tasks, setTasks] = React.useState<ErpTaskItem[]>(INITIAL_TASKS);
  const [members, setMembers] = React.useState<ErpMemberSummary[]>(INITIAL_MEMBERS);
  const [viewMode, setViewMode] = React.useState<'KANBAN' | 'LISTA'>('KANBAN');
  const [filterAreaId, setFilterAreaId] = React.useState<string>('TODAS');
  const [filterMemberId, setFilterMemberId] = React.useState<string>('TODOS');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [securityError, setSecurityError] = React.useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = React.useState<string | null>(null);

  // Modales operativos
  const [createModalOpen, setCreateModalOpen] = React.useState(false);
  const [evidenceTask, setEvidenceTask] = React.useState<ErpTaskItem | null>(null);
  const [reviewTask, setReviewTask] = React.useState<ErpTaskItem | null>(null);

  // Estado formulario crear/asignar actividad
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [areaId, setAreaId] = React.useState('area-proy');
  const [assignedToId, setAssignedToId] = React.useState('mem-vol-jeanpier');
  const [projectId, setProjectId] = React.useState('proj-2');
  const [priority, setPriority] = React.useState<TaskPriority>('ALTA');
  const [dueDate, setDueDate] = React.useState('2026-11-25');
  const [estimatedHours, setEstimatedHours] = React.useState('5');
  const [tagsStr, setTagsStr] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);

  // Estado formulario entrega de evidencia
  const [evUrl, setEvUrl] = React.useState('');
  const [evNote, setEvNote] = React.useState('');
  const [evHours, setEvHours] = React.useState('4');

  // Estado formulario revisión de director
  const [directorFeedback, setDirectorFeedback] = React.useState('');

  const getAreaById = React.useCallback(
    (id?: string) => ERP_AREAS.find((a) => a.id === id),
    []
  );

  const getMemberById = React.useCallback(
    (id?: string) => members.find((m) => m.id === id),
    [members]
  );

  const handleSearchChange = (value: string) => {
    const check = validateSafeInput(value, 150);
    if (!check.safe) {
      setSecurityError(
        check.reason ?? 'Búsqueda bloqueada por el firewall @repo/security.'
      );
      return;
    }
    setSecurityError(null);
    setSearchQuery(value);
  };

  const filteredTasks = React.useMemo(() => {
    return tasks.filter((t) => {
      if (filterAreaId !== 'TODAS' && t.areaId !== filterAreaId) return false;
      if (filterMemberId !== 'TODOS' && t.assignedToId !== filterMemberId) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = sanitizeText(searchQuery, 150).toLowerCase();
        if (
          !t.title.toLowerCase().includes(q) &&
          !t.code.toLowerCase().includes(q) &&
          !t.description.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [tasks, filterAreaId, filterMemberId, searchQuery]);

  const totalReview = tasks.filter((t) => t.status === 'EN_REVISION').length;
  const totalVerified = tasks.filter((t) => t.isVerifiedContribution).length;
  const totalLoggedHours = tasks.reduce((acc, t) => acc + t.loggedHours, 0);

  const handleChangeStatus = (taskId: string, nextStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: nextStatus, updatedAt: '2026-11-15' } : t
      )
    );
  };

  const handleDeleteTask = (taskId: string) => {
    if (!isDirectorOrCore) return;
    const target = tasks.find((t) => t.id === taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (target) {
      setFeedbackBanner(`Actividad ${target.code} eliminada del tablero operativo.`);
    }
  };

  const handleOpenCreate = () => {
    setFormError(null);
    const defaultArea = filterAreaId !== 'TODAS' ? filterAreaId : 'area-proy';
    setAreaId(defaultArea);
    const areaVols = members.filter((m) => m.areaId === defaultArea);
    setAssignedToId(areaVols[0]?.id ?? 'mem-vol-jeanpier');
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    for (const field of [title, description, tagsStr, dueDate]) {
      const check = validateSafeInput(field, 600);
      if (!check.safe) {
        setFormError(
          check.reason ?? 'Entrada rechazada por el firewall @repo/security.'
        );
        return;
      }
    }

    const cleanTitle = sanitizeText(title, 160);
    const cleanDesc = sanitizeText(description, 600);
    const cleanTags = sanitizeText(tagsStr, 200)
      .split(',')
      .map((s) => sanitizeText(s, 40))
      .filter(Boolean);

    if (!cleanTitle || !assignedToId) {
      setFormError('Debes indicar el título de la actividad y el responsable.');
      return;
    }

    const areaObj = getAreaById(areaId);
    const prefix = areaObj ? areaObj.code : 'DSC';
    const nextNumber = tasks.filter((t) => t.areaId === areaId).length + 101;
    const parsedHours = Math.max(1, Math.min(80, Number(estimatedHours) || 4));

    const newTask: ErpTaskItem = {
      id: `task-${Date.now()}`,
      code: `${prefix}-${nextNumber}`,
      title: cleanTitle,
      description: cleanDesc || 'Entregable operativo asignado dentro del sprint.',
      areaId,
      projectId: projectId || undefined,
      assignedToId,
      assignedById: defaultCurrentMemberId,
      status: 'PENDIENTE',
      priority,
      dueDate: sanitizeText(dueDate, 20) || '2026-11-25',
      createdAt: '2026-11-15',
      updatedAt: '2026-11-15',
      estimatedHours: parsedHours,
      loggedHours: 0,
      isVerifiedContribution: false,
      tags: cleanTags.length > 0 ? cleanTags : ['Entregable'],
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle('');
    setDescription('');
    setCreateModalOpen(false);
    setFeedbackBanner(
      `Actividad ${newTask.code} asignada correctamente a ${
        getMemberById(assignedToId)?.name ?? 'voluntario'
      }.`
    );
  };

  const handleOpenEvidence = (task: ErpTaskItem) => {
    setFormError(null);
    setEvidenceTask(task);
    setEvUrl(task.evidenceUrl ?? '');
    setEvNote(task.evidenceNote ?? '');
    setEvHours(String(task.loggedHours || task.estimatedHours || 4));
  };

  const handleEvidenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceTask) return;
    setFormError(null);

    const noteCheck = validateSafeInput(evNote, 600);
    if (!noteCheck.safe) {
      setFormError(
        noteCheck.reason ?? 'El comentario contiene patrones bloqueados por @repo/security.'
      );
      return;
    }

    const trimmedUrl = sanitizeText(evUrl, 300);
    if (!trimmedUrl || !isSafeEgressUrl(trimmedUrl)) {
      setFormError(
        'Ingresa un enlace HTTPS válido y seguro (GitHub, Canva, Google Drive, Figma) para verificar la entrega.'
      );
      return;
    }

    const parsedHours = Math.max(0.5, Math.min(80, Number(evHours) || 2));
    const cleanNote = sanitizeText(evNote, 600);

    setTasks((prev) =>
      prev.map((t) =>
        t.id === evidenceTask.id
          ? {
              ...t,
              status: 'EN_REVISION',
              evidenceUrl: trimmedUrl,
              evidenceNote: cleanNote,
              loggedHours: parsedHours,
              updatedAt: '2026-11-15',
            }
          : t
      )
    );

    setFeedbackBanner(
      `Evidencia enviada en ${evidenceTask.code}. Estado actualizado a EN REVISIÓN.`
    );
    setEvidenceTask(null);
  };

  const handleOpenReview = (task: ErpTaskItem) => {
    setFormError(null);
    setReviewTask(task);
    setDirectorFeedback(
      task.directorFeedback ??
        'Entregable revisado y validado conforme a los estándares del área.'
    );
  };

  const handleReviewDecision = (decision: 'APROBAR' | 'OBSERVAR') => {
    if (!reviewTask || !isDirectorOrCore) return;
    setFormError(null);

    const feedbackCheck = validateSafeInput(directorFeedback, 500);
    if (!feedbackCheck.safe) {
      setFormError(
        feedbackCheck.reason ?? 'El feedback contiene patrones bloqueados por @repo/security.'
      );
      return;
    }

    const cleanFeedback = sanitizeText(directorFeedback, 500);
    const isApproved = decision === 'APROBAR';
    const wasAlreadyVerified = reviewTask.isVerifiedContribution;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === reviewTask.id
          ? {
              ...t,
              status: isApproved ? 'COMPLETADA' : 'EN_PROGRESO',
              directorFeedback:
                cleanFeedback ||
                (isApproved
                  ? 'Aprobado y verificado por dirección.'
                  : 'Observado: revisar comentarios de dirección.'),
              verifiedAt: isApproved ? '2026-11-15' : undefined,
              verifiedById: isApproved ? defaultCurrentMemberId : undefined,
              isVerifiedContribution: isApproved ? true : t.isVerifiedContribution,
              updatedAt: '2026-11-15',
            }
          : t
      )
    );

    if (isApproved && !wasAlreadyVerified) {
      const hoursToCredit =
        reviewTask.loggedHours > 0
          ? reviewTask.loggedHours
          : reviewTask.estimatedHours;
      setMembers((prev) =>
        prev.map((m) =>
          m.id === reviewTask.assignedToId
            ? {
                ...m,
                verifiedContributions: m.verifiedContributions + 1,
                extracurricularHours: Number(
                  (m.extracurricularHours + hoursToCredit).toFixed(1)
                ),
              }
            : m
        )
      );
    }

    setFeedbackBanner(
      isApproved
        ? `Entregable ${reviewTask.code} aprobado: +1 aporte verificable y +${
            reviewTask.loggedHours || reviewTask.estimatedHours
          }h acreditadas al voluntario.`
        : `Entregable ${reviewTask.code} observado y devuelto a EN PROGRESO con feedback.`
    );
    setReviewTask(null);
  };

  const columns: DataTableColumn<ErpTaskItem>[] = [
    {
      key: 'code',
      header: 'Código',
      render: (row) => (
        <div className="space-y-1">
          <Badge variant="primary">{row.code}</Badge>
          <div>
            <Badge variant={PRIORITY_BADGE_MAP[row.priority]}>{row.priority}</Badge>
          </div>
        </div>
      ),
    },
    {
      key: 'title',
      header: 'Actividad y Evidencia',
      render: (row) => (
        <div className="space-y-1 max-w-md">
          <p className="font-semibold text-foreground">{row.title}</p>
          <p className="text-xs text-muted-foreground">{row.description}</p>
          {row.evidenceUrl && (
            <a
              href={sanitizeUrl(row.evidenceUrl)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <Icon name="ExternalLink" className="h-3.5 w-3.5" />
              Ver entregable verificable
            </a>
          )}
        </div>
      ),
    },
    {
      key: 'area',
      header: 'Área / Squad',
      render: (row) => {
        const area = getAreaById(row.areaId);
        return (
          <Badge variant="outline">
            {area ? `${area.code} · ${area.shortName}` : row.areaId}
          </Badge>
        );
      },
    },
    {
      key: 'assignee',
      header: 'Voluntario',
      render: (row) => {
        const assignee = getMemberById(row.assignedToId);
        const assigner = getMemberById(row.assignedById);
        return (
          <div className="space-y-0.5 text-xs">
            <p className="font-semibold text-foreground">
              {assignee?.name ?? row.assignedToId}
            </p>
            <p className="text-muted-foreground">
              Asignado por: {assigner?.name ?? row.assignedById}
            </p>
          </div>
        );
      },
    },
    {
      key: 'hours',
      header: 'Horas',
      render: (row) => (
        <span className="text-xs font-medium text-foreground">
          {row.loggedHours} / {row.estimatedHours} h
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => (
        <div className="space-y-1">
          <Badge variant={STATUS_BADGE_MAP[row.status]}>
            {row.status.replace('_', ' ')}
          </Badge>
          {row.isVerifiedContribution && (
            <div>
              <Badge variant="success">+1 Aporte Verificado</Badge>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {row.status !== 'COMPLETADA' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleOpenEvidence(row)}
            >
              {row.status === 'EN_REVISION' ? 'Editar entrega' : 'Entregar'}
            </Button>
          )}
          {row.status === 'EN_REVISION' && isDirectorOrCore && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => handleOpenReview(row)}
            >
              Validar
            </Button>
          )}
          {isDirectorOrCore && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => handleDeleteTask(row.id)}
            >
              Eliminar
            </Button>
          )}
        </div>
      ),
    },
  ];

  const availableMembersForCreate = React.useMemo(
    () => members.filter((m) => m.areaId === areaId || m.areaId === 'CORE'),
    [members, areaId]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tareas y Entregas"
        icon="CheckCircle2"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={viewMode === 'KANBAN' ? 'primary' : 'outline'}
              onClick={() => setViewMode('KANBAN')}
            >
              <Icon name="Layers" className="mr-1.5 h-4 w-4" />
              Kanban
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'LISTA' ? 'primary' : 'outline'}
              onClick={() => setViewMode('LISTA')}
            >
              <Icon name="FileCheck" className="mr-1.5 h-4 w-4" />
              Lista
            </Button>
            {isDirectorOrCore && (
              <Button size="sm" variant="primary" onClick={handleOpenCreate}>
                <Icon name="Plus" className="mr-1.5 h-4 w-4" />
                Asignar Actividad
              </Button>
            )}
          </div>
        }
      />

      {securityError && (
        <Alert
          variant="danger"
          title="Alerta de validación"
          description={securityError}
        />
      )}

      {feedbackBanner && (
        <Alert
          variant="success"
          title="Operación registrada"
          description={feedbackBanner}
          action={
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setFeedbackBanner(null)}
            >
              Cerrar
            </Button>
          }
        />
      )}

      <Card>
        <CardContent className="pt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Select
              label="Área o Squad"
              value={filterAreaId}
              onChange={(e) => setFilterAreaId(e.target.value)}
              options={[
                { value: 'TODAS', label: 'Todas las áreas y squads' },
                ...ERP_AREAS.map((a) => ({
                  value: a.id,
                  label: `${a.code} · ${a.shortName}`,
                })),
              ]}
            />
            <Select
              label="Responsable"
              value={filterMemberId}
              onChange={(e) => setFilterMemberId(e.target.value)}
              options={[
                { value: 'TODOS', label: 'Todos los miembros' },
                ...members
                  .filter(
                    (m) => filterAreaId === 'TODAS' || m.areaId === filterAreaId
                  )
                  .map((m) => ({
                    value: m.id,
                    label: m.name,
                  })),
              ]}
            />
            <Input
              label="Buscar actividad"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Ej. PROY-101, Canva, AWS, Chatbot..."
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-subtle pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant={
                  filterMemberId === defaultCurrentMemberId ? 'primary' : 'outline'
                }
                onClick={() => {
                  setFilterAreaId('TODAS');
                  setFilterMemberId(defaultCurrentMemberId);
                }}
              >
                Mis actividades
              </Button>
              <Button
                size="sm"
                variant={
                  filterAreaId === 'TODAS' &&
                  filterMemberId === 'TODOS' &&
                  !searchQuery
                    ? 'secondary'
                    : 'ghost'
                }
                onClick={() => {
                  setFilterAreaId('TODAS');
                  setFilterMemberId('TODOS');
                  setSearchQuery('');
                }}
              >
                Ver todas ({tasks.length})
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="warning">{totalReview} en revisión</Badge>
              <Badge variant="success">{totalVerified} aportes verificados</Badge>
              <Badge variant="info">{totalLoggedHours} h acreditadas</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {viewMode === 'KANBAN' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4 items-start">
          {STATUS_COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) =>
              col.status === 'EN_PROGRESO'
                ? t.status === 'EN_PROGRESO' || t.status === 'BLOQUEADA'
                : t.status === col.status
            );
            return (
              <Card key={col.status} className="flex flex-col">
                <CardHeader className="pb-3 border-b border-subtle">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm font-bold tracking-tight">
                      {col.label}
                    </CardTitle>
                    <Badge variant={col.badgeVariant}>{colTasks.length}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3.5">
                  {colTasks.length === 0 ? (
                    <p className="py-8 text-center text-xs text-muted-foreground">
                      Sin actividades
                    </p>
                  ) : (
                    colTasks.map((task) => {
                      const assignee = getMemberById(task.assignedToId);
                      const cleanAssigneeName = (
                        assignee?.name ?? task.assignedToId
                      ).replace(/\s*\([^)]*\)\s*/g, '');
                      return (
                        <div
                          key={task.id}
                          className="rounded-md border border-subtle bg-surface-elevated p-4 space-y-3 shadow-sm transition-colors hover:border-strong"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1.5">
                              <Badge variant="primary">{task.code}</Badge>
                              {task.status === 'BLOQUEADA' && (
                                <Badge variant="danger">Bloqueada</Badge>
                              )}
                            </div>
                            <Badge variant={PRIORITY_BADGE_MAP[task.priority]}>
                              {task.priority}
                            </Badge>
                          </div>

                          <h4 className="text-sm font-semibold text-foreground leading-snug">
                            {task.title}
                          </h4>

                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="font-medium text-foreground truncate">
                              {cleanAssigneeName}
                            </span>
                            <span className="shrink-0">
                              {task.loggedHours}/{task.estimatedHours}h · {task.dueDate.slice(5)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-2.5">
                            {task.evidenceUrl ? (
                              <a
                                href={sanitizeUrl(task.evidenceUrl)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                              >
                                <Icon name="ExternalLink" className="h-3.5 w-3.5" />
                                Evidencia
                              </a>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                Sin entrega
                              </span>
                            )}

                            <div className="flex items-center gap-1.5">
                              {task.status === 'PENDIENTE' && (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() =>
                                    handleChangeStatus(task.id, 'EN_PROGRESO')
                                  }
                                >
                                  Iniciar
                                </Button>
                              )}
                              {task.status !== 'COMPLETADA' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleOpenEvidence(task)}
                                >
                                  {task.status === 'EN_REVISION'
                                    ? 'Editar'
                                    : 'Entregar'}
                                </Button>
                              )}
                              {task.status === 'EN_REVISION' && isDirectorOrCore && (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => handleOpenReview(task)}
                                >
                                  Validar
                                </Button>
                              )}
                              {task.status === 'COMPLETADA' &&
                                task.isVerifiedContribution && (
                                  <Badge variant="success">+1 Aporte</Badge>
                                )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredTasks}
          rowKey={(r) => r.id}
          emptyTitle="No se encontraron actividades"
          emptyDescription="Ajusta los filtros de área, voluntario o término de búsqueda."
        />
      )}

      {/* Modal: Asignar Nueva Actividad (Directores / Core) */}
      <ModalDialog
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Asignar Nueva Actividad a Voluntario / Miembro"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formError && (
            <Alert
              variant="danger"
              title="Validación de seguridad"
              description={formError}
            />
          )}

          <Input
            label="Título de la actividad o entregable"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Diseñar carrusel de anuncio de ponentes para Tech Round"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Área o Squad"
              value={areaId}
              onChange={(e) => {
                const nextArea = e.target.value;
                setAreaId(nextArea);
                const firstVol = members.find((m) => m.areaId === nextArea);
                setAssignedToId(firstVol?.id ?? '');
              }}
              options={ERP_AREAS.map((a) => ({
                value: a.id,
                label: `${a.code} · ${a.shortName}`,
              }))}
            />

            <Select
              label="Responsable asignado"
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              options={availableMembersForCreate.map((m) => ({
                value: m.id,
                label: `${m.name} (${m.roleTitle})`,
              }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Prioridad"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              options={[
                { value: 'URGENTE', label: 'URGENTE' },
                { value: 'ALTA', label: 'ALTA' },
                { value: 'MEDIA', label: 'MEDIA' },
                { value: 'BAJA', label: 'BAJA' },
              ]}
            />

            <Input
              label="Fecha límite"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <Input
              label="Horas estimadas"
              type="number"
              min={1}
              max={60}
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(e.target.value)}
            />
          </div>

          <Select
            label="Iniciativa / Proyecto vinculado (Opcional)"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            options={[
              { value: '', label: 'Actividad interna del área (Sin proyecto)' },
              ...ERP_PROJECTS.map((p) => ({
                value: p.id,
                label: p.title,
              })),
            ]}
          />

          <Textarea
            label="Descripción y criterios de aceptación"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detalla qué debe entregar el voluntario y cómo se verificará..."
          />

          <Input
            label="Etiquetas (separadas por coma)"
            value={tagsStr}
            onChange={(e) => setTagsStr(e.target.value)}
            placeholder="Canva, GitHub, Sprint 2"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Crear y Asignar Actividad
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Entregar Evidencia Verificable (Voluntario / Miembro) */}
      <ModalDialog
        isOpen={Boolean(evidenceTask)}
        onClose={() => setEvidenceTask(null)}
        title={
          evidenceTask
            ? `Entregar Evidencia Verificable · ${evidenceTask.code}`
            : 'Entregar Evidencia'
        }
      >
        {evidenceTask && (
          <form onSubmit={handleEvidenceSubmit} className="space-y-4">
            <p className="text-xs text-muted-foreground">
              {evidenceTask.title}
            </p>

            {formError && (
              <Alert
                variant="danger"
                title="Validación de seguridad"
                description={formError}
              />
            )}

            <Input
              label="URL del entregable (GitHub PR, Canva, Google Drive, Figma)"
              type="url"
              required
              value={evUrl}
              onChange={(e) => setEvUrl(e.target.value)}
              placeholder="https://github.com/dsc-uni/..."
              helperText="Debe ser una URL HTTPS válida para auditoría del Director."
            />

            <Input
              label="Horas invertidas en esta entrega"
              type="number"
              step="0.5"
              min={0.5}
              max={60}
              required
              value={evHours}
              onChange={(e) => setEvHours(e.target.value)}
            />

            <Textarea
              label="Notas de entrega y resumen de lo realizado"
              rows={3}
              required
              value={evNote}
              onChange={(e) => setEvNote(e.target.value)}
              placeholder="Describe brevemente el resultado o adjunta instrucciones de revisión..."
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEvidenceTask(null)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="primary">
                Enviar a Revisión del Director
              </Button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* Modal: Revisión y Validación del Director */}
      <ModalDialog
        isOpen={Boolean(reviewTask)}
        onClose={() => setReviewTask(null)}
        title={
          reviewTask
            ? `Validación del Director · ${reviewTask.code}`
            : 'Validación del Director'
        }
      >
        {reviewTask && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Al aprobar esta entrega, el sistema acreditará automáticamente{' '}
              <strong className="text-foreground">+1 aporte verificable</strong> y{' '}
              <strong className="text-foreground">
                +{reviewTask.loggedHours || reviewTask.estimatedHours} horas
              </strong>{' '}
              al récord de certificación del voluntario.
            </p>

            {formError && (
              <Alert
                variant="danger"
                title="Validación de seguridad"
                description={formError}
              />
            )}

            <div className="rounded-md border border-subtle bg-surface-elevated p-4 space-y-2 text-xs">
              <p className="font-semibold text-foreground">{reviewTask.title}</p>
              <p className="text-muted-foreground">
                Nota del voluntario: {reviewTask.evidenceNote ?? 'Sin nota'}
              </p>
              {reviewTask.evidenceUrl && (
                <a
                  href={sanitizeUrl(reviewTask.evidenceUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  <Icon name="ExternalLink" className="h-3.5 w-3.5" />
                  Abrir enlace de evidencia ({reviewTask.evidenceUrl})
                </a>
              )}
            </div>

            <Textarea
              label="Feedback del Director / Subdirector"
              rows={3}
              value={directorFeedback}
              onChange={(e) => setDirectorFeedback(e.target.value)}
            />

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleReviewDecision('OBSERVAR')}
              >
                Solicitar Correcciones
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => handleReviewDecision('APROBAR')}
              >
                Aprobar y Acreditar Aporte
              </Button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
