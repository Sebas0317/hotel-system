import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  loginAdmin,
  registerUser,
  normalizeErrorMessage as safeErrorMessage,
  setUserInfo,
} from '../services/api';
import ForgotPasswordScreen from './ForgotPasswordScreen';
import HotelTitle from './HotelTitle';

function AuthLayout({ children }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F7F5F0] text-[#1C1F1D]">
      {/* Editorial Brand Column */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#182E21] text-[#F7F5F0] p-12 xl:p-16 flex-col justify-between relative border-r border-[#274031]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C4A476] font-semibold mb-4">
            Doradal · Antioquia · Colombia
          </p>
          <HotelTitle variant="dark" />
          <p className="text-sm text-[#B7C4BC] mt-2 tracking-wide uppercase font-tertiary">
            Hotel Boutique &amp; Spa
          </p>
        </div>

        <div className="my-12 border-y border-[#2B4635] py-8 space-y-6">
          <h2 className="font-primary text-2xl xl:text-[28px] leading-snug text-[#F7F5F0]">
            Operación hotelera con calma, precisión y trazabilidad completa.
          </h2>
          <p className="text-sm text-[#B7C4BC] leading-relaxed">
            Control centralizado de habitaciones, reservaciones, consumos de
            restaurante y spa, facturación en COP y acceso privado por PIN para
            cada huésped.
          </p>
          <dl className="grid grid-cols-3 gap-4 pt-2">
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#8EA296]">
                Operación
              </dt>
              <dd className="text-sm font-medium text-[#F7F5F0] mt-1">
                Tiempo real
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#8EA296]">
                Facturación
              </dt>
              <dd className="text-sm font-medium text-[#F7F5F0] mt-1">
                COP + IVA
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#8EA296]">
                Seguridad
              </dt>
              <dd className="text-sm font-medium text-[#F7F5F0] mt-1">
                RBAC · 2FA
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex items-center justify-between text-xs text-[#8EA296]">
          <span>EcoBosque PMS · v1.0</span>
          <Link
            to="/landing"
            className="inline-flex items-center gap-1.5 text-[#D8C3A1] hover:text-white transition-colors"
          >
            <span>Sitio público</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* Operational Auth Column */}
      <main className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-16">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <HotelTitle variant="inline" />
          </div>
          <Link
            to="/landing"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E645F] hover:text-[#1F3D2B] transition-colors"
          >
            <span>Ver sitio del hotel</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="w-full max-w-[440px] mx-auto my-8">{children}</div>

        <p className="text-xs text-[#7A807B] text-center lg:text-right">
          El Bosque Hotel Boutique · Sistema de Gestión Interna
        </p>
      </main>
    </div>
  );
}

function FieldInput({
  icon: Icon,
  type = 'text',
  value,
  onChange,
  onKeyDown,
  placeholder,
  label,
  rightElement,
  autoComplete,
}) {
  return (
    <div>
      {label && (
        <label className="block text-xs font-medium text-[#474D49] mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868D88] pointer-events-none" />
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`w-full bg-[#FAF9F6] border border-[#DDD8CD] rounded-lg text-sm text-[#1C1F1D] placeholder-[#9AA09B] focus:outline-none focus:bg-white focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15 transition-colors ${Icon ? 'pl-10' : 'pl-3.5'} ${rightElement ? 'pr-10' : 'pr-3.5'} py-2.5`}
        />
        {rightElement}
      </div>
    </div>
  );
}

function ErrorNotice({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5"
    >
      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#DC2626]" />
      <span>{message}</span>
    </div>
  );
}

function RoleCards({ onSelectAdmin, onSelectUser }) {
  return (
    <AuthLayout>
      <div className="bg-white border border-[#E6E2D8] rounded-xl shadow-[0_1px_3px_rgba(24,24,21,0.05)] p-7 sm:p-9">
        <div className="mb-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7443] mb-2">
            Acceso al sistema
          </p>
          <h1 className="font-primary text-2xl sm:text-[26px] text-[#1C1F1D]">
            Selecciona tu portal
          </h1>
          <p className="text-sm text-[#5E645F] mt-1.5">
            Elige el espacio de trabajo correspondiente a tu rol en el hotel.
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={onSelectAdmin}
            className="group w-full flex items-center gap-4 p-4 rounded-lg border border-[#E6E2D8] bg-white hover:border-[#1F3D2B] hover:bg-[#FAF9F6] transition-colors text-left cursor-pointer"
          >
            <div className="w-11 h-11 rounded-lg bg-[#EEF3EF] text-[#1F3D2B] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-base font-semibold text-[#1C1F1D]">
                Administración y Recepción
              </span>
              <span className="block text-xs text-[#5E645F] mt-0.5">
                Gestión de habitaciones, reservas, consumos y contabilidad
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#9AA09B] group-hover:text-[#1F3D2B] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>

          <button
            type="button"
            onClick={onSelectUser}
            className="group w-full flex items-center gap-4 p-4 rounded-lg border border-[#E6E2D8] bg-white hover:border-[#9A7443] hover:bg-[#FAF9F6] transition-colors text-left cursor-pointer"
          >
            <div className="w-11 h-11 rounded-lg bg-[#F7F1E7] text-[#9A7443] flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-base font-semibold text-[#1C1F1D]">
                Portal de Huésped
              </span>
              <span className="block text-xs text-[#5E645F] mt-0.5">
                Consulta tu estadía, consumos y solicitud de check-out con PIN
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#9AA09B] group-hover:text-[#9A7443] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

function AdminLogin({ onBack, onRole }) {
  const [mode, setMode] = useState('login');
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [registered, setRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!identifier.trim()) return setError('Ingresa tu usuario o correo');
    if (!password.trim()) return setError('Ingresa tu contraseña');
    setLoading(true);
    setError('');
    try {
      const result = await loginAdmin(identifier, password);
      if (result.usuario) {
        setUserInfo(result.usuario);
        onRole(result.usuario.role || 'admin');
      } else {
        onRole('admin');
      }
    } catch (err) {
      setError(safeErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e?.preventDefault();
    if (!username.trim()) return setError('Ingresa un nombre de usuario');
    if (!email.trim()) return setError('Ingresa tu correo electrónico');
    if (!password.trim()) return setError('Ingresa una contraseña');
    if (password.length < 8)
      return setError('La contraseña debe tener al menos 8 caracteres');
    if (password !== confirmPassword)
      return setError('Las contraseñas no coinciden');

    setLoading(true);
    setError('');
    try {
      await registerUser({ username, email, password, firstName, lastName });
      setRegistered(true);
      setRegisteredEmail(email);
    } catch (err) {
      setError(safeErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setError('');
    setMode(mode === 'login' ? 'register' : 'login');
  };

  if (registered) {
    return (
      <AuthLayout>
        <div className="bg-white border border-[#E6E2D8] rounded-xl shadow-[0_1px_3px_rgba(24,24,21,0.05)] p-7 sm:p-9 text-center">
          <div className="w-12 h-12 rounded-full bg-[#EEF3EF] text-[#1F3D2B] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="font-primary text-2xl text-[#1C1F1D] mb-2">
            Registro completado
          </h2>
          <p className="text-sm text-[#5E645F] leading-relaxed mb-6">
            Enviamos un código de verificación a{' '}
            <strong className="text-[#1C1F1D]">{registeredEmail}</strong>.
            Revisa tu correo antes de iniciar sesión.
          </p>
          <button
            type="button"
            onClick={() => {
              setRegistered(false);
              setIdentifier(email);
              setMode('login');
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1F3D2B] hover:bg-[#162C1F] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Ir a iniciar sesión
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="bg-white border border-[#E6E2D8] rounded-xl shadow-[0_1px_3px_rgba(24,24,21,0.05)] p-7 sm:p-9">
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7443] mb-1.5">
            {mode === 'login' ? 'Portal administrativo' : 'Registro de personal'}
          </p>
          <h1 className="font-primary text-2xl text-[#1C1F1D]">
            {mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta nueva'}
          </h1>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <FieldInput
              icon={Mail}
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setError('');
              }}
              placeholder="admin@ecobosque.com"
              label="Usuario o correo electrónico"
              autoComplete="username"
            />
            <FieldInput
              icon={Lock}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Ingresa tu contraseña"
              label="Contraseña"
              autoComplete="current-password"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#868D88] hover:text-[#1C1F1D] transition-colors bg-transparent border-none cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />

            <ErrorNotice message={error} />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1F3D2B] hover:bg-[#162C1F] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Verificando acceso...' : 'Ingresar al panel'}</span>
            </button>

            <div className="pt-2 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => navigate('/forgot', { replace: true })}
                className="text-[#5E645F] hover:text-[#1F3D2B] transition-colors bg-transparent border-none cursor-pointer"
              >
                ¿Olvidaste tu contraseña?
              </button>
              <button
                type="button"
                onClick={switchMode}
                className="inline-flex items-center gap-1 font-medium text-[#1F3D2B] hover:underline bg-transparent border-none cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Crear cuenta</span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FieldInput
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Camila"
                label="Nombre"
                autoComplete="given-name"
              />
              <FieldInput
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Restrepo"
                label="Apellido"
                autoComplete="family-name"
              />
            </div>
            <FieldInput
              icon={Mail}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              placeholder="camilarestrepo"
              label="Nombre de usuario"
              autoComplete="username"
            />
            <FieldInput
              icon={Mail}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="camila@ecobosque.com"
              label="Correo electrónico"
              autoComplete="email"
            />
            <FieldInput
              icon={Lock}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Mínimo 8 caracteres"
              label="Contraseña"
              autoComplete="new-password"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#868D88] hover:text-[#1C1F1D] transition-colors bg-transparent border-none cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />
            <FieldInput
              icon={Lock}
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError('');
              }}
              placeholder="Repite la contraseña"
              label="Confirmar contraseña"
              autoComplete="new-password"
            />

            <ErrorNotice message={error} />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1F3D2B] hover:bg-[#162C1F] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Creando cuenta...' : 'Crear cuenta'}</span>
            </button>

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={switchMode}
                className="text-xs font-medium text-[#5E645F] hover:text-[#1F3D2B] transition-colors bg-transparent border-none cursor-pointer"
              >
                Ya tengo una cuenta · Iniciar sesión
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-[#EFECE4]">
          <button
            type="button"
            onClick={onBack}
            className="w-full py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 text-[#5E645F] hover:text-[#1C1F1D] hover:bg-[#F7F5F0] transition-colors bg-transparent border-none cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a selección de portal</span>
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

function ForgotRoute() {
  const navigate = useNavigate();
  return (
    <ForgotPasswordScreen
      onBack={() => navigate('/login/admin', { replace: true })}
    />
  );
}

export default function LoginScreen({ onRole }) {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  if (path === '/login/admin' || path.startsWith('/login/admin/')) {
    return (
      <AdminLogin
        onRole={onRole}
        onBack={() => navigate('/', { replace: true })}
      />
    );
  }

  if (path === '/login/forgot' || path === '/forgot') {
    return <ForgotRoute />;
  }

  return (
    <RoleCards
      onSelectAdmin={() => navigate('/login/admin', { replace: true })}
      onSelectUser={() => onRole('user')}
    />
  );
}
