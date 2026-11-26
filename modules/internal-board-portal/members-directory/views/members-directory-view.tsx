'use client';

import * as React from 'react';
import { sanitizeText, validateSafeInput } from '@repo/security';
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
  type DataTableColumn,
} from '@repo/ui';

type MembershipLevel =
  | 'BOARD'
  | 'DIRECTOR'
  | 'SQUAD_LEAD'
  | 'LEADER'
  | 'VOLUNTEER';

interface AdminPersonRow {
  slug: string;
  firstName: string;
  lastName: string;
  linkEmail: string | null;
  hasAccount: boolean;
  roleLabel: string | null;
  specialization: string;
  level: MembershipLevel | null;
  unitName: string | null;
  term: string | null;
  status: 'active' | 'past' | 'none';
  verifiedContributions: number;
  extracurricularHours: number;
}

const LEVEL_LABELS: Record<MembershipLevel, string> = {
  BOARD: 'Core Team / Junta Directiva',
  DIRECTOR: 'Dirección de Área',
  SQUAD_LEAD: 'Squad Lead',
  LEADER: 'Project Manager / Líder',
  VOLUNTEER: 'Voluntariado',
};

const INITIAL_PEOPLE: AdminPersonRow[] = [
  {
    slug: 'johanna-presidencia',
    firstName: 'Johanna',
    lastName: 'Mendoza',
    linkEmail: 'johanna.core@dscuni.community',
    hasAccount: true,
    roleLabel: 'Presidenta DSC UNI',
    specialization: 'Gobernanza & Padrinazgo Core',
    level: 'BOARD',
    unitName: 'CORE TEAM',
    term: '2026-II',
    status: 'active',
    verifiedContributions: 12,
    extracurricularHours: 96,
  },
  {
    slug: 'eduardo-tesoreria-cap',
    firstName: 'Eduardo',
    lastName: 'Roberto',
    linkEmail: 'eduardo.cap@dscuni.community',
    hasAccount: true,
    roleLabel: 'Tesorero Core & Director CAP',
    specialization: 'Data & AI · Empleabilidad',
    level: 'DIRECTOR',
    unitName: 'Capacitación y Empleabilidad',
    term: '2026-II',
    status: 'active',
    verifiedContributions: 10,
    extracurricularHours: 84,
  },
  {
    slug: 'gerson-zuniga',
    firstName: 'Gerson',
    lastName: 'Zuñiga',
    linkEmail: 'gerson.proy@dscuni.community',
    hasAccount: true,
    roleLabel: 'Director de Proyectos Estudiantiles',
    specialization: 'Arquitectura de Software',
    level: 'DIRECTOR',
    unitName: 'Proyectos Estudiantiles',
    term: '2026-II',
    status: 'active',
    verifiedContributions: 9,
    extracurricularHours: 72,
  },
  {
    slug: 'jeanpier-mendoza',
    firstName: 'Jeanpier',
    lastName: 'Mendoza',
    linkEmail: 'jeanpier.pm@uni.edu.pe',
    hasAccount: true,
    roleLabel: 'Voluntario Activo',
    specialization: 'Project Manager (PM)',
    level: 'LEADER',
    unitName: 'Proyectos Estudiantiles',
    term: '2026-II',
    status: 'active',
    verifiedContributions: 4,
    extracurricularHours: 34,
  },
  {
    slug: 'lucia-paredes',
    firstName: 'Lucía',
    lastName: 'Paredes',
    linkEmail: 'lucia.mkt@uni.edu.pe',
    hasAccount: true,
    roleLabel: 'Voluntaria de Marketing',
    specialization: 'Brander (Diseño Canva)',
    level: 'VOLUNTEER',
    unitName: 'Marketing y Diseño',
    term: '2026-II',
    status: 'active',
    verifiedContributions: 4,
    extracurricularHours: 30,
  },
  {
    slug: 'kevin-castro',
    firstName: 'Kevin',
    lastName: 'Castro',
    linkEmail: 'kevin.aws@uni.edu.pe',
    hasAccount: false,
    roleLabel: 'Voluntario Cloud',
    specialization: 'AWS Cloud Practitioner',
    level: 'VOLUNTEER',
    unitName: 'Squad AWS',
    term: '2026-II',
    status: 'active',
    verifiedContributions: 2,
    extracurricularHours: 16,
  },
  {
    slug: 'alejandra-caceres',
    firstName: 'Alejandra',
    lastName: 'Cáceres Jaramillo',
    linkEmail: null,
    hasAccount: false,
    roleLabel: 'Voluntaria de Marketing',
    specialization: 'CManager (Redes)',
    level: 'VOLUNTEER',
    unitName: 'Marketing y Diseño',
    term: '2025-II',
    status: 'past',
    verifiedContributions: 5,
    extracurricularHours: 40,
  },
];

export function MembersDirectoryView() {
  const [people, setPeople] = React.useState<AdminPersonRow[]>(INITIAL_PEOPLE);
  const [statusFilter, setStatusFilter] = React.useState<
    'active' | 'past' | 'all'
  >('active');
  const [certFilter, setCertFilter] = React.useState<'ALL' | 'ELIGIBLE' | 'IN_PROGRESS'>('ALL');
  const [query, setQuery] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [selectedCertPerson, setSelectedCertPerson] =
    React.useState<AdminPersonRow | null>(null);

  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [linkEmail, setLinkEmail] = React.useState('');
  const [roleLabel, setRoleLabel] = React.useState('');
  const [specialization, setSpecialization] = React.useState(
    'Desarrollo de Software'
  );
  const [level, setLevel] = React.useState<MembershipLevel>('VOLUNTEER');
  const [unitName, setUnitName] = React.useState('Proyectos Estudiantiles');
  const [verifiedContributions, setVerifiedContributions] = React.useState('3');
  const [extracurricularHours, setExtracurricularHours] = React.useState('24');
  const [formError, setFormError] = React.useState<string | null>(null);

  const queryCheck = React.useMemo(
    () => validateSafeInput(query, 120),
    [query]
  );

  const filtered = React.useMemo(() => {
    if (!queryCheck.safe) return [];
    const q = queryCheck.sanitized.toLowerCase();

    return people.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (certFilter === 'ELIGIBLE' && p.verifiedContributions < 3) return false;
      if (certFilter === 'IN_PROGRESS' && p.verifiedContributions >= 3) {
        return false;
      }
      if (q) {
        const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
        const email = (p.linkEmail ?? '').toLowerCase();
        const spec = p.specialization.toLowerCase();
        if (!fullName.includes(q) && !email.includes(q) && !spec.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [people, statusFilter, certFilter, queryCheck]);

  const totalEligibleForCert = people.filter(
    (p) => p.verifiedContributions >= 3
  ).length;
  const totalExtracurricularHours = people.reduce(
    (acc, p) => acc + p.extracurricularHours,
    0
  );

  const handleCreatePerson = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    for (const val of [
      firstName,
      lastName,
      linkEmail,
      roleLabel,
      specialization,
    ]) {
      const check = validateSafeInput(val);
      if (!check.safe) {
        setFormError(`[${check.threatType}] ${check.reason}`);
        return;
      }
    }

    const cleanFirst = sanitizeText(firstName, 60);
    const cleanLast = sanitizeText(lastName, 60);
    const slug = `${cleanFirst}-${cleanLast}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');

    setPeople((prev) => [
      {
        slug,
        firstName: cleanFirst,
        lastName: cleanLast,
        linkEmail: sanitizeText(linkEmail, 120) || null,
        hasAccount: false,
        roleLabel: sanitizeText(roleLabel, 80) || 'Voluntario Activo',
        specialization:
          sanitizeText(specialization, 80) || 'Desarrollo de Software',
        level,
        unitName: level === 'BOARD' ? 'CORE TEAM' : unitName,
        term: '2026-II',
        status: 'active',
        verifiedContributions: Math.max(0, Number(verifiedContributions) || 0),
        extracurricularHours: Math.max(0, Number(extracurricularHours) || 0),
      },
      ...prev,
    ]);
    setModalOpen(false);
    setFirstName('');
    setLastName('');
    setLinkEmail('');
    setRoleLabel('');
  };

  const columns: DataTableColumn<AdminPersonRow>[] = [
    {
      key: 'person',
      header: 'Persona & Línea',
      render: (row) => (
        <div className="space-y-0.5">
          <p className="font-bold text-primary">
            {row.firstName} {row.lastName}
          </p>
          <p className="text-xs text-muted-foreground">
            {row.linkEmail ?? 'Sin correo para vincular'}
            {row.hasAccount && ' · con cuenta'}
          </p>
          <Badge variant="outline">{row.specialization}</Badge>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Cargo & Unidad',
      render: (row) =>
        row.level ? (
          <div className="space-y-0.5">
            <span className="block font-medium text-foreground">
              {row.roleLabel ?? 'Sin etiqueta'}
            </span>
            <span className="text-xs text-muted-foreground">
              {LEVEL_LABELS[row.level]} · {row.unitName ?? 'CORE'} ({row.term})
            </span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Sin cargo</span>
        ),
    },
    {
      key: 'playbookMetrics',
      header: 'Aportes & Horas (Playbook)',
      render: (row) => (
        <div className="space-y-1 text-xs">
          <p className="font-semibold text-foreground">
            {row.verifiedContributions} aportes · {row.extracurricularHours} h
          </p>
          <span className="text-muted-foreground">
            Meta activa: &gt;= 3 ap. / 4 sem.
          </span>
        </div>
      ),
    },
    {
      key: 'certificate',
      header: 'Certificado DSC UNI',
      render: (row) => {
        const eligible = row.verifiedContributions >= 3;
        return (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={eligible ? 'success' : 'warning'}>
              {eligible
                ? 'Habilitado Cert. DSC UNI'
                : `En progreso (${row.verifiedContributions}/3 ap.)`}
            </Badge>
            {eligible && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedCertPerson(row)}
              >
                Ver constancia
              </Button>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => (
        <Badge
          variant={
            row.status === 'active'
              ? 'success'
              : row.status === 'past'
              ? 'default'
              : 'warning'
          }
        >
          {row.status === 'active'
            ? 'Vigente'
            : row.status === 'past'
            ? 'Histórico'
            : 'Sin cargo'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Directorio de Miembros"
        icon="Users"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Icon name="UserPlus" className="h-4 w-4" />
            <span>Nueva persona</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Integrantes en Vista"
          value={filtered.length}
          trend={`${people.length} en padrón`}
          trendStatus="info"
          icon="Users"
        />
        <StatCard
          label="Habilitados Cert."
          value={`${totalEligibleForCert}/${people.length}`}
          trend=">= 3 aportes (4 sem.)"
          trendStatus="success"
          icon="Award"
        />
        <StatCard
          label="Horas Acreditadas"
          value={`${totalExtracurricularHours} h`}
          trend="Acumuladas en ciclo"
          trendStatus="info"
          icon="Clock"
        />
      </div>

      {!queryCheck.safe && (
        <Alert
          variant="danger"
          title="Búsqueda no permitida"
          description={queryCheck.reason}
        />
      )}

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: 'active', label: 'Con cargo vigente' },
              { value: 'past', label: 'Solo históricos' },
              { value: 'all', label: 'Todos' },
            ] as const
          ).map((opt) => (
            <Button
              key={opt.value}
              size="sm"
              variant={statusFilter === opt.value ? 'primary' : 'outline'}
              onClick={() => setStatusFilter(opt.value)}
            >
              {opt.label}
            </Button>
          ))}

          {(
            [
              { value: 'ALL', label: 'Todo estado cert.' },
              { value: 'ELIGIBLE', label: 'Habilitados Cert. (>=3 ap.)' },
              { value: 'IN_PROGRESS', label: 'En riesgo (<3 ap.)' },
            ] as const
          ).map((opt) => (
            <Button
              key={opt.value}
              size="sm"
              variant={certFilter === opt.value ? 'secondary' : 'ghost'}
              onClick={() => setCertFilter(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>

        <div className="w-full lg:w-80">
          <Input
            placeholder="Buscar por nombre, correo o especialización..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            error={!queryCheck.safe ? queryCheck.reason : undefined}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.slug}
        emptyTitle="Nadie coincide con los filtros"
        emptyDescription="Prueba cambiando el filtro entre vigentes, históricos o estado de certificación."
      />

      {/* Modal: Alta de Miembro con Métricas Playbook */}
      <ModalDialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva persona en el directorio (Playbook P&G)"
      >
        <form onSubmit={handleCreatePerson} className="space-y-4">
          {formError && (
            <Alert
              variant="danger"
              title="Bloqueado por @repo/security"
              description={formError}
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nombres"
              placeholder="Ej. Valeria"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
            <Input
              label="Apellidos"
              placeholder="Ej. Galindez"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Correo de vinculación (linkEmail)"
              type="email"
              placeholder="valeria@uni.edu.pe"
              value={linkEmail}
              onChange={(e) => setLinkEmail(e.target.value)}
            />
            <Input
              label="Especialización / Rol Playbook"
              placeholder="Ej. Project Manager (PM), Data & IA, Brander"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Nivel Jerárquico"
              value={level}
              onChange={(e) => setLevel(e.target.value as MembershipLevel)}
              options={[
                { value: 'BOARD', label: 'Core Team (BOARD)' },
                { value: 'DIRECTOR', label: 'Dirección (DIRECTOR)' },
                { value: 'LEADER', label: 'Liderazgo / PM (LEADER)' },
                { value: 'SQUAD_LEAD', label: 'Squad Lead (SQUAD_LEAD)' },
                { value: 'VOLUNTEER', label: 'Voluntariado (VOLUNTEER)' },
              ]}
            />
            <Input
              label="Etiqueta de Cargo"
              placeholder="Ej. Voluntario Activo"
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
            />
            <Select
              label="Área o Squad"
              value={unitName}
              onChange={(e) => setUnitName(e.target.value)}
              options={[
                { value: 'Proyectos Estudiantiles', label: 'Proyectos Estudiantiles' },
                { value: 'Capacitación y Empleabilidad', label: 'Capacitación y Empleabilidad' },
                { value: 'Competencias e Innovación', label: 'Competencias e Innovación (ATID)' },
                { value: 'Marketing y Diseño', label: 'Marketing y Diseño' },
                { value: 'Audiovisual y Redes', label: 'Audiovisual y Redes' },
                { value: 'Relaciones Públicas', label: 'Relaciones Públicas' },
                { value: 'People and Growth', label: 'People and Growth (P&G)' },
                { value: 'Squad AWS', label: 'Squad AWS' },
                { value: 'Squad Google Cloud', label: 'Squad Google Cloud' },
                { value: 'Squad Microsoft', label: 'Squad Microsoft' },
              ]}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Aportes verificados iniciales"
              type="number"
              min={0}
              value={verifiedContributions}
              onChange={(e) => setVerifiedContributions(e.target.value)}
            />
            <Input
              label="Horas extracurriculares acumuladas"
              type="number"
              min={0}
              value={extracurricularHours}
              onChange={(e) => setExtracurricularHours(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Dar de alta
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Previsualización de Constancia / Certificado DSC UNI */}
      <ModalDialog
        isOpen={Boolean(selectedCertPerson)}
        onClose={() => setSelectedCertPerson(null)}
        title="Constancia de Habilitación — Certificado Oficial DSC UNI"
      >
        {selectedCertPerson && (
          <div className="space-y-4">
            <div className="rounded-md border border-subtle bg-surface-elevated p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="primary">Developer Student Club UNI</Badge>
                <Badge variant="success">Habilitado (&gt;= 3 aportes)</Badge>
              </div>
              <h4 className="text-lg font-bold text-foreground">
                {selectedCertPerson.firstName} {selectedCertPerson.lastName}
              </h4>
              <p className="text-xs text-muted-foreground">
                Por su participación activa como{' '}
                <strong className="text-foreground">
                  {selectedCertPerson.roleLabel} ({selectedCertPerson.specialization})
                </strong>{' '}
                en la unidad de{' '}
                <strong className="text-foreground">
                  {selectedCertPerson.unitName ?? 'CORE TEAM'}
                </strong>{' '}
                durante el periodo{' '}
                <strong className="text-foreground">
                  {selectedCertPerson.term}
                </strong>
                .
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="rounded-md border border-subtle bg-surface p-3">
                  <span className="text-muted-foreground block">
                    Aportes Verificados
                  </span>
                  <strong className="text-base text-primary">
                    {selectedCertPerson.verifiedContributions} entregables
                  </strong>
                </div>
                <div className="rounded-md border border-subtle bg-surface p-3">
                  <span className="text-muted-foreground block">
                    Horas Extracurriculares
                  </span>
                  <strong className="text-base text-primary">
                    {selectedCertPerson.extracurricularHours} horas académicas
                  </strong>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="primary"
                onClick={() => setSelectedCertPerson(null)}
              >
                Cerrar previsualización
              </Button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
