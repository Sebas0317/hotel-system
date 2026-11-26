import {
  Bell,
  Calendar,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  ClipboardPen,
  Clock,
  CreditCard,
  DollarSign,
  DoorOpen,
  Download,
  History,
  Home,
  LayoutDashboard,
  Receipt,
  Shield,
  Users,
} from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ESTADO_CFG } from '../constants';
import { useRoomSync } from '../hooks/useRoomSync';
import { useRooms } from '../hooks/useRooms';
import {
  downloadLoginLogsCSV,
  fetchLastLogin,
  fetchLoginLogs,
} from '../services/api';
import HotelTitle from './HotelTitle';

function getNavItems(rol) {
  const all = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'rooms', label: 'Habitaciones', icon: Home },
    { key: 'register', label: 'Registrar', icon: ClipboardPen },
    { key: 'transactions', label: 'Transacciones', icon: CreditCard },
    { key: 'reservations', label: 'Reservaciones', icon: Calendar },
    { key: 'accounting', label: 'Contabilidad', icon: Receipt },
    { key: 'prices', label: 'Precios', icon: DollarSign },
    { key: 'users', label: 'Usuarios', icon: Users },
    { key: 'history', label: 'Historial', icon: History },
    { key: 'security', label: 'Seguridad', icon: Shield },
  ];
  if (rol === 'analyst') {
    return all.filter((i) => i.key === 'dashboard' || i.key === 'accounting');
  }
  if (rol === 'operator') {
    return all.filter((i) =>
      [
        'dashboard',
        'rooms',
        'register',
        'transactions',
        'reservations',
        'prices',
        'history',
      ].includes(i.key)
    );
  }
  return all;
}

const NAV_ITEMS = getNavItems('admin');

function getViewFromPath(pathname) {
  const path = pathname.split('?')[0];
  if (path.includes('/admin/dashboard')) return 'dashboard';
  if (path === '/admin' || path === '/admin/') return 'rooms';
  if (path.includes('/admin/room/')) return 'rooms';
  if (path.includes('/admin/register')) return 'register';
  if (path.includes('/admin/transactions')) return 'transactions';
  if (
    path.includes('/admin/reservations') ||
    path.includes('/admin/reservaciones')
  )
    return 'reservations';
  if (path.includes('/admin/accounting')) return 'accounting';
  if (path.includes('/admin/prices')) return 'prices';
  if (path.includes('/admin/users')) return 'users';
  if (path.includes('/admin/security')) return 'security';
  if (path.includes('/admin/history')) return 'history';
  if (path.includes('/admin')) return 'rooms';
  return 'dashboard';
}

function getRoomIdFromPath(pathname) {
  const m = pathname.match(/\/admin\/room\/(.+?)(?:\/|$)/);
  return m ? m[1] : null;
}

const AdminTopbar = memo(function AdminTopbar({
  onSalir,
  onNavigate,
  rooms = [],
  onRoomSelect,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [lastLogin, setLastLogin] = useState(null);
  const [logsOpen, setLogsOpen] = useState(false);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    fetchLastLogin()
      .then((r) => {
        if (r?.lastLogin) setLastLogin(r.lastLogin);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleToggleLogs = useCallback(() => {
    const opening = !logsOpen;
    setLogsOpen(opening);
    if (opening && logs.length === 0) {
      setLogsLoading(true);
      fetchLoginLogs(50)
        .then((data) => setLogs(data || []))
        .catch(() => {})
        .finally(() => setLogsLoading(false));
    }
  }, [logsOpen, logs.length]);

  const formatTimeAgo = (ts) => {
    if (!ts) return '';
    const diff = nowMs - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Ahora mismo';
    if (mins < 60) return `Hace ${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Hace ${hours}h`;
    return `Hace ${Math.floor(hours / 24)}d`;
  };

  const notifications = useMemo(() => {
    const items = [];
    const now = new Date();
    const soon = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    for (const r of rooms) {
      if (r.solicitudCheckout) {
        items.push({
          id: `checkout-${r.id}`,
          type: 'checkout_request',
          roomId: r.id,
          numero: r.numero,
          label: 'Check-out solicitado',
          detail: `Habitación #${r.numero} — ${r.huesped || 'Sin huésped'}`,
          time: r.solicitudCheckout.hora,
          Icon: Bell,
          color: 'text-[#9A6B16]',
          iconBg: 'bg-[#FDF6E3] text-[#9A6B16]',
        });
      }
      if (r.estado === 'ocupada' && r.checkOut) {
        const co = new Date(r.checkOut);
        if (co <= soon && co > now) {
          items.push({
            id: `prox-checkout-${r.id}`,
            type: 'prox_checkout',
            roomId: r.id,
            numero: r.numero,
            label: 'Check-out próximo',
            detail: `Habitación #${r.numero} — ${r.huesped || 'Sin huésped'}`,
            time: r.checkOut,
            Icon: Clock,
            color: 'text-[#9A4A2E]',
            iconBg: 'bg-[#F5EBE6] text-[#9A4A2E]',
          });
        }
      }
      if (r.estado === 'reservada' && r.checkIn) {
        const ci = new Date(r.checkIn);
        if (ci <= soon && ci > now) {
          items.push({
            id: `prox-reserva-${r.id}`,
            type: 'prox_reserva',
            roomId: r.id,
            numero: r.numero,
            label: 'Reserva próxima',
            detail: `Habitación #${r.numero} — ${r.huesped || 'Sin huésped'}`,
            time: r.checkIn,
            Icon: Calendar,
            color: 'text-[#3B6285]',
            iconBg: 'bg-[#E6EDF5] text-[#3B6285]',
          });
        }
      }
    }
    items.sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0));
    return items;
  }, [rooms]);

  const handleNotifClick = (notif) => {
    setNotifOpen(false);
    if (onRoomSelect) onRoomSelect(notif.roomId);
  };

  return (
    <header className="bg-white border-b border-[#E6E2D8] px-4 sm:px-6 h-[60px] flex items-center justify-between sticky top-0 z-[100]">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity bg-transparent border-none cursor-pointer"
        >
          <HotelTitle variant="topbar" />
        </button>
        <span className="h-4 w-px bg-[#E6E2D8] hidden sm:inline-block" />
        <span className="text-[11px] font-semibold text-[#5E645F] uppercase tracking-[0.12em] hidden sm:inline">
          PMS · Operaciones
        </span>
        {lastLogin && (
          <span className="text-xs text-[#868D88] hidden lg:inline ml-2">
            Último acceso: {formatTimeAgo(lastLogin.timestamp)}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Notificaciones"
            className="relative flex items-center justify-center w-9 h-9 text-[#5E645F] hover:bg-[#F7F5F0] hover:text-[#1C1F1D] rounded-lg transition-colors bg-transparent border-none cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[#9A4A2E] text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums">
                {notifications.length > 9 ? '9+' : notifications.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setNotifOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1.5 w-80 bg-white rounded-xl shadow-lg border border-[#E6E2D8] z-50 max-h-96 overflow-y-auto">
                <div className="px-4 py-3 border-b border-[#EFECE4] flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#1C1F1D]">
                    Notificaciones
                  </h3>
                  {notifications.length > 0 && (
                    <span className="text-xs text-[#7A807B] tabular-nums">
                      {notifications.length} pendiente
                      {notifications.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-[#7A807B] text-sm">
                    Sin notificaciones pendientes
                  </div>
                ) : (
                  <div className="divide-y divide-[#F2EFE8]">
                    {notifications.map((n) => {
                      const NotifIcon = n.Icon;
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleNotifClick(n)}
                          className="w-full text-left p-3.5 hover:bg-[#FAF9F6] transition-colors flex items-start gap-3 border-none bg-transparent cursor-pointer"
                        >
                          <span
                            className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${n.iconBg}`}
                          >
                            <NotifIcon className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className={`text-xs font-semibold ${n.color}`}>
                              {n.label}
                            </div>
                            <div className="text-sm text-[#1C1F1D] truncate">
                              {n.detail}
                            </div>
                            {n.time && (
                              <div className="text-[11px] text-[#868D88] mt-0.5">
                                {formatTimeAgo(n.time)}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="p-2 border-t border-[#EFECE4]">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onNavigate('rooms');
                    }}
                    className="w-full text-xs py-2 text-[#1F3D2B] font-medium hover:bg-[#F7F5F0] rounded-lg text-center bg-transparent border-none cursor-pointer"
                  >
                    Ver todas las habitaciones
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={handleToggleLogs}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5E645F] hover:bg-[#F7F5F0] hover:text-[#1C1F1D] rounded-lg transition-colors bg-transparent border-none cursor-pointer"
          >
            <ClipboardList className="w-4 h-4" />
            <span className="hidden sm:inline">Accesos</span>
            <ChevronDown
              className={`w-3 h-3 transition-transform ${logsOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {logsOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setLogsOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1.5 w-80 bg-white rounded-xl shadow-lg border border-[#E6E2D8] z-50 max-h-96 overflow-y-auto">
                <div className="px-4 py-3 border-b border-[#EFECE4] flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#1C1F1D]">
                    Registro de Accesos
                  </h3>
                  {logs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => downloadLoginLogsCSV(logs)}
                      className="text-xs text-[#1F3D2B] hover:underline font-medium bg-transparent border-none cursor-pointer inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                  )}
                </div>

                {logsLoading ? (
                  <div className="p-4 text-center text-[#7A807B] text-sm">
                    Cargando...
                  </div>
                ) : logs.length === 0 ? (
                  <div className="p-4 text-center text-[#7A807B] text-sm">
                    Sin registros
                  </div>
                ) : (
                  <div className="divide-y divide-[#F2EFE8]">
                    {logs.map((log, i) => (
                      <div key={log.id || i} className="p-3.5 hover:bg-[#FAF9F6]">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-[#1C1F1D] tabular-nums">
                            {log.timestamp
                              ? new Date(log.timestamp).toLocaleString('es-CO')
                              : ''}
                          </span>
                          {i === 0 && (
                            <span className="text-[11px] bg-[#E8F0E8] text-[#2D5A3D] px-2 py-0.5 rounded font-medium">
                              Actual
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#5E645F] mt-1 font-mono">
                          {log.ip || 'N/A'}
                        </div>
                        {log.country && (
                          <div className="text-xs text-[#868D88] truncate mt-0.5">
                            {log.country}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-2 border-t border-[#EFECE4] grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setLogsOpen(false);
                      onNavigate('history');
                    }}
                    className="text-xs px-2 py-1.5 text-[#474D49] hover:bg-[#F7F5F0] rounded-md text-center bg-transparent border-none cursor-pointer"
                  >
                    Historial
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLogsOpen(false);
                      onNavigate('reservations');
                    }}
                    className="text-xs px-2 py-1.5 text-[#474D49] hover:bg-[#F7F5F0] rounded-md text-center bg-transparent border-none cursor-pointer"
                  >
                    Reservaciones
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <span className="h-5 w-px bg-[#E6E2D8] mx-1 hidden sm:inline-block" />

        <button
          type="button"
          onClick={onSalir}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[#5E645F] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-lg transition-colors text-xs font-medium border border-[#E6E2D8] bg-white cursor-pointer"
          aria-label="Salir"
        >
          <DoorOpen className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      </div>
    </header>
  );
});

const AdminNav = memo(function AdminNav({
  activeView,
  onNavigate,
  items = NAV_ITEMS,
}) {
  return (
    <nav className="bg-white border-b border-[#E6E2D8] sticky top-[60px] z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide -mb-px">
          {items.map((item) => {
            const isActive = activeView === item.key;
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                className={`flex items-center gap-2 px-3.5 py-3 text-sm whitespace-nowrap border-b-2 transition-colors bg-transparent cursor-pointer ${
                  isActive
                    ? 'border-[#1F3D2B] text-[#1F3D2B] font-semibold'
                    : 'border-transparent text-[#5E645F] hover:text-[#1C1F1D] hover:border-[#D4CFC3] font-medium'
                }`}
                onClick={() => onNavigate(item.key)}
              >
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
});

export default function AdminShell({ rol = 'admin', onSalir }) {
  const { rooms, loading, refresh } = useRooms();
  const location = useLocation();
  const navigate = useNavigate();
  const [inlineToast, setInlineToast] = useState(null);

  const activeView = getViewFromPath(location.pathname);
  const selectedRoomId = getRoomIdFromPath(location.pathname);
  const navItems = useMemo(() => getNavItems(rol), [rol]);

  useEffect(() => {
    const titles = {
      dashboard: 'Dashboard',
      rooms: 'Habitaciones',
      register: 'Registro',
      transactions: 'Transacciones',
      reservations: 'Reservaciones',
      accounting: 'Contabilidad',
      prices: 'Precios',
      users: 'Usuarios',
      history: 'Historial',
      security: 'Seguridad',
    };
    document.title = `${titles[activeView] || 'Admin'} | El Bosque Hotel`;
  }, [activeView]);

  const breadcrumbs = useMemo(() => {
    const items = [{ label: 'Panel', path: '/admin' }];
    const labels = {
      dashboard: ['Dashboard', '/admin/dashboard'],
      rooms: ['Habitaciones', '/admin'],
      register: ['Registro', '/admin/register'],
      transactions: ['Transacciones', '/admin/transactions'],
      reservations: ['Reservaciones', '/admin/reservations'],
      accounting: ['Contabilidad', '/admin/accounting'],
      prices: ['Precios', '/admin/prices'],
      users: ['Usuarios', '/admin/users'],
      history: ['Historial', '/admin/history'],
      security: ['Seguridad', '/admin/security'],
    };
    if (labels[activeView]) {
      items.push({ label: labels[activeView][0], path: labels[activeView][1] });
    }
    if (selectedRoomId) {
      items.push({
        label: `Habitación #${selectedRoomId}`,
        path: `/admin/room/${selectedRoomId}`,
      });
    }
    return items;
  }, [activeView, selectedRoomId]);

  const navigateTo = useCallback(
    (view) => {
      const paths = {
        dashboard: '/admin/dashboard',
        rooms: '/admin',
        register: '/admin/register',
        transactions: '/admin/transactions',
        reservations: '/admin/reservations',
        accounting: '/admin/accounting',
        prices: '/admin/prices',
        users: '/admin/users',
        history: '/admin/history',
        security: '/admin/security',
      };
      navigate(paths[view] || '/admin');
    },
    [navigate]
  );

  const handleNavigate = useCallback(
    (view) => {
      navigateTo(view);
    },
    [navigateTo]
  );

  const handleSelectRoom = useCallback(
    (roomId) => {
      const current = getRoomIdFromPath(window.location.pathname);
      navigate(current === roomId ? '/admin' : `/admin/room/${roomId}`);
    },
    [navigate]
  );

  const handleRoomChanges = useCallback(
    (changes) => {
      if (!changes?.length) return;
      refresh();
      changes.forEach((change) => {
        const labels = {
          status: `Habitación #${change.room.numero}: ${ESTADO_CFG[change.from]?.label || change.from} → ${ESTADO_CFG[change.to]?.label || change.to}`,
          guest: `Habitación #${change.room.numero}: huésped actualizado`,
          added: `Nueva habitación #${change.room.numero} registrada`,
        };
        setInlineToast({
          type: 'info',
          message: labels[change.type] || 'Habitación actualizada',
        });
      });
    },
    [refresh]
  );

  useRoomSync({
    interval: 15000,
    enabled: false,
    onChange: handleRoomChanges,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F5F0]">
        <AdminTopbar
          onSalir={onSalir}
          onNavigate={handleNavigate}
          rooms={rooms}
          onRoomSelect={handleSelectRoom}
        />
        <div
          className="flex items-center justify-center"
          style={{ minHeight: '60vh' }}
        >
          <p className="text-[#5E645F] text-sm">Cargando habitaciones...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1C1F1D]">
      <AdminTopbar
        onSalir={onSalir}
        onNavigate={handleNavigate}
        rooms={rooms}
        onRoomSelect={handleSelectRoom}
      />
      <AdminNav
        activeView={activeView}
        onNavigate={handleNavigate}
        items={navItems}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10">
        <div className="flex items-center gap-1.5 text-xs text-[#7A807B] mb-5">
          {breadcrumbs.map((crumb, i) => (
            <span
              key={`${crumb.path}-${i}`}
              className="flex items-center gap-1.5"
            >
              {i > 0 && <ChevronRight className="w-3 h-3 text-[#C4BFB4]" />}
              {i < breadcrumbs.length - 1 ? (
                <button
                  type="button"
                  onClick={() => navigate(crumb.path)}
                  className="hover:text-[#1F3D2B] transition-colors cursor-pointer bg-transparent border-none p-0 text-xs text-[#7A807B]"
                >
                  {crumb.label}
                </button>
              ) : (
                <span className="text-[#1C1F1D] font-medium">{crumb.label}</span>
              )}
            </span>
          ))}
        </div>

        <Outlet
          context={{
            rooms,
            loading,
            refresh,
            rol,
            onSalir,
            handleNavigate,
            handleSelectRoom,
            selectedRoomId,
            inlineToast,
            setInlineToast,
          }}
        />
      </div>
    </div>
  );
}
