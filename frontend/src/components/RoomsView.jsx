import {
  Building2,
  Grid3X3,
  Home,
  List,
  Search,
  X,
} from 'lucide-react';
import { memo, useCallback, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ESTADO_CFG, TIPOS_HABITACION } from '../constants';
import { agruparPorPiso, FECHA, filtrarRooms } from '../utils/helpers';
import { Toast } from './RoomActions';
import RoomDetail from './RoomDetail';

const StatPills = memo(function StatPills({ stats, filtro, onFilter }) {
  const pills = [
    { key: 'todos', label: 'Todas', count: stats.total, dot: '#1F3D2B' },
    {
      key: 'disponible',
      label: 'Disponibles',
      count: stats.disponible,
      dot: ESTADO_CFG.disponible.dot,
    },
    {
      key: 'ocupada',
      label: 'Ocupadas',
      count: stats.ocupada,
      dot: ESTADO_CFG.ocupada.dot,
    },
    {
      key: 'reservada',
      label: 'Reservadas',
      count: stats.reservada,
      dot: ESTADO_CFG.reservada.dot,
    },
    {
      key: 'limpieza',
      label: 'Limpieza',
      count: stats.limpieza,
      dot: ESTADO_CFG.limpieza.dot,
    },
  ];
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {pills.map((p) => {
        const isActive = filtro === p.key;
        return (
          <button
            key={p.key}
            type="button"
            onClick={() => onFilter(p.key)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
              isActive
                ? 'bg-[#1F3D2B] border-[#1F3D2B] text-white'
                : 'bg-white border-[#E6E2D8] text-[#474D49] hover:bg-[#FAF9F6] hover:border-[#CFC9BC]'
            }`}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: isActive ? '#D8C3A1' : p.dot }}
            />
            <span>{p.label}</span>
            <span
              className={`tabular-nums px-1.5 py-0.2 rounded text-[11px] font-semibold ${
                isActive
                  ? 'bg-white/15 text-white'
                  : 'bg-[#F2EFE8] text-[#474D49]'
              }`}
            >
              {p.count}
            </span>
          </button>
        );
      })}
    </div>
  );
});

const ViewModeToggle = memo(function ViewModeToggle({ viewMode, onChange }) {
  return (
    <div className="inline-flex rounded-lg overflow-hidden border border-[#E6E2D8] bg-[#FAF9F6] p-0.5 ml-auto">
      <button
        type="button"
        aria-label="Vista en cuadrícula"
        className={`px-2.5 py-1.5 rounded-md text-xs transition-colors border-none cursor-pointer ${
          viewMode === 'grid'
            ? 'bg-[#1F3D2B] text-white'
            : 'bg-transparent text-[#5E645F] hover:text-[#1C1F1D]'
        }`}
        onClick={() => onChange('grid')}
      >
        <Grid3X3 className="w-4 h-4" />
      </button>
      <button
        type="button"
        aria-label="Vista en lista"
        className={`px-2.5 py-1.5 rounded-md text-xs transition-colors border-none cursor-pointer ${
          viewMode === 'list'
            ? 'bg-[#1F3D2B] text-white'
            : 'bg-transparent text-[#5E645F] hover:text-[#1C1F1D]'
        }`}
        onClick={() => onChange('list')}
      >
        <List className="w-4 h-4" />
      </button>
    </div>
  );
});

const RoomListItem = memo(function RoomListItem({
  room,
  isSelected,
  onSelect,
}) {
  const cfg = ESTADO_CFG[room.estado] || ESTADO_CFG.disponible;
  const noches = room.noches || null;

  return (
    <tr
      className={`cursor-pointer transition-colors border-l-[3px] ${
        isSelected
          ? 'bg-[#F2F6F3] border-l-[#1F3D2B]'
          : 'border-l-transparent hover:bg-[#FAF9F6]'
      }`}
      onClick={() => onSelect(room.id)}
    >
      <td className="px-4 py-3 font-semibold text-[#1C1F1D] tabular-nums">
        #{room.numero}
      </td>
      <td className="px-4 py-3 text-[#474D49] hidden sm:table-cell">
        {room.tipo}
      </td>
      <td className="px-4 py-3 text-[#1C1F1D] hidden md:table-cell">
        {room.huesped || '—'}
      </td>
      <td className="px-4 py-3">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium"
          style={{
            background: cfg.bg,
            color: cfg.color,
            border: `1px solid ${cfg.border}`,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: cfg.dot }}
          />
          {cfg.label}
        </span>
      </td>
      <td className="px-4 py-3 text-right text-[#474D49] tabular-nums">
        {noches ? `${noches} noche${noches > 1 ? 's' : ''}` : '—'}
      </td>
    </tr>
  );
});

const RoomCard = memo(function RoomCard({ room, isSelected, onSelect }) {
  const cfg = ESTADO_CFG[room.estado] || ESTADO_CFG.disponible;

  return (
    <button
      type="button"
      className={`w-full text-left cursor-pointer rounded-xl border border-l-[3px] p-4 transition-all bg-white ${
        isSelected
          ? 'border-[#1F3D2B] ring-1 ring-[#1F3D2B] shadow-sm'
          : 'border-[#E6E2D8] hover:border-[#CFC9BC] hover:shadow-sm'
      }`}
      style={{ borderLeftColor: cfg.dot }}
      onClick={() => onSelect(room.id)}
    >
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-lg font-bold text-[#1C1F1D] tabular-nums">
          Hab. {room.numero}
        </span>
        <span
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold"
          style={{
            color: cfg.color,
            background: cfg.bg,
            border: `1px solid ${cfg.border}`,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: cfg.dot }}
          />
          {cfg.label}
        </span>
      </div>

      <div className="space-y-1 text-sm">
        <p className="text-[#363B38] font-medium truncate">{room.tipo}</p>
        <div className="flex items-center gap-2 text-xs text-[#7A807B] tabular-nums">
          <span>{room.camas} camas</span>
          <span>·</span>
          <span>{room.capacidad} pers.</span>
          <span>·</span>
          <span>{room.piso === 0 ? 'Cabaña' : `Piso ${room.piso}`}</span>
        </div>

        {room.huesped && (
          <div className="pt-2.5 mt-2.5 border-t border-[#F0EDE6]">
            <p className="text-sm font-medium text-[#1C1F1D] truncate">
              {room.huesped}
            </p>
            {room.checkIn && (
              <p className="text-xs text-[#7A807B] mt-0.5 tabular-nums">
                Check-in: {FECHA(room.checkIn)}
              </p>
            )}
          </div>
        )}

        {(room.estado === 'ocupada' || room.estado === 'reservada') &&
          room.pin && (
            <div className="pt-2 mt-2 border-t border-[#F0EDE6] flex items-center justify-between text-xs">
              <span className="text-[#7A807B]">PIN huésped</span>
              <span className="font-mono font-semibold text-[#1C1F1D] tracking-wider bg-[#F7F5F0] px-2 py-0.5 rounded border border-[#E6E2D8]">
                {room.pin}
              </span>
            </div>
          )}
      </div>
    </button>
  );
});

export default function RoomsView() {
  const {
    rooms,
    refresh,
    handleSelectRoom,
    selectedRoomId,
    inlineToast,
    setInlineToast,
  } = useOutletContext();

  const [filtro, setFiltro] = useState('todos');
  const [buscar, setBuscar] = useState('');
  const [tipo, setTipo] = useState('todos');
  const [viewMode, setViewMode] = useState('grid');
  const [listFilter, setListFilter] = useState({
    numero: '',
    huesped: '',
    tipo: '',
    estado: 'todos',
  });

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) || null,
    [rooms, selectedRoomId]
  );

  const handleRefresh = useCallback(() => {
    refresh();
  }, [refresh]);

  const handleFilter = useCallback((newFiltro) => {
    setFiltro(newFiltro);
  }, []);
  const handleViewMode = useCallback((newMode) => {
    setViewMode(newMode);
  }, []);
  const handleClearFilters = useCallback(() => {
    setFiltro('todos');
    setBuscar('');
    setTipo('todos');
  }, []);

  const stats = useMemo(() => {
    const s = {
      total: 0,
      ocupada: 0,
      reservada: 0,
      disponible: 0,
      limpieza: 0,
    };
    for (const r of rooms) {
      s.total++;
      if (s[r.estado] !== undefined) s[r.estado]++;
    }
    return s;
  }, [rooms]);

  const filtradas = useMemo(
    () => filtrarRooms(rooms, filtro, buscar, tipo),
    [rooms, filtro, buscar, tipo]
  );

  const grupos = useMemo(() => agruparPorPiso(filtradas), [filtradas]);

  const reservadasUOcupadas = useMemo(
    () =>
      filtradas.filter(
        (r) => r.estado === 'ocupada' || r.estado === 'reservada'
      ),
    [filtradas]
  );

  const filteredListView = useMemo(() => {
    return reservadasUOcupadas.filter((r) => {
      if (listFilter.numero && !r.numero.includes(listFilter.numero))
        return false;
      if (
        listFilter.huesped &&
        !r.huesped?.toLowerCase().includes(listFilter.huesped.toLowerCase())
      )
        return false;
      if (listFilter.tipo && r.tipo !== listFilter.tipo) return false;
      if (listFilter.estado !== 'todos' && r.estado !== listFilter.estado)
        return false;
      return true;
    });
  }, [reservadasUOcupadas, listFilter]);

  const roomListView = useMemo(
    () => (
      <div className="bg-white rounded-xl border border-[#E6E2D8] overflow-hidden shadow-[0_1px_2px_rgba(24,24,21,0.04)]">
        <div className="px-4 py-3 bg-[#FAF9F6] border-b border-[#E6E2D8] flex flex-wrap gap-2">
          <input
            className="px-3 py-1.5 border border-[#DDD8CD] bg-white rounded-lg text-sm focus:outline-none focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15"
            placeholder="Número..."
            value={listFilter.numero}
            onChange={(e) =>
              setListFilter((f) => ({ ...f, numero: e.target.value }))
            }
          />
          <input
            className="px-3 py-1.5 border border-[#DDD8CD] bg-white rounded-lg text-sm focus:outline-none focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15"
            placeholder="Huésped..."
            value={listFilter.huesped}
            onChange={(e) =>
              setListFilter((f) => ({ ...f, huesped: e.target.value }))
            }
          />
          <select
            className="px-3 py-1.5 border border-[#DDD8CD] bg-white rounded-lg text-sm focus:outline-none focus:border-[#1F3D2B]"
            value={listFilter.tipo}
            onChange={(e) =>
              setListFilter((f) => ({ ...f, tipo: e.target.value }))
            }
          >
            <option value="">Todos los tipos</option>
            {TIPOS_HABITACION.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <select
            className="px-3 py-1.5 border border-[#DDD8CD] bg-white rounded-lg text-sm focus:outline-none focus:border-[#1F3D2B]"
            value={listFilter.estado}
            onChange={(e) =>
              setListFilter((f) => ({ ...f, estado: e.target.value }))
            }
          >
            <option value="todos">Todos los estados</option>
            <option value="ocupada">Ocupada</option>
            <option value="reservada">Reservada</option>
          </select>
          {(listFilter.numero ||
            listFilter.huesped ||
            listFilter.tipo ||
            listFilter.estado !== 'todos') && (
            <button
              type="button"
              onClick={() =>
                setListFilter({
                  numero: '',
                  huesped: '',
                  tipo: '',
                  estado: 'todos',
                })
              }
              className="px-3 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] rounded-lg bg-transparent border-none cursor-pointer"
            >
              Limpiar
            </button>
          )}
          <span className="text-xs text-[#7A807B] ml-auto self-center tabular-nums">
            {filteredListView.length} resultados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF9F6]">
              <tr className="text-left text-xs uppercase tracking-wider text-[#5E645F] border-b border-[#E6E2D8]">
                <th className="px-4 py-2.5 font-semibold">Hab.</th>
                <th className="px-4 py-2.5 font-semibold hidden sm:table-cell">
                  Tipo
                </th>
                <th className="px-4 py-2.5 font-semibold hidden md:table-cell">
                  Huésped
                </th>
                <th className="px-4 py-2.5 font-semibold">Estado</th>
                <th className="px-4 py-2.5 font-semibold text-right">Noches</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6]">
              {filteredListView.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-4 py-12 text-center text-[#7A807B]"
                  >
                    Sin habitaciones ocupadas o reservadas
                  </td>
                </tr>
              ) : (
                filteredListView.map((room) => (
                  <RoomListItem
                    key={room.id}
                    room={room}
                    isSelected={selectedRoomId === room.id}
                    onSelect={handleSelectRoom}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    ),
    [filteredListView, listFilter, selectedRoomId, handleSelectRoom]
  );

  const roomGrid = useMemo(
    () => (
      <div>
        {Object.entries(grupos).map(([piso, roomsInPiso]) => (
          <section key={piso} className="mb-8">
            <div className="flex items-center justify-between pb-2.5 mb-4 border-b border-[#E6E2D8]">
              <h3 className="text-xs font-semibold text-[#474D49] uppercase tracking-[0.12em] flex items-center gap-2">
                {piso === '0' ? (
                  <>
                    <Home className="w-3.5 h-3.5 text-[#9A7443]" />
                    <span>Cabañas</span>
                  </>
                ) : (
                  <>
                    <Building2 className="w-3.5 h-3.5 text-[#9A7443]" />
                    <span>Piso {piso}</span>
                  </>
                )}
              </h3>
              <span className="text-xs text-[#7A807B] tabular-nums">
                {roomsInPiso.length}{' '}
                {roomsInPiso.length === 1 ? 'unidad' : 'unidades'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {roomsInPiso.map((r) => (
                <RoomCard
                  key={r.id}
                  room={r}
                  isSelected={selectedRoomId === r.id}
                  onSelect={handleSelectRoom}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    ),
    [grupos, selectedRoomId, handleSelectRoom]
  );

  return (
    <div>
      <div className="bg-white rounded-xl border border-[#E6E2D8] shadow-[0_1px_2px_rgba(24,24,21,0.04)] mb-6">
        <div className="px-4 py-3.5 flex flex-wrap items-center gap-3">
          {viewMode === 'grid' && (
            <StatPills stats={stats} filtro={filtro} onFilter={handleFilter} />
          )}

          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868D88]" />
            <input
              className="w-full pl-9 pr-8 py-2 border border-[#DDD8CD] rounded-lg text-sm bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#1F3D2B] focus:ring-2 focus:ring-[#1F3D2B]/15 transition-colors"
              type="text"
              placeholder="Buscar habitación o huésped..."
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
            />
            {buscar && (
              <button
                type="button"
                onClick={() => setBuscar('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#868D88] hover:text-[#1C1F1D] bg-transparent border-none cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            className="px-3 py-2 border border-[#DDD8CD] rounded-lg text-sm bg-[#FAF9F6] hover:bg-white focus:outline-none focus:border-[#1F3D2B] transition-colors text-[#363B38]"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="todos">Todos los tipos</option>
            {TIPOS_HABITACION.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <ViewModeToggle viewMode={viewMode} onChange={handleViewMode} />
        </div>

        {(filtro !== 'todos' || tipo !== 'todos' || buscar) && (
          <div className="px-4 py-2.5 border-t border-[#EFECE4] bg-[#FAF9F6] flex items-center gap-2 flex-wrap rounded-b-xl">
            <span className="text-xs text-[#7A807B]">Filtros activos:</span>
            {filtro !== 'todos' && (
              <button
                type="button"
                onClick={() => setFiltro('todos')}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#E8F0E8] text-[#2D5A3D] rounded-md text-xs border-none cursor-pointer hover:bg-[#DAE7DA] font-medium"
              >
                {ESTADO_CFG[filtro]?.label} ×
              </button>
            )}
            {tipo !== 'todos' && (
              <button
                type="button"
                onClick={() => setTipo('todos')}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#E6EDF5] text-[#3B6285] rounded-md text-xs border-none cursor-pointer font-medium"
              >
                {tipo} ×
              </button>
            )}
            {buscar && (
              <button
                type="button"
                onClick={() => setBuscar('')}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#EFECE4] text-[#474D49] rounded-md text-xs border-none cursor-pointer font-medium"
              >
                &ldquo;{buscar}&rdquo; ×
              </button>
            )}
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs text-[#1F3D2B] hover:underline bg-transparent border-none cursor-pointer font-medium ml-auto"
            >
              Limpiar todo
            </button>
          </div>
        )}
      </div>

      {inlineToast && (
        <Toast
          message={inlineToast.message}
          type={inlineToast.type}
          onDismiss={() => setInlineToast(null)}
        />
      )}

      <div
        className={`flex gap-6 ${selectedRoomId ? 'lg:grid lg:grid-cols-1 lg:xl:grid-cols-[1fr_400px]' : ''}`}
      >
        <div className={selectedRoomId ? 'min-w-0' : 'w-full'}>
          {viewMode === 'list' ? roomListView : roomGrid}
        </div>

        {selectedRoomId && selectedRoom && (
          <div className="hidden xl:block">
            <div className="sticky top-[128px] bg-white rounded-xl border border-[#E6E2D8] shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#EFECE4] bg-[#FAF9F6]">
                <h3 className="font-semibold text-sm text-[#1C1F1D] tabular-nums">
                  Habitación #{selectedRoom.numero}
                </h3>
                <button
                  type="button"
                  onClick={() => handleSelectRoom(selectedRoomId)}
                  className="p-1 hover:bg-[#EFECE4] rounded-md transition-colors bg-transparent border-none cursor-pointer text-[#5E645F]"
                  aria-label="Cerrar detalle"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-[calc(100vh-196px)] overflow-y-auto">
                <RoomDetail room={selectedRoom} onRefresh={handleRefresh} />
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedRoomId && selectedRoom && (
        <div
          className="xl:hidden fixed inset-0 z-[200] bg-[#141715]/50"
          onClick={() => handleSelectRoom(selectedRoomId)}
        >
          <div
            className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between px-4 py-3 border-b border-[#EFECE4] bg-white z-10">
              <h3 className="font-semibold text-sm text-[#1C1F1D] tabular-nums">
                Habitación #{selectedRoom.numero}
              </h3>
              <button
                type="button"
                onClick={() => handleSelectRoom(selectedRoomId)}
                className="p-1 hover:bg-[#F7F5F0] rounded-md transition-colors bg-transparent border-none cursor-pointer text-[#5E645F]"
                aria-label="Cerrar detalle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <RoomDetail room={selectedRoom} onRefresh={handleRefresh} />
          </div>
        </div>
      )}
    </div>
  );
}
