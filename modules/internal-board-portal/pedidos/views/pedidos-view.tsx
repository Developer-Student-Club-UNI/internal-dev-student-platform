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
  StatCard,
  Textarea,
  type BadgeVariant,
  type DataTableColumn,
} from '@repo/ui';

export type InterAreaRequestType =
  | 'FLYER_DIFUSION'
  | 'COBERTURA_AV'
  | 'PONENTE_ALIANZA'
  | 'ESPACIO_LOGISTICA'
  | 'CERTIFICADOS_RRHH'
  | 'MENTORIA_CAPACITACION';

export type InterAreaRequestStatus =
  | 'SOLICITADO'
  | 'ACEPTADO'
  | 'EN_CURSO'
  | 'ENTREGADO'
  | 'OBSERVADO';

export type RequestPriority = 'URGENTE' | 'ALTA' | 'MEDIA' | 'BAJA';

export interface RequestAreaInfo {
  id: string;
  code: string;
  shortName: string;
  category: 'PROGRAMA' | 'TRANSVERSAL' | 'SQUAD';
}

export interface InterAreaRequestItem {
  id: string;
  title: string;
  description: string;
  fromAreaId: string;
  toAreaId: string;
  requesterName: string;
  type: InterAreaRequestType;
  status: InterAreaRequestStatus;
  priority: RequestPriority;
  createdAt: string;
  requiredDate: string;
  meetsAnticipationRule: boolean;
  deliverableUrl?: string;
  responseNote?: string;
}

export const REQUEST_TYPE_LABELS: Record<InterAreaRequestType, string> = {
  FLYER_DIFUSION: 'Flyer / Pieza Canva y Difusión (a Marketing)',
  COBERTURA_AV: 'Cobertura Fotográfica / Reel / Podcast (a Audiovisual)',
  PONENTE_ALIANZA: 'Contacto de Ponente / Sponsor / Visita Técnica (a RRPP)',
  ESPACIO_LOGISTICA: 'Separación de Aula / Auditorio / Logística (a P&G)',
  CERTIFICADOS_RRHH: 'Certificados y Horas Extracurriculares (a P&G)',
  MENTORIA_CAPACITACION: 'Mentor o Capacitación Específica (a Capacitación)',
};

export const DEFAULT_TARGET_AREA_BY_TYPE: Record<InterAreaRequestType, string> = {
  FLYER_DIFUSION: 'area-mkt',
  COBERTURA_AV: 'area-av',
  PONENTE_ALIANZA: 'area-rrpp',
  ESPACIO_LOGISTICA: 'area-pyg',
  CERTIFICADOS_RRHH: 'area-pyg',
  MENTORIA_CAPACITACION: 'area-cap',
};

export const REQUEST_STATUS_BADGE: Record<InterAreaRequestStatus, BadgeVariant> = {
  SOLICITADO: 'warning',
  ACEPTADO: 'info',
  EN_CURSO: 'primary',
  ENTREGADO: 'success',
  OBSERVADO: 'danger',
};

export const REQUEST_PRIORITY_BADGE: Record<RequestPriority, BadgeVariant> = {
  URGENTE: 'danger',
  ALTA: 'warning',
  MEDIA: 'info',
  BAJA: 'default',
};

export const REQUEST_AREAS: RequestAreaInfo[] = [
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

export function evaluateAnticipationRule(
  createdAtIso: string,
  requiredDateIso: string
): { meetsRule: boolean; diffDays: number } {
  const start = new Date(`${createdAtIso}T00:00:00`);
  const end = new Date(`${requiredDateIso}T00:00:00`);
  const diffDays = Math.ceil(
    (end.getTime() - start.getTime()) / (1000 * 3600 * 24)
  );
  return {
    meetsRule: diffDays >= 7,
    diffDays,
  };
}

export const INITIAL_REQUESTS: InterAreaRequestItem[] = [
  {
    id: 'req-1',
    title: 'Flyer Oficial + Stories para DEMO DAY de Proyectos Estudiantiles',
    description:
      'Solicitamos diseño de flyer principal y 2 historias de cuenta regresiva para la demostración pública de los 3 proyectos del ciclo.',
    fromAreaId: 'area-proy',
    toAreaId: 'area-mkt',
    requesterName: 'Gerson (Director PROY)',
    type: 'FLYER_DIFUSION',
    status: 'EN_CURSO',
    priority: 'ALTA',
    createdAt: '2026-11-01',
    requiredDate: '2026-11-12',
    meetsAnticipationRule: true,
    deliverableUrl: 'https://www.canva.com/design/demo-day-dsc-uni',
    responseNote: 'Asignado a Lucía (Brander). Se entregará primer boceto revisado.',
  },
  {
    id: 'req-2',
    title: 'Separación de Auditorio FIEE y Certificados para Hackathon CISxDSC',
    description:
      'Requerimos gestión de espacio presencial para 60 participantes y emisión de constancias de participación y jurados.',
    fromAreaId: 'area-atid',
    toAreaId: 'area-pyg',
    requesterName: 'Fernando (Director ATID)',
    type: 'ESPACIO_LOGISTICA',
    status: 'ACEPTADO',
    priority: 'URGENTE',
    createdAt: '2026-11-02',
    requiredDate: '2026-11-22',
    meetsAnticipationRule: true,
    responseNote: 'Oficio ingresado en decanato por Bruno y Andrea.',
  },
  {
    id: 'req-3',
    title: 'Cobertura Fotográfica y Reel en Vivo para Visita Técnica Empresarial',
    description:
      'Necesitamos 1 voluntario de Audiovisual para grabar el recap de la visita técnica con los 25 miembros seleccionados.',
    fromAreaId: 'area-rrpp',
    toAreaId: 'area-av',
    requesterName: 'Elena (Directora RRPP)',
    type: 'COBERTURA_AV',
    status: 'SOLICITADO',
    priority: 'MEDIA',
    createdAt: '2026-11-04',
    requiredDate: '2026-11-20',
    meetsAnticipationRule: true,
  },
  {
    id: 'req-4',
    title: 'Mentor Senior en Arquitectura Cloud para el proyecto Chatbot IA RAG',
    description:
      'Solicitamos un mentor de acompañamiento sostenido de la bolsa de Capacitación para revisar el despliegue en AWS del Chatbot.',
    fromAreaId: 'area-proy',
    toAreaId: 'area-cap',
    requesterName: 'Cristhian (Subdirector PROY)',
    type: 'MENTORIA_CAPACITACION',
    status: 'ENTREGADO',
    priority: 'ALTA',
    createdAt: '2026-10-25',
    requiredDate: '2026-11-03',
    meetsAnticipationRule: true,
    deliverableUrl: 'https://meet.google.com/dsc-mentor-cloud',
    responseNote: 'Mentor asignado por Eduardo y Jhoveran. Sesiones quincenales activas.',
  },
  {
    id: 'req-5',
    title: 'Difusión Relámpago de Vouchers de Práctica Cloud Practitioner',
    description:
      'Publicación urgente en historias para los últimos 10 cupos de simulacro de examen AWS Cloud Practitioner.',
    fromAreaId: 'squad-aws',
    toAreaId: 'area-mkt',
    requesterName: 'César (Director Squad AWS)',
    type: 'FLYER_DIFUSION',
    status: 'OBSERVADO',
    priority: 'URGENTE',
    createdAt: '2026-11-12',
    requiredDate: '2026-11-16',
    meetsAnticipationRule: false,
    responseNote:
      'Pedido ingresado con 4 días de anticipación (< 7 días). En espera de priorización de Core Team.',
  },
];

export function PedidosView() {
  const { user } = useAuth();
  const currentRole = user.role;
  const canManageRequests = currentRole === 'admin' || currentRole === 'board';

  const [requests, setRequests] =
    React.useState<InterAreaRequestItem[]>(INITIAL_REQUESTS);
  const [viewMode, setViewMode] = React.useState<'TARJETAS' | 'TABLA'>('TARJETAS');
  const [filterToArea, setFilterToArea] = React.useState<string>('TODAS');
  const [filterStatus, setFilterStatus] = React.useState<string>('TODOS');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [securityError, setSecurityError] = React.useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = React.useState<string | null>(null);

  // Modales operativos
  const [createOpen, setCreateOpen] = React.useState(false);
  const [respondingReq, setRespondingReq] =
    React.useState<InterAreaRequestItem | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Estado formulario crear pedido inter-área
  const [newType, setNewType] =
    React.useState<InterAreaRequestType>('FLYER_DIFUSION');
  const [newFromAreaId, setNewFromAreaId] = React.useState('area-proy');
  const [newToAreaId, setNewToAreaId] = React.useState('area-mkt');
  const [newTitle, setNewTitle] = React.useState('');
  const [newDescription, setNewDescription] = React.useState('');
  const [newPriority, setNewPriority] = React.useState<RequestPriority>('ALTA');
  const [newRequiredDate, setNewRequiredDate] = React.useState('2026-11-24');

  // Estado modal responder / entregar pedido
  const [respStatus, setRespStatus] =
    React.useState<InterAreaRequestStatus>('ACEPTADO');
  const [respNote, setRespNote] = React.useState('');
  const [respDeliverableUrl, setRespDeliverableUrl] = React.useState('');

  const getAreaById = React.useCallback(
    (id: string) => REQUEST_AREAS.find((a) => a.id === id),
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

  const liveAnticipationPreview = React.useMemo(
    () => evaluateAnticipationRule('2026-11-15', newRequiredDate),
    [newRequiredDate]
  );

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageRequests) return;
    setFormError(null);

    for (const val of [newTitle, newDescription, newRequiredDate]) {
      const check = validateSafeInput(val, 600);
      if (!check.safe) {
        setFormError(
          check.reason ?? 'Entrada rechazada por el firewall @repo/security.'
        );
        return;
      }
    }

    const cleanTitle = sanitizeText(newTitle, 180);
    const cleanDesc = sanitizeText(newDescription, 600);

    if (!cleanTitle || !cleanDesc) {
      setFormError('Debes completar el título y los detalles del pedido.');
      return;
    }

    if (newFromAreaId === newToAreaId) {
      setFormError('El área solicitante y el área destino deben ser distintas.');
      return;
    }

    const anticipation = evaluateAnticipationRule('2026-11-15', newRequiredDate);
    const fromArea = getAreaById(newFromAreaId);
    const toArea = getAreaById(newToAreaId);

    const newItem: InterAreaRequestItem = {
      id: `req-${Date.now()}`,
      title: cleanTitle,
      description: cleanDesc,
      fromAreaId: newFromAreaId,
      toAreaId: newToAreaId,
      requesterName: user.name,
      type: newType,
      status: 'SOLICITADO',
      priority: newPriority,
      createdAt: '2026-11-15',
      requiredDate: sanitizeText(newRequiredDate, 20) || '2026-11-24',
      meetsAnticipationRule: anticipation.meetsRule,
    };

    setRequests((prev) => [newItem, ...prev]);
    setNewTitle('');
    setNewDescription('');
    setCreateOpen(false);
    setFeedbackBanner(
      `Pedido registrado de ${fromArea?.code ?? newFromAreaId} para ${
        toArea?.code ?? newToAreaId
      } (${
        anticipation.meetsRule
          ? 'Cumple regla >= 7 días'
          : 'Alerta: < 7 días, requiere priorización Core'
      }).`
    );
  };

  const handleQuickStatusUpdate = (
    req: InterAreaRequestItem,
    nextStatus: InterAreaRequestStatus
  ) => {
    if (!canManageRequests) return;
    setRequests((prev) =>
      prev.map((item) =>
        item.id === req.id
          ? {
              ...item,
              status: nextStatus,
              responseNote:
                item.responseNote ??
                `Actualizado por ${user.name} a estado ${nextStatus}.`,
            }
          : item
      )
    );
    setFeedbackBanner(
      `Solicitud "${req.title}" actualizada a estado ${nextStatus}.`
    );
  };

  const handleOpenResponseModal = (req: InterAreaRequestItem) => {
    setFormError(null);
    setRespondingReq(req);
    setRespStatus(req.status);
    setRespNote(req.responseNote ?? '');
    setRespDeliverableUrl(req.deliverableUrl ?? '');
  };

  const handleSaveResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!respondingReq || !canManageRequests) return;
    setFormError(null);

    const noteCheck = validateSafeInput(respNote, 600);
    if (!noteCheck.safe) {
      setFormError(
        noteCheck.reason ??
          'La nota de respuesta contiene patrones bloqueados por @repo/security.'
      );
      return;
    }

    const cleanUrl = sanitizeText(respDeliverableUrl, 300);
    if (cleanUrl && !isSafeEgressUrl(cleanUrl)) {
      setFormError(
        'El enlace de entregable debe ser una URL HTTPS válida y segura (Canva, Drive, GitHub, YouTube).'
      );
      return;
    }

    const cleanNote = sanitizeText(respNote, 600);

    setRequests((prev) =>
      prev.map((item) =>
        item.id === respondingReq.id
          ? {
              ...item,
              status: respStatus,
              responseNote:
                cleanNote ||
                `Estado actualizado a ${respStatus} por ${user.name}.`,
              deliverableUrl: cleanUrl || undefined,
            }
          : item
      )
    );

    setFeedbackBanner(
      `Respuesta y estado (${respStatus}) guardados para "${respondingReq.title}".`
    );
    setRespondingReq(null);
  };

  const filteredRequests = React.useMemo(() => {
    return requests.filter((req) => {
      if (filterToArea !== 'TODAS' && req.toAreaId !== filterToArea) {
        return false;
      }
      if (filterStatus !== 'TODOS' && req.status !== filterStatus) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !req.title.toLowerCase().includes(q) &&
          !req.description.toLowerCase().includes(q) &&
          !req.requesterName.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [requests, filterToArea, filterStatus, searchQuery]);

  const totalDelivered = requests.filter((r) => r.status === 'ENTREGADO').length;
  const totalWip = requests.filter(
    (r) => r.status === 'EN_CURSO' || r.status === 'ACEPTADO'
  ).length;
  const totalMeetsRule = requests.filter((r) => r.meetsAnticipationRule).length;

  const tableColumns: DataTableColumn<InterAreaRequestItem>[] = [
    {
      key: 'flow',
      header: 'Flujo Inter-Área',
      render: (row) => {
        const from = getAreaById(row.fromAreaId);
        const to = getAreaById(row.toAreaId);
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <Badge variant="outline">De: {from?.code ?? row.fromAreaId}</Badge>
              <span className="text-xs text-muted-foreground">→</span>
              <Badge variant="primary">Para: {to?.code ?? row.toAreaId}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">{row.requesterName}</p>
          </div>
        );
      },
    },
    {
      key: 'title',
      header: 'Solicitud y Tipo',
      render: (row) => (
        <div className="space-y-1 max-w-md">
          <p className="text-xs font-semibold text-primary">
            {REQUEST_TYPE_LABELS[row.type]}
          </p>
          <p className="font-semibold text-foreground">{row.title}</p>
          <p className="text-xs text-muted-foreground">{row.description}</p>
          {row.deliverableUrl && (
            <a
              href={sanitizeUrl(row.deliverableUrl)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <Icon name="ExternalLink" className="h-3.5 w-3.5" />
              Ver pieza / entregable
            </a>
          )}
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Plazo & Regla 7 Días',
      render: (row) => (
        <div className="space-y-1 text-xs">
          <p className="font-medium text-foreground">
            Entrega: {row.requiredDate}
          </p>
          <Badge variant={row.meetsAnticipationRule ? 'success' : 'warning'}>
            {row.meetsAnticipationRule
              ? 'Cumple >= 7 días'
              : '< 7 días (Priorizar Core)'}
          </Badge>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Estado / Prioridad',
      render: (row) => (
        <div className="space-y-1">
          <Badge variant={REQUEST_STATUS_BADGE[row.status]}>{row.status}</Badge>
          <div>
            <Badge variant={REQUEST_PRIORITY_BADGE[row.priority]}>
              {row.priority}
            </Badge>
          </div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'right',
      render: (row) =>
        canManageRequests ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleOpenResponseModal(row)}
          >
            Responder / Entregar
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Solo lectura</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pedidos Inter-Área"
        icon="Layers"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={viewMode === 'TARJETAS' ? 'primary' : 'outline'}
              onClick={() => setViewMode('TARJETAS')}
            >
              <Icon name="Layers" className="mr-1.5 h-4 w-4" />
              Tarjetas
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'TABLA' ? 'primary' : 'outline'}
              onClick={() => setViewMode('TABLA')}
            >
              <Icon name="FileCheck" className="mr-1.5 h-4 w-4" />
              Matriz Tabla
            </Button>
            {canManageRequests && (
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setFormError(null);
                  setCreateOpen(true);
                }}
              >
                <Icon name="Plus" className="mr-1.5 h-4 w-4" />
                Nuevo Pedido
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
          title="Actualización del Canal Inter-Área"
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

      {/* KPIs del Canal Inter-Área */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Solicitudes Filtradas"
          value={filteredRequests.length}
          trend={`${requests.length} en el ciclo`}
          trendStatus="info"
          icon="Layers"
        />
        <StatCard
          label="En Curso (WIP)"
          value={totalWip}
          trend="En atención"
          trendStatus="info"
          icon="Clock"
        />
        <StatCard
          label="Entregadas"
          value={totalDelivered}
          trend="Con entregable"
          trendStatus="success"
          icon="CheckCircle2"
        />
        <StatCard
          label="Regla >= 7 Días"
          value={`${totalMeetsRule}/${requests.length}`}
          trend="Anticipación"
          trendStatus={totalMeetsRule === requests.length ? 'success' : 'warning'}
          icon="ShieldCheck"
        />
      </div>

      {/* Barra de Filtros Compacta (Máximo 3 filtros) */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Select
              label="Área Destino (Para)"
              value={filterToArea}
              onChange={(e) => setFilterToArea(e.target.value)}
              options={[
                { value: 'TODAS', label: 'Todas las áreas de soporte' },
                ...REQUEST_AREAS.map((a) => ({
                  value: a.id,
                  label: `${a.code} · ${a.shortName}`,
                })),
              ]}
            />
            <Select
              label="Estado del Pedido"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              options={[
                { value: 'TODOS', label: 'Todos los estados' },
                { value: 'SOLICITADO', label: 'SOLICITADO' },
                { value: 'ACEPTADO', label: 'ACEPTADO' },
                { value: 'EN_CURSO', label: 'EN_CURSO' },
                { value: 'ENTREGADO', label: 'ENTREGADO' },
                { value: 'OBSERVADO', label: 'OBSERVADO' },
              ]}
            />
            <Input
              label="Buscar por título, descripción o solicitante"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Ej. Demo Day, Canva, auditorio, mentor cloud..."
            />
          </div>
        </CardContent>
      </Card>

      {viewMode === 'TARJETAS' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredRequests.map((req) => {
            const fromArea = getAreaById(req.fromAreaId);
            const toArea = getAreaById(req.toAreaId);

            return (
              <Card key={req.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        De: {fromArea?.code ?? req.fromAreaId}
                      </Badge>
                      <span className="text-xs text-muted-foreground">→</span>
                      <Badge variant="primary">
                        Para: {toArea?.code ?? req.toAreaId}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Badge variant={REQUEST_PRIORITY_BADGE[req.priority]}>
                        {req.priority}
                      </Badge>
                      <Badge variant={REQUEST_STATUS_BADGE[req.status]}>
                        {req.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="pt-2 space-y-1">
                    <p className="text-xs font-semibold text-primary">
                      {REQUEST_TYPE_LABELS[req.type]}
                    </p>
                    <CardTitle className="text-base">{req.title}</CardTitle>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {req.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-subtle bg-surface-elevated p-3 text-xs">
                    <span className="text-muted-foreground">
                      Solicitado por:{' '}
                      <strong className="text-foreground">
                        {req.requesterName}
                      </strong>
                    </span>
                    <span className="text-muted-foreground">
                      Fecha requerida:{' '}
                      <strong className="text-foreground">
                        {req.requiredDate}
                      </strong>
                    </span>
                    <Badge
                      variant={req.meetsAnticipationRule ? 'success' : 'warning'}
                    >
                      {req.meetsAnticipationRule
                        ? 'Cumple regla >= 7 días anticipación'
                        : 'Pedido < 7 días (Requiere priorización Core)'}
                    </Badge>
                  </div>

                  {req.responseNote && (
                    <div className="rounded-md border border-subtle bg-status-info-bg p-3 text-xs text-foreground">
                      <strong className="text-status-info">
                        Respuesta de {toArea?.code ?? req.toAreaId}:
                      </strong>{' '}
                      {req.responseNote}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-3">
                    {req.deliverableUrl ? (
                      <a
                        href={sanitizeUrl(req.deliverableUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <Icon name="ExternalLink" className="h-3.5 w-3.5" />
                        Ver pieza / entregable adjunto
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        En cola de trabajo en curso (WIP)
                      </span>
                    )}

                    {canManageRequests && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {req.status === 'SOLICITADO' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleQuickStatusUpdate(req, 'ACEPTADO')
                            }
                          >
                            Aceptar
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleOpenResponseModal(req)}
                        >
                          Responder / Entregar
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <DataTable
          columns={tableColumns}
          data={filteredRequests}
          rowKey={(r) => r.id}
          emptyTitle="No se encontraron pedidos inter-área"
          emptyDescription="Ajusta los filtros de área, tipo de solicitud o estado."
        />
      )}

      {/* Modal: Registrar Nuevo Pedido Inter-Área */}
      <ModalDialog
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Registrar Solicitud en el Canal Único de Pedidos Inter-Área"
      >
        <form onSubmit={handleCreateRequest} className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Recuerda realizar tus pedidos a Marketing y People & Growth con al
            menos 7 días de anticipación según el Playbook DSC UNI.
          </p>

          {formError && (
            <Alert
              variant="danger"
              title="Validación de seguridad"
              description={formError}
            />
          )}

          <Select
            label="Tipo de apoyo requerido"
            value={newType}
            onChange={(e) => {
              const nextType = e.target.value as InterAreaRequestType;
              setNewType(nextType);
              setNewToAreaId(DEFAULT_TARGET_AREA_BY_TYPE[nextType]);
            }}
            options={Object.entries(REQUEST_TYPE_LABELS).map(([k, v]) => ({
              value: k,
              label: v,
            }))}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Área Solicitante (De)"
              value={newFromAreaId}
              onChange={(e) => setNewFromAreaId(e.target.value)}
              options={REQUEST_AREAS.map((a) => ({
                value: a.id,
                label: `${a.code} · ${a.shortName}`,
              }))}
            />

            <Select
              label="Área Destino / Apoyo (Para)"
              value={newToAreaId}
              onChange={(e) => setNewToAreaId(e.target.value)}
              options={REQUEST_AREAS.map((a) => ({
                value: a.id,
                label: `${a.code} · ${a.shortName}`,
              }))}
            />
          </div>

          <Input
            label="Título del pedido"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Ej. Flyer de lanzamiento para Tech Round Cloud..."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Fecha requerida de entrega"
              type="date"
              required
              value={newRequiredDate}
              onChange={(e) => setNewRequiredDate(e.target.value)}
            />

            <Select
              label="Prioridad"
              value={newPriority}
              onChange={(e) =>
                setNewPriority(e.target.value as RequestPriority)
              }
              options={[
                { value: 'ALTA', label: 'ALTA' },
                { value: 'URGENTE', label: 'URGENTE' },
                { value: 'MEDIA', label: 'MEDIA' },
                { value: 'BAJA', label: 'BAJA' },
              ]}
            />
          </div>

          <Alert
            variant={liveAnticipationPreview.meetsRule ? 'success' : 'warning'}
            title={
              liveAnticipationPreview.meetsRule
                ? `Cumple regla del Playbook (${liveAnticipationPreview.diffDays} días de anticipación)`
                : `Atención: ${liveAnticipationPreview.diffDays} días de anticipación (< 7 días)`
            }
            description={
              liveAnticipationPreview.meetsRule
                ? 'La solicitud ingresa dentro del plazo estándar de programación de las áreas transversales.'
                : 'Los pedidos con menos de 7 días requieren priorización expresa del Core Team.'
            }
          />

          <Textarea
            label="Detalles (texto del copy, ponente, fecha/hora del evento, etc.)"
            rows={3}
            required
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Especifica dimensiones, enlaces de insumos o requerimientos logísticos..."
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setCreateOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Enviar Pedido Inter-Área
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Responder Pedido y Adjuntar Entregable */}
      <ModalDialog
        isOpen={Boolean(respondingReq)}
        onClose={() => setRespondingReq(null)}
        title={
          respondingReq
            ? `Responder Solicitud · ${respondingReq.title}`
            : 'Responder Solicitud'
        }
      >
        {respondingReq && (
          <form onSubmit={handleSaveResponse} className="space-y-4">
            {formError && (
              <Alert
                variant="danger"
                title="Validación de seguridad"
                description={formError}
              />
            )}

            <Select
              label="Estado de la Solicitud"
              value={respStatus}
              onChange={(e) =>
                setRespStatus(e.target.value as InterAreaRequestStatus)
              }
              options={[
                { value: 'SOLICITADO', label: 'SOLICITADO' },
                { value: 'ACEPTADO', label: 'ACEPTADO' },
                { value: 'EN_CURSO', label: 'EN_CURSO' },
                { value: 'ENTREGADO', label: 'ENTREGADO' },
                { value: 'OBSERVADO', label: 'OBSERVADO' },
              ]}
            />

            <Input
              label="URL del entregable o pieza (Canva, Google Drive, Meet, GitHub)"
              type="url"
              value={respDeliverableUrl}
              onChange={(e) => setRespDeliverableUrl(e.target.value)}
              placeholder="https://www.canva.com/design/..."
              helperText="Opcional hasta que el pedido esté EN_CURSO o ENTREGADO (debe ser HTTPS)."
            />

            <Textarea
              label="Nota de respuesta del área receptora"
              rows={3}
              required
              value={respNote}
              onChange={(e) => setRespNote(e.target.value)}
              placeholder="Indica el responsable asignado (ej. Brander, CManager) o comentarios de entrega..."
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setRespondingReq(null)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="primary">
                Guardar Respuesta
              </Button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
