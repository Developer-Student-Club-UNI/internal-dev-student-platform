'use client';

import * as React from 'react';
import { sanitizeText, sanitizeUrl, validateSafeInput } from '@repo/security';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  Icon,
  Input,
  ModalDialog,
  PageHeader,
  Select,
  StatCard,
  Textarea,
  type DataTableColumn,
} from '@repo/ui';

type InitiativeType =
  | 'PROYECTO'
  | 'BOOTCAMP'
  | 'WORKSHOP'
  | 'HACKATHON'
  | 'CAMPAÑA'
  | 'EVENTO'
  | 'ALIANZA';

interface AdminProjectRow {
  slug: string;
  title: string;
  description: string;
  initiativeType: InitiativeType;
  leadAreaCode: string;
  supportAreas: string[];
  deliverablesCompleted: number;
  deliverablesTotal: number;
  progress: number;
  technologies: string[];
  linkUrl: string | null;
  hasCover: boolean;
  displayOrder: number;
  isPublished: boolean;
}

const INITIAL_PROJECTS: AdminProjectRow[] = [
  {
    slug: 'trikaweb-horarios-fiee',
    title: 'TrikaWeb & Generador de Horarios FIEE-UNI',
    description:
      'Proyecto estudiantil insignia de ingeniería de software para optimizar la creación de horarios y recursos académicos de los estudiantes UNI.',
    initiativeType: 'PROYECTO',
    leadAreaCode: 'PROY',
    supportAreas: ['CAP', 'MKT', 'AV'],
    deliverablesCompleted: 10,
    deliverablesTotal: 12,
    progress: 85,
    technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    linkUrl: 'https://github.com/dsc-uni/trikaweb-horarios',
    hasCover: true,
    displayOrder: 1,
    isPublished: true,
  },
  {
    slug: 'bootcamp-data-sprint-tech-round',
    title: 'Bootcamp Data Sprint & Tech Round 2026',
    description:
      'Programa intensivo por cohortes en Data & AI, Cloud Computing y Desarrollo Web con talleres de empleabilidad y mentores asignados.',
    initiativeType: 'BOOTCAMP',
    leadAreaCode: 'CAP',
    supportAreas: ['MKT', 'PYG', 'RRPP'],
    deliverablesCompleted: 7,
    deliverablesTotal: 10,
    progress: 72,
    technologies: ['Python', 'Data & AI', 'Cloud', 'React'],
    linkUrl: 'https://github.com/dsc-uni/tech-round-2026',
    hasCover: true,
    displayOrder: 2,
    isPublished: true,
  },
  {
    slug: 'hackathon-cis-x-dsc',
    title: 'Hackathon CISxDSC & Preparación Concursables',
    description:
      'Entrenamiento intensivo de equipos DSC UNI y organización de la Hackathon de Innovación en IA y Cloud con jurados de la industria.',
    initiativeType: 'HACKATHON',
    leadAreaCode: 'ATID',
    supportAreas: ['MKT', 'RRPP', 'AV', 'PYG'],
    deliverablesCompleted: 5,
    deliverablesTotal: 8,
    progress: 65,
    technologies: ['IA Generativa', 'Cloud', 'Pitch', 'Prototipado'],
    linkUrl: 'https://dscuni.pe/hackathon-cis',
    hasCover: true,
    displayOrder: 3,
    isPublished: true,
  },
  {
    slug: 'chatbot-ia-rag-investigacion',
    title: 'Chatbot IA Universitario & Línea Piloto Investigación',
    description:
      'Desarrollo de asistente conversacional con RAG sobre reglamentos académicos y redacción de paper técnico en la línea piloto de Investigación.',
    initiativeType: 'PROYECTO',
    leadAreaCode: 'PROY',
    supportAreas: ['CAP', 'AWS'],
    deliverablesCompleted: 7,
    deliverablesTotal: 10,
    progress: 68,
    technologies: ['Python', 'RAG', 'AWS', 'TypeScript', 'Next.js'],
    linkUrl: 'https://github.com/dsc-uni/chatbot-ia-rag',
    hasCover: false,
    displayOrder: 4,
    isPublished: false,
  },
];

const TECH_SHOWN = 4;

export function PanelProjectsView() {
  const [projects, setProjects] =
    React.useState<AdminProjectRow[]>(INITIAL_PROJECTS);
  const [filter, setFilter] = React.useState<'ALL' | 'PUBLISHED' | 'DRAFT'>(
    'ALL'
  );
  const [areaFilter, setAreaFilter] = React.useState<string>('TODAS');
  const [modalOpen, setModalOpen] = React.useState(false);

  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [initiativeType, setInitiativeType] =
    React.useState<InitiativeType>('PROYECTO');
  const [leadAreaCode, setLeadAreaCode] = React.useState('PROY');
  const [supportAreasRaw, setSupportAreasRaw] = React.useState('MKT, PYG');
  const [deliverablesTotal, setDeliverablesTotal] = React.useState('8');
  const [techsRaw, setTechsRaw] = React.useState('React, TypeScript, Node.js');
  const [linkUrl, setLinkUrl] = React.useState('');
  const [displayOrder, setDisplayOrder] = React.useState('5');
  const [isPublished, setIsPublished] = React.useState('false');
  const [formError, setFormError] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    return projects.filter((p) => {
      if (filter !== 'ALL') {
        const target = filter === 'PUBLISHED';
        if (p.isPublished !== target) return false;
      }
      if (
        areaFilter !== 'TODAS' &&
        p.leadAreaCode !== areaFilter &&
        !p.supportAreas.includes(areaFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [projects, filter, areaFilter]);

  const avgProgress = React.useMemo(() => {
    if (projects.length === 0) return 0;
    return Math.round(
      projects.reduce((acc, p) => acc + p.progress, 0) / projects.length
    );
  }, [projects]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    for (const val of [
      title,
      description,
      techsRaw,
      supportAreasRaw,
      linkUrl,
    ]) {
      const check = validateSafeInput(val);
      if (!check.safe) {
        setFormError(`[${check.threatType}] ${check.reason}`);
        return;
      }
    }

    const cleanTitle = sanitizeText(title, 140);
    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const techs = sanitizeText(techsRaw, 200)
      .split(',')
      .map((t) => sanitizeText(t, 40))
      .filter(Boolean);

    const support = sanitizeText(supportAreasRaw, 120)
      .split(',')
      .map((s) => sanitizeText(s, 20).toUpperCase())
      .filter(Boolean);

    const totalDeliv = Math.max(1, Number(deliverablesTotal) || 6);

    setProjects((prev) => [
      ...prev,
      {
        slug,
        title: cleanTitle,
        description: sanitizeText(description, 500),
        initiativeType,
        leadAreaCode,
        supportAreas: support.length > 0 ? support : ['MKT'],
        deliverablesCompleted: 1,
        deliverablesTotal: totalDeliv,
        progress: Math.round((1 / totalDeliv) * 100),
        technologies: techs,
        linkUrl: sanitizeText(linkUrl, 250) || null,
        hasCover: false,
        displayOrder: Number(displayOrder) || prev.length + 1,
        isPublished: isPublished === 'true',
      },
    ]);
    setModalOpen(false);
    setTitle('');
    setDescription('');
    setLinkUrl('');
  };

  const columns: DataTableColumn<AdminProjectRow>[] = [
    {
      key: 'title',
      header: 'Iniciativa / Proyecto',
      render: (row) => (
        <div className="space-y-1 max-w-md">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="primary">Lidera: {row.leadAreaCode}</Badge>
            <Badge variant="outline">{row.initiativeType}</Badge>
          </div>
          <p className="font-bold text-foreground">{row.title}</p>
          <p className="text-xs text-muted-foreground">
            Apoyan: {row.supportAreas.join(', ')} ·{' '}
            {row.linkUrl ? (
              <a
                href={sanitizeUrl(row.linkUrl)}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-primary hover:underline"
              >
                Repositorio / Enlace
              </a>
            ) : (
              'Sin enlace'
            )}
          </p>
        </div>
      ),
    },
    {
      key: 'deliverables',
      header: 'Entregas ERP & Avance',
      render: (row) => (
        <div className="space-y-1 text-xs">
          <Badge variant={row.progress >= 75 ? 'success' : 'info'}>
            {row.progress}% ({row.deliverablesCompleted}/{row.deliverablesTotal}{' '}
            entregables)
          </Badge>
        </div>
      ),
    },
    {
      key: 'technologies',
      header: 'Tecnologías',
      render: (row) => {
        const shown = row.technologies.slice(0, TECH_SHOWN);
        const rest = row.technologies.length - shown.length;
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            {shown.map((t) => (
              <Badge key={t} variant="default">
                {t}
              </Badge>
            ))}
            {rest > 0 && <Badge variant="primary">+{rest}</Badge>}
          </div>
        );
      },
    },
    {
      key: 'displayOrder',
      header: 'Orden',
      render: (row) => <span className="font-mono">{row.displayOrder}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => (
        <Badge variant={row.isPublished ? 'success' : 'warning'}>
          {row.isPublished ? 'Publicado' : 'Sin publicar'}
        </Badge>
      ),
    },
    {
      key: 'toggle',
      header: 'Acción',
      align: 'right',
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setProjects((prev) =>
              prev.map((p) =>
                p.slug === row.slug ? { ...p, isPublished: !p.isPublished } : p
              )
            )
          }
        >
          {row.isPublished ? 'Pasar a borrador' : 'Publicar'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Proyectos e Iniciativas"
        icon="Code2"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Icon name="Plus" className="h-4 w-4" />
            <span>Nueva iniciativa / proyecto</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Iniciativas Visibles"
          value={filtered.length}
          trend={`${projects.length} registradas en ciclo`}
          trendStatus="info"
          icon="FolderKanban"
        />
        <StatCard
          label="Avance Promedio ERP"
          value={`${avgProgress}%`}
          trend="Calculado por entregables verificados"
          trendStatus="success"
          icon="CheckCircle2"
        />
        <StatCard
          label="Publicados en Portada"
          value={projects.filter((p) => p.isPublished).length}
          trend="Visibles en web pública"
          trendStatus="info"
          icon="Globe"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: 'ALL', label: 'Todos' },
              { value: 'DRAFT', label: 'Sin publicar' },
              { value: 'PUBLISHED', label: 'Publicados' },
            ] as const
          ).map((opt) => (
            <Button
              key={opt.value}
              size="sm"
              variant={filter === opt.value ? 'primary' : 'outline'}
              onClick={() => setFilter(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['TODAS', 'PROY', 'CAP', 'ATID', 'MKT', 'AWS'] as const).map(
            (areaCode) => (
              <Button
                key={areaCode}
                size="sm"
                variant={areaFilter === areaCode ? 'secondary' : 'ghost'}
                onClick={() => setAreaFilter(areaCode)}
              >
                {areaCode}
              </Button>
            )
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.slug}
        emptyTitle="No hay proyectos en este filtro"
        emptyDescription="Crea una nueva iniciativa o cambia el filtro de área / publicación."
      />

      <ModalDialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva iniciativa / proyecto (Playbook DSC UNI)"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && (
            <Alert
              variant="danger"
              title="Bloqueado por @repo/security"
              description={formError}
            />
          )}

          <Input
            label="Título de la Iniciativa / Proyecto"
            placeholder="Ej. Plataforma de Mentorías / Bootcamp Cloud"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Tipo de Iniciativa"
              value={initiativeType}
              onChange={(e) =>
                setInitiativeType(e.target.value as InitiativeType)
              }
              options={[
                { value: 'PROYECTO', label: 'PROYECTO' },
                { value: 'BOOTCAMP', label: 'BOOTCAMP' },
                { value: 'WORKSHOP', label: 'WORKSHOP' },
                { value: 'HACKATHON', label: 'HACKATHON' },
                { value: 'CAMPAÑA', label: 'CAMPAÑA' },
                { value: 'EVENTO', label: 'EVENTO' },
                { value: 'ALIANZA', label: 'ALIANZA' },
              ]}
            />
            <Select
              label="Área Líder"
              value={leadAreaCode}
              onChange={(e) => setLeadAreaCode(e.target.value)}
              options={[
                { value: 'PROY', label: 'PROY · Proyectos Estudiantiles' },
                { value: 'CAP', label: 'CAP · Capacitación' },
                { value: 'ATID', label: 'ATID · Competencias' },
                { value: 'MKT', label: 'MKT · Marketing' },
                { value: 'RRPP', label: 'RRPP · Relaciones Públicas' },
                { value: 'PYG', label: 'PYG · People & Growth' },
                { value: 'AWS', label: 'AWS · Squad AWS' },
              ]}
            />
            <Input
              label="Áreas de soporte (coma)"
              placeholder="MKT, PYG, AV"
              value={supportAreasRaw}
              onChange={(e) => setSupportAreasRaw(e.target.value)}
            />
          </div>

          <Textarea
            label="Descripción"
            placeholder="Describe el propósito, alcance técnico y entregables del ciclo..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <Input
            label="Tecnologías / Etiquetas (separadas por comas)"
            placeholder="React, TypeScript, Node.js, PostgreSQL"
            value={techsRaw}
            onChange={(e) => setTechsRaw(e.target.value)}
            required
          />

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <Input
                label="Enlace (GitHub / Demo)"
                placeholder="https://github.com/..."
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
            </div>
            <Input
              label="Total entregables"
              type="number"
              min={1}
              value={deliverablesTotal}
              onChange={(e) => setDeliverablesTotal(e.target.value)}
            />
            <Select
              label="Visibilidad"
              value={isPublished}
              onChange={(e) => setIsPublished(e.target.value)}
              options={[
                { value: 'false', label: 'Borrador' },
                { value: 'true', label: 'Publicado' },
              ]}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Crear iniciativa
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
