import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  changePassword,
  requestPasswordRecovery,
  verifyRecoveryCode,
} from '../services/api';
import HotelTitle from './HotelTitle';

export default function ForgotPasswordScreen({ onBack }) {
  const [step, setStep] = useState('email');
  const [identifier, setIdentifier] = useState('');
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');
  const [success, setSuccess] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown > 0) {
      const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
      return () => clearInterval(t);
    }
  }, [cooldown]);

  const handleSolicitar = async (e) => {
    e?.preventDefault();
    if (!identifier.trim()) return setError('Ingresa tu usuario o correo');
    setLoading(true);
    setError('');
    try {
      await requestPasswordRecovery(identifier);
      setStep('codigo');
      setCooldown(60);
    } catch (err) {
      setError(err.message || 'Error al enviar código');
    } finally {
      setLoading(false);
    }
  };

  const handleVerificarCodigo = async (e) => {
    e?.preventDefault();
    if (codigo.length !== 6) {
      setError('Ingresa el código de 6 dígitos');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await verifyRecoveryCode(identifier, codigo);
      if (result?.puedeCambiar) {
        setStep('cambiar');
      }
    } catch (err) {
      setError(err.message || 'Código inválido o expirado');
    } finally {
      setLoading(false);
    }
  };

  const handleCambiar = async (e) => {
    e?.preventDefault();
    if (nuevaContrasena.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (nuevaContrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setLoading(true);
    setError('');
    try {
      // resetToken is stored securely in an httpOnly cookie set during verifyRecoveryCode
      await changePassword(nuevaContrasena);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Error al actualizar la contraseña');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] bg-white border border-[#E6E2D8] rounded-xl shadow-[0_1px_3px_rgba(24,24,21,0.05)] p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-[#EEF3EF] text-[#1F3D2B] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="font-primary text-2xl text-[#1C1F1D] mb-2">
            Contraseña actualizada
          </h2>
          <p className="text-sm text-[#5E645F] mb-6">
            Tu contraseña se cambió correctamente. Ya puedes ingresar con tus
            nuevas credenciales.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="w-full py-2.5 rounded-lg font-semibold text-sm bg-[#1F3D2B] hover:bg-[#162C1F] text-white transition-colors cursor-pointer"
          >
            Volver al inicio de sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center p-4">
      <div className="w-full max-w-[420px] bg-white border border-[#E6E2D8] rounded-xl shadow-[0_1px_3px_rgba(24,24,21,0.05)] p-7 sm:p-9">
        <div className="mb-6">
          <HotelTitle variant="inline" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7443] mt-3 mb-1">
            Recuperación de acceso
          </p>
          <h1 className="font-primary text-2xl text-[#1C1F1D]">
            {step === 'email' && 'Restablecer contraseña'}
            {step === 'codigo' && 'Verificar código'}
            {step === 'cambiar' && 'Nueva contraseña'}
          </h1>
        </div>

        {step === 'email' && (
          <form onSubmit={handleSolicitar} className="space-y-4">
            <p className="text-sm text-[#5E645F]">
              Ingresa tu usuario o correo electrónico para recibir un código de
              verificación de 6 dígitos.
            </p>
            <div>
              <label className="block text-xs font-medium text-[#474D49] mb-1.5">
                Usuario o correo electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868D88]" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setError('');
                  }}
                  placeholder="admin@ecobosque.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF9F6] border border-[#DDD8CD] rounded-lg text-sm text-[#1C1F1D] placeholder-[#9AA09B] focus:outline-none focus:bg-white focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15 transition-colors"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-3">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#DC2626]" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors bg-[#1F3D2B] hover:bg-[#162C1F] text-white disabled:opacity-50 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Enviando...' : 'Enviar código'}</span>
            </button>
          </form>
        )}

        {step === 'codigo' && (
          <form onSubmit={handleVerificarCodigo} className="space-y-4">
            <p className="text-sm text-[#5E645F]">
              Ingresa el código de 6 dígitos enviado a tu correo registrado.
            </p>
            <input
              type="text"
              inputMode="numeric"
              value={codigo}
              onChange={(e) => {
                setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6));
                setError('');
              }}
              placeholder="000000"
              maxLength={6}
              className="w-full text-center text-2xl font-mono tracking-[0.45em] px-4 py-3 bg-[#FAF9F6] border border-[#DDD8CD] rounded-lg text-[#1C1F1D] placeholder-[#C4C8C5] focus:outline-none focus:bg-white focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15 transition-colors"
            />

            {error && (
              <div className="flex items-start gap-2 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-3">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#DC2626]" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors bg-[#1F3D2B] hover:bg-[#162C1F] text-white disabled:opacity-50 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Verificando...' : 'Verificar código'}</span>
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleSolicitar}
                disabled={cooldown > 0 || loading}
                className={`text-xs font-medium bg-transparent border-none transition-colors ${
                  cooldown > 0
                    ? 'text-[#9AA09B] cursor-not-allowed'
                    : 'text-[#1F3D2B] hover:underline cursor-pointer'
                }`}
              >
                {cooldown > 0
                  ? `Reenviar en ${cooldown}s`
                  : 'Reenviar código'}
              </button>
            </div>
          </form>
        )}

        {step === 'cambiar' && (
          <form onSubmit={handleCambiar} className="space-y-4">
            <p className="text-sm text-[#5E645F]">
              Define una contraseña segura de al menos 8 caracteres.
            </p>
            <div>
              <label className="block text-xs font-medium text-[#474D49] mb-1.5">
                Nueva contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868D88]" />
                <input
                  type="password"
                  value={nuevaContrasena}
                  onChange={(e) => {
                    setNuevaContrasena(e.target.value);
                    setError('');
                  }}
                  placeholder="Mín. 8 caracteres"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF9F6] border border-[#DDD8CD] rounded-lg text-sm text-[#1C1F1D] placeholder-[#9AA09B] focus:outline-none focus:bg-white focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#474D49] mb-1.5">
                Confirmar contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868D88]" />
                <input
                  type="password"
                  value={confirmarContrasena}
                  onChange={(e) => {
                    setConfirmarContrasena(e.target.value);
                    setError('');
                  }}
                  placeholder="Repite la contraseña"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF9F6] border border-[#DDD8CD] rounded-lg text-sm text-[#1C1F1D] placeholder-[#9AA09B] focus:outline-none focus:bg-white focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15 transition-colors"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-3">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#DC2626]" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors bg-[#1F3D2B] hover:bg-[#162C1F] text-white disabled:opacity-50 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Guardando...' : 'Actualizar contraseña'}</span>
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-[#EFECE4]">
          <button
            type="button"
            onClick={onBack}
            className="w-full py-2 rounded-lg font-medium text-xs flex items-center justify-center gap-1.5 text-[#5E645F] hover:text-[#1C1F1D] hover:bg-[#F7F5F0] transition-colors bg-transparent border-none cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al inicio de sesión</span>
          </button>
        </div>
      </div>
    </div>
  );
}
