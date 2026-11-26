'use client';

import * as React from 'react';
import { sanitizeText, validateSafeInput } from '@repo/security';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  DataTable,
  Icon,
  Input,
  ModalDialog,
  PageHeader,
  Select,
  type BadgeVariant,
  type DataTableColumn,
} from '@repo/ui';

type UnitKind = 'DIRECTORATE' | 'SQUAD';
type AreaCategory = 'PROGRAMA' | 'TRANSVERSAL' | 'SQUAD';

interface AdminTeamUnitRow {
  slug: string;
  code: string;
  name: string;
  kind: UnitKind;
  areaCategory: AreaCategory;
  directorName: string;
  padrinosCore: string[];
  specializations: string[];
  isActive: boolean;
  displayOrder: number;
  memberships: number;
}

const CATEGORY_BADGE_VARIANT: Record<AreaCategory, BadgeVariant> = {
  PROGRAMA: 'primary',
  TRANSVERSAL: 'info',
  SQUAD: 'warning',
};

const INITIAL_UNITS: AdminTeamUnitRow[] = [
  {
    slug: 'capacitaciones',
    code: 'CAP',
    name: 'Capacitación y Empleabilidad',
    kind: 'DIRECTORATE',
    areaCategory: 'PROGRAMA',
    directorName: 'Eduardo / Jhoveran',
    padrinosCore: ['Eduardo'],
    specializations: ['Data & AI', 'Cloud Computing', 'Desarrollo Web', 'Mentoría & Empleabilidad'],
    isActive: true,
    displayOrder: 1,
    memberships: 8,
  },
  {
    slug: 'atid',
    code: 'ATID',
    name: 'Competencias e Innovación (ATID)',
    kind: 'DIRECTORATE',
    areaCategory: 'PROGRAMA',
    directorName: 'Fernando / Renzo',
    padrinosCore: ['Johanna', 'Lindher'],
    specializations: ['Hackathons', 'Datathons & IA', 'Pitch & Innovación'],
    isActive: true,
    displayOrder: 2,
    memberships: 7,
  },
  {
    slug: 'proyectos',
    code: 'PROY',
    name: 'Proyectos Estudiantiles',
    kind: 'DIRECTORATE',
    areaCategory: 'PROGRAMA',
    directorName: 'Gerson / Cristhian',
    padrinosCore: ['Eduardo'],
    specializations: ['Project Manager (PM)', 'Desarrollo de Software', 'Data & IA', 'Investigación'],
    isActive: true,
    displayOrder: 3,
    memberships: 14,
  },
  {
    slug: 'marketing',
    code: 'MKT',
    name: 'Marketing y Diseño',
    kind: 'DIRECTORATE',
    areaCategory: 'TRANSVERSAL',
    directorName: 'Amir / Naylyn',
    padrinosCore: ['Johanna', 'Eduardo'],
    specializations: ['Brander (Diseño Canva)', 'CManager (Redes)', 'Merchandiser'],
    isActive: true,
    displayOrder: 4,
    memberships: 12,
  },
  {
    slug: 'audiovisual',
    code: 'AV',
    name: 'Audiovisual y Redes',
    kind: 'DIRECTORATE',
    areaCategory: 'TRANSVERSAL',
    directorName: 'María',
    padrinosCore: ['Lindher'],
    specializations: ['Edición Reels & TikTok', 'Producción Podcast', 'Fotografía de Eventos'],
    isActive: true,
    displayOrder: 5,
    memberships: 6,
  },
  {
    slug: 'rrpp',
    code: 'RRPP',
    name: 'Relaciones Públicas',
    kind: 'DIRECTORATE',
    areaCategory: 'TRANSVERSAL',
    directorName: 'Elena / Edward',
    padrinosCore: ['Alexandra'],
    specializations: ['Alianzas Corporativas', 'Visitas Técnicas', 'Gestión de Sponsors'],
    isActive: true,
    displayOrder: 6,
    memberships: 6,
  },
  {
    slug: 'people-and-growth',
    code: 'PYG',
    name: 'People and Growth (GTH)',
    kind: 'DIRECTORATE',
    areaCategory: 'TRANSVERSAL',
    directorName: 'Bruno / María P&G',
    padrinosCore: ['Alexandra'],
    specializations: ['Cultura & Clima', 'Certificación & Horas', 'Logística de Eventos'],
    isActive: true,
    displayOrder: 7,
    memberships: 7,
  },
  {
    slug: 'aws',
    code: 'AWS',
    name: 'Squad AWS SBG (Academia Oficial)',
    kind: 'SQUAD',
    areaCategory: 'SQUAD',
    directorName: 'César',
    padrinosCore: ['José Guerra'],
    specializations: ['AWS Cloud Practitioner', 'Arquitectura Serverless', 'Laboratorios EC2/S3'],
    isActive: true,
    displayOrder: 8,
    memberships: 6,
  },
  {
    slug: 'google',
    code: 'GOOGLE',
    name: 'Squad Google Developer Technologies',
    kind: 'SQUAD',
    areaCategory: 'SQUAD',
    directorName: 'Diego Morales',
    padrinosCore: ['Lindher'],
    specializations: ['Google Cloud', 'Firebase & Flutter', 'Gemini AI'],
    isActive: true,
    displayOrder: 9,
    memberships: 6,
  },
  {
    slug: 'microsoft',
    code: 'MSFT',
    name: 'Squad Microsoft & Azure',
    kind: 'SQUAD',
    areaCategory: 'SQUAD',
    directorName: 'Valeria Quispe',
    padrinosCore: ['Eduardo'],
    specializations: ['Azure Cloud', 'GitHub Copilot', 'Power BI & Data'],
    isActive: true,
    displayOrder: 10,
    memberships: 5,
  },
  {
    slug: 'ibm-legacy',
    code: 'IBM',
    name: 'IBM Cloud (Histórico)',
    kind: 'SQUAD',
    areaCategory: 'SQUAD',
    directorName: 'Histórico',
    padrinosCore: ['José Guerra'],
    specializations: ['Cloud Legacy'],
    isActive: false,
    displayOrder: 11,
    memberships: 2,
  },
];

export function PanelUnitsView() {
  const [units, setUnits] = React.useState<AdminTeamUnitRow[]>(INITIAL_UNITS);
  const [categoryFilter, setCategoryFilter] = React.useState<'ALL' | AreaCategory>('ALL');
  const [hideRetired, setHideRetired] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);

  const [code, setCode] = React.useState('');
  const [name, setName] = React.useState('');
  const [kind, setKind] = React.useState<UnitKind>('DIRECTORATE');
  const [areaCategory, setAreaCategory] = React.useState<AreaCategory>('PROGRAMA');
  const [directorName, setDirectorName] = React.useState('');
  const [padrinosStr, setPadrinosStr] = React.useState('');
  const [specializationsStr, setSpecializationsStr] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);

  const canReorder = categoryFilter === 'ALL' && !hideRetired;

  const filtered = React.useMemo(() => {
    return [...units]
      .filter((u) => {
        if (categoryFilter !== 'ALL' && u.areaCategory !== categoryFilter) {
          return false;
        }
        if (hideRetired && !u.isActive) return false;
        return true;
      })
      .sort(
        (a, b) =>
          a.displayOrder - b.displayOrder || a.slug.localeCompare(b.slug)
      );
  }, [units, categoryFilter, hideRetired]);

  const swapOrder = (slugA: string, slugB: string) => {
    setUnits((prev) => {
      const unitA = prev.find((u) => u.slug === slugA);
      const unitB = prev.find((u) => u.slug === slugB);
      if (!unitA || !unitB) return prev;
      const orderA = unitB.displayOrder;
      const orderB = unitA.displayOrder;
      return prev.map((u) => {
        if (u.slug === slugA) return { ...u, displayOrder: orderA };
        if (u.slug === slugB) return { ...u, displayOrder: orderB };
        return u;
      });
    });
  };

  const handleCreateUnit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    for (const val of [code, name, directorName, padrinosStr, specializationsStr]) {
      const check = validateSafeInput(val, 200);
      if (!check.safe) {
        setFormError(`[${check.threatType}] ${check.reason}`);
        return;
      }
    }

    const cleanName = sanitizeText(name, 80);
    const cleanCode =
      sanitizeText(code, 12).toUpperCase() ||
      cleanName.slice(0, 4).toUpperCase();
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const padrinos = sanitizeText(padrinosStr, 150)
      .split(',')
      .map((s) => sanitizeText(s, 40))
      .filter(Boolean);

    const specs = sanitizeText(specializationsStr, 250)
      .split(',')
      .map((s) => sanitizeText(s, 50))
      .filter(Boolean);

    setUnits((prev) => [
      ...prev,
      {
        slug,
        code: cleanCode,
        name: cleanName,
        kind,
        areaCategory,
        directorName: sanitizeText(directorName, 60) || 'Por asignar',
        padrinosCore: padrinos.length > 0 ? padrinos : ['Core Team'],
        specializations: specs.length > 0 ? specs : ['General'],
        isActive: true,
        displayOrder: prev.length + 1,
        memberships: 0,
      },
    ]);
    setCode('');
    setName('');
    setDirectorName('');
    setModalOpen(false);
  };

  const columns: DataTableColumn<AdminTeamUnitRow>[] = [
    {
      key: 'name',
      header: 'Unidad & Categoría Playbook',
      render: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="outline">{row.code}</Badge>
            <p className="font-bold text-primary">{row.name}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={CATEGORY_BADGE_VARIANT[row.areaCategory]}>
              {row.areaCategory}
            </Badge>
            <span className="text-xs font-mono text-muted-foreground">
              {row.slug} · Dir: {row.directorName}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'padrinos',
      header: 'Padrino(s) Core',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.padrinosCore.map((p) => (
            <Badge key={p} variant="primary">
              {p}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'specializations',
      header: 'Especializaciones / Líneas',
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {row.specializations.map((sp) => (
            <Badge key={sp} variant="default">
              {sp}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'memberships',
      header: 'Cargos',
      render: (row) =>
        row.memberships === 0 ? (
          <span className="text-xs text-muted-foreground">Ninguno</span>
        ) : (
          <span className="font-semibold">{row.memberships}</span>
        ),
    },
    {
      key: 'order',
      header: 'Orden',
      render: (row) => {
        const idx = filtered.findIndex((u) => u.slug === row.slug);
        const prevUnit = idx > 0 ? filtered[idx - 1] : undefined;
        const nextUnit =
          idx < filtered.length - 1 ? filtered[idx + 1] : undefined;

        return (
          <div className="flex items-center gap-1.5">
            <span className="font-mono w-6">{row.displayOrder}</span>
            <Button
              size="sm"
              variant="outline"
              disabled={!canReorder || !prevUnit}
              aria-label={`Subir ${row.name}`}
              onClick={() => prevUnit && swapOrder(row.slug, prevUnit.slug)}
            >
              ↑
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!canReorder || !nextUnit}
              aria-label={`Bajar ${row.name}`}
              onClick={() => nextUnit && swapOrder(row.slug, nextUnit.slug)}
            >
              ↓
            </Button>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Badge variant={row.isActive ? 'success' : 'default'}>
            {row.isActive ? 'Activa' : 'Retirada'}
          </Badge>
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              setUnits((prev) =>
                prev.map((u) =>
                  u.slug === row.slug ? { ...u, isActive: !u.isActive } : u
                )
              )
            }
          >
            {row.isActive ? 'Retirar' : 'Reactivar'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Unidades, Áreas y Squads"
        icon="FolderKanban"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Icon name="Plus" className="h-4 w-4" />
            <span>Nueva unidad</span>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: 'ALL', label: 'Todas' },
              { value: 'PROGRAMA', label: 'Programa' },
              { value: 'TRANSVERSAL', label: 'Transversal' },
              { value: 'SQUAD', label: 'Squads Tech' },
            ] as const
          ).map((opt) => (
            <Button
              key={opt.value}
              size="sm"
              variant={categoryFilter === opt.value ? 'primary' : 'outline'}
              onClick={() => setCategoryFilter(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={hideRetired ? 'primary' : 'outline'}
            onClick={() => setHideRetired((prev) => !prev)}
          >
            {hideRetired ? 'Mostrando solo activas' : 'Ocultar retiradas'}
          </Button>
        </div>
      </div>

      {!canReorder && (
        <Alert
          variant="info"
          title="Reordenamiento desactivado con filtros activos"
          description="Quita los filtros para reordenar: las flechas intercambian con la fila vecina del catálogo completo."
        />
      )}

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.slug}
      />

      <ModalDialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva unidad / área del Playbook"
      >
        <form onSubmit={handleCreateUnit} className="space-y-4">
          {formError && (
            <Alert
              variant="danger"
              title="Bloqueado por @repo/security"
              description={formError}
            />
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Código Corto"
              placeholder="Ej. CYBER"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
            <div className="sm:col-span-2">
              <Input
                label="Nombre de la Unidad"
                placeholder="Ej. Ciberseguridad / Squad Oracle"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Tipo de Unidad (Kind)"
              value={kind}
              onChange={(e) => {
                const nextKind = e.target.value as UnitKind;
                setKind(nextKind);
                if (nextKind === 'SQUAD') setAreaCategory('SQUAD');
              }}
              options={[
                { value: 'DIRECTORATE', label: 'Dirección (DIRECTORATE)' },
                { value: 'SQUAD', label: 'Squad (SQUAD)' },
              ]}
            />

            <Select
              label="Categoría Playbook DSC UNI"
              value={areaCategory}
              onChange={(e) => setAreaCategory(e.target.value as AreaCategory)}
              options={[
                { value: 'PROGRAMA', label: 'Área de Programa (PROGRAMA)' },
                { value: 'TRANSVERSAL', label: 'Área Transversal (TRANSVERSAL)' },
                { value: 'SQUAD', label: 'Squad Tecnológico (SQUAD)' },
              ]}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Director(a) o Líder"
              placeholder="Ej. Fernando / Renzo"
              value={directorName}
              onChange={(e) => setDirectorName(e.target.value)}
            />
            <Input
              label="Padrino(s) del Core Team (separados por coma)"
              placeholder="Johanna, Eduardo"
              value={padrinosStr}
              onChange={(e) => setPadrinosStr(e.target.value)}
            />
          </div>

          <Input
            label="Especializaciones / Roles de voluntario (separados por coma)"
            placeholder="Project Manager (PM), Data & IA, Cloud"
            value={specializationsStr}
            onChange={(e) => setSpecializationsStr(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Crear unidad
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
