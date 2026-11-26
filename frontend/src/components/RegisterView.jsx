import { Building2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import HotelTitle from './HotelTitle';
import PantallaCheckin from './PantallaCheckin';

export default function RegisterView() {
  const { handleNavigate } = useOutletContext();

  return (
    <>
      <div className="bg-white rounded-xl border border-[#E6E2D8] shadow-[0_1px_2px_rgba(24,24,21,0.04)] overflow-hidden mb-6">
        <div className="px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-primary text-xl text-[#1C1F1D]">
              Nueva Reserva y Check-in
            </h2>
            <p className="text-xs text-[#5E645F] mt-0.5">
              Registrar huésped titular, acompañantes y asignar habitación
            </p>
          </div>
          <div className="flex items-center gap-2.5 text-[#1F3D2B]">
            <Building2 className="w-5 h-5" />
            <HotelTitle variant="inline" />
          </div>
        </div>
      </div>
      <PantallaCheckin
        standalone={false}
        onNav={(action) => {
          if (action === 'menu' || action === 'volver') {
            handleNavigate('rooms');
          }
        }}
      />
    </>
  );
}
