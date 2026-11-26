'use client';

import * as React from 'react';
import {
  can,
  DEMO_PROFILES,
  hasRequiredRole,
  IDP_ROLES,
  type AuthSession,
  type AuthUser,
  type IdpPermission,
  type UserRole,
} from './types';
import { generateCsrfToken, verifyCsrfToken } from '@repo/security';
import { Badge, Button, Card, CardContent, Icon } from '@repo/ui';

export interface BackendAuthUserPayload {
  id: string;
  email: string;
  roles: string[];
  emailVerified?: boolean;
  avatarUrl?: string | null;
  person?: {
    slug: string;
    firstName: string;
    lastName: string;
  } | null;
}

interface AuthContextValue extends AuthSession {
  csrfToken: string;
  verifyMutationCsrf: (token: string) => boolean;
  switchRole: (role: UserRole) => void;
  loginWithBackendUser: (apiUser: BackendAuthUserPayload) => void;
  logoutUser: () => void;
  canAccess: (
    allowedRoles?: readonly UserRole[],
    requiredPermission?: IdpPermission
  ) => boolean;
  hasPermission: (permission: IdpPermission) => boolean;
  isSandboxMode: boolean;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: React.ReactNode;
  defaultRole?: UserRole;
  initialSession?: AuthSession;
}

export function AuthProvider({
  children,
  defaultRole = 'board',
  initialSession,
}: AuthProviderProps) {
  const isSandboxMode =
    process.env.NODE_ENV !== 'production' ||
    process.env.NEXT_PUBLIC_IDP_SANDBOX === 'true';

  const [role, setRole] = React.useState<UserRole>(
    initialSession?.user.role ?? defaultRole
  );
  const [backendUser, setBackendUser] = React.useState<AuthUser | null>(
    initialSession?.user ?? null
  );

  const switchRole = React.useCallback(
    (nextRole: UserRole) => {
      if (nextRole === 'guest') {
        setBackendUser(null);
        setRole('guest');
        return;
      }
      if (!isSandboxMode) {
        return;
      }
      if (IDP_ROLES.includes(nextRole)) {
        setBackendUser(null);
        setRole(nextRole);
      }
    },
    [isSandboxMode]
  );

  const loginWithBackendUser = React.useCallback(
    (apiUser: BackendAuthUserPayload) => {
      const fullName = apiUser.person
        ? `${apiUser.person.firstName} ${apiUser.person.lastName}`.trim()
        : apiUser.email;
      const initials =
        fullName
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase() ?? '')
          .join('') || 'US';

      const rolesUpper = apiUser.roles.map((r) => r.toUpperCase());
      let mappedRole: UserRole = 'member';
      if (
        rolesUpper.includes('DSC_PRESIDENT') ||
        rolesUpper.includes('CLUB_PRESIDENT') ||
        rolesUpper.includes('ADMIN')
      ) {
        mappedRole = 'admin';
      } else if (
        rolesUpper.includes('BOARD') ||
        rolesUpper.includes('DIRECTOR')
      ) {
        mappedRole = 'board';
      } else if (
        rolesUpper.includes('VOLUNTEER') ||
        rolesUpper.includes('LEADER') ||
        rolesUpper.includes('SQUAD_LEAD')
      ) {
        mappedRole = 'volunteer';
      }

      setRole(mappedRole);
      setBackendUser({
        id: apiUser.id,
        name: fullName,
        email: apiUser.email,
        role: mappedRole,
        backendRoles: apiUser.roles,
        department: 'DSC UNI',
        avatarInitials: initials,
        provider: 'oidc-production',
      });
    },
    []
  );

  const logoutUser = React.useCallback(() => {
    setBackendUser(null);
    setRole('guest');
  }, []);

  const user = backendUser ?? DEMO_PROFILES[role];
  const isAuthenticated = backendUser !== null || role !== 'guest';
  const csrfToken = React.useMemo(
    () => generateCsrfToken(`${user.id}:${user.role}`),
    [user.id, user.role]
  );

  const verifyMutationCsrf = React.useCallback(
    (providedToken: string) =>
      verifyCsrfToken(providedToken, `${user.id}:${user.role}`),
    [user.id, user.role]
  );

  const canAccess = React.useCallback(
    (
      allowedRoles?: readonly UserRole[],
      requiredPermission?: IdpPermission
    ) => hasRequiredRole(user.role, allowedRoles, requiredPermission),
    [user.role]
  );

  const hasPermission = React.useCallback(
    (permission: IdpPermission) =>
      can([user.role, ...(user.backendRoles ?? [])], permission),
    [user.role, user.backendRoles]
  );

  const value = React.useMemo<AuthContextValue>(
    () => ({
      isAuthenticated,
      user,
      csrfToken,
      verifyMutationCsrf,
      switchRole,
      loginWithBackendUser,
      logoutUser,
      canAccess,
      hasPermission,
      isSandboxMode,
    }),
    [
      isAuthenticated,
      user,
      csrfToken,
      verifyMutationCsrf,
      switchRole,
      loginWithBackendUser,
      logoutUser,
      canAccess,
      hasPermission,
      isSandboxMode,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    const guest = DEMO_PROFILES.guest;
    return {
      isAuthenticated: false,
      user: guest,
      csrfToken: generateCsrfToken(`${guest.id}:${guest.role}`),
      verifyMutationCsrf: () => false,
      switchRole: () => {},
      loginWithBackendUser: () => {},
      logoutUser: () => {},
      canAccess: (allowedRoles, requiredPermission) =>
        hasRequiredRole('guest', allowedRoles, requiredPermission),
      hasPermission: () => false,
      isSandboxMode: false,
    };
  }
  return ctx;
}

export interface RoleGuardProps {
  allowedRoles?: readonly UserRole[];
  permission?: IdpPermission;
  requireAuth?: boolean;
  children: React.ReactNode;
  fallbackTitle?: string;
}

const CLUB_ROLE_OPTIONS: ReadonlyArray<{
  role: Exclude<UserRole, 'guest'>;
  label: string;
}> = [
  { role: 'admin', label: 'Core / Presidencia' },
  { role: 'board', label: 'Junta Directiva' },
  { role: 'volunteer', label: 'Voluntario' },
  { role: 'member', label: 'Miembro' },
];

export function RoleGuard({
  allowedRoles,
  permission,
  requireAuth = false,
  children,
  fallbackTitle = 'Acceso Restringido por Rol',
}: RoleGuardProps) {
  const { isAuthenticated, user, canAccess, switchRole, isSandboxMode } =
    useAuth();

  const currentRoleLabel =
    CLUB_ROLE_OPTIONS.find((item) => item.role === user.role)?.label ??
    user.role;

  if (requireAuth && !isAuthenticated) {
    return (
      <Card className="max-w-xl mx-auto my-10">
        <CardContent className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-warning-bg text-status-warning">
            <Icon name="Lock" className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            Autenticación Institucional Requerida
          </h2>
          <p className="text-sm text-muted-foreground">
            Esta aplicación es de uso exclusivo para miembros autorizados del club.
          </p>
          {isSandboxMode && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Button size="sm" onClick={() => switchRole('board')}>
                Entrar como Junta Directiva
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => switchRole('volunteer')}
              >
                Entrar como Voluntario
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (!canAccess(allowedRoles, permission)) {
    return (
      <Card className="max-w-xl mx-auto my-8">
        <CardContent className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-danger-bg text-status-danger">
            <Icon name="ShieldCheck" className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <Badge variant="danger">Acceso Restringido</Badge>
            <h3 className="text-lg font-bold text-foreground pt-1">
              {fallbackTitle}
            </h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Tu vista actual (<strong className="text-foreground">{currentRoleLabel}</strong>) no cuenta con permisos para acceder a esta sección.
          </p>
          {isSandboxMode && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => switchRole('admin')}
              >
                Cambiar a Core / Presidencia
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => switchRole('board')}
              >
                Cambiar a Junta Directiva
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return <>{children}</>;
}

export function RbacRoleSwitcher() {
  const { user, switchRole, isSandboxMode } = useAuth();

  const currentRoleLabel =
    CLUB_ROLE_OPTIONS.find((item) => item.role === user.role)?.label ??
    user.role;

  if (!isSandboxMode) {
    return <Badge variant="success">Sesión Verificada ({currentRoleLabel})</Badge>;
  }

  return (
    <div className="flex items-center gap-2 rounded-sm border border-subtle bg-surface px-2.5 py-1 text-xs text-foreground shadow-sm">
      <Icon name="ShieldCheck" className="h-3.5 w-3.5 text-primary shrink-0" />
      <span className="text-muted-foreground hidden md:inline whitespace-nowrap">
        Vista como:
      </span>
      <div className="flex flex-wrap items-center gap-1">
        {CLUB_ROLE_OPTIONS.map((item) => (
          <Button
            key={item.role}
            size="sm"
            variant={user.role === item.role ? 'primary' : 'ghost'}
            className="h-6 px-2 text-xs whitespace-nowrap"
            onClick={() => switchRole(item.role)}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
