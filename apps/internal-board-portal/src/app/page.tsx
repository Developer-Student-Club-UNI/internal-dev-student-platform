'use client';

import * as React from 'react';
import Link from 'next/link';
import { can, useAuth } from '@repo/auth';
import { sanitizeText, sanitizeUrl, validateSafeInput } from '@repo/security';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Icon,
  Input,
  PageHeader,
  StatCard,
  Textarea,
} from '@repo/ui';

interface CoreSponsoredAreaCard {
  id: string;
  code: string;
  shortName: string;
  category: 'PROGRAMA' | 'TRANSVERSAL' | 'SQUAD';
  directorName: string;
  padrinoNames: string;
  coreNeeds: string;
  tasksCompleted: number;
  tasksTotal: number;
  tasksInReview: number;
}

interface QuickReviewDeliverable {
  id: string;
  code: string;
  title: string;
  areaCode: string;
  volunteerName: string;
  loggedHours: number;
  evidenceUrl: string;
  evidenceNote: string;
  status: 'EN_REVISION' | 'COMPLETADA' | 'OBSERVADA';
  directorFeedback?: string;
}

const SPONSORED_AREAS_SUMMARY: CoreSponsoredAreaCard[] = [
  {
    id: 'area-cap',
    code: 'CAP',
    shortName: 'Capacitación y Empleabilidad',
    category: 'PROGRAMA',
    directorName: 'Eduardo',
    padrinoNames: 'Eduardo (Tesorero Core)',
    coreNeeds: 'Validación del sistema único de bolsa de speakers y mentores.',
    tasksCompleted: 7,
    tasksTotal: 9,
    tasksInReview: 1,
  },
  {
    id: 'area-atid',
    code: 'ATID',
    shortName: 'Competencias e Innovación (ATID)',
    category: 'PROGRAMA',
    directorName: 'Fernando',
    padrinoNames: 'Johanna & Lindher',
    coreNeeds: 'Definir nombre definitivo del área y viáticos para finales presenciales.',
    tasksCompleted: 5,
    tasksTotal: 8,
    tasksInReview: 1,
  },
  {
    id: 'area-proy',
    code: 'PROY',
    shortName: 'Proyectos Estudiantiles',
    category: 'PROGRAMA',
    directorName: 'Gerson',
    padrinoNames: 'Eduardo (Tesorero Core)',
    coreNeeds: 'Presupuesto de créditos Cloud para despliegue de los 3 proyectos principales.',
    tasksCompleted: 10,
    tasksTotal: 12,
    tasksInReview: 1,
  },
  {
    id: 'area-mkt',
    code: 'MKT',
    shortName: 'Marketing y Diseño',
    category: 'TRANSVERSAL',
    directorName: 'Amir',
    padrinoNames: 'Johanna & Eduardo',
    coreNeeds: 'Prioridad clara del Core cuando dos iniciativas pidan difusión urgente a la vez.',
    tasksCompleted: 8,
    tasksTotal: 10,
    tasksInReview: 1,
  },
  {
    id: 'area-pyg',
    code: 'PYG',
    shortName: 'People and Growth',
    category: 'TRANSVERSAL',
    directorName: 'Bruno',
    padrinoNames: 'Alexandra (Vicepresidenta)',
    coreNeeds: 'Firma oportuna de certificados de voluntariado con horas extracurriculares.',
    tasksCompleted: 6,
    tasksTotal: 7,
    tasksInReview: 0,
  },
  {
    id: 'squad-aws',
    code: 'AWS',
    shortName: 'Squad AWS SBG',
    category: 'SQUAD',
    directorName: 'César',
    padrinoNames: 'José Guerra (Asesor Core)',
    coreNeeds: 'Renovación de vouchers de práctica Cloud Practitioner para cohorte.',
    tasksCompleted: 7,
    tasksTotal: 9,
    tasksInReview: 0,
  },
];

const INITIAL_QUICK_DELIVERABLES: QuickReviewDeliverable[] = [
  {
    id: 'rev-101',
    code: 'PROY-101',
    title: 'Implementar módulo de exportación PDF en Generador de Horarios FIEE',
    areaCode: 'PROY',
    volunteerName: 'Jeanpier Mendoza',
    loggedHours: 7.5,
    evidenceUrl: 'https://github.com/dsc-uni/trikaweb-horarios/pull/42',
    evidenceNote:
      'PR #42 listo con pruebas unitarias y previsualización responsiva del horario exportado.',
    status: 'EN_REVISION',
  },
  {
    id: 'rev-102',
    code: 'MKT-201',
    title: 'Diseñar pack de 4 flyers en Canva para Bootcamp Data Sprint y Tech Round',
    areaCode: 'MKT',
    volunteerName: 'Lucía Paredes',
    loggedHours: 5,
    evidenceUrl: 'https://www.canva.com/design/DAFv5nFMQKc/view',
    evidenceNote:
      'Plantillas listas en Canva con tendencias actuales y formatos oficiales DSC UNI.',
    status: 'EN_REVISION',
  },
  {
    id: 'rev-105',
    code: 'ATID-101',
    title: 'Consolidar calendario de Hackathons y conformar 4 equipos concursables',
    areaCode: 'ATID',
    volunteerName: 'Mateo Huamán',
    loggedHours: 6,
    evidenceUrl: 'https://docs.google.com/spreadsheets/d/dsc-uni-hackathons-2026',
    evidenceNote:
      'Equipos conformados (4 equipos de 4 integrantes cada uno) con roles asignados.',
    status: 'EN_REVISION',
  },
];

function normalizeSkillsList(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw.split(',')) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

export default function InternalPortalDashboardPage() {
  const { user, csrfToken, verifyMutationCsrf } = useAuth();
  const canValidateDeliverables = can(user.role, 'project:write');
  const isBoardOrCore = user.role === 'admin' || user.role === 'board';
  const [activeTab, setActiveTab] = React.useState<'OPERATIVO' | 'PERFIL'>(
    'OPERATIVO'
  );

  const nameParts = user.name.replace(/\s*\([^)]*\)\s*/g, '').split(' ');
  const [firstName, setFirstName] = React.useState(nameParts[0] ?? 'Mateo');
  const [lastName, setLastName] = React.useState(
    nameParts.slice(1).join(' ') || 'Vargas'
  );
  const [career, setCareer] = React.useState('Ingeniería de Sistemas');
  const [linkedinUrl, setLinkedinUrl] = React.useState(
    'https://linkedin.com/in/dsc-uni'
  );
  const [githubUrl, setGithubUrl] = React.useState(
    'https://github.com/dsc-uni'
  );
  const [about, setAbout] = React.useState(
    'Integrante activo del Developer Student Club UNI. Apasionado por el desarrollo de software, ciencia de datos y comunidades open-source.'
  );
  const [skillsInput, setSkillsInput] = React.useState(
    'React, TypeScript, Next.js, Python, Cloud'
  );
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);

  const [verifiedContributions, setVerifiedContributions] = React.useState(4);
  const [extracurricularHours, setExtracurricularHours] = React.useState(34);
  const [deliverables, setDeliverables] = React.useState<
    QuickReviewDeliverable[]
  >(INITIAL_QUICK_DELIVERABLES);
  const [reviewFeedbackMap, setReviewFeedbackMap] = React.useState<
    Record<string, string>
  >({});
  const [reviewNotice, setReviewNotice] = React.useState<string | null>(null);
  const [reviewError, setReviewError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const clean = user.name.replace(/\s*\([^)]*\)\s*/g, '').split(' ');
    setFirstName(clean[0] ?? 'Usuario');
    setLastName(clean.slice(1).join(' ') || 'DSC');
  }, [user.name]);

  const parsedSkills = React.useMemo(
    () => normalizeSkillsList(skillsInput),
    [skillsInput]
  );

  const pendingDeliverables = React.useMemo(
    () => deliverables.filter((d) => d.status === 'EN_REVISION'),
    [deliverables]
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavedNotice(null);

    if (!verifyMutationCsrf(csrfToken)) {
      setFormError('La sesión de seguridad ha expirado. Recarga la página e inténtalo de nuevo.');
      return;
    }

    const fieldsToValidate = [
      { name: 'Nombre', value: firstName },
      { name: 'Apellidos', value: lastName },
      { name: 'Carrera', value: career },
      { name: 'LinkedIn', value: linkedinUrl },
      { name: 'GitHub', value: githubUrl },
      { name: 'Sobre mí', value: about },
      { name: 'Skills', value: skillsInput },
    ];

    for (const field of fieldsToValidate) {
      const check = validateSafeInput(field.value);
      if (!check.safe) {
        setFormError(
          `[${check.threatType}] Campo "${field.name}": ${check.reason}`
        );
        return;
      }
    }

    const normalizedSkills = normalizeSkillsList(skillsInput);
    setFirstName(sanitizeText(firstName, 80));
    setLastName(sanitizeText(lastName, 80));
    setCareer(sanitizeText(career, 120));
    setAbout(sanitizeText(about, 600));
    setSkillsInput(normalizedSkills.join(', '));
    setSavedNotice('Cambios guardados.');
  };

  const handleQuickReview = (
    item: QuickReviewDeliverable,
    decision: 'APROBAR' | 'OBSERVAR'
  ) => {
    setReviewError(null);
    setReviewNotice(null);

    if (!canValidateDeliverables) {
      setReviewError(
        'Tu rol actual no tiene permisos para validar entregas.'
      );
      return;
    }

    if (!verifyMutationCsrf(csrfToken)) {
      setReviewError('La sesión de seguridad ha expirado. Recarga la página e inténtalo de nuevo.');
      return;
    }

    const rawNote =
      reviewFeedbackMap[item.id] ??
      (decision === 'APROBAR'
        ? 'Entregable revisado y validado conforme a los estándares del área.'
        : 'Por favor detallar o ajustar el entregable.');

    const check = validateSafeInput(rawNote, 300);
    if (!check.safe) {
      setReviewError(`[${check.threatType}] ${check.reason}`);
      return;
    }

    const cleanNote = sanitizeText(rawNote, 300);
    const isApproved = decision === 'APROBAR';

    setDeliverables((prev) =>
      prev.map((d) =>
        d.id === item.id
          ? {
              ...d,
              status: isApproved ? 'COMPLETADA' : 'OBSERVADA',
              directorFeedback: cleanNote,
            }
          : d
      )
    );

    if (isApproved) {
      setVerifiedContributions((prev) => prev + 1);
      setExtracurricularHours((prev) =>
        Number((prev + item.loggedHours).toFixed(1))
      );
    }

    setReviewNotice(
      isApproved
        ? `Entregable ${item.code} aprobado: +1 aporte verificado y +${item.loggedHours}h acreditadas a ${item.volunteerName}.`
        : `Entregable ${item.code} observado con feedback directivo.`
    );
  };

  const slug = `${firstName}-${lastName}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  const isCertEligible = verifiedContributions >= 3;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Panel Operativo DSC UNI"
        description="Seguimiento de metas, entregas verificables y perfil de integrante."
        badge="Ciclo 2026-II"
        icon="UserCheck"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/tareas">
              <Button size="sm" variant="outline">
                <Icon name="CheckCircle2" className="mr-1.5 h-4 w-4" />
                Tareas y Entregas
              </Button>
            </Link>
            <Link href="/okrs">
              <Button size="sm" variant="primary">
                <Icon name="Compass" className="mr-1.5 h-4 w-4" />
                OKRs por Área
              </Button>
            </Link>
          </div>
        }
      />

      {/* Navegación en 2 Pestañas Limpias */}
      <div className="flex flex-wrap items-center gap-2 border-b border-subtle pb-3">
        <Button
          size="sm"
          variant={activeTab === 'OPERATIVO' ? 'primary' : 'outline'}
          onClick={() => setActiveTab('OPERATIVO')}
        >
          <Icon name="Activity" className="mr-1.5 h-4 w-4" />
          Resumen Operativo
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'PERFIL' ? 'primary' : 'outline'}
          onClick={() => setActiveTab('PERFIL')}
        >
          <Icon name="UserCheck" className="mr-1.5 h-4 w-4" />
          Mi Perfil
        </Button>
      </div>

      {activeTab === 'OPERATIVO' ? (
        <div className="space-y-6">
          {/* Tarjetas KPI Operativas */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Miembros Activos"
              value="24"
              trend="10 áreas y squads"
              trendStatus="success"
              icon="Users"
            />
            <StatCard
              label="Iniciativas Activas"
              value="8"
              trend="En ejecución"
              trendStatus="info"
              icon="Rocket"
            />
            <StatCard
              label="Entregas por Validar"
              value={pendingDeliverables.length}
              trend="En revisión"
              trendStatus={
                pendingDeliverables.length > 0 ? 'warning' : 'success'
              }
              icon="Clock"
            />
            <StatCard
              label="Mis Aportes (4 sem.)"
              value={`${verifiedContributions}/3 · ${extracurricularHours}h`}
              trend={
                isCertEligible
                  ? 'Certificado habilitado'
                  : 'Meta: 3 aportes'
              }
              trendStatus={isCertEligible ? 'success' : 'warning'}
              icon="Award"
            />
          </div>

          {/* Validador Rápido de Entregas para Junta Directiva / Core */}
          {canValidateDeliverables && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Entregas Pendientes de Validación</CardTitle>
                  <Link href="/tareas">
                    <Button size="sm" variant="outline">
                      Abrir tablero completo
                      <Icon name="ArrowRight" className="ml-1.5 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {reviewError && (
                  <Alert
                    variant="danger"
                    title="No se pudo procesar la revisión"
                    description={reviewError}
                  />
                )}

                {reviewNotice && (
                  <Alert
                    variant="success"
                    title="Revisión registrada"
                    description={reviewNotice}
                  />
                )}

                {pendingDeliverables.length === 0 ? (
                  <Alert
                    variant="info"
                    title="Sin entregas pendientes"
                    description="Todas las entregas en revisión han sido procesadas."
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {pendingDeliverables.map((item) => (
                      <div
                        key={item.id}
                        className="space-y-3 rounded-md border border-subtle bg-surface-elevated p-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="primary">{item.code}</Badge>
                            <Badge variant="warning">EN REVISIÓN</Badge>
                          </div>
                          <h4 className="text-sm font-bold text-foreground">
                            {item.title}
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            {item.volunteerName} · {item.loggedHours}h
                          </p>
                        </div>

                        <p className="rounded-md border border-subtle bg-surface p-2.5 text-xs text-muted-foreground">
                          &ldquo;{item.evidenceNote}&rdquo;
                        </p>

                        <Input
                          label="Comentario (opcional)"
                          placeholder="Cumple los criterios de aceptación..."
                          value={reviewFeedbackMap[item.id] ?? ''}
                          onChange={(e) =>
                            setReviewFeedbackMap((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <a
                            href={sanitizeUrl(item.evidenceUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                          >
                            <Icon name="ExternalLink" className="h-3.5 w-3.5" />
                            Ver evidencia
                          </a>

                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleQuickReview(item, 'OBSERVAR')
                              }
                            >
                              Observar
                            </Button>
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => handleQuickReview(item, 'APROBAR')}
                            >
                              Aprobar (+1 Aporte)
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Panel de Padrinazgo del Core (solo para Core y Junta Directiva) */}
          {isBoardOrCore ? (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Estado y Padrinazgo por Área</CardTitle>
                  <Link href="/okrs">
                    <Button size="sm" variant="outline">
                      Ver OKRs
                      <Icon name="ArrowRight" className="ml-1.5 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {SPONSORED_AREAS_SUMMARY.map((area) => (
                    <div
                      key={area.id}
                      className="flex flex-col justify-between gap-3 rounded-md border border-subtle bg-surface-elevated p-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="primary">{area.code}</Badge>
                          <Badge variant="outline">{area.category}</Badge>
                        </div>
                        <h3 className="text-sm font-bold text-foreground">
                          {area.shortName}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Dir: <strong className="text-foreground">{area.directorName}</strong> · Padrino: <strong className="text-primary">{area.padrinoNames}</strong>
                        </p>
                        <p className="text-xs text-muted-foreground pt-1">
                          {area.coreNeeds}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-subtle pt-2.5 text-xs">
                        <span className="text-muted-foreground">
                          {area.tasksCompleted}/{area.tasksTotal} tareas
                        </span>
                        {area.tasksInReview > 0 ? (
                          <Badge variant="warning">
                            {area.tasksInReview} en revisión
                          </Badge>
                        ) : (
                          <Badge variant="success">Al día</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>Accesos Rápidos de Voluntario / Miembro</CardTitle>
                    <CardDescription>
                      Registra tus entregas verificables o consulta las metas semestrales de tu área.
                    </CardDescription>
                  </div>
                  <Badge variant={isCertEligible ? 'success' : 'warning'}>
                    {isCertEligible ? 'Certificado habilitado' : 'En progreso (meta: 3 aportes)'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Link href="/tareas">
                  <Button variant="primary">
                    <Icon name="CheckCircle2" className="mr-1.5 h-4 w-4" />
                    Entregar evidencia en Tareas
                  </Button>
                </Link>
                <Link href="/pedidos">
                  <Button variant="outline">
                    <Icon name="Layers" className="mr-1.5 h-4 w-4" />
                    Consultar Pedidos Inter-Área
                  </Button>
                </Link>
                <Link href="/okrs">
                  <Button variant="outline">
                    <Icon name="Compass" className="mr-1.5 h-4 w-4" />
                    Revisar OKRs de mi Área
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Bloque de Credencial de Cuenta */}
          <Card>
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Cuenta institucional
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-base font-bold text-foreground">
                    {user.email}
                  </span>
                  <Badge variant="success">Verificado</Badge>
                  <Badge variant="primary">{user.department}</Badge>
                </div>
              </div>

              {user.role !== 'member' && (
                <div className="rounded-sm border border-subtle bg-background px-4 py-2.5 text-xs">
                  <span className="block text-muted-foreground">
                    Enlace en directorio:
                  </span>
                  <code className="font-semibold text-primary">
                    /team?member={slug}
                  </code>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Formulario Editable: Mi perfil del equipo */}
          <Card>
            <CardHeader>
              <CardTitle>Ficha pública del directorio</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nombre"
                    placeholder="Julio Alfonso"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                  <Input
                    label="Apellidos"
                    placeholder="Suárez Durand"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>

                <Input
                  label="Carrera"
                  placeholder="Ingeniería de Sistemas"
                  value={career}
                  onChange={(e) => setCareer(e.target.value)}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="LinkedIn"
                    placeholder="https://linkedin.com/in/..."
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                  />
                  <Input
                    label="GitHub"
                    placeholder="https://github.com/..."
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                  />
                </div>

                <Textarea
                  label="Sobre mí"
                  placeholder="Cuéntanos sobre ti..."
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                />

                <div className="space-y-2">
                  <Input
                    label="Skills (separadas por comas)"
                    placeholder="React, Figma, Scrum"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                  />
                  {parsedSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {parsedSkills.map((skill) => (
                        <Badge key={skill} variant="primary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {formError && (
                  <Alert
                    variant="danger"
                    title="Error de validación"
                    description={formError}
                  />
                )}

                {savedNotice && (
                  <Alert
                    variant="success"
                    title={savedNotice}
                    description="Tu ficha del equipo ha sido actualizada."
                  />
                )}

                <div className="flex items-center justify-end pt-2">
                  <Button type="submit" variant="primary">
                    <Icon name="CheckCircle2" className="h-4 w-4" />
                    <span>Guardar cambios</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
