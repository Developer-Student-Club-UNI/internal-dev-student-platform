'use client';

import * as React from 'react';
import { apiRequestPaged, type ApiEvent } from '@repo/api-client';
import { validateSafeInput } from '@repo/security';
import {
  Alert,
  Badge,
  Button,
  CallToActionBanner,
  Card,
  CardContent,
  EmptyState,
  Highlight,
  Icon,
  Input,
  ModalDialog,
  Select,
} from '@repo/ui';

interface DscEventItem {
  slug: string;
  title: string;
  category: string;
  modality: 'Virtual' | 'Presencial' | 'Híbrido';
  speaker: string;
  organizer: string;
  isOwnOrganizer: boolean;
  place: string;
  startTime: string;
  endTime: string;
  date: string;
  when: 'upcoming' | 'past';
  description: string;
  image: string;
  registerUrl?: string;
}

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DAY_END_MINUTES = 23 * 60 + 59;
const LIMA_TIME_ZONE = 'America/Lima';

const limaDateParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: LIMA_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const limaTimeParts = new Intl.DateTimeFormat('en-US', {
  timeZone: LIMA_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

function toLimaDate(isoInstant: string): string {
  return limaDateParts.format(new Date(isoInstant));
}

function toLimaTime(isoInstant: string): string {
  return limaTimeParts
    .format(new Date(isoInstant))
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function formatEventDate(iso: string): string {
  const [, month, day] = iso.split('-').map(Number);
  if (!month || !day) return iso;
  return `${day} de ${MONTH_NAMES[month - 1] ?? ''}`;
}

function parseTime(time: string): number | null {
  const match = time
    .trim()
    .toLowerCase()
    .match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3];
  if (period === 'pm' && hours !== 12) hours += 12;
  if (period === 'am' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function toCalendarStamp(iso: string, totalMinutes: number): string {
  const [year, month, day] = iso.split('-');
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${year}${month}${day}T${hh}${mm}00`;
}

export function googleCalendarUrl(event: {
  title: string;
  date: string;
  startTime: string;
  endTime?: string;
  place: string;
  description?: string | null;
  speaker: string;
}): string {
  const startMinutes = parseTime(event.startTime);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    location: event.place,
    details: `Ponente: ${event.speaker}${
      event.description ? `\n\n${event.description}` : ''
    }`,
    ctz: LIMA_TIME_ZONE,
  });

  if (startMinutes !== null) {
    const parsedEnd = event.endTime ? parseTime(event.endTime) : null;
    const endMinutes = Math.min(parsedEnd ?? DAY_END_MINUTES, DAY_END_MINUTES);
    params.set(
      'dates',
      `${toCalendarStamp(event.date, startMinutes)}/${toCalendarStamp(
        event.date,
        endMinutes
      )}`
    );
  } else {
    const day = event.date.replace(/-/g, '');
    params.set('dates', `${day}/${day}`);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const FALLBACK_DSC_EVENTS: DscEventItem[] = [
  {
    slug: 'hackaton',
    title: 'Hackaton',
    category: 'Desarrollo',
    modality: 'Híbrido',
    speaker: 'DSC Compas',
    organizer: 'DSC UNI',
    isOwnOrganizer: true,
    place: 'FIEE',
    startTime: '12:00 pm',
    endTime: '2:00 pm',
    date: '2026-12-31',
    when: 'upcoming',
    description: 'ewe',
    image:
      'https://pub-a4196d9aadcd424886e62b95ed1d94f5.r2.dev/events/850fe5c7-fe11-4622-9e9e-4e6606ac518b.jpg',
    registerUrl: 'https://www.google.com/',
  },
  {
    slug: 'aprende-desarrollo-movil-con-kotlin',
    title: 'Aprende Desarrollo Móvil con Kotlin',
    category: 'Mobile',
    modality: 'Virtual',
    speaker: 'Juan Guillermo Gómez',
    organizer: 'GDG Lima',
    isOwnOrganizer: false,
    place: 'Google Meet',
    startTime: '7:00 pm',
    endTime: '9:00 pm',
    date: '2026-07-16',
    when: 'upcoming',
    description:
      'Aprende los fundamentos del desarrollo de aplicaciones móviles con Kotlin para llevar tus proyectos al siguiente nivel junto a Juan Guillermo Gómez, Google Developer Expert en Kotlin, Firebase y GCP.',
    image: '/images/jpgs/charla1.jpg',
    registerUrl: '/contacto',
  },
  {
    slug: 'tu-primera-web-con-angular-y-firebase',
    title: 'Tu primera Web con Angular y Firebase',
    category: 'Web',
    modality: 'Presencial',
    speaker: 'Cristina Ruiz',
    organizer: 'DSC UNI',
    isOwnOrganizer: true,
    place: 'Auditorio FIIS - UNI',
    startTime: '5:00 pm',
    endTime: '7:00 pm',
    date: '2026-07-18',
    when: 'upcoming',
    description:
      'Taller práctico: construye y publica tu primera aplicación web con Angular y Firebase, desde el primer componente hasta el despliegue.',
    image: '/images/jpgs/charla3.jpg',
  },
  {
    slug: 'introduccion-a-google-cloud-platform',
    title: 'Introducción a Google Cloud Platform',
    category: 'Cloud',
    modality: 'Virtual',
    speaker: 'Jonatan Rojas',
    organizer: 'GDG Cloud Lima',
    isOwnOrganizer: false,
    place: 'YouTube Live',
    startTime: '8:00 pm',
    endTime: '10:00 pm',
    date: '2026-07-21',
    when: 'upcoming',
    description:
      'Descubre los conceptos base de la nube: cómputo, almacenamiento y redes, y despliega tu primera aplicación en un proveedor cloud real.',
    image: '/images/jpgs/charla2.jpg',
    registerUrl: '/contacto',
  },
  {
    slug: 'machine-learning-para-principiantes',
    title: 'Machine Learning para principiantes',
    category: 'IA',
    modality: 'Virtual',
    speaker: 'Daniela Chanta',
    organizer: 'DSC UNI',
    isOwnOrganizer: true,
    place: 'Google Meet',
    startTime: '6:30 pm',
    endTime: '8:30 pm',
    date: '2026-07-23',
    when: 'upcoming',
    description:
      'Una introducción amigable al Machine Learning: entrena tu primer modelo y entiende qué hay detrás de la inteligencia artificial moderna.',
    image: '/images/jpgs/charla4.jpg',
  },
  {
    slug: 'taller-git-y-github-desde-cero',
    title: 'Taller: Git y GitHub desde cero',
    category: 'Desarrollo',
    modality: 'Presencial',
    speaker: 'Gerson Zuñiga',
    organizer: 'DSC UNI',
    isOwnOrganizer: true,
    place: 'Lab. C4 - UNI',
    startTime: '4:00 pm',
    endTime: '6:00 pm',
    date: '2026-07-25',
    when: 'upcoming',
    description:
      'Domina el control de versiones: commits, ramas, pull requests y colaboración en equipo con GitHub, la herramienta esencial de todo developer.',
    image: '/images/jpgs/charla5.jpg',
    registerUrl: '/contacto',
  },
  {
    slug: 'hackathon-dsc-reborn-2026',
    title: 'Hackathon DSC Reborn 2026',
    category: 'Desarrollo',
    modality: 'Presencial',
    speaker: 'Comité Técnico DSC UNI',
    organizer: 'DSC UNI',
    isOwnOrganizer: true,
    place: 'Pabellón Central - UNI',
    startTime: '9:00 am',
    endTime: '6:00 pm',
    date: '2026-05-12',
    when: 'past',
    description:
      'Jornada intensiva de innovación y desarrollo de soluciones tecnológicas en equipo para problemas reales de la comunidad universitaria.',
    image: '/images/jpgs/charla6.jpg',
  },
];

function mapApiEvent(ev: ApiEvent, when: 'upcoming' | 'past'): DscEventItem {
  const modality: 'Virtual' | 'Presencial' | 'Híbrido' =
    ev.isVirtual && ev.isInPerson
      ? 'Híbrido'
      : ev.isVirtual
      ? 'Virtual'
      : 'Presencial';

  return {
    slug: ev.slug,
    title: ev.title,
    category: ev.category.name,
    modality,
    speaker: ev.speaker,
    organizer: ev.organizer.name,
    isOwnOrganizer: ev.organizer.isOwn,
    place: ev.place,
    startTime: toLimaTime(ev.startsAt),
    endTime: toLimaTime(ev.endsAt),
    date: toLimaDate(ev.startsAt),
    when,
    description: ev.description ?? '',
    image: ev.coverImageUrl ?? '/images/jpgs/charla1.jpg',
    registerUrl: ev.registerUrl ?? undefined,
  };
}

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
    2,
    '0'
  )}`;
}

export function EventsShowcaseView() {
  const [eventsList, setEventsList] =
    React.useState<DscEventItem[]>(FALLBACK_DSC_EVENTS);
  const [search, setSearch] = React.useState('');
  const [when, setWhen] = React.useState<'upcoming' | 'past'>('upcoming');
  const [category, setCategory] = React.useState('ALL');
  const [modality, setModality] = React.useState('ALL');
  const [organizerFilter, setOrganizerFilter] = React.useState('ALL');
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] =
    React.useState<DscEventItem | null>(null);

  const today = React.useMemo(() => new Date(), []);
  const todayIso = toIsoDate(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const [calMonth, setCalMonth] = React.useState(today.getMonth());
  const [calYear, setCalYear] = React.useState(today.getFullYear());

  React.useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiRequestPaged<ApiEvent>('/events?when=upcoming', {
        auth: false,
        signal: controller.signal,
      }),
      apiRequestPaged<ApiEvent>('/events?when=past', {
        auth: false,
        signal: controller.signal,
      }),
    ])
      .then(([upRes, pastRes]) => {
        const upMapped = upRes.data.map((e) => mapApiEvent(e, 'upcoming'));
        const pastMapped = pastRes.data.map((e) => mapApiEvent(e, 'past'));
        const combined = [...upMapped, ...pastMapped];
        if (combined.length > 0) {
          setEventsList(combined);
        }
      })
      .catch(() => {
        // Conserva catálogo base si no hay red
      });
    return () => controller.abort();
  }, []);

  const searchSecurity = React.useMemo(
    () => validateSafeInput(search, 120),
    [search]
  );

  const eventsWithoutDate = React.useMemo(() => {
    if (!searchSecurity.safe) return [];
    const q = searchSecurity.sanitized.toLowerCase();

    return eventsList.filter((evt) => {
      if (evt.when !== when) return false;
      if (category !== 'ALL' && evt.category !== category) return false;
      if (modality !== 'ALL' && evt.modality !== modality) return false;
      if (organizerFilter === 'OWN' && !evt.isOwnOrganizer) return false;
      if (organizerFilter === 'EXTERNAL' && evt.isOwnOrganizer) return false;
      if (
        q &&
        !evt.title.toLowerCase().includes(q) &&
        !evt.speaker.toLowerCase().includes(q) &&
        !evt.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [eventsList, searchSecurity, when, category, modality, organizerFilter]);

  const availableDates = React.useMemo(
    () => new Set(eventsWithoutDate.map((e) => e.date)),
    [eventsWithoutDate]
  );

  const activeDate =
    selectedDate && availableDates.has(selectedDate) ? selectedDate : null;

  const filteredEvents = React.useMemo(
    () =>
      activeDate
        ? eventsWithoutDate.filter((e) => e.date === activeDate)
        : eventsWithoutDate,
    [eventsWithoutDate, activeDate]
  );

  const hasActiveFilters =
    search !== '' ||
    when !== 'upcoming' ||
    category !== 'ALL' ||
    modality !== 'ALL' ||
    organizerFilter !== 'ALL' ||
    activeDate !== null;

  const handleClearFilters = () => {
    setSearch('');
    setWhen('upcoming');
    setCategory('ALL');
    setModality('ALL');
    setOrganizerFilter('ALL');
    setSelectedDate(null);
  };

  const changeCalendarMonth = (delta: -1 | 1) => {
    const next = new Date(calYear, calMonth + delta, 1);
    setCalMonth(next.getMonth());
    setCalYear(next.getFullYear());
    setSelectedDate(null);
  };

  const calendarOffset = (new Date(calYear, calMonth, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  return (
    <div>
      {/* 1. HERO DE AGENDA DE EVENTOS (Eventos.tsx + Eventos.module.scss) */}
      <section className="mx-auto max-w-7xl px-5 pt-12 pb-6 lg:px-12 text-center space-y-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
          Agenda de <Highlight>Eventos</Highlight>
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground">
          Talleres, charlas y hackathons del DSC y otras agrupaciones para crecer como desarrollador. Encuentra tu próximo evento y regístrate.
        </p>
      </section>

      {/* 2. CUERPO PRINCIPAL: SIDEBAR DE FILTROS + CALENDARIO + GRILLA DE EVENTOS */}
      <section className="mx-auto max-w-7xl px-5 py-8 lg:px-12">
        {!searchSecurity.safe && (
          <div className="mb-6">
            <Alert
              variant="danger"
              title="Búsqueda no permitida"
              description={searchSecurity.reason}
            />
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Columna Lateral de Filtros + Calendario (FiltersPanel.tsx + EventsCalendar.tsx) */}
          <div className="w-full lg:w-72 shrink-0 space-y-5">
            <Card>
              <CardContent className="p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                    <Icon name="Filter" className="h-4 w-4 text-primary" />
                    <span>Filtros</span>
                  </h2>
                  {hasActiveFilters && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleClearFilters}
                    >
                      Limpiar filtros
                    </Button>
                  )}
                </div>

                <Input
                  label="Buscar evento o ponente"
                  placeholder="Ej. Kotlin, Cloud, Git..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  error={!searchSecurity.safe ? searchSecurity.reason : undefined}
                />

                <div className="space-y-1.5">
                  <span className="block text-sm font-medium text-foreground">
                    Periodo
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      variant={when === 'upcoming' ? 'primary' : 'outline'}
                      onClick={() => {
                        setWhen('upcoming');
                        setSelectedDate(null);
                      }}
                    >
                      Próximos
                    </Button>
                    <Button
                      size="sm"
                      variant={when === 'past' ? 'primary' : 'outline'}
                      onClick={() => {
                        setWhen('past');
                        setSelectedDate(null);
                      }}
                    >
                      Pasados
                    </Button>
                  </div>
                </div>

                <Select
                  label="Categoría"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={[
                    { value: 'ALL', label: 'Todas las categorías' },
                    { value: 'Mobile', label: 'Mobile' },
                    { value: 'Web', label: 'Web' },
                    { value: 'Cloud', label: 'Cloud' },
                    { value: 'IA', label: 'IA & Machine Learning' },
                    { value: 'Desarrollo', label: 'Desarrollo' },
                  ]}
                />

                <Select
                  label="Modalidad"
                  value={modality}
                  onChange={(e) => setModality(e.target.value)}
                  options={[
                    { value: 'ALL', label: 'Todas las modalidades' },
                    { value: 'Virtual', label: 'Virtual' },
                    { value: 'Presencial', label: 'Presencial' },
                    { value: 'Híbrido', label: 'Híbrido' },
                  ]}
                />

                <Select
                  label="Organizador"
                  value={organizerFilter}
                  onChange={(e) => setOrganizerFilter(e.target.value)}
                  options={[
                    { value: 'ALL', label: 'Todos los organizadores' },
                    { value: 'OWN', label: 'DSC UNI (Oficiales)' },
                    { value: 'EXTERNAL', label: 'Comunidades Aliadas' },
                  ]}
                />
              </CardContent>
            </Card>

            {/* Widget Calendario de Eventos (EventsCalendar.tsx) */}
            <Card>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
                    <Icon name="Calendar" className="h-4 w-4 text-primary" />
                    <span>Calendario de eventos</span>
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Mes anterior"
                    onClick={() => changeCalendarMonth(-1)}
                  >
                    ‹
                  </Button>
                  <span className="text-sm font-semibold text-foreground">
                    {MONTH_NAMES[calMonth]} {calYear}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Mes siguiente"
                    onClick={() => changeCalendarMonth(1)}
                  >
                    ›
                  </Button>
                </div>

                <div
                  className="grid grid-cols-7 text-center text-xs font-semibold text-muted-foreground"
                  aria-hidden="true"
                >
                  {WEEKDAYS.map((day, idx) => (
                    <span key={idx}>{day}</span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {Array.from({ length: calendarOffset }, (_, idx) => (
                    <span key={`empty-${idx}`} />
                  ))}
                  {Array.from({ length: daysInMonth }, (_, idx) => {
                    const day = idx + 1;
                    const iso = toIsoDate(calYear, calMonth, day);
                    const hasEvents = availableDates.has(iso);
                    const isSelected = activeDate === iso;
                    const isToday = iso === todayIso;

                    return (
                      <Button
                        key={iso}
                        size="sm"
                        variant={
                          isSelected
                            ? 'primary'
                            : hasEvents
                            ? 'secondary'
                            : 'ghost'
                        }
                        disabled={!hasEvents}
                        aria-pressed={isSelected}
                        aria-label={
                          hasEvents
                            ? `Filtrar eventos del ${day}`
                            : isToday
                            ? 'Hoy'
                            : undefined
                        }
                        onClick={() =>
                          setSelectedDate(isSelected ? null : iso)
                        }
                        className={`relative h-8 w-8 p-0 text-xs ${
                          isToday && !isSelected
                            ? 'border border-primary font-bold'
                            : ''
                        }`}
                      >
                        <span>{day}</span>
                        {hasEvents && !isSelected && (
                          <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-primary" />
                        )}
                      </Button>
                    );
                  })}
                </div>

                <div className="space-y-1 pt-1 text-xs text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                    <span>Día con eventos — haz clic para filtrar</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full border border-primary shrink-0" />
                    <span>Día actual</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Lista de Eventos */}
          <div className="flex-1 w-full space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle pb-4">
              <h2 className="text-2xl font-bold text-foreground">
                {when === 'past' ? (
                  <>
                    Eventos <Highlight>Pasados</Highlight>
                  </>
                ) : (
                  <>
                    <Highlight>Próximos</Highlight> Eventos
                  </>
                )}
              </h2>
              <span
                className="text-sm font-medium text-muted-foreground"
                aria-live="polite"
              >
                {filteredEvents.length === 1
                  ? '1 evento encontrado'
                  : `${filteredEvents.length} eventos encontrados`}
              </span>
            </div>

            {filteredEvents.length === 0 ? (
              <EmptyState
                icon="Search"
                title="No encontramos eventos"
                description={
                  when === 'past'
                    ? 'Aún no hay eventos pasados que coincidan.'
                    : 'Prueba con otros filtros.'
                }
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleClearFilters}
                  >
                    Restablecer filtros
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {filteredEvents.map((event) => {
                  const isPast = event.when === 'past';
                  return (
                    <article
                      key={event.slug}
                      className="flex flex-col rounded-feature rounded-bl-none border border-subtle bg-surface shadow-md overflow-hidden"
                    >
                      <div className="relative h-52 w-full overflow-hidden group">
                        <img
                          src={event.image}
                          alt={`Afiche del evento ${event.title}`}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute top-3 left-3 flex gap-2">
                          <Badge variant="primary">{event.category}</Badge>
                          <Badge variant="info">{event.modality}</Badge>
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center bg-primary-darkest/40 opacity-0 transition-opacity group-hover:opacity-100">
                          <Button
                            size="sm"
                            variant="secondary"
                            shape="pill"
                            onClick={() => setSelectedEvent(event)}
                          >
                            <Icon name="Search" className="h-4 w-4" />
                            <span>Ampliar afiche</span>
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col gap-3 p-5">
                        <div>
                          <span className="inline-block rounded-pill bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary">
                            Organizado por {event.organizer}
                          </span>
                          <h3 className="text-lg font-bold text-foreground mt-1.5">
                            {event.title}
                          </h3>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-1 text-xs text-muted-foreground">
                          <div className="flex items-start gap-1.5">
                            <Icon
                              name="Users"
                              className="h-4 w-4 shrink-0 text-primary-dark mt-0.5"
                            />
                            <div>
                              <strong className="block text-foreground">
                                Ponente:
                              </strong>
                              <span>{event.speaker}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <Icon
                              name="Calendar"
                              className="h-4 w-4 shrink-0 text-primary-dark mt-0.5"
                            />
                            <div>
                              <strong className="block text-foreground">
                                Fecha:
                              </strong>
                              <span>{formatEventDate(event.date)}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <Icon
                              name="MapPin"
                              className="h-4 w-4 shrink-0 text-primary-dark mt-0.5"
                            />
                            <div>
                              <strong className="block text-foreground">
                                Ubicación:
                              </strong>
                              <span>{event.place}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <Icon
                              name="Clock"
                              className="h-4 w-4 shrink-0 text-primary-dark mt-0.5"
                            />
                            <div>
                              <strong className="block text-foreground">
                                Hora:
                              </strong>
                              <span>
                                {event.startTime} - {event.endTime}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Acciones (Fiel a EventoCard.tsx: Registrarme + Agregar a Google Calendar) */}
                        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                          {isPast ? (
                            <span className="rounded-pill border border-subtle bg-background px-4 py-1.5 text-xs font-semibold text-muted-foreground">
                              Evento finalizado
                            </span>
                          ) : (
                            <>
                              <div className="flex items-center gap-2">
                                {event.registerUrl ? (
                                  <a
                                    href={event.registerUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <Button
                                      size="sm"
                                      variant="primary"
                                      shape="pill"
                                    >
                                      Registrarme
                                    </Button>
                                  </a>
                                ) : (
                                  <span className="rounded-pill border border-dashed border-subtle px-4 py-1.5 text-xs font-semibold text-muted-foreground">
                                    Registro pronto
                                  </span>
                                )}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setSelectedEvent(event)}
                                >
                                  Detalles
                                </Button>
                              </div>

                              <a
                                href={googleCalendarUrl(event)}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Agregar a Google Calendar"
                                aria-label={`Agregar ${event.title} a Google Calendar`}
                              >
                                <Button
                                  size="sm"
                                  variant="outline"
                                  shape="pill"
                                  className="gap-1.5"
                                >
                                  <Icon name="Calendar" className="h-4 w-4" />
                                  <span className="hidden sm:inline">
                                    Google Calendar
                                  </span>
                                </Button>
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mt-12">
        <CallToActionBanner href="/contacto" buttonLabel="Ver más" />
      </div>

      <ModalDialog
        isOpen={selectedEvent !== null}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title}
      >
        {selectedEvent && (
          <div className="space-y-4">
            <img
              src={selectedEvent.image}
              alt={selectedEvent.title}
              className="w-full max-h-72 object-cover rounded-md"
            />
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary">{selectedEvent.category}</Badge>
              <Badge variant="info">{selectedEvent.modality}</Badge>
              <Badge variant="outline">
                Organizado por {selectedEvent.organizer}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {selectedEvent.description}
            </p>
            <div className="grid grid-cols-2 gap-3 rounded-sm bg-background p-4 text-xs">
              <div>
                <strong className="block text-foreground">Ponente:</strong>
                <span className="text-muted-foreground">
                  {selectedEvent.speaker}
                </span>
              </div>
              <div>
                <strong className="block text-foreground">Ubicación:</strong>
                <span className="text-muted-foreground">
                  {selectedEvent.place}
                </span>
              </div>
              <div>
                <strong className="block text-foreground">Fecha:</strong>
                <span className="text-muted-foreground">
                  {formatEventDate(selectedEvent.date)}
                </span>
              </div>
              <div>
                <strong className="block text-foreground">Horario:</strong>
                <span className="text-muted-foreground">
                  {selectedEvent.startTime} - {selectedEvent.endTime}
                </span>
              </div>
            </div>

            {selectedEvent.when !== 'past' && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {selectedEvent.registerUrl ? (
                  <a
                    href={selectedEvent.registerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" variant="primary" shape="pill">
                      Registrarme
                    </Button>
                  </a>
                ) : (
                  <span className="rounded-pill border border-dashed border-subtle px-4 py-1.5 text-xs font-semibold text-muted-foreground">
                    El registro se habilitará pronto
                  </span>
                )}

                <a
                  href={googleCalendarUrl(selectedEvent)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Agregar a Google Calendar"
                >
                  <Button
                    size="sm"
                    variant="outline"
                    shape="pill"
                    className="gap-1.5"
                  >
                    <Icon name="Calendar" className="h-4 w-4" />
                    <span>Agregar a Google Calendar</span>
                  </Button>
                </a>
              </div>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
