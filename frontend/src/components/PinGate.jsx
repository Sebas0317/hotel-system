import { AlertCircle, ArrowLeft, ArrowRight, KeyRound, Lock } from 'lucide-react';
import { useState } from 'react';
import { setRoomToken, validarPin } from '../services/api';
import HotelTitle from './HotelTitle';

export default function PinGate({
  onAccess,
  onBack,
  title = 'Acceso a tu Habitación',
  description = 'Ingresa el número de habitación y el PIN de 6 dígitos entregado en recepción',
}) {
  const [numero, setNumero] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!numero.trim() || !pin.trim())
      return setError('Ingresa el número de habitación y tu PIN');
    setLoading(true);
    setError('');
    try {
      const data = await validarPin(numero.trim(), pin.trim());
      setRoomToken(data.roomToken);
      onAccess(data.room);
    } catch (err) {
      setError(err.message || 'PIN o número de habitación incorrecto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[420px]">
        <div className="bg-white rounded-xl border border-[#E6E2D8] shadow-[0_1px_3px_rgba(24,24,21,0.05)] p-7 sm:p-9">
          <div className="text-center mb-7">
            <div className="w-12 h-12 rounded-lg bg-[#F2EFE8] border border-[#E6E2D8] flex items-center justify-center mx-auto mb-4 text-[#1F3D2B]">
              <KeyRound className="w-5 h-5" />
            </div>
            <HotelTitle variant="inline" />
            <h1 className="font-primary text-2xl text-[#1C1F1D] mt-2">
              {title}
            </h1>
            <p className="text-sm text-[#5E645F] mt-1.5 leading-relaxed">
              {description}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#474D49] mb-1.5">
                Número de habitación
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868D88]" />
                <input
                  type="text"
                  inputMode="numeric"
                  value={numero}
                  onChange={(e) => {
                    setNumero(e.target.value);
                    setError('');
                  }}
                  placeholder="Ej: 101"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF9F6] border border-[#DDD8CD] rounded-lg text-sm text-[#1C1F1D] placeholder-[#9AA09B] focus:outline-none focus:bg-white focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15 transition-colors tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#474D49] mb-1.5">
                PIN de la habitación
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868D88]" />
                <input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setError('');
                  }}
                  placeholder="6 dígitos"
                  maxLength={6}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF9F6] border border-[#DDD8CD] rounded-lg text-sm text-[#1C1F1D] placeholder-[#9AA09B] focus:outline-none focus:bg-white focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15 transition-colors tracking-[0.3em] text-center font-mono font-semibold"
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
              className="w-full py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors bg-[#1F3D2B] hover:bg-[#162C1F] text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              <span>
                {loading ? 'Verificando...' : 'Ingresar a mi habitación'}
              </span>
            </button>
          </form>

          {onBack && (
            <div className="mt-6 pt-4 border-t border-[#EFECE4]">
              <button
                type="button"
                onClick={onBack}
                className="w-full py-2 rounded-lg font-medium text-xs flex items-center justify-center gap-1.5 text-[#5E645F] hover:text-[#1C1F1D] hover:bg-[#F7F5F0] transition-colors bg-transparent border-none cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver al inicio</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
