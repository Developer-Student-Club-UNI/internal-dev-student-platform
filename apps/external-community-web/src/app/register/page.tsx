'use client';

import * as React from 'react';
import {
  ApiError,
  apiRequest,
  loginWithGoogle,
  resendVerificationEmail,
  storeSessionTokens,
  type RegisterResponse,
} from '@repo/api-client';
import { useAuth } from '@repo/auth';
import { sanitizeText, validateSafeInput } from '@repo/security';
import {
  Alert,
  Button,
  Card,
  CardContent,
  GoogleAuthButton,
  Input,
} from '@repo/ui';

const PENDING_PROFILE_NOTICE =
  'Encontramos un perfil asociado a este correo y lo vinculamos a tu cuenta. Verifica tu dirección para verlo y poder editarlo.';

const VERIFY_NOTICE =
  'Te enviamos un correo para verificar tu dirección. Tu cuenta ya funciona; verificarla te permitirá recibir otros permisos.';

const NOT_SENT_NOTICE =
  'Tu cuenta se creó, pero no pudimos enviarte el correo de verificación. Puedes pedirlo de nuevo cuando quieras.';

export default function RegisterPage() {
  const { loginWithBackendUser } = useAuth();
  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [googleBusy, setGoogleBusy] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [emailFailed, setEmailFailed] = React.useState(false);
  const [resendState, setResendState] = React.useState<
    'idle' | 'sending' | 'sent' | 'failed'
  >('idle');

  const handleGoogleCredential = async (idToken: string) => {
    setFormError(null);
    setGoogleBusy(true);
    try {
      const { user } = await loginWithGoogle(idToken);
      loginWithBackendUser(user);
      setNotice('Cuenta verificada con Google correctamente.');
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError('No pudimos registrarte con Google. Inténtalo de nuevo.');
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleResend = async () => {
    setResendState('sending');
    try {
      await resendVerificationEmail();
      setResendState('sent');
    } catch {
      setResendState('failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const fields = [
      { label: 'Nombres', value: firstName },
      { label: 'Apellidos', value: lastName },
      { label: 'Correo electrónico', value: email },
    ];

    for (const field of fields) {
      const check = validateSafeInput(field.value, 160);
      if (!check.safe || !field.value.trim()) {
        setFormError(
          `Por favor completa correctamente el campo "${field.label}".`
        );
        return;
      }
    }

    if (password.length < 8) {
      setFormError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (password !== confirm) {
      setFormError('Las contraseñas no coinciden.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiRequest<RegisterResponse>('/auth/register', {
        method: 'POST',
        body: {
          firstName: sanitizeText(firstName, 100),
          lastName: sanitizeText(lastName, 100),
          email: sanitizeText(email, 160),
          password,
        },
        auth: false,
      });

      storeSessionTokens(response);
      loginWithBackendUser(response.user);
      setEmailFailed(!response.verificationEmailSent);
      setNotice(
        response.hasPendingProfile ? PENDING_PROFILE_NOTICE : VERIFY_NOTICE
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError('No pudimos crear tu cuenta. Inténtalo de nuevo.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 lg:px-12">
      <div className="grid gap-10 lg:grid-cols-5 items-center">
        {/* Columna de Formulario (Register.tsx + AuthLayout.tsx) */}
        <Card className="lg:col-span-3 w-full">
          <CardContent className="p-8 space-y-6">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold text-foreground">
                {notice ? 'Ya eres parte' : 'Quiero ser parte'}
              </h1>
              {notice ? (
                <p className="text-sm text-muted-foreground">
                  Revisa tu correo para terminar
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Ya tengo una cuenta,{' '}
                  <a
                    href="/login"
                    className="font-semibold text-primary hover:underline"
                  >
                    Iniciar Sesión
                  </a>
                </p>
              )}
            </div>

            {formError && (
              <Alert
                variant="danger"
                title="Error en el registro"
                description={formError}
              />
            )}

            {notice ? (
              <div className="space-y-4">
                <Alert
                  variant="info"
                  title="Verifica tu correo electrónico"
                  description={notice}
                />

                {emailFailed && (
                  <Alert
                    variant="warning"
                    title="Correo pendiente de envío"
                    description={NOT_SENT_NOTICE}
                  />
                )}

                {resendState === 'sent' ? (
                  <Alert
                    variant="success"
                    title="Correo reenviado"
                    description="Listo, te enviamos otro correo. Revisa también la carpeta de spam."
                  />
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={resendState === 'sending'}
                    onClick={() => void handleResend()}
                  >
                    {resendState === 'sending'
                      ? 'Enviando…'
                      : 'No me llegó el correo, reenviar'}
                  </Button>
                )}

                {resendState === 'failed' && (
                  <Alert
                    variant="danger"
                    title="No se pudo reenviar"
                    description="No pudimos reenviarlo ahora. Inténtalo en unos minutos."
                  />
                )}

                <a href="/" className="block">
                  <Button variant="primary" fullWidth>
                    Continuar
                  </Button>
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-4">
                    <Input
                      label="Nombres"
                      autoComplete="given-name"
                      placeholder="Luis Angel"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                    <Input
                      label="Apellidos"
                      autoComplete="family-name"
                      placeholder="Gonzales"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                    <Input
                      label="Correo electrónico"
                      type="email"
                      autoComplete="email"
                      placeholder="luis@uni.edu.pe"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-4">
                    <Input
                      label="Contraseña"
                      type="password"
                      autoComplete="new-password"
                      placeholder="********************"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <Input
                      label="Confirmar contraseña"
                      type="password"
                      autoComplete="new-password"
                      placeholder="********************"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  disabled={isSubmitting || googleBusy}
                >
                  {isSubmitting ? 'Creando cuenta…' : 'Registrarme'}
                </Button>

                <div className="relative flex items-center justify-center py-1">
                  <div className="border-t border-subtle w-full" />
                  <span className="bg-surface px-3 text-xs text-muted-foreground">
                    o
                  </span>
                  <div className="border-t border-subtle w-full" />
                </div>

                <GoogleAuthButton
                  onCredential={handleGoogleCredential}
                  text="signup_with"
                  disabled={isSubmitting || googleBusy}
                />

                <div className="pt-2 text-center">
                  <a
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
                  >
                    <span>Regresar a página web</span>
                  </a>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Columna de Ilustración (AuthLayout.tsx) */}
        <div className="hidden lg:flex lg:col-span-2 flex-col items-center justify-center rounded-feature bg-gradient-to-br from-primary-darkest to-primary-dark p-10 text-center">
          <img
            src="/assets/register-dev.png"
            alt="Registrarse en Developer Student Club UNI"
            className="w-full max-w-xs h-auto object-contain"
          />
        </div>
      </div>
    </section>
  );
}
