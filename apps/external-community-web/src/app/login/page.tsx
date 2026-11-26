'use client';

import * as React from 'react';
import {
  ApiError,
  apiRequest,
  loginWithGoogle,
  storeSessionTokens,
  type LoginResponse,
} from '@repo/api-client';
import { useAuth } from '@repo/auth';
import { sanitizeText, validateSafeInput } from '@repo/security';
import {
  Alert,
  Button,
  Card,
  CardContent,
  GoogleAuthButton,
  Icon,
  Input,
} from '@repo/ui';

export default function LoginPage() {
  const { loginWithBackendUser } = useAuth();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [remember, setRemember] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [googleBusy, setGoogleBusy] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [loggedInUser, setLoggedInUser] = React.useState<string | null>(null);

  const handleGoogleCredential = async (idToken: string) => {
    setFormError(null);
    setGoogleBusy(true);
    try {
      const { user } = await loginWithGoogle(idToken);
      loginWithBackendUser(user);
      setLoggedInUser(
        user.person
          ? `${user.person.firstName} ${user.person.lastName}`
          : user.email
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError('No pudimos iniciar sesión con Google. Inténtalo de nuevo.');
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const emailCheck = validateSafeInput(email, 160);
    if (!emailCheck.safe) {
      setFormError('Por favor ingresa un correo electrónico válido.');
      return;
    }

    if (!password) {
      setFormError('Ingresa tu contraseña.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiRequest<LoginResponse>('/auth/login', {
        method: 'POST',
        body: {
          email: sanitizeText(email, 160),
          password,
          remember,
        },
        auth: false,
      });

      storeSessionTokens(response);
      loginWithBackendUser(response.user);
      setLoggedInUser(
        response.user.person
          ? `${response.user.person.firstName} ${response.user.person.lastName}`
          : response.user.email
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError('No pudimos iniciar sesión. Inténtalo de nuevo.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 lg:px-12">
      <div className="grid gap-10 lg:grid-cols-2 items-center">
        {/* Columna de Formulario (Login.tsx + AuthLayout.tsx) */}
        <Card className="w-full max-w-md mx-auto">
          <CardContent className="p-8 space-y-6">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold text-foreground">
                ¡Bienvenido!
              </h1>
              <p className="text-sm text-muted-foreground">
                No tengo una cuenta,{' '}
                <a
                  href="/register"
                  className="font-semibold text-primary hover:underline"
                >
                  Registrarme
                </a>
              </p>
            </div>

            {formError && (
              <Alert
                variant="danger"
                title="Error al iniciar sesión"
                description={formError}
              />
            )}

            {loggedInUser ? (
              <div className="space-y-4">
                <Alert
                  variant="success"
                  title="Sesión iniciada correctamente"
                  description={`Bienvenido/a, ${loggedInUser}.`}
                />
                <a href="/" className="block">
                  <Button variant="primary" fullWidth>
                    Ir al inicio
                  </Button>
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <Input
                  label="Correo electrónico"
                  type="email"
                  autoComplete="email"
                  placeholder="luis@uni.edu.pe"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <Input
                  label="Contraseña"
                  type="password"
                  autoComplete="current-password"
                  placeholder="********************"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <div className="flex items-center justify-between text-xs">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setRemember((prev) => !prev)}
                    className="h-auto px-0 py-1 font-normal text-muted-foreground hover:bg-transparent"
                  >
                    <Icon
                      name={remember ? 'CheckCircle2' : 'Lock'}
                      className={`h-4 w-4 ${
                        remember ? 'text-primary' : 'text-muted-foreground'
                      }`}
                    />
                    <span>Recuérdame</span>
                  </Button>

                  <a
                    href="/recuperar-contrasena"
                    className="font-medium text-primary hover:underline"
                  >
                    Olvidé mi contraseña
                  </a>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  disabled={isSubmitting || googleBusy}
                >
                  {isSubmitting ? 'Entrando…' : 'Iniciar Sesión'}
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
                  text="signin_with"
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
        <div className="hidden lg:flex flex-col items-center justify-center rounded-feature bg-gradient-to-br from-primary-darkest to-primary-dark p-12 text-center">
          <img
            src="/assets/login-dev.png"
            alt="Iniciar sesión en Developer Student Club UNI"
            className="w-full max-w-sm h-auto object-contain"
          />
        </div>
      </div>
    </section>
  );
}
