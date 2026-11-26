'use client';

import * as React from 'react';
import { validateSafeInput } from '@repo/security';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Input,
  ModalDialog,
} from '@repo/ui';

const VALID_CODE = 'W4R56';

export default function CambiarContrasenaPage() {
  const [targetEmail, setTargetEmail] = React.useState('tu correo');
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const emailParam = params.get('email');
    if (emailParam) {
      setTargetEmail(emailParam);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    const codeCheck = validateSafeInput(code, 20);
    if (!codeCheck.safe || code.trim().toUpperCase() !== VALID_CODE) {
      setError('Código incorrecto');
      return;
    }
    setSuccess(true);
  };

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 lg:px-12">
      <div className="grid gap-10 lg:grid-cols-2 items-center">
        <Card className="w-full max-w-md mx-auto">
          <CardContent className="p-8 space-y-6">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold text-foreground">
                Cambiar contraseña
              </h1>
              <p className="text-sm text-muted-foreground">
                Enviamos un código de verificación a{' '}
                <strong>{targetEmail}</strong>
              </p>
            </div>

            {error && (
              <Alert
                variant="danger"
                title="No se pudo cambiar la contraseña"
                description={error}
              />
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Ingresar nueva contraseña"
                type="password"
                placeholder="********************"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <Input
                label="Confirmar nueva contraseña"
                type="password"
                placeholder="********************"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />

              <Input
                label="Ingresa el código de verificación enviado a tu correo electrónico"
                placeholder="W4R56"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />

              <Button type="submit" variant="primary" fullWidth>
                Cambiar contraseña
              </Button>

              <div className="pt-2 text-center">
                <a
                  href="/login"
                  className="text-xs font-medium text-muted-foreground hover:text-primary"
                >
                  Volver a iniciar sesión
                </a>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="hidden lg:flex flex-col items-center justify-center rounded-feature bg-gradient-to-br from-primary-darkest to-primary-dark p-12 text-center">
          <img
            src="/assets/change-pass-candado.png"
            alt="Cambiar contraseña"
            className="w-full max-w-sm h-auto object-contain"
          />
        </div>
      </div>

      <ModalDialog
        isOpen={success}
        onClose={() => {
          setSuccess(false);
          window.location.href = '/login';
        }}
        title="Contraseña actualizada"
      >
        <div className="text-center space-y-4 py-4">
          <img
            src="/assets/manos-candado.png"
            alt=""
            aria-hidden="true"
            className="mx-auto h-32 w-auto object-contain"
          />
          <p className="text-base font-bold text-foreground">
            ¡Tu contraseña ha sido actualizada con éxito!
          </p>
          <a href="/login" className="block">
            <Button variant="primary" fullWidth>
              Ir a Iniciar Sesión
            </Button>
          </a>
        </div>
      </ModalDialog>
    </section>
  );
}
