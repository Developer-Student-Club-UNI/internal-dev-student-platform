'use client';

import * as React from 'react';
import { useAuth } from '@repo/auth';
import { sanitizeText, validateSafeInput } from '@repo/security';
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

export type OKRApprovalStage =
  | '1_BORRADOR'
  | '2_REVISION_PADRINO'
  | '3_PRESENTACION_JD'
  | '4_APROBADO_CORE'
  | '5_REVISION_AVANCE';

export interface OkrAreaInfo {
  id: string;
  code: string;
  shortName: string;
  directorName: string;
  padrinoNames: string[];
}

export interface KeyResultItem {
  id: string;
  title: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  dueDate: string;
}

export interface AreaOkrItem {
  id: string;
  areaId: string;
  cycle: string;
  objective: string;
  keyResults: KeyResultItem[];
  initiativesLead: string[];
  initiativesSupport: string[];
  capacityVolunteers: number;
  capacityHoursPerWeek: number;
  dependencies: string;
  coreNeeds: string;
  approvalStage: OKRApprovalStage;
  padrinoNotes?: string;
  updatedAt: string;
}

export const STAGE_METADATA: Record<
  OKRApprovalStage,
  { step: number; label: string; who: string; badgeVariant: BadgeVariant }
> = {
  '1_BORRADOR': {
    step: 1,
    label: 'Borrador',
    who: 'Director',
    badgeVariant: 'outline',
  },
  '2_REVISION_PADRINO': {
    step: 2,
    label: 'En Revisión',
    who: 'Director y Padrino',
    badgeVariant: 'info',
  },
  '3_PRESENTACION_JD': {
    step: 3,
    label: 'En Directiva',
    who: 'Director',
    badgeVariant: 'warning',
  },
  '4_APROBADO_CORE': {
    step: 4,
    label: 'Aprobado',
    who: 'Core Team',
    badgeVariant: 'success',
  },
  '5_REVISION_AVANCE': {
    step: 5,
    label: 'En Seguimiento',
    who: 'Core y Directores',
    badgeVariant: 'primary',
  },
};

export const OKR_AREAS: OkrAreaInfo[] = [
  {
    id: 'area-mkt',
    code: 'MKT',
    shortName: 'Marketing y Diseño',
    directorName: 'Amir',
    padrinoNames: ['Johanna', 'Eduardo'],
  },
  {
    id: 'area-proy',
    code: 'PROY',
    shortName: 'Proyectos Estudiantiles',
    directorName: 'Gerson',
    padrinoNames: ['Eduardo'],
  },
  {
    id: 'area-cap',
    code: 'CAP',
    shortName: 'Capacitación y Empleabilidad',
    directorName: 'Eduardo',
    padrinoNames: ['Eduardo'],
  },
  {
    id: 'area-atid',
    code: 'ATID',
    shortName: 'Competencias e Innovación',
    directorName: 'Fernando',
    padrinoNames: ['Johanna', 'Lindher'],
  },
  {
    id: 'area-rrpp',
    code: 'RRPP',
    shortName: 'Relaciones Públicas',
    directorName: 'Elena',
    padrinoNames: ['Alexandra'],
  },
  {
    id: 'area-pyg',
    code: 'PYG',
    shortName: 'People and Growth',
    directorName: 'Bruno',
    padrinoNames: ['Alexandra'],
  },
  {
    id: 'area-av',
    code: 'AV',
    shortName: 'Audiovisual y Redes',
    directorName: 'María',
    padrinoNames: ['Lindher'],
  },
  {
    id: 'squad-aws',
    code: 'AWS',
    shortName: 'Squad AWS SBG',
    directorName: 'César',
    padrinoNames: ['José Guerra'],
  },
];

export const INITIAL_OKRS: AreaOkrItem[] = [
  {
    id: 'okr-mkt',
    areaId: 'area-mkt',
    cycle: '2026-II',
    objective: 'Que la difusión de la comunidad DSC UNI sea predecible, viral y escalable.',
    keyResults: [
      {
        id: 'kr-mkt-1',
        title: 'Plantillas listas en Canva para las piezas más pedidas',
        currentValue: 12,
        targetValue: 15,
        unit: 'plantillas',
        dueDate: '2026-11-20',
      },
      {
        id: 'kr-mkt-2',
        title: 'Porcentaje de pedidos de otras áreas entregados dentro del plazo',
        currentValue: 88,
        targetValue: 95,
        unit: '%',
        dueDate: '2026-12-10',
      },
      {
        id: 'kr-mkt-3',
        title: 'Incremento de vistas en YouTube y reacciones en Instagram/Facebook',
        currentValue: 62,
        targetValue: 75,
        unit: '%',
        dueDate: '2026-12-15',
      },
      {
        id: 'kr-mkt-4',
        title: 'Uso de tendencias virales en los flyers fabricados',
        currentValue: 50,
        targetValue: 50,
        unit: '%',
        dueDate: '2026-11-30',
      },
    ],
    initiativesLead: [
      'Campaña de captación de miembros de Marketing y diseño',
      'Gestión de la marca de Polos y Merchandising oficial DSC UNI',
    ],
    initiativesSupport: ['Bootcamp Data Sprint', 'Hackathon CISxDSC', 'Demo Day Proyectos'],
    capacityVolunteers: 8,
    capacityHoursPerWeek: 48,
    dependencies: 'Pedidos de las demás áreas con mínimo 7 días de anticipación por el canal único.',
    coreNeeds:
      'Prioridad clara del Core (Johanna/Eduardo) cuando dos iniciativas pidan difusión urgente al mismo tiempo.',
    approvalStage: '4_APROBADO_CORE',
    padrinoNotes: 'Aprobado por Johanna y Eduardo. Mantener la regla estricta de 7 días de anticipación.',
    updatedAt: '2026-11-04',
  },
  {
    id: 'okr-proy',
    areaId: 'area-proy',
    cycle: '2026-II',
    objective:
      'Que los proyectos estudiantiles acompañados lleguen a un resultado demostrable y desplegado en producción.',
    keyResults: [
      {
        id: 'kr-proy-1',
        title: 'Proyectos completados y entregados con >=85% de entregables en fecha',
        currentValue: 2,
        targetValue: 3,
        unit: 'proyectos',
        dueDate: '2026-12-10',
      },
      {
        id: 'kr-proy-2',
        title: 'Participación activa continua (>=3 aportes verificables cada 4 semanas)',
        currentValue: 68,
        targetValue: 50,
        unit: '%',
        dueDate: '2026-12-10',
      },
      {
        id: 'kr-proy-3',
        title: 'Voluntarios que adquieren al menos 2 habilidades técnicas nuevas verificadas',
        currentValue: 75,
        targetValue: 80,
        unit: '%',
        dueDate: '2026-12-15',
      },
      {
        id: 'kr-proy-4',
        title: 'Voluntarios certificados según su rol (PM o Desarrollador) con horas extracurriculares',
        currentValue: 45,
        targetValue: 50,
        unit: '%',
        dueDate: '2026-12-18',
      },
    ],
    initiativesLead: [
      'TrikaWeb & Generador de Horarios FIEE',
      'DEMO DAY de Proyectos DSC UNI',
      'Línea piloto de Proyectos de Investigación',
    ],
    initiativesSupport: ['Hackathon CISxDSC', 'Tech Round por proyecto'],
    capacityVolunteers: 14,
    capacityHoursPerWeek: 84,
    dependencies:
      'Capacitación para formación técnica previa; P&G para certificados con horas; Marketing para convocatoria del Demo Day.',
    coreNeeds: 'Presupuesto de créditos Cloud para despliegue de los 3 proyectos principales.',
    approvalStage: '5_REVISION_AVANCE',
    padrinoNotes: 'Excelente tracción en TrikaWeb y Chatbot IA. Listos para el Demo Day.',
    updatedAt: '2026-11-05',
  },
  {
    id: 'okr-cap',
    areaId: 'area-cap',
    cycle: '2026-II',
    objective:
      'Ofrecer una ruta de formación práctica por ciclo que lleve a los participantes a su primera oportunidad laboral o técnica.',
    keyResults: [
      {
        id: 'kr-cap-1',
        title: 'Tasa de finalización de los bootcamps y rutas de aprendizaje',
        currentValue: 68,
        targetValue: 75,
        unit: '%',
        dueDate: '2026-12-05',
      },
      {
        id: 'kr-cap-2',
        title: 'Miembros perfilados con el cuestionario del Playbook y con seguimiento',
        currentValue: 38,
        targetValue: 45,
        unit: 'miembros',
        dueDate: '2026-11-30',
      },
      {
        id: 'kr-cap-3',
        title: 'Empresas aliadas conectadas con oportunidades de empleabilidad',
        currentValue: 4,
        targetValue: 6,
        unit: 'empresas',
        dueDate: '2026-12-12',
      },
    ],
    initiativesLead: [
      'Bootcamp Data Sprint & Tech Round',
      'Talleres de CV y entrevistas laborales',
      'Bolsa única de mentores para áreas',
    ],
    initiativesSupport: ['Proyectos Estudiantiles (capacitaciones a pedido)', 'Squads Cloud'],
    capacityVolunteers: 10,
    capacityHoursPerWeek: 60,
    dependencies: 'Relaciones Públicas para speakers de industria y P&G para reserva de laboratorios.',
    coreNeeds: 'Validación del sistema único de bolsa de speakers y mentores.',
    approvalStage: '4_APROBADO_CORE',
    padrinoNotes: 'En buen camino. Priorizar el acompañamiento de mentores a Proyectos.',
    updatedAt: '2026-11-03',
  },
  {
    id: 'okr-atid',
    areaId: 'area-atid',
    cycle: '2026-II',
    objective: 'Consolidar una cultura ganadora de competencia técnica rápida en la comunidad DSC UNI.',
    keyResults: [
      {
        id: 'kr-atid-1',
        title: 'Equipos multidisciplinarios conformados y entrenados en el ciclo',
        currentValue: 4,
        targetValue: 6,
        unit: 'equipos',
        dueDate: '2026-11-30',
      },
      {
        id: 'kr-atid-2',
        title: 'Participaciones oficiales en hackathons y datathons externas',
        currentValue: 5,
        targetValue: 8,
        unit: 'participaciones',
        dueDate: '2026-12-10',
      },
      {
        id: 'kr-atid-3',
        title: 'Equipos de DSC UNI que llegan a etapas finales o podio',
        currentValue: 2,
        targetValue: 3,
        unit: 'finalistas',
        dueDate: '2026-12-15',
      },
    ],
    initiativesLead: ['Hackathon CISxDSC', 'Sesiones cortas para hacer concursables a los miembros'],
    initiativesSupport: ['Proyectos Estudiantiles (paso de proyectos a hackathons)'],
    capacityVolunteers: 7,
    capacityHoursPerWeek: 42,
    dependencies: 'Marketing para difusión de convocatorias y RRPP para jurados/premios.',
    coreNeeds: 'Definir nombre definitivo del área y viáticos básicos para finales presenciales.',
    approvalStage: '3_PRESENTACION_JD',
    padrinoNotes: 'Revisado con Johanna y Lindher. Listo para aprobación final tras cierre de bases CISxDSC.',
    updatedAt: '2026-11-04',
  },
  {
    id: 'okr-rrpp',
    areaId: 'area-rrpp',
    cycle: '2026-II',
    objective: 'Consolidar una cartera de aliados activos que alimente todas las iniciativas de DSC UNI.',
    keyResults: [
      {
        id: 'kr-rrpp-1',
        title: 'Porcentaje de alianzas activas con comunicación mensual',
        currentValue: 58,
        targetValue: 60,
        unit: '%',
        dueDate: '2026-12-05',
      },
      {
        id: 'kr-rrpp-2',
        title: 'Iniciativas coorganizadas con empresas o comunidades aliadas en el ciclo',
        currentValue: 2,
        targetValue: 2,
        unit: 'iniciativas',
        dueDate: '2026-11-30',
      },
      {
        id: 'kr-rrpp-3',
        title: 'Visitas técnicas corporativas ejecutadas en el ciclo',
        currentValue: 1,
        targetValue: 2,
        unit: 'visitas',
        dueDate: '2026-12-10',
      },
    ],
    initiativesLead: ['Podcast DSC UNI de oportunidades', 'Visitas técnicas a empresas tecnológicas'],
    initiativesSupport: ['Bootcamps Capacitación', 'Hackathon CISxDSC', 'Squads AWS/Google/Microsoft'],
    capacityVolunteers: 6,
    capacityHoursPerWeek: 36,
    dependencies: 'Marketing y Audiovisual para producción y difusión del Podcast.',
    coreNeeds: 'Cartas de presentación firmadas por Presidencia y Asesoría.',
    approvalStage: '4_APROBADO_CORE',
    padrinoNotes: 'Aprobado por Alexandra. Gran avance con la primera visita técnica confirmada.',
    updatedAt: '2026-11-04',
  },
  {
    id: 'okr-pyg',
    areaId: 'area-pyg',
    cycle: '2026-II',
    objective: 'Que los voluntarios de DSC UNI se queden, se sientan valorados y crezcan como líderes.',
    keyResults: [
      {
        id: 'kr-pyg-1',
        title: 'Porcentaje de voluntarios activos por área (mínimo 6 de cada 10)',
        currentValue: 64,
        targetValue: 60,
        unit: '%',
        dueDate: '2026-12-10',
      },
      {
        id: 'kr-pyg-2',
        title: 'Puntuación promedio de satisfacción bimensual con su área (sobre 5.0)',
        currentValue: 4.6,
        targetValue: 3.5,
        unit: 'pts',
        dueDate: '2026-11-30',
      },
      {
        id: 'kr-pyg-3',
        title: 'Voluntarios identificados y potenciados por área para asumir rol de liderazgo',
        currentValue: 6,
        targetValue: 7,
        unit: 'futuros líderes',
        dueDate: '2026-12-15',
      },
    ],
    initiativesLead: [
      'Voluntario del Mes y Mural de Reconocimiento',
      'Logística DevFest 21/11 y Demo Day',
      'Certificados oficiales con horas extracurriculares',
    ],
    initiativesSupport: ['Todas las áreas (espacios, aulas, reclutamiento y certificados)'],
    capacityVolunteers: 7,
    capacityHoursPerWeek: 40,
    dependencies: 'Marketing para el mural de reconocimiento mensual y Directores para validación de horas.',
    coreNeeds: 'Firma oportuna de certificados de voluntariado.',
    approvalStage: '4_APROBADO_CORE',
    padrinoNotes: 'Aprobado por Alexandra. El indicador de satisfacción supera ampliamente la meta base.',
    updatedAt: '2026-11-05',
  },
];

export function getProgressWidthClass(pct: number): string {
  if (pct <= 5) return 'w-0';
  if (pct <= 28) return 'w-1/4';
  if (pct <= 42) return 'w-1/3';
  if (pct <= 58) return 'w-1/2';
  if (pct <= 72) return 'w-2/3';
  if (pct <= 92) return 'w-3/4';
  return 'w-full';
}

export function calculateOkrAverageProgress(okr: AreaOkrItem): number {
  if (okr.keyResults.length === 0) return 0;
  const sum = okr.keyResults.reduce((acc, kr) => {
    const ratio = kr.targetValue > 0 ? (kr.currentValue / kr.targetValue) * 100 : 0;
    return acc + Math.min(100, ratio);
  }, 0);
  return Math.round(sum / okr.keyResults.length);
}

export function OkrsView() {
  const { user } = useAuth();
  const currentRole = user.role;
  const isCore = currentRole === 'admin';
  const canEditOkr = currentRole === 'admin' || currentRole === 'board';

  const [okrs, setOkrs] = React.useState<AreaOkrItem[]>(INITIAL_OKRS);
  const [viewMode, setViewMode] = React.useState<'FICHAS' | 'TABLA'>('FICHAS');
  const [selectedAreaId, setSelectedAreaId] = React.useState<string>('TODAS');
  const [selectedStage, setSelectedStage] = React.useState<string>('TODAS');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [securityError, setSecurityError] = React.useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = React.useState<string | null>(null);

  // Modales operativos
  const [createModalOpen, setCreateModalOpen] = React.useState(false);
  const [editingOkr, setEditingOkr] = React.useState<AreaOkrItem | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Estado formulario nueva ficha OKR / KR
  const [newAreaId, setNewAreaId] = React.useState('area-av');
  const [newCycle, setNewCycle] = React.useState('2026-II');
  const [newObjective, setNewObjective] = React.useState('');
  const [newKr1Title, setNewKr1Title] = React.useState('');
  const [newKr1Target, setNewKr1Target] = React.useState('10');
  const [newKr1Unit, setNewKr1Unit] = React.useState('entregables');
  const [newKr2Title, setNewKr2Title] = React.useState('');
  const [newKr2Target, setNewKr2Target] = React.useState('80');
  const [newKr2Unit, setNewKr2Unit] = React.useState('%');
  const [newLeadStr, setNewLeadStr] = React.useState('');
  const [newSupportStr, setNewSupportStr] = React.useState('');
  const [newCapVols, setNewCapVols] = React.useState('8');
  const [newCapHours, setNewCapHours] = React.useState('40');
  const [newDependencies, setNewDependencies] = React.useState('');
  const [newCoreNeeds, setNewCoreNeeds] = React.useState('');

  // Estado modal editar Padrino Notes & Core Needs
  const [editCoreNeeds, setEditCoreNeeds] = React.useState('');
  const [editDependencies, setEditDependencies] = React.useState('');
  const [editPadrinoNotes, setEditPadrinoNotes] = React.useState('');
  const [editStage, setEditStage] = React.useState<OKRApprovalStage>('2_REVISION_PADRINO');

  const getAreaById = React.useCallback(
    (id: string) => OKR_AREAS.find((a) => a.id === id),
    []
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

  const handleUpdateKrProgress = (
    okrId: string,
    krId: string,
    nextValue: number
  ) => {
    if (!canEditOkr) return;
    const bounded = Math.max(0, Number(nextValue.toFixed(1)));
    setOkrs((prev) =>
      prev.map((o) => {
        if (o.id !== okrId) return o;
        return {
          ...o,
          updatedAt: '2026-11-15',
          keyResults: o.keyResults.map((kr) =>
            kr.id === krId ? { ...kr, currentValue: bounded } : kr
          ),
        };
      })
    );
  };

  const handleUpdateStage = (okrId: string, nextStage: OKRApprovalStage) => {
    if (!isCore) return;
    setOkrs((prev) =>
      prev.map((o) =>
        o.id === okrId
          ? { ...o, approvalStage: nextStage, updatedAt: '2026-11-15' }
          : o
      )
    );
    const meta = STAGE_METADATA[nextStage];
    setFeedbackBanner(`Etapa OKR actualizada a "${meta.label}".`);
  };

  const handleOpenEditNotes = (okr: AreaOkrItem) => {
    setFormError(null);
    setEditingOkr(okr);
    setEditCoreNeeds(okr.coreNeeds);
    setEditDependencies(okr.dependencies);
    setEditPadrinoNotes(okr.padrinoNotes ?? '');
    setEditStage(okr.approvalStage);
  };

  const handleSaveNotes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOkr || !canEditOkr) return;
    setFormError(null);

    for (const val of [editCoreNeeds, editDependencies, editPadrinoNotes]) {
      const check = validateSafeInput(val, 600);
      if (!check.safe) {
        setFormError(
          check.reason ?? 'Entrada rechazada por el firewall @repo/security.'
        );
        return;
      }
    }

    const cleanNeeds = sanitizeText(editCoreNeeds, 600);
    const cleanDeps = sanitizeText(editDependencies, 600);
    const cleanNotes = sanitizeText(editPadrinoNotes, 600);

    setOkrs((prev) =>
      prev.map((o) =>
        o.id === editingOkr.id
          ? {
              ...o,
              coreNeeds: cleanNeeds || o.coreNeeds,
              dependencies: cleanDeps || o.dependencies,
              padrinoNotes: cleanNotes || undefined,
              approvalStage: isCore ? editStage : o.approvalStage,
              updatedAt: '2026-11-15',
            }
          : o
      )
    );

    const area = getAreaById(editingOkr.areaId);
    setFeedbackBanner(
      `Ficha OKR de ${area?.code ?? editingOkr.areaId} actualizada con notas de Padrino y necesidades Core.`
    );
    setEditingOkr(null);
  };

  const handleCreateOkrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditOkr) return;
    setFormError(null);

    for (const val of [
      newCycle,
      newObjective,
      newKr1Title,
      newKr1Unit,
      newKr2Title,
      newKr2Unit,
      newLeadStr,
      newSupportStr,
      newDependencies,
      newCoreNeeds,
    ]) {
      const check = validateSafeInput(val, 600);
      if (!check.safe) {
        setFormError(
          check.reason ?? 'Entrada rechazada por el firewall @repo/security.'
        );
        return;
      }
    }

    const cleanObjective = sanitizeText(newObjective, 240);
    const cleanKr1Title = sanitizeText(newKr1Title, 180);
    const cleanKr2Title = sanitizeText(newKr2Title, 180);

    if (!cleanObjective || !cleanKr1Title) {
      setFormError(
        'Debes ingresar el Objetivo del área y al menos el primer Resultado Clave (KR).'
      );
      return;
    }

    const krs: KeyResultItem[] = [
      {
        id: `kr-${Date.now()}-1`,
        title: cleanKr1Title,
        currentValue: 0,
        targetValue: Math.max(1, Number(newKr1Target) || 10),
        unit: sanitizeText(newKr1Unit, 30) || 'unidades',
        dueDate: '2026-12-10',
      },
    ];

    if (cleanKr2Title) {
      krs.push({
        id: `kr-${Date.now()}-2`,
        title: cleanKr2Title,
        currentValue: 0,
        targetValue: Math.max(1, Number(newKr2Target) || 80),
        unit: sanitizeText(newKr2Unit, 30) || '%',
        dueDate: '2026-12-15',
      });
    }

    const newItem: AreaOkrItem = {
      id: `okr-${Date.now()}`,
      areaId: newAreaId,
      cycle: sanitizeText(newCycle, 20) || '2026-II',
      objective: cleanObjective,
      keyResults: krs,
      initiativesLead: sanitizeText(newLeadStr, 300)
        .split(',')
        .map((s) => sanitizeText(s, 80))
        .filter(Boolean),
      initiativesSupport: sanitizeText(newSupportStr, 300)
        .split(',')
        .map((s) => sanitizeText(s, 80))
        .filter(Boolean),
      capacityVolunteers: Math.max(1, Number(newCapVols) || 6),
      capacityHoursPerWeek: Math.max(2, Number(newCapHours) || 30),
      dependencies:
        sanitizeText(newDependencies, 400) ||
        'Coordinación por el canal único de pedidos inter-área.',
      coreNeeds:
        sanitizeText(newCoreNeeds, 400) ||
        'Acompañamiento del Padrino Core en revisión de mitad de ciclo.',
      approvalStage: '1_BORRADOR',
      padrinoNotes: 'Ficha creada en etapa 1. Pendiente de revisión con Padrino.',
      updatedAt: '2026-11-15',
    };

    setOkrs((prev) => [newItem, ...prev]);
    setNewObjective('');
    setNewKr1Title('');
    setNewKr2Title('');
    setCreateModalOpen(false);
    const area = getAreaById(newAreaId);
    setFeedbackBanner(
      `Nueva ficha OKR registrada para ${area?.code ?? newAreaId} en etapa 1 (Borrador).`
    );
  };

  const filteredOkrs = React.useMemo(() => {
    return okrs.filter((okr) => {
      if (selectedAreaId !== 'TODAS' && okr.areaId !== selectedAreaId) return false;
      if (selectedStage !== 'TODAS' && okr.approvalStage !== selectedStage) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const area = getAreaById(okr.areaId);
        const matchesObjective = okr.objective.toLowerCase().includes(q);
        const matchesArea =
          area?.code.toLowerCase().includes(q) ||
          area?.shortName.toLowerCase().includes(q);
        const matchesKr = okr.keyResults.some((k) =>
          k.title.toLowerCase().includes(q)
        );
        if (!matchesObjective && !matchesArea && !matchesKr) return false;
      }
      return true;
    });
  }, [okrs, selectedAreaId, selectedStage, searchQuery, getAreaById]);

  const totalKeyResults = okrs.reduce((acc, o) => acc + o.keyResults.length, 0);
  const totalVolunteersCapacity = okrs.reduce(
    (acc, o) => acc + o.capacityVolunteers,
    0
  );
  const totalWeeklyHours = okrs.reduce(
    (acc, o) => acc + o.capacityHoursPerWeek,
    0
  );
  const approvedCount = okrs.filter(
    (o) =>
      o.approvalStage === '4_APROBADO_CORE' ||
      o.approvalStage === '5_REVISION_AVANCE'
  ).length;

  const tableColumns: DataTableColumn<AreaOkrItem>[] = [
    {
      key: 'area',
      header: 'Área / Ciclo',
      render: (row) => {
        const area = getAreaById(row.areaId);
        return (
          <div className="space-y-1">
            <Badge variant="primary">
              {area ? `${area.code} · ${area.shortName}` : row.areaId}
            </Badge>
            <p className="text-xs text-muted-foreground">
              Ciclo {row.cycle} · Dir: {area?.directorName ?? 'N/A'}
            </p>
          </div>
        );
      },
    },
    {
      key: 'objective',
      header: 'Objetivo e Iniciativas',
      render: (row) => (
        <div className="space-y-1 max-w-md">
          <p className="font-semibold text-foreground">{row.objective}</p>
          <p className="text-xs text-muted-foreground">
            Lidera: {row.initiativesLead.join(', ')}
          </p>
        </div>
      ),
    },
    {
      key: 'krs',
      header: 'Avance KRs',
      render: (row) => {
        const avg = calculateOkrAverageProgress(row);
        return (
          <div className="space-y-1">
            <Badge variant={avg >= 80 ? 'success' : avg >= 50 ? 'info' : 'warning'}>
              {avg}% promedio ({row.keyResults.length} KRs)
            </Badge>
          </div>
        );
      },
    },
    {
      key: 'capacity',
      header: 'Capacidad',
      render: (row) => (
        <span className="text-xs font-medium text-foreground">
          {row.capacityVolunteers} vol · {row.capacityHoursPerWeek} h/sem
        </span>
      ),
    },
    {
      key: 'stage',
      header: 'Etapa Playbook',
      render: (row) => {
        const meta = STAGE_METADATA[row.approvalStage];
        return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>;
      },
    },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'right',
      render: (row) =>
        canEditOkr ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleOpenEditNotes(row)}
          >
            Padrinazgo / Core
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Solo lectura</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="OKRs y KPIs por Área"
        icon="Compass"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={viewMode === 'FICHAS' ? 'primary' : 'outline'}
              onClick={() => setViewMode('FICHAS')}
            >
              <Icon name="Layers" className="mr-1.5 h-4 w-4" />
              Tarjetas KPI
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'TABLA' ? 'primary' : 'outline'}
              onClick={() => setViewMode('TABLA')}
            >
              <Icon name="FileCheck" className="mr-1.5 h-4 w-4" />
              Tabla Resumen
            </Button>
            {canEditOkr && (
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setFormError(null);
                  setCreateModalOpen(true);
                }}
              >
                <Icon name="Plus" className="mr-1.5 h-4 w-4" />
                Nuevo OKR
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
          title="Actualización de OKRs"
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

      {/* Barra de Filtros y Resumen Compacto */}
      <Card>
        <CardContent className="pt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Select
              label="Área o Squad"
              value={selectedAreaId}
              onChange={(e) => setSelectedAreaId(e.target.value)}
              options={[
                { value: 'TODAS', label: `Todas las áreas (${okrs.length})` },
                ...OKR_AREAS.map((a) => ({
                  value: a.id,
                  label: `${a.code} · ${a.shortName}`,
                })),
              ]}
            />
            <Select
              label="Estado"
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              options={[
                { value: 'TODAS', label: 'Todos los estados' },
                ...Object.entries(STAGE_METADATA).map(([k, v]) => ({
                  value: k,
                  label: v.label,
                })),
              ]}
            />
            <Input
              label="Buscar objetivo o indicador"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Ej. Canva, TrikaWeb, hackathons, empleabilidad..."
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-3 text-xs text-muted-foreground">
            <span>
              Haz clic en <strong className="text-foreground">- / +</strong> para actualizar el avance de cada KPI en tiempo real.
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">{approvedCount}/{okrs.length} aprobados</Badge>
              <Badge variant="info">{totalKeyResults} KPIs activos</Badge>
              <Badge variant="outline">{totalVolunteersCapacity} vol. · {totalWeeklyHours} h/sem</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {viewMode === 'FICHAS' ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 items-start">
          {filteredOkrs.map((okr) => {
            const area = getAreaById(okr.areaId);
            const stageInfo = STAGE_METADATA[okr.approvalStage];
            const avgProgress = calculateOkrAverageProgress(okr);

            return (
              <Card key={okr.id} className="flex flex-col justify-between">
                <CardHeader className="border-b border-subtle pb-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary">
                        {area ? `${area.code} · ${area.shortName}` : okr.areaId}
                      </Badge>
                      <Badge variant={stageInfo.badgeVariant}>
                        {stageInfo.label}
                      </Badge>
                    </div>
                    <Badge variant={avgProgress >= 80 ? 'success' : 'info'}>
                      {avgProgress}% avance
                    </Badge>
                  </div>
                  <CardTitle className="text-base leading-snug">
                    {okr.objective}
                  </CardTitle>
                </CardHeader>

                <CardContent className="pt-4 space-y-4">
                  {/* Lista limpia de KPIs / Key Results */}
                  <div className="space-y-3">
                    {okr.keyResults.map((kr) => {
                      const pct = Math.min(
                        100,
                        Math.round(
                          kr.targetValue > 0
                            ? (kr.currentValue / kr.targetValue) * 100
                            : 0
                        )
                      );
                      return (
                        <div
                          key={kr.id}
                          className="rounded-md border border-subtle bg-surface-elevated p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-medium text-foreground leading-snug">
                              {kr.title}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Badge variant={pct >= 80 ? 'success' : 'primary'}>
                                {kr.currentValue}/{kr.targetValue} {kr.unit} ({pct}%)
                              </Badge>
                              {canEditOkr && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-6 px-2 text-xs"
                                    onClick={() =>
                                      handleUpdateKrProgress(
                                        okr.id,
                                        kr.id,
                                        kr.currentValue - 1
                                      )
                                    }
                                  >
                                    -
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="primary"
                                    className="h-6 px-2 text-xs"
                                    onClick={() =>
                                      handleUpdateKrProgress(
                                        okr.id,
                                        kr.id,
                                        kr.currentValue + 1
                                      )
                                    }
                                  >
                                    +
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
                            <div
                              className={`h-full rounded-full bg-primary transition-all ${getProgressWidthClass(
                                pct
                              )}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pie compacto de la tarjeta */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-3 text-xs text-muted-foreground">
                    <span>
                      Dir: <strong className="text-foreground">{area?.directorName ?? 'N/A'}</strong> · Padrino: <strong className="text-primary">{area?.padrinoNames.join(', ') ?? 'Core'}</strong> · {okr.capacityVolunteers} vol. ({okr.capacityHoursPerWeek}h/sem)
                    </span>

                    <div className="flex items-center gap-2">
                      {isCore && (
                        <Select
                          aria-label="Cambiar etapa OKR"
                          value={okr.approvalStage}
                          onChange={(e) =>
                            handleUpdateStage(
                              okr.id,
                              e.target.value as OKRApprovalStage
                            )
                          }
                          options={Object.entries(STAGE_METADATA).map(
                            ([k, v]) => ({
                              value: k,
                              label: v.label,
                            })
                          )}
                        />
                      )}
                      {canEditOkr && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenEditNotes(okr)}
                        >
                          Detalle / Padrinazgo
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <DataTable
          columns={tableColumns}
          data={filteredOkrs}
          rowKey={(r) => r.id}
          emptyTitle="No se encontraron fichas OKR"
          emptyDescription="Ajusta los filtros de área, etapa o búsqueda."
        />
      )}

      {/* Modal: Registrar Nueva Ficha OKR por Área */}
      <ModalDialog
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Registrar Ficha OKR de Área / Squad (Sección 3 · Playbook DSC UNI)"
      >
        <form onSubmit={handleCreateOkrSubmit} className="space-y-4">
          {formError && (
            <Alert
              variant="danger"
              title="Validación de seguridad"
              description={formError}
            />
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Área o Squad"
              value={newAreaId}
              onChange={(e) => setNewAreaId(e.target.value)}
              options={OKR_AREAS.map((a) => ({
                value: a.id,
                label: `${a.code} · ${a.shortName}`,
              }))}
            />
            <Input
              label="Ciclo Académico"
              required
              value={newCycle}
              onChange={(e) => setNewCycle(e.target.value)}
              placeholder="2026-II"
            />
          </div>

          <Input
            label="Objetivo del Área en el Ciclo"
            required
            value={newObjective}
            onChange={(e) => setNewObjective(e.target.value)}
            placeholder="Ej. Posicionar las actividades del club mediante contenido audiovisual de alto impacto."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Resultado Clave 1 (KR 1)"
                required
                value={newKr1Title}
                onChange={(e) => setNewKr1Title(e.target.value)}
                placeholder="Ej. Reels publicados en menos de 48h tras cada taller"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Meta 1"
                type="number"
                min={1}
                value={newKr1Target}
                onChange={(e) => setNewKr1Target(e.target.value)}
              />
              <Input
                label="Unidad"
                value={newKr1Unit}
                onChange={(e) => setNewKr1Unit(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Resultado Clave 2 (KR 2 · Opcional)"
                value={newKr2Title}
                onChange={(e) => setNewKr2Title(e.target.value)}
                placeholder="Ej. Episodios del Podcast DSC UNI producidos"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Meta 2"
                type="number"
                min={1}
                value={newKr2Target}
                onChange={(e) => setNewKr2Target(e.target.value)}
              />
              <Input
                label="Unidad"
                value={newKr2Unit}
                onChange={(e) => setNewKr2Unit(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Iniciativas que lidera (separadas por coma)"
              value={newLeadStr}
              onChange={(e) => setNewLeadStr(e.target.value)}
              placeholder="Ej. Reels de cobertura, Podcast DSC UNI"
            />
            <Input
              label="Iniciativas que apoya (separadas por coma)"
              value={newSupportStr}
              onChange={(e) => setNewSupportStr(e.target.value)}
              placeholder="Ej. Hackathon CISxDSC, Demo Day"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Voluntarios disponibles"
              type="number"
              min={1}
              value={newCapVols}
              onChange={(e) => setNewCapVols(e.target.value)}
            />
            <Input
              label="Capacidad total (horas/semana)"
              type="number"
              min={2}
              value={newCapHours}
              onChange={(e) => setNewCapHours(e.target.value)}
            />
          </div>

          <Textarea
            label="Dependencias Inter-Área"
            rows={2}
            value={newDependencies}
            onChange={(e) => setNewDependencies(e.target.value)}
            placeholder="Ej. Pedidos de cobertura con al menos 7 días de anticipación."
          />

          <Textarea
            label="Qué necesita del Core Team / Padrino"
            rows={2}
            value={newCoreNeeds}
            onChange={(e) => setNewCoreNeeds(e.target.value)}
            placeholder="Ej. Priorización de cobertura en fechas con cruce de eventos."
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
              Guardar Ficha OKR (Etapa 1)
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Editar Notas de Padrino, Etapa y Necesidades del Core */}
      <ModalDialog
        isOpen={Boolean(editingOkr)}
        onClose={() => setEditingOkr(null)}
        title={
          editingOkr
            ? `Padrinazgo Core y Necesidades · ${
                getAreaById(editingOkr.areaId)?.code ?? editingOkr.areaId
              }`
            : 'Padrinazgo Core'
        }
      >
        {editingOkr && (
          <form onSubmit={handleSaveNotes} className="space-y-4">
            {formError && (
              <Alert
                variant="danger"
                title="Validación de seguridad"
                description={formError}
              />
            )}

            {isCore && (
              <Select
                label="Etapa Oficial de Aprobación (5 Pasos)"
                value={editStage}
                onChange={(e) =>
                  setEditStage(e.target.value as OKRApprovalStage)
                }
                options={Object.entries(STAGE_METADATA).map(([k, v]) => ({
                  value: k,
                  label: v.label,
                }))}
              />
            )}

            <Textarea
              label="Qué necesita del Core (Padrino)"
              rows={2}
              required
              value={editCoreNeeds}
              onChange={(e) => setEditCoreNeeds(e.target.value)}
            />

            <Textarea
              label="Dependencias Inter-Área"
              rows={2}
              required
              value={editDependencies}
              onChange={(e) => setEditDependencies(e.target.value)}
            />

            <Textarea
              label="Observación de Padrino Core"
              rows={3}
              value={editPadrinoNotes}
              onChange={(e) => setEditPadrinoNotes(e.target.value)}
              placeholder="Registra acuerdos de la reunión de revisión con el Padrino o feedback de Junta Directiva..."
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditingOkr(null)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="primary">
                Guardar Cambios
              </Button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
