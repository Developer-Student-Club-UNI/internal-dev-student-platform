'use client';

import * as React from 'react';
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
  PageHeader,
  Select,
  type DataTableColumn,
} from '@repo/ui';

interface AcademicTermItem {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  isCurrent: boolean;
  membershipsCount: number;
}

interface ContactMessageItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  organization: string | null;
  message: string;
  createdAt: string;
}

const INITIAL_TERMS: AcademicTermItem[] = [
  {
    id: 'term-2026-2',
    name: '2026-II',
    startsOn: '2026-08-17',
    endsOn: '2026-12-18',
    isCurrent: true,
    membershipsCount: 24,
  },
  {
    id: 'term-2026-1',
    name: '2026-I',
    startsOn: '2026-03-16',
    endsOn: '2026-07-24',
    isCurrent: false,
    membershipsCount: 19,
  },
  {
    id: 'term-2025-2',
    name: '2025-II',
    startsOn: '2025-08-18',
    endsOn: '2025-12-19',
    isCurrent: false,
    membershipsCount: 15,
  },
];

const INITIAL_MESSAGES: ContactMessageItem[] = [
  {
    id: 'msg-01',
    firstName: 'Andrea',
    lastName: 'Villanueva',
    email: 'andrea.villanueva@uni.edu.pe',
    phone: '987654321',
    organization: 'Facultad de Ingeniería Industrial y de Sistemas (FIIS)',
    message:
      'Hola equipo de DSC UNI, me gustaría saber cuándo abrirán la próxima convocatoria para el área de Inteligencia Artificial y Ciencia de Datos.',
    createdAt: '10 nov 2026, 16:40',
  },
  {
    id: 'msg-02',
    firstName: 'Carlos',
    lastName: 'Mendoza',
    email: 'cmendoza@techcorp.pe',
    phone: '998112233',
    organization: 'TechCorp Perú',
    message:
      'Buenas tardes, estamos interesados en patrocinar el próximo Hackathon universitario y ofrecer mentores técnicos en arquitectura Cloud.',
    createdAt: '09 nov 2026, 11:15',
  },
  {
    id: 'msg-03',
    firstName: 'Lucía',
    lastName: 'Paredes',
    email: 'lucia.paredes@gmail.com',
    phone: '945678123',
    organization: null,
    message:
      '¡Hola! Vi el afiche del taller de Desarrollo Móvil con Kotlin y quería confirmar si los estudiantes de otras universidades también podemos recibir constancia de participación.',
    createdAt: '08 nov 2026, 19:05',
  },
];

export function PanelSiteView() {
  const [activeTab, setActiveTab] = React.useState<
    'SITIO' | 'CICLOS' | 'MENSAJES'
  >('SITIO');

  // Estado pestaña 1: Sitio Público
  const [email, setEmail] = React.useState('dsc@gmail.com');
  const [phone, setPhone] = React.useState('989098789');
  const [location, setLocation] = React.useState('Ubicación FIIE - UNI');
  const [schedule, setSchedule] = React.useState(
    'Lunes - Sábado (9:00-22:00)'
  );
  const [contactSaved, setContactSaved] = React.useState(false);

  const [linkedin, setLinkedin] = React.useState('https://linkedin.com');
  const [whatsapp, setWhatsapp] = React.useState(
    'https://wa.me/51989098789'
  );
  const [tiktok, setTiktok] = React.useState('https://tiktok.com');
  const [facebook, setFacebook] = React.useState('https://facebook.com');
  const [instagram, setInstagram] = React.useState('https://instagram.com');
  const [socialSaved, setSocialSaved] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Estado pestaña 2: Ciclos Académicos
  const [terms, setTerms] = React.useState<AcademicTermItem[]>(INITIAL_TERMS);
  const [termName, setTermName] = React.useState('');
  const [startsOn, setStartsOn] = React.useState('');
  const [endsOn, setEndsOn] = React.useState('');
  const [isCurrent, setIsCurrent] = React.useState('false');
  const [termNotice, setTermNotice] = React.useState<string | null>(null);

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setContactSaved(false);

    for (const val of [email, phone, location, schedule]) {
      const check = validateSafeInput(val);
      if (!check.safe) {
        setFormError(`[${check.threatType}] ${check.reason}`);
        return;
      }
    }
    setContactSaved(true);
  };

  const handleSaveSocial = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSocialSaved(false);

    for (const val of [linkedin, whatsapp, tiktok, facebook, instagram]) {
      const check = validateSafeInput(val);
      if (!check.safe) {
        setFormError(`[${check.threatType}] ${check.reason}`);
        return;
      }
    }
    setSocialSaved(true);
  };

  const handleCreateTerm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setTermNotice(null);

    const check = validateSafeInput(termName, 30);
    if (!check.safe) {
      setFormError(check.reason ?? 'Nombre de ciclo inválido.');
      return;
    }

    const cleanName = sanitizeText(termName, 30);
    if (!cleanName || !startsOn || !endsOn) {
      setFormError('Completa el nombre y las fechas del ciclo.');
      return;
    }

    const markCurrent = isCurrent === 'true';
    const nextTerm: AcademicTermItem = {
      id: `term-${Date.now()}`,
      name: cleanName,
      startsOn,
      endsOn,
      isCurrent: markCurrent,
      membershipsCount: 0,
    };

    setTerms((prev) =>
      markCurrent
        ? [nextTerm, ...prev.map((t) => ({ ...t, isCurrent: false }))]
        : [nextTerm, ...prev]
    );
    setTermName('');
    setStartsOn('');
    setEndsOn('');
    setIsCurrent('false');
    setTermNotice(`Ciclo ${cleanName} registrado.`);
  };

  const handleSetCurrentTerm = (id: string) => {
    setTerms((prev) =>
      prev.map((t) => ({ ...t, isCurrent: t.id === id }))
    );
    setTermNotice('Ciclo vigente actualizado.');
  };

  const termColumns: DataTableColumn<AcademicTermItem>[] = [
    {
      key: 'name',
      header: 'Ciclo',
      render: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-bold text-foreground">{row.name}</span>
          {row.isCurrent && <Badge variant="success">Vigente</Badge>}
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Periodo',
      render: (row) => (
        <span className="text-xs text-muted-foreground">
          {row.startsOn} → {row.endsOn}
        </span>
      ),
    },
    {
      key: 'memberships',
      header: 'Cargos asignados',
      render: (row) => (
        <span className="text-xs font-medium text-foreground">
          {row.membershipsCount} integrantes
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Acción',
      align: 'right',
      render: (row) =>
        !row.isCurrent ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleSetCurrentTerm(row.id)}
          >
            Marcar vigente
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Ciclo activo</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Configuración" icon="Globe" />

      {/* Pestañas de Configuración Unificada */}
      <div className="flex flex-wrap items-center gap-2 border-b border-subtle pb-3">
        <Button
          size="sm"
          variant={activeTab === 'SITIO' ? 'primary' : 'outline'}
          onClick={() => setActiveTab('SITIO')}
        >
          <Icon name="Globe" className="mr-1.5 h-4 w-4" />
          Sitio Público
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'CICLOS' ? 'primary' : 'outline'}
          onClick={() => setActiveTab('CICLOS')}
        >
          <Icon name="Clock" className="mr-1.5 h-4 w-4" />
          Ciclos Académicos ({terms.length})
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'MENSAJES' ? 'primary' : 'outline'}
          onClick={() => setActiveTab('MENSAJES')}
        >
          <Icon name="Mail" className="mr-1.5 h-4 w-4" />
          Mensajes de Contacto ({INITIAL_MESSAGES.length})
        </Button>
      </div>

      {formError && (
        <Alert
          variant="danger"
          title="Error de validación"
          description={formError}
        />
      )}

      {activeTab === 'SITIO' && (
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Datos de Contacto</CardTitle>
                {contactSaved && <Badge variant="success">Guardado</Badge>}
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveContact} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Correo"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Ej. dsc@uni.edu.pe"
                    required
                  />
                  <Input
                    label="Teléfono"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej. 989098789"
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Ubicación"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ej. Pabellón R - UNI"
                    required
                  />
                  <Input
                    label="Horario"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="Ej. Lunes a Sábado (9:00 - 20:00)"
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" variant="primary">
                    Guardar contacto
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Redes Sociales</CardTitle>
                {socialSaved && <Badge variant="success">Guardado</Badge>}
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveSocial} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="LinkedIn"
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    required
                  />
                  <Input
                    label="WhatsApp"
                    type="url"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    required
                  />
                  <Input
                    label="TikTok"
                    type="url"
                    value={tiktok}
                    onChange={(e) => setTiktok(e.target.value)}
                    required
                  />
                  <Input
                    label="Facebook"
                    type="url"
                    value={facebook}
                    onChange={(e) => setFacebook(e.target.value)}
                    required
                  />
                  <Input
                    label="Instagram"
                    type="url"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" variant="primary">
                    Guardar redes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'CICLOS' && (
        <div className="space-y-5">
          {termNotice && (
            <Alert variant="success" title={termNotice} />
          )}

          <Card>
            <CardHeader>
              <CardTitle>Registrar nuevo ciclo</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateTerm} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-4">
                  <Input
                    label="Nombre"
                    placeholder="Ej. 2027-I"
                    value={termName}
                    onChange={(e) => setTermName(e.target.value)}
                    required
                  />
                  <Input
                    label="Inicio"
                    type="date"
                    value={startsOn}
                    onChange={(e) => setStartsOn(e.target.value)}
                    required
                  />
                  <Input
                    label="Fin"
                    type="date"
                    value={endsOn}
                    onChange={(e) => setEndsOn(e.target.value)}
                    required
                  />
                  <Select
                    label="¿Es el ciclo vigente?"
                    value={isCurrent}
                    onChange={(e) => setIsCurrent(e.target.value)}
                    options={[
                      { value: 'false', label: 'No vigente' },
                      { value: 'true', label: 'Sí, ciclo vigente' },
                    ]}
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" variant="primary">
                    Crear ciclo
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <DataTable
            columns={termColumns}
            data={terms}
            rowKey={(r) => r.id}
            emptyTitle="Sin ciclos registrados"
            emptyDescription="Crea un nuevo ciclo académico."
          />
        </div>
      )}

      {activeTab === 'MENSAJES' && (
        <ul className="space-y-4">
          {INITIAL_MESSAGES.map((msg) => (
            <li key={msg.id}>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">
                        {msg.firstName} {msg.lastName}
                      </CardTitle>
                      {msg.organization && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {msg.organization}
                        </p>
                      )}
                    </div>
                    <time className="text-xs text-muted-foreground font-mono">
                      {msg.createdAt}
                    </time>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-foreground leading-relaxed">
                    {msg.message}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-subtle text-xs">
                    <a
                      href={`mailto:${msg.email}`}
                      className="font-semibold text-primary hover:underline"
                    >
                      {msg.email}
                    </a>
                    <a
                      href={`tel:${msg.phone}`}
                      className="text-muted-foreground hover:text-primary"
                    >
                      {msg.phone}
                    </a>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
