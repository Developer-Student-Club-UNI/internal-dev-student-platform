'use client';

import * as React from 'react';
import { sanitizeText, validateSafeInput } from '@repo/security';
import { Alert, Button, Card, CardContent, Input } from '@repo/ui';

export default function RecuperarContrasenaPage() {
  const [email, setEmail] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const check = validateSafeInput(email, 160);
    if (!check.safe || !email.trim()) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    const cleanEmail = encodeURIComponent(sanitizeText(email, 160));
    window.location.href = `/cambiar-contrasena?email=${cleanEmail}`;
  };

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 lg:px-12">
      <div className="grid gap-10 lg:grid-cols-2 items-center">
        <Card className="w-full max-w-md mx-auto">
          <CardContent className="p-8 space-y-6">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold text-foreground">
                Recuperar contraseña
              </h1>
              <p className="text-sm text-muted-foreground">
                Ingresa tu correo y te enviaremos un código de verificación
              </p>
            </div>

            {error && (
              <Alert
                variant="danger"
                title="Correo inválido"
                description={error}
              />
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Correo electrónico"
                type="email"
                placeholder="luis@uni.edu.pe"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Button type="submit" variant="primary" fullWidth>
                Enviar código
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
            alt="Recuperar contraseña"
            className="w-full max-w-sm h-auto object-contain"
          />
        </div>
      </div>
    </section>
  );
}
