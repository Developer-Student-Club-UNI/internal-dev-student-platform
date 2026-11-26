'use client';

import * as React from 'react';
import { apiRequest, type ApiTeam, type ApiTeamMember } from '@repo/api-client';
import {
  Badge,
  Button,
  CallToActionBanner,
  Highlight,
  Icon,
  ModalDialog,
  SectionTitle,
} from '@repo/ui';

type LeaderGroup = 'junta-directiva' | 'direccion' | 'liderazgo' | 'squad';

interface TeamLeader {
  slug: string;
  firstName: string;
  lastName: string;
  role: string;
  unit?: string;
  group: LeaderGroup;
  photo: string;
  about: string;
  skills: string[];
  linkedin?: string;
  github?: string;
}

interface TeamVolunteer {
  slug: string;
  firstName: string;
  lastName: string;
  career: string;
  area: string;
  photo: string;
  about: string;
  skills: string[];
  linkedin?: string;
  github?: string;
}

const DEFAULT_AVATAR = '/images/avatars/avatar.svg';

const FALLBACK_LEADERS: TeamLeader[] = [
  // 1. Junta Directiva (4)
  {
    slug: 'rocio-blas',
    firstName: 'ROCIO JOHANNA',
    lastName: 'BLAS CARPIO',
    role: 'Presidenta',
    group: 'junta-directiva',
    photo: DEFAULT_AVATAR,
    about: 'Presidenta del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'alexandra-cornejo',
    firstName: 'Alexandra Belén',
    lastName: 'Cornejo Quiñones',
    role: 'Vicepresidenta',
    group: 'junta-directiva',
    photo:
      'https://pub-a4196d9aadcd424886e62b95ed1d94f5.r2.dev/people/0a32c63f-7e99-4fdb-b108-a02f76826b7a.jpg',
    about: 'Vicepresidenta del Developer Student Club UNI — Ingeniería de Telecomunicaciones.',
    skills: [],
    linkedin: 'https://www.linkedin.com/in/alexandra-bel%C3%A9n-cornejo-qui%C3%B1ones',
  },
  {
    slug: 'eduardo-campos',
    firstName: 'EDUARDO FABRIZIO',
    lastName: 'CAMPOS PISFIL',
    role: 'Vicepresidente',
    group: 'junta-directiva',
    photo: DEFAULT_AVATAR,
    about: 'Vicepresidente del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'lindher-cardenas',
    firstName: 'Lindher',
    lastName: 'Cardenas',
    role: 'Secretario',
    group: 'junta-directiva',
    photo: DEFAULT_AVATAR,
    about: 'Secretario del Developer Student Club UNI.',
    skills: [],
  },
  // 2. Dirección (7)
  {
    slug: 'gerson-zuniga',
    firstName: 'Gerson',
    lastName: 'Zuñiga',
    role: 'Proyectos',
    unit: 'Proyectos',
    group: 'direccion',
    photo:
      'https://pub-a4196d9aadcd424886e62b95ed1d94f5.r2.dev/people/7f7d0690-da30-473f-9a76-5fe8675d20b4.png',
    about: 'ewe x',
    skills: ['UX', 'Figma', 'Design Systems', 'Investigación'],
    linkedin: 'https://linkedin.com',
    github: 'https://github.com/GersoZz',
  },
  {
    slug: 'jhoveran-cuno',
    firstName: 'Jhoveran',
    lastName: 'Cuno',
    role: 'Capacitaciones',
    unit: 'Capacitaciones',
    group: 'direccion',
    photo: DEFAULT_AVATAR,
    about: 'Director de Capacitaciones del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'fernando-flores',
    firstName: 'Fernando',
    lastName: 'Flores',
    role: 'Competencias',
    unit: 'Competencias',
    group: 'direccion',
    photo: DEFAULT_AVATAR,
    about: 'Director de Competencias del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'amir-huake',
    firstName: 'Amir',
    lastName: 'Huake',
    role: 'Marketing',
    unit: 'Marketing',
    group: 'direccion',
    photo: DEFAULT_AVATAR,
    about: 'Director de Marketing del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'mariliz-ybanez',
    firstName: 'Mariliz',
    lastName: 'Ybañez',
    role: 'Audiovisual',
    unit: 'Audiovisual',
    group: 'direccion',
    photo: DEFAULT_AVATAR,
    about: 'Directora de Audiovisual del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'elena-montoya',
    firstName: 'Elena',
    lastName: 'Montoya',
    role: 'Relaciones Públicas',
    unit: 'Relaciones Públicas',
    group: 'direccion',
    photo: DEFAULT_AVATAR,
    about: 'Directora de Relaciones Públicas del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'bruno-merma',
    firstName: 'Bruno Jair',
    lastName: 'Merma Fernandez',
    role: 'People and Growth',
    unit: 'People and Growth',
    group: 'direccion',
    photo: DEFAULT_AVATAR,
    about: 'Director de People and Growth del Developer Student Club UNI.',
    skills: [],
  },
  // 3. Liderazgo (5)
  {
    slug: 'edward-rivera',
    firstName: 'Edward',
    lastName: 'Antonio Rivera',
    role: 'Subdir. Relaciones Públicas',
    unit: 'Relaciones Públicas',
    group: 'liderazgo',
    photo: DEFAULT_AVATAR,
    about: 'Subdirector de Relaciones Públicas del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'talia-vargas',
    firstName: 'Talia',
    lastName: 'Vargas',
    role: 'Subdir. Audiovisual',
    unit: 'Audiovisual',
    group: 'liderazgo',
    photo: DEFAULT_AVATAR,
    about: 'Subdirectora de Audiovisual del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'naylyn-jaimes',
    firstName: 'Naylyn',
    lastName: 'Jaimes Bazan',
    role: 'Subdir. Marketing',
    unit: 'Marketing',
    group: 'liderazgo',
    photo: DEFAULT_AVATAR,
    about: 'Subdirectora de Marketing del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'cristhian-briceno',
    firstName: 'Cristhian Javier',
    lastName: 'Briceño Cabello',
    role: 'Subdir. Proyectos',
    unit: 'Proyectos',
    group: 'liderazgo',
    photo: DEFAULT_AVATAR,
    about: 'Subdirector de Proyectos del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'renzo-huamani',
    firstName: 'Renzo',
    lastName: 'Huamani Moron',
    role: 'Subdir. Competencias',
    unit: 'Competencias',
    group: 'liderazgo',
    photo: DEFAULT_AVATAR,
    about: 'Subdirector de Competencias del Developer Student Club UNI.',
    skills: [],
  },
  // 4. Squad (1)
  {
    slug: 'cesar',
    firstName: 'César',
    lastName: 'Carrasco',
    role: 'AWS',
    unit: 'AWS',
    group: 'squad',
    photo: DEFAULT_AVATAR,
    about: 'ola',
    skills: ['Cloud', 'Devops', 'AWS', 'GCP', 'Kubernetes', 'Openshift'],
    linkedin: 'https://www.linkedin.com/in/cesar-carrasco-rojas/',
    github: 'https://github.com/Ceskard26',
  },
];

const FALLBACK_VOLUNTEERS: TeamVolunteer[] = [
  {
    slug: 'jostin-villanueva',
    firstName: 'JOSTIN DANIEL',
    lastName: 'VILLANUEVA CALDERON',
    career: 'Ingeniería de Sistemas',
    area: 'Proyectos',
    photo:
      'https://pub-a4196d9aadcd424886e62b95ed1d94f5.r2.dev/people/140fce74-ea19-41bf-be22-1d43fb58eb16.jpg',
    about: 'Voluntario del área de Proyectos del Developer Student Club UNI.',
    skills: [],
    linkedin: 'https://www.linkedin.com/in/jostinvillanueva/',
    github: 'https://github.com/NovaCalderon',
  },
  {
    slug: 'frank-chamorro',
    firstName: 'FRANK IKER',
    lastName: 'CHAMORRO JULCA',
    career: '',
    area: 'Proyectos',
    photo: DEFAULT_AVATAR,
    about: 'Voluntario del área de Proyectos del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'joseph-de',
    firstName: 'JOSEPH RODIL',
    lastName: 'DE LA CRUZ HINOJO',
    career: 'Ingeniería de Sistemas',
    area: 'Proyectos',
    photo: DEFAULT_AVATAR,
    about: 'Voluntario del área de Proyectos del Developer Student Club UNI.',
    skills: [],
    linkedin: 'https://www.linkedin.com/in/joseph-dh-28987531a',
    github: 'https://github.com/JosFenix-20/JosFenix-20',
  },
  {
    slug: 'brian-jara',
    firstName: 'Brian Alessandro',
    lastName: 'Jara Ysidro',
    career: 'Ingenieria de sistemas',
    area: 'Proyectos',
    photo:
      'https://pub-a4196d9aadcd424886e62b95ed1d94f5.r2.dev/people/f69efe7b-3bcf-4694-8604-b9445a474d5d.png',
    about: 'Voluntario del área de Proyectos del Developer Student Club UNI.',
    skills: [
      'Python',
      'PlatformIO',
      'C++',
      'PowerBI',
      'Data Science',
      'MLOPs',
      'Researchs',
      'Automation',
      'Simulation',
      'Data Analytics',
      'SSH',
    ],
    linkedin: 'https://www.linkedin.com/in/brian-alessandro-jara-ysidro',
    github: 'https://github.com/BrianJY-14',
  },
  {
    slug: 'sebastian-mendoza',
    firstName: 'SEBASTIAN YOMAR',
    lastName: 'MENDOZA SULCA',
    career: '',
    area: 'Proyectos',
    photo: DEFAULT_AVATAR,
    about: 'Voluntario del área de Proyectos del Developer Student Club UNI.',
    skills: [],
  },
  {
    slug: 'adrian-vilcas',
    firstName: 'ADRIAN',
    lastName: 'VILCAS PILCO',
    career: 'Ingeniería de Sistemas',
    area: 'Proyectos',
    photo:
      'https://pub-a4196d9aadcd424886e62b95ed1d94f5.r2.dev/people/3021add2-9778-4f05-a9bb-7eb122235b0c.png',
    about: 'Voluntario del área de Proyectos del Developer Student Club UNI.',
    skills: [],
    linkedin: 'https://www.linkedin.com/in/adrian-vilcas-pilco-6b12073aa',
    github: 'https://github.com/Adrian28-cmd',
  },
  {
    slug: 'joel-yaures',
    firstName: 'JOEL LEONARDO',
    lastName: 'YAURES CASANCA',
    career: '',
    area: 'Proyectos',
    photo:
      'https://pub-a4196d9aadcd424886e62b95ed1d94f5.r2.dev/people/d6bb19a5-b8b6-48a1-950d-b495607672fd.png',
    about: 'Voluntario del área de Proyectos del Developer Student Club UNI.',
    skills: [],
  },
];

interface SelectedMemberModal {
  name: string;
  subtitle: string;
  photo: string;
  about: string;
  skills: string[];
  linkedin?: string;
  github?: string;
}

const GROUP_BADGE_LABEL: Partial<Record<LeaderGroup, string>> = {
  'junta-directiva': 'Junta Directiva',
  direccion: 'Dirección',
  squad: 'Squad',
};

const GROUP_DOT_COLOR: Partial<Record<LeaderGroup, string>> = {
  'junta-directiva': 'text-status-info',
  direccion: 'text-primary',
  squad: 'text-status-warning',
};

function capitalizeEs(word: string): string {
  const lower = word.toLocaleLowerCase('es');
  return lower.charAt(0).toLocaleUpperCase('es') + lower.slice(1);
}

/** "ROCIO JOHANNA" + "BLAS CARPIO" -> "Rocio Blas" (fiel a src/types/team.ts) */
function shortName(member: { firstName: string; lastName: string }): string {
  const first = member.firstName.trim().split(/\s+/)[0] ?? '';
  const last = member.lastName.trim().split(/\s+/)[0] ?? '';
  return [first, last].filter(Boolean).map(capitalizeEs).join(' ');
}

function fullNameFormatted(member: {
  firstName: string;
  lastName: string;
}): string {
  return `${member.firstName} ${member.lastName}`
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(capitalizeEs)
    .join(' ');
}

function mapApiLeader(
  member: ApiTeamMember,
  group: LeaderGroup
): TeamLeader {
  return {
    slug: member.slug,
    firstName: member.firstName,
    lastName: member.lastName,
    role: member.label ?? member.unit?.name ?? '',
    unit: member.unit?.name,
    group,
    photo: member.photoUrl ?? DEFAULT_AVATAR,
    about: member.about ?? '',
    skills: member.skills ?? [],
    linkedin: member.linkedinUrl ?? undefined,
    github: member.githubUrl ?? undefined,
  };
}

function mapApiVolunteer(member: ApiTeamMember): TeamVolunteer {
  return {
    slug: member.slug,
    firstName: member.firstName,
    lastName: member.lastName,
    career: member.career ?? '',
    area: member.label ?? member.unit?.name ?? '',
    photo: member.photoUrl ?? DEFAULT_AVATAR,
    about: member.about ?? '',
    skills: member.skills ?? [],
    linkedin: member.linkedinUrl ?? undefined,
    github: member.githubUrl ?? undefined,
  };
}

export function TeamView() {
  const [leaders, setLeaders] =
    React.useState<TeamLeader[]>(FALLBACK_LEADERS);
  const [volunteers, setVolunteers] =
    React.useState<TeamVolunteer[]>(FALLBACK_VOLUNTEERS);
  const [selectedMember, setSelectedMember] =
    React.useState<SelectedMemberModal | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    apiRequest<ApiTeam>('/team', {
      auth: false,
      signal: controller.signal,
    })
      .then((team) => {
        const mappedLeaders: TeamLeader[] = [
          ...team.board.map((m) => mapApiLeader(m, 'junta-directiva')),
          ...team.directors.map((m) => mapApiLeader(m, 'direccion')),
          ...team.leaders.map((m) => mapApiLeader(m, 'liderazgo')),
          ...team.squadLeads.map((m) => mapApiLeader(m, 'squad')),
        ];
        const mappedVolunteers: TeamVolunteer[] = team.volunteers.map(
          mapApiVolunteer
        );
        if (mappedLeaders.length > 0) setLeaders(mappedLeaders);
        if (mappedVolunteers.length > 0) setVolunteers(mappedVolunteers);
      })
      .catch(() => {
        // Mantiene el snapshot oficial de producción en caso de desconexión
      });

    return () => controller.abort();
  }, []);

  const renderLeaderChips = (group: LeaderGroup) =>
    leaders
      .filter((l) => l.group === group)
      .map((leader) => {
        const displayShortName = shortName(leader);
        const fullName = fullNameFormatted(leader);
        const badgeLabel = GROUP_BADGE_LABEL[leader.group];
        const dotColorClass = GROUP_DOT_COLOR[leader.group] ?? 'text-primary';
        const contextLabel =
          leader.group === 'liderazgo'
            ? leader.unit ?? 'Liderazgo'
            : badgeLabel ?? 'Liderazgo';

        return (
          <Button
            key={leader.slug}
            variant="ghost"
            onClick={() =>
              setSelectedMember({
                name: fullName,
                subtitle: `${contextLabel} - ${leader.role}`,
                photo: leader.photo,
                about: leader.about,
                skills: leader.skills,
                linkedin: leader.linkedin,
                github: leader.github,
              })
            }
            className="flex w-full sm:w-80 h-20 items-center justify-start gap-3 rounded-md border border-subtle bg-surface px-4 py-2 text-left font-normal shadow-sm transition-all hover:-translate-y-0.5 hover:bg-surface hover:shadow-md"
          >
            <img
              src={leader.photo}
              alt={displayShortName}
              className="h-16 w-16 rounded-full object-cover bg-background shrink-0"
            />
            <div className="flex flex-1 min-w-0 flex-col text-left leading-tight">
              <span className="text-base font-bold text-foreground truncate">
                {displayShortName}
              </span>
              <span className="flex items-center justify-between gap-2 mt-1 w-full text-xs text-muted-foreground">
                <span className="truncate font-normal">{leader.role}</span>
                {badgeLabel && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${dotColorClass}`}
                  >
                    <span className="h-2 w-2 rounded-full bg-current" />
                    <span>{badgeLabel}</span>
                  </span>
                )}
              </span>
            </div>
          </Button>
        );
      });

  return (
    <div>
      {/* 1. HERO DE EQUIPO (Team.tsx + Team.module.scss) */}
      <section className="mx-auto flex max-w-7xl flex-col md:flex-row items-center justify-between gap-10 px-5 py-12 lg:px-12">
        <div className="max-w-xl space-y-6">
          <h1 className="text-2xl sm:text-4xl font-bold leading-snug text-foreground">
            Conoce a nuestro{' '}
            <span className="inline-block bg-primary-dark px-3 text-primary-foreground">
              Equipo
            </span>
            <br />
            y a las personas que ya son
            <br />
            parte de nuestra{' '}
            <span className="inline-block bg-primary-dark px-3 text-primary-foreground">
              Comunidad
            </span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Únete a nosotros y accede a beneficios como oportunidades de crecimiento profesional, participación en proyectos innovadores, talleres exclusivos, y un ambiente de networking con otros estudiantes apasionados por la tecnología.
          </p>
        </div>

        <img
          src="/assets/team.png"
          alt="Equipo DSC UNI"
          className="w-64 sm:w-80 h-auto"
        />
      </section>

      {/* 2. NUESTROS LÍDERES (Junta Directiva, Dirección, Liderazgo y Squads — fiel a Team.tsx) */}
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-12 space-y-6">
        <SectionTitle>
          <Highlight>Nuestros</Highlight> Líderes
        </SectionTitle>

        {/* Fila 1: Junta Directiva */}
        <div className="flex flex-wrap justify-center gap-4 max-w-5xl mx-auto pt-2">
          {renderLeaderChips('junta-directiva')}
        </div>

        {/* Fila 2: Dirección */}
        <div className="flex flex-wrap justify-center gap-4 max-w-5xl mx-auto">
          {renderLeaderChips('direccion')}
        </div>

        {/* Columnas inferiores: Liderazgo a la izquierda (sin badge), Squads a la derecha */}
        <div className="flex flex-col md:flex-row justify-center items-center md:items-start gap-4 pt-2">
          <div className="flex flex-col gap-4 w-full sm:w-auto">
            {renderLeaderChips('liderazgo')}
          </div>
          <div className="flex flex-col gap-4 w-full sm:w-auto">
            {renderLeaderChips('squad')}
          </div>
        </div>
      </section>

      {/* 3. VOLUNTARIOS */}
      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-12 space-y-10">
        <h2 className="text-center text-2xl font-normal text-foreground">
          Estos son algunos de nuestros
          <br />
          <strong className="text-3xl font-bold">Voluntarios</strong>
        </h2>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
          {volunteers.map((vol) => {
            const fullName = fullNameFormatted(vol);
            return (
              <div
                key={vol.slug}
                className="group relative overflow-hidden rounded-md border border-subtle bg-surface shadow-sm transition-all hover:shadow-md flex flex-col"
              >
                <div className="h-52 w-full overflow-hidden bg-primary-darkest/10">
                  <img
                    src={vol.photo}
                    alt={fullName}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex flex-1 flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      {fullName}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {vol.career ? `${vol.career} · ` : ''}Área:{' '}
                      <strong>{vol.area}</strong>
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    shape="pill"
                    fullWidth
                    onClick={() =>
                      setSelectedMember({
                        name: fullName,
                        subtitle: vol.career
                          ? `${vol.career} - ${vol.area}`
                          : vol.area,
                        photo: vol.photo,
                        about: vol.about,
                        skills: vol.skills,
                        linkedin: vol.linkedin,
                        github: vol.github,
                      })
                    }
                  >
                    Ver ficha
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <CallToActionBanner href="/contacto" buttonLabel="Ver más" />

      {/* MODAL DE FICHA DE MIEMBRO (MemberModal.tsx) */}
      <ModalDialog
        isOpen={selectedMember !== null}
        onClose={() => setSelectedMember(null)}
        title={selectedMember?.name}
      >
        {selectedMember && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <img
                src={selectedMember.photo}
                alt={selectedMember.name}
                className="h-20 w-20 rounded-full object-cover border border-subtle bg-background"
              />
              <div>
                <h4 className="text-xl font-bold text-foreground">
                  {selectedMember.name}
                </h4>
                <p className="text-sm font-medium text-primary">
                  {selectedMember.subtitle}
                </p>
              </div>
            </div>

            {selectedMember.about && (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {selectedMember.about}
              </p>
            )}

            {selectedMember.skills.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Skills & Especialidades
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedMember.skills.map((skill) => (
                    <Badge key={skill} variant="primary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              {selectedMember.linkedin && (
                <a
                  href={selectedMember.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="sm" variant="primary" shape="pill">
                    <span>LinkedIn</span>
                    <Icon name="ExternalLink" className="h-3.5 w-3.5" />
                  </Button>
                </a>
              )}
              {selectedMember.github && (
                <a
                  href={selectedMember.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="sm" variant="outline" shape="pill">
                    <span>GitHub</span>
                    <Icon name="ExternalLink" className="h-3.5 w-3.5" />
                  </Button>
                </a>
              )}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
