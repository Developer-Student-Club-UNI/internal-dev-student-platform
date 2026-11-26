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
  PageHeader,
  type DataTableColumn,
} from '@repo/ui';

interface CertificateItem {
  code: string;
  recipient: string;
  program: string;
  hours: number;
  issuedBy: string;
  issuedAt: string;
}

const INITIAL_CERTIFICATES: CertificateItem[] = [
  {
    code: 'CERT-2026-8901',
    recipient: 'Jeanpier Mendoza',
    program: 'Project Manager (PM) en Proyectos Estudiantiles — Ciclo 2026-II',
    hours: 34,
    issuedBy: 'Johanna (Presidenta Core)',
    issuedAt: '10 Nov 2026',
  },
  {
    code: 'CERT-2026-8902',
    recipient: 'Gianella Torres',
    program: 'Coordinadora de Empleabilidad en Capacitación — Ciclo 2026-II',
    hours: 38,
    issuedBy: 'Eduardo (Director CAP)',
    issuedAt: '11 Nov 2026',
  },
];

const SUGGESTED_PROGRAMS = [
  'Voluntario(a) en Proyectos Estudiantiles — Ciclo 2026-II',
  'Voluntario(a) en Marketing y Diseño — Ciclo 2026-II',
  'Ponente Oficial en Bootcamp Data Sprint 2026',
  'Mentor(a) Técnico en Hackathon CISxDSC 2026',
];

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function renderCertificateToCanvas(
  canvas: HTMLCanvasElement,
  data: {
    code: string;
    recipient: string;
    program: string;
    hours: number;
    issuedBy: string;
    issuedAt: string;
  }
) {
  const width = 1600;
  const height = 1131;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fondo marfil suave institucional
  ctx.fillStyle = '#f8fafa';
  ctx.fillRect(0, 0, width, height);

  // Marco exterior teal oscuro DSC UNI
  ctx.strokeStyle = '#0b3d3f';
  ctx.lineWidth = 18;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  // Marco interior dorado institucional
  ctx.strokeStyle = '#d4a24c';
  ctx.lineWidth = 4;
  ctx.strokeRect(76, 76, width - 152, height - 152);

  // Esquinas decorativas
  ctx.fillStyle = '#0f5257';
  ctx.fillRect(76, 76, 80, 14);
  ctx.fillRect(76, 76, 14, 80);
  ctx.fillRect(width - 156, 76, 80, 14);
  ctx.fillRect(width - 90, 76, 14, 80);
  ctx.fillRect(76, height - 90, 80, 14);
  ctx.fillRect(76, height - 156, 14, 80);
  ctx.fillRect(width - 156, height - 90, 80, 14);
  ctx.fillRect(width - 90, height - 156, 14, 80);

  // Medallón superior
  ctx.beginPath();
  ctx.arc(width / 2, 185, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#0f5257';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#d4a24c';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DSC', width / 2, 193);

  // Encabezado institucional
  ctx.fillStyle = '#0f5257';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(
    'DEVELOPER STUDENT CLUB · UNIVERSIDAD NACIONAL DE INGENIERÍA',
    width / 2,
    275
  );

  ctx.fillStyle = '#0b1a2b';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('CERTIFICADO DE RECONOCIMIENTO', width / 2, 345);

  // Línea divisoria central
  ctx.strokeStyle = '#d4a24c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 220, 375);
  ctx.lineTo(width / 2 + 220, 375);
  ctx.stroke();

  // Texto de otorgamiento
  ctx.fillStyle = '#4b5563';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Se otorga el presente certificado a:', width / 2, 440);

  // Nombre del beneficiario
  ctx.fillStyle = '#0f5257';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(data.recipient, width / 2, 530);

  // Línea bajo el nombre
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 380, 558);
  ctx.lineTo(width / 2 + 380, 558);
  ctx.stroke();

  // Motivo / Categoría
  ctx.fillStyle = '#4b5563';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(
    'Por su destacada participación y cumplimiento como:',
    width / 2,
    618
  );

  ctx.fillStyle = '#0b1a2b';
  ctx.font = 'bold 34px system-ui, sans-serif';
  const programLines = wrapCanvasText(ctx, data.program, 1180);
  let currentY = 675;
  for (const line of programLines.slice(0, 2)) {
    ctx.fillText(line, width / 2, currentY);
    currentY += 44;
  }

  // Badge de horas extracurriculares
  if (data.hours > 0) {
    const pillText = `Acredita ${data.hours} horas extracurriculares verificadas`;
    ctx.font = 'bold 23px system-ui, sans-serif';
    const pillWidth = ctx.measureText(pillText).width + 64;
    const pillX = (width - pillWidth) / 2;
    const pillY = currentY + 12;

    ctx.fillStyle = '#e6f6f2';
    ctx.strokeStyle = '#1c8c6f';
    ctx.lineWidth = 2;
    ctx.fillRect(pillX, pillY, pillWidth, 48);
    ctx.strokeRect(pillX, pillY, pillWidth, 48);

    ctx.fillStyle = '#146c54';
    ctx.fillText(pillText, width / 2, pillY + 32);
  }

  // Pie de firmas y código de verificación
  const footerY = 945;

  // Firma izquierda
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(200, footerY - 35);
  ctx.lineTo(540, footerY - 35);
  ctx.stroke();

  ctx.fillStyle = '#0b1a2b';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(data.issuedBy, 370, footerY);
  ctx.fillStyle = '#64748b';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Autorizado por Dirección / Core DSC UNI', 370, footerY + 28);

  // Centro: Código verificable
  ctx.fillStyle = '#0f5257';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(data.code, width / 2, footerY);
  ctx.fillStyle = '#64748b';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Código Único de Verificación', width / 2, footerY + 28);

  // Derecha: Fecha
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1060, footerY - 35);
  ctx.lineTo(1400, footerY - 35);
  ctx.stroke();

  ctx.fillStyle = '#0b1a2b';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`Lima, ${data.issuedAt}`, 1230, footerY);
  ctx.fillStyle = '#64748b';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Fecha de Emisión Oficial', 1230, footerY + 28);
}

function buildPdfBlobFromJpegDataUrl(
  jpegDataUrl: string,
  imgWidth: number,
  imgHeight: number
): Blob {
  const base64Data = jpegDataUrl.split(',')[1] ?? '';
  const binaryStr = atob(base64Data);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let currentOffset = 0;

  const pushText = (str: string) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    currentOffset += bytes.length;
  };

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    currentOffset += bytes.length;
  };

  const startObj = () => {
    offsets.push(currentOffset);
  };

  pushText('%PDF-1.4\n');

  // 1: Catalog
  startObj();
  pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  startObj();
  pushText('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page (A4 Horizontal: 842 x 595 pt)
  startObj();
  pushText(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n'
  );

  // 4: Image XObject (JPEG)
  startObj();
  pushText(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushText('\nendstream\nendobj\n');

  // 5: Content stream
  const contentStream = 'q 842 0 0 595 0 0 cm /Im0 Do Q';
  startObj();
  pushText(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`
  );

  const xrefOffset = currentOffset;
  pushText(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (let i = 1; i < offsets.length; i++) {
    const padded = String(offsets[i]).padStart(10, '0');
    pushText(`${padded} 00000 n \n`);
  }
  pushText(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const mergedBuffer = new ArrayBuffer(currentOffset);
  const mergedView = new Uint8Array(mergedBuffer);
  let pos = 0;
  for (const chunk of chunks) {
    mergedView.set(chunk, pos);
    pos += chunk.length;
  }

  return new Blob([mergedBuffer], { type: 'application/pdf' });
}

export function CertificatesView() {
  const { user, csrfToken, verifyMutationCsrf } = useAuth();
  const [certs, setCerts] = React.useState<CertificateItem[]>(INITIAL_CERTIFICATES);
  const [recipient, setRecipient] = React.useState('');
  const [program, setProgram] = React.useState('');
  const [hoursInput, setHoursInput] = React.useState('');
  const [securityAlert, setSecurityAlert] = React.useState<string | null>(null);
  const [issuedNotice, setIssuedNotice] = React.useState<string | null>(null);
  const [selectedCert, setSelectedCert] = React.useState<CertificateItem>(
    INITIAL_CERTIFICATES[0]!
  );
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  // Datos en vivo para la vista previa de la plantilla (usa lo que se está escribiendo o el certificado seleccionado)
  const previewRecipient = recipient.trim() || selectedCert.recipient;
  const previewProgram = program.trim() || selectedCert.program;
  const previewHours =
    hoursInput.trim() !== '' ? Number(hoursInput) || 0 : selectedCert.hours;
  const previewCode =
    recipient.trim() || program.trim()
      ? `CERT-2026-${8903 + certs.length}`
      : selectedCert.code;
  const previewDate =
    recipient.trim() || program.trim() ? '15 Nov 2026' : selectedCert.issuedAt;
  const previewIssuer =
    recipient.trim() || program.trim() ? user.name : selectedCert.issuedBy;

  React.useEffect(() => {
    if (!canvasRef.current) return;
    renderCertificateToCanvas(canvasRef.current, {
      code: previewCode,
      recipient: previewRecipient,
      program: previewProgram,
      hours: previewHours,
      issuedBy: previewIssuer,
      issuedAt: previewDate,
    });
  }, [
    previewCode,
    previewRecipient,
    previewProgram,
    previewHours,
    previewIssuer,
    previewDate,
  ]);

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityAlert(null);
    setIssuedNotice(null);

    if (!verifyMutationCsrf(csrfToken)) {
      setSecurityAlert(
        'La sesión de seguridad ha expirado. Recarga la página e inténtalo de nuevo.'
      );
      return;
    }

    for (const val of [recipient, program, hoursInput]) {
      const check = validateSafeInput(val, 180);
      if (!check.safe) {
        setSecurityAlert(`[${check.threatType}] ${check.reason}`);
        return;
      }
    }

    const cleanRecipient = sanitizeText(recipient, 120);
    const cleanProgram = sanitizeText(program, 180);
    if (!cleanRecipient || !cleanProgram) {
      setSecurityAlert('Completa el nombre del beneficiario y la categoría o motivo.');
      return;
    }

    const parsedHours = Math.max(0, Math.min(500, Number(hoursInput) || 0));
    const nextCode = `CERT-2026-${8903 + certs.length}`;
    const newCert: CertificateItem = {
      code: nextCode,
      recipient: cleanRecipient,
      program: cleanProgram,
      hours: parsedHours,
      issuedBy: user.name,
      issuedAt: '15 Nov 2026',
    };

    setCerts((prev) => [newCert, ...prev]);
    setSelectedCert(newCert);
    setRecipient('');
    setProgram('');
    setHoursInput('');
    setIssuedNotice(
      `Certificado ${nextCode} emitido para ${cleanRecipient}. Haz clic en "Descargar PDF" para bajar únicamente el certificado.`
    );
  };

  const handleDownloadPdf = (targetCert?: CertificateItem) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (targetCert) {
      renderCertificateToCanvas(canvas, targetCert);
    }

    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.95);
    const pdfBlob = buildPdfBlobFromJpegDataUrl(
      jpegDataUrl,
      canvas.width,
      canvas.height
    );
    const url = URL.createObjectURL(pdfBlob);
    const codeSlug = (targetCert?.code ?? previewCode).replace(
      /[^a-zA-Z0-9-_]/g,
      ''
    );
    const recipientSlug = (targetCert?.recipient ?? previewRecipient)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');

    const link = document.createElement('a');
    link.href = url;
    link.download = `${codeSlug}-${recipientSlug}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const recipientSlug = previewRecipient
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `${previewCode}-${recipientSlug}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns: DataTableColumn<CertificateItem>[] = [
    {
      key: 'code',
      header: 'Código',
      render: (row) => (
        <Badge variant="primary" className="font-mono">
          {row.code}
        </Badge>
      ),
    },
    {
      key: 'recipient',
      header: 'Beneficiario',
      render: (row) => <span className="font-semibold">{row.recipient}</span>,
    },
    {
      key: 'program',
      header: 'Categoría / Motivo',
      render: (row) => (
        <div className="space-y-0.5">
          <p className="text-sm text-foreground">{row.program}</p>
          {row.hours > 0 && (
            <p className="text-xs text-muted-foreground">
              {row.hours} horas extracurriculares acreditadas
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'issuedAt',
      header: 'Fecha',
      render: (row) => <span className="text-xs">{row.issuedAt}</span>,
    },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant={selectedCert.code === row.code ? 'secondary' : 'outline'}
            onClick={() => {
              setRecipient('');
              setProgram('');
              setHoursInput('');
              setSelectedCert(row);
            }}
          >
            Vista previa
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              setRecipient('');
              setProgram('');
              setHoursInput('');
              setSelectedCert(row);
              handleDownloadPdf(row);
            }}
          >
            Descargar PDF
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Emisión de Certificados" icon="Award" />

      {securityAlert && (
        <Alert
          variant="danger"
          title="No se pudo emitir el certificado"
          description={securityAlert}
        />
      )}

      {issuedNotice && (
        <Alert
          variant="success"
          title="Certificado generado"
          description={issuedNotice}
        />
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Columna Izquierda: Formulario de Emisión Libre */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Datos del Certificado</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleIssue} className="space-y-4">
              <Input
                label="Nombre completo del beneficiario"
                placeholder="Ej. Andrés Salazar Rojas"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
              />

              <div className="space-y-2">
                <Input
                  label="Categoría, cargo o motivo del certificado"
                  placeholder="Ej. Voluntario en Proyectos Estudiantiles — Ciclo 2026-II"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  required
                />
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_PROGRAMS.map((suggestion) => (
                    <Button
                      key={suggestion}
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-xs"
                      onClick={() => setProgram(suggestion)}
                    >
                      + {suggestion.split(' — ')[0]}
                    </Button>
                  ))}
                </div>
              </div>

              <Input
                label="Horas extracurriculares acreditadas (opcional)"
                type="number"
                min={0}
                max={500}
                placeholder="Ej. 34"
                value={hoursInput}
                onChange={(e) => setHoursInput(e.target.value)}
              />

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <Button type="submit" variant="primary">
                  <Icon name="FileCheck" className="mr-1.5 h-4 w-4" />
                  Emitir Certificado
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Columna Derecha: Plantilla como Imagen + Descarga Directa de PDF exclusivo del certificado */}
        <Card className="xl:col-span-7">
          <CardHeader className="border-b border-subtle pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">
                  Plantilla del Certificado
                </CardTitle>
                <Badge variant="primary" className="font-mono">
                  {previewCode}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDownloadPng}
                >
                  Descargar Imagen (.PNG)
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleDownloadPdf()}
                >
                  <Icon name="FileCheck" className="mr-1.5 h-4 w-4" />
                  Descargar PDF
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5">
            <div className="overflow-hidden rounded-lg border border-subtle bg-surface-elevated p-2 shadow-sm">
              <canvas
                ref={canvasRef}
                aria-label={`Certificado de ${previewRecipient}`}
                className="w-full h-auto block rounded-md"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={certs}
        rowKey={(row) => row.code}
      />
    </div>
  );
}
