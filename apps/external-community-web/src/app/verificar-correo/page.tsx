'use client';

import * as React from 'react';
import {
  ApiError,
  fetchCurrentUser,
  verifyEmailToken,
} from '@repo/api-client';
import { useAuth } from '@repo/auth';
import { Alert, Button, Card, CardContent } from '@repo/ui';

type VerifyStatus =
  | 'verifying'
  | 'done'
  | 'adopted'
  | 'already'
  | 'error'
  | 'no-token';

const MESSAGES: Record<string, string> = {
  VERIFICATION_TOKEN_USED:
    'Este enlace ya se usó. Si tu cuenta sigue sin verificar, pide uno nuevo desde tu perfil.',
  VERIFICATION_TOKEN_EXPIRED:
    'Este enlace caducó: solo vale 24 horas. Inicia sesión y pide uno nuevo.',
  VERIFICATION_TOKEN_INVALID:
    'Este enlace no es válido. Revisa que lo copiaste completo, o pide uno nuevo.',
};

export default function VerificarCorreoPage() {
  const { isAuthenticated, loginWithBackendUser } = useAuth();
  const [status, setStatus] = React.useState<VerifyStatus>('verifying');
  const [message, setMessage] = React.useState<string | null>(null);
  const attempted = React.useRef(false);

  React.useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) {
      setStatus('no-token');
      return;
    }

    verifyEmailToken(token)
      .then(async ({ alreadyVerified, profileAdopted }) => {
        setStatus(
          alreadyVerified ? 'already' : profileAdopted ? 'adopted' : 'done'
        );
        try {
          const { user } = await fetchCurrentUser();
          loginWithBackendUser(user);
        } catch {
          // Sin sesión activa en este navegador
        }
      })
      .catch((error: unknown) => {
        setStatus('error');
        if (error instanceof ApiError) {
          setMessage(MESSAGES[error.code] ?? error.message);
        } else {
          setMessage('No pudimos verificar tu correo. Inténtalo de nuevo.');
        }
      });
  }, [loginWithBackendUser]);

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 lg:px-12">
      <div className="grid gap-10 lg:grid-cols-2 items-center">
        <Card className="w-full max-w-md mx-auto">
          <CardContent className="p-8 space-y-6">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold text-foreground">
                {status === 'verifying'
                  ? 'Verificando…'
                  : 'Verificación de correo'}
              </h1>
              {status === 'verifying' && (
                <p className="text-sm text-muted-foreground">
                  Un momento, estamos confirmando tu dirección.
                </p>
              )}
            </div>

            {(status === 'done' ||
              status === 'adopted' ||
              status === 'already') && (
              <Alert
                variant="success"
                title="Correo verificado"
                description={
                  status === 'adopted'
                    ? 'Tu correo quedó verificado y ya puedes ver tu perfil del equipo.'
                    : status === 'done'
                    ? 'Tu correo quedó verificado. Ya puedes usar tu cuenta con normalidad.'
                    : 'Tu correo ya estaba verificado, así que no hay nada más que hacer.'
                }
              />
            )}

            {status === 'no-token' && (
              <Alert
                variant="danger"
                title="Enlace incompleto"
                description="Este enlace está incompleto: le falta el código de verificación. Ábrelo desde el correo que te enviamos, sin recortarlo."
              />
            )}

            {status === 'error' && message && (
              <Alert
                variant="danger"
                title="No se pudo verificar"
                description={message}
              />
            )}

            {status !== 'verifying' && (
              <a
                href={isAuthenticated ? '/' : '/login'}
                className="block"
              >
                <Button variant="primary" fullWidth>
                  {isAuthenticated ? 'Ir al inicio' : 'Iniciar sesión'}
                </Button>
              </a>
            )}

            <div className="pt-2 text-center">
              <a
                href="/"
                className="text-xs font-medium text-muted-foreground hover:text-primary"
              >
                Regresar a página web
              </a>
            </div>
          </CardContent>
        </Card>

        <div className="hidden lg:flex flex-col items-center justify-center rounded-feature bg-gradient-to-br from-primary-darkest to-primary-dark p-12 text-center">
          <img
            src="/assets/change-pass-candado.png"
            alt="Verificación de correo"
            className="w-full max-w-sm h-auto object-contain"
          />
        </div>
      </div>
    </section>
  );
}
