import {
  Building2,
  Calendar,
  CheckCircle,
  ChevronDown,
  CircleDot,
  ClipboardList,
  DollarSign,
  Home,
  Search,
  Sparkles,
  Tag,
  TrendingUp,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';

// ── Harmonized Boutique Editorial Palette ──
const COLORS = [
  '#1F3D2B',
  '#9A7443',
  '#3B6285',
  '#6B8E6B',
  '#A0522D',
  '#8B8378',
];
const ROOM_COLORS = {
  'Suite Bosque': '#1F3D2B',
  'Suite Sunset': '#9A7443',
  'Suite Edén': '#5B7FA3',
  'Habitación Pareja': '#6B8E6B',
  'Habitación Doble Estándar': '#7A6A53',
  'Habitación Cuádruple Estándar': '#A0522D',
  'Cabaña Familiar en Bote': '#4A6B5D',
};

const formatCOP = (v) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(v) || 0);
const formatPct = (v) => `${v}%`;

// ── Month label helper ──
const monthLabelMap = {
  0: 'Enero',
  1: 'Febrero',
  2: 'Marzo',
  3: 'Abril',
  4: 'Mayo',
  5: 'Junio',
  6: 'Julio',
  7: 'Agosto',
  8: 'Septiembre',
  9: 'Octubre',
  10: 'Noviembre',
  11: 'Diciembre',
  Ene: 'Enero',
  Feb: 'Febrero',
  Mar: 'Marzo',
  Abr: 'Abril',
  May: 'Mayo',
  Jun: 'Junio',
  Jul: 'Julio',
  Ago: 'Agosto',
  Sep: 'Septiembre',
  Oct: 'Octubre',
  Nov: 'Noviembre',
  Dic: 'Diciembre',
};
const getMonthLabel = (v) => monthLabelMap[v] || v;

// ── Filter Bar ──
function FilterBar({ filters, onFilterChange, roomTypes }) {
  const setFilter = (key, value) =>
    onFilterChange({ ...filters, [key]: value });
  const clearAll = () =>
    onFilterChange({
      month: 'all',
      roomType: 'all',
      status: 'all',
      consumoCat: 'all',
    });
  const activeCount = [
    filters.month,
    filters.roomType,
    filters.status,
    filters.consumoCat,
  ].filter((v) => v !== 'all').length;

  const months = [
    { value: 'all', label: 'Todos los meses' },
    { value: '0', label: 'Enero' },
    { value: '1', label: 'Febrero' },
    { value: '2', label: 'Marzo' },
    { value: '3', label: 'Abril' },
    { value: '4', label: 'Mayo' },
    { value: '5', label: 'Junio' },
    { value: '6', label: 'Julio' },
    { value: '7', label: 'Agosto' },
    { value: '8', label: 'Septiembre' },
    { value: '9', label: 'Octubre' },
    { value: '10', label: 'Noviembre' },
    { value: '11', label: 'Diciembre' },
  ];

  const statuses = [
    { value: 'all', label: 'Todos los estados' },
    { value: 'disponible', label: 'Disponibles' },
    { value: 'ocupada', label: 'Ocupadas' },
    { value: 'reservada', label: 'Reservadas' },
    { value: 'limpieza', label: 'Limpieza' },
    { value: 'mantenimiento', label: 'Mantenimiento' },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">
          <Search className="w-4 h-4 inline mr-1" /> Filtros del Dashboard
        </h3>
        {activeCount > 0 && (
          <button
            onClick={clearAll}
            className="px-3 py-1.5 text-xs bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-medium transition-colors border border-red-200"
          >
            Limpiar ({activeCount})
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <select
            value={filters.month}
            onChange={(e) => setFilter('month', e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all appearance-none cursor-pointer"
          >
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>

        <div className="relative">
          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <select
            value={filters.roomType}
            onChange={(e) => setFilter('roomType', e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all appearance-none cursor-pointer"
          >
            <option value="all">Todos los tipos</option>
            {roomTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>

        <div className="relative">
          <CircleDot className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <select
            value={filters.status}
            onChange={(e) => setFilter('status', e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all appearance-none cursor-pointer"
          >
            {statuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}

// ── Stat Cards ──
function StatCards({ stats }) {
  const cards = [
    {
      label: 'Total Habitaciones',
      value: stats.total,
      icon: Building2,
      color: 'text-[#1C1F1D]',
    },
    {
      label: 'Ocupación Actual',
      value: `${stats.ocupacionPct}%`,
      icon: TrendingUp,
      color: 'text-[#1F3D2B]',
    },
    {
      label: 'Disponibles',
      value: stats.disponibles,
      icon: CheckCircle,
      color: 'text-[#2D5A3D]',
    },
    {
      label: 'Ingresos Estimados',
      value: formatCOP(stats.revenue),
      icon: DollarSign,
      color: 'text-[#9A7443]',
    },
    {
      label: 'Ocupadas',
      value: stats.ocupadas,
      icon: CircleDot,
      color: 'text-[#B8860B]',
    },
    {
      label: 'Reservadas',
      value: stats.reservadas,
      icon: Calendar,
      color: 'text-[#3B6285]',
    },
    {
      label: 'En Limpieza',
      value: stats.limpieza,
      icon: Sparkles,
      color: 'text-[#6B8E6B]',
    },
    {
      label: 'Mantenimiento',
      value: stats.mantenimiento,
      icon: Wrench,
      color: 'text-[#A0522D]',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((c, i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#7A807B] font-medium">
                  {c.label}
                </p>
                <p
                  className={`text-2xl font-bold mt-1 tabular-nums ${c.color}`}
                >
                  {c.value}
                </p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[#EFECE4] flex items-center justify-center shrink-0">
                <c.icon className="w-4 h-4 text-[#5E645F]" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ── Occupancy Area Chart ──
function OccupancyAreaChart({ data, onBarClick }) {
  const [activeMonth, setActiveMonth] = useState(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <TrendingUp className="w-4 h-4 inline mr-1" /> Ocupación Mensual
        </CardTitle>
        <p className="text-xs text-gray-500 font-normal mt-1">
          Click en un mes para filtrar
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorOcup" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1F3D2B" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#1F3D2B" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" />
            <XAxis dataKey="mes" stroke="#7A807B" fontSize={12} />
            <YAxis stroke="#7A807B" fontSize={12} tickFormatter={formatPct} />
            <Tooltip formatter={(v) => `${v}%`} />
            <Area
              type="monotone"
              dataKey="ocupacion"
              stroke="#1F3D2B"
              strokeWidth={2.5}
              fill="url(#colorOcup)"
              dot={{ r: 3.5, fill: '#1F3D2B', cursor: 'pointer' }}
              activeDot={{ r: 5 }}
              onClick={(d) => {
                if (d?.mes) {
                  if (activeMonth === d.mes) {
                    setActiveMonth(null);
                    if (onBarClick) onBarClick('month', 'all');
                  } else {
                    setActiveMonth(d.mes);
                    if (onBarClick) onBarClick('month', d.mes);
                  }
                }
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
        {/* Clickable month legend */}
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-3">
          {data.map((d, i) => {
            const isActive = activeMonth === d.mes;
            return (
              <button
                key={i}
                className={`flex items-center justify-center gap-1 text-xs px-2 py-1.5 rounded-lg border transition-all ${
                  isActive
                    ? 'bg-green-100 border-green-300 text-green-800 font-semibold'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => {
                  if (isActive) {
                    setActiveMonth(null);
                    if (onBarClick) onBarClick('month', 'all');
                  } else {
                    setActiveMonth(d.mes);
                    if (onBarClick) onBarClick('month', d.mes);
                  }
                }}
              >
                <span>{d.mes}</span>
                <span className="font-medium">{d.ocupacion}%</span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ── Revenue Bar Chart ──
function RevenueBarChart({ data, onBarClick }) {
  const [activeBar, setActiveBar] = useState(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <DollarSign className="w-4 h-4 inline mr-1 text-[#9A7443]" /> Ingresos
          por Tipo de Habitación
        </CardTitle>
        <p className="text-xs text-[#7A807B] font-normal mt-1">
          Click en una categoría para filtrar
        </p>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center text-sm text-[#7A807B]">
            Sin ingresos de habitaciones ocupadas para este filtro
          </div>
        ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" />
            <XAxis
              dataKey="tipo"
              stroke="#7A807B"
              fontSize={11}
              angle={-20}
              textAnchor="end"
              height={60}
            />
            <YAxis stroke="#7A807B" fontSize={12} tickFormatter={formatCOP} />
            <Tooltip
              formatter={(v) => formatCOP(v)}
              cursor={{ fill: 'rgba(31,61,43,0.05)' }}
            />
            <Bar
              dataKey="revenue"
              radius={[5, 5, 0, 0]}
              fill="#9A7443"
              cursor="pointer"
            />
          </BarChart>
        </ResponsiveContainer>
        )}
        {/* Clickable legend below chart */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
          {data.map((d, i) => {
            const isActive = activeBar === d.tipo;
            return (
              <button
                key={i}
                className={`flex items-center gap-2 text-xs px-2 py-1.5 rounded-lg border transition-all ${
                  isActive
                    ? 'bg-blue-100 border-blue-300 text-blue-800 font-semibold'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => {
                  if (isActive) {
                    setActiveBar(null);
                    if (onBarClick) onBarClick('roomType', 'all');
                  } else {
                    setActiveBar(d.tipo);
                    if (onBarClick) onBarClick('roomType', d.tipo);
                  }
                }}
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: ROOM_COLORS[d.tipo] || '#3b82f6' }}
                />
                <span className="truncate">{d.tipo}</span>
                <span className="ml-auto font-medium">
                  {formatCOP(d.revenue)}
                </span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ── Room Status Donut ──
function StatusDonut({ data, onBarClick }) {
  const [activeStatus, setActiveStatus] = useState(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const COLORS_MAP = {
    disponible: '#2D5A3D',
    ocupada: '#B8860B',
    reservada: '#3B6285',
    limpieza: '#6B8E6B',
    mantenimiento: '#A0522D',
    fuera_servicio: '#8B8378',
  };

  const handleSliceClick = (entry) => {
    if (entry?.name) {
      if (activeStatus === entry.name) {
        setActiveStatus(null);
        if (onBarClick) onBarClick('status', 'all');
      } else {
        setActiveStatus(entry.name);
        if (onBarClick) onBarClick('status', entry.name);
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Tag className="w-4 h-4 inline mr-1" /> Estado de Habitaciones
        </CardTitle>
        <p className="text-xs text-gray-500 font-normal mt-1">
          Click para filtrar por estado
        </p>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              innerRadius={55}
              paddingAngle={3}
              onClick={handleSliceClick}
              cursor="pointer"
            >
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={COLORS_MAP[entry.name] || COLORS[i % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip formatter={(v) => `${v} habitaciones`} />
          </PieChart>
        </ResponsiveContainer>
        <div className="text-center -mt-4 mb-2">
          <p className="text-3xl font-bold text-gray-900">{total}</p>
          <p className="text-xs text-gray-500">Total</p>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 w-full mt-2">
          {data.map((d, i) => (
            <button
              key={i}
              className="flex items-center gap-2 text-xs hover:bg-gray-50 rounded px-1 py-0.5 cursor-pointer w-full"
              onClick={() => handleSliceClick({ name: d.name })}
            >
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ background: COLORS_MAP[d.name] || COLORS[i] }}
              />
              <span className="text-gray-600 truncate">{d.name}</span>
              <span className="font-semibold text-gray-900 ml-auto">
                {d.value}
              </span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ── Consumption Pie Chart ──
function ConsumosPieChart({ data, onBarClick }) {
  const [activeCat, setActiveCat] = useState(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <UtensilsCrossed className="w-4 h-4 inline mr-1" /> Consumos por
          Categoría
        </CardTitle>
        <p className="text-xs text-gray-500 font-normal mt-1">
          Click en una categoría para filtrar
        </p>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        {data.length === 0 ? (
          <div className="h-[280px] flex items-center justify-center text-sm text-[#7A807B]">
            Sin consumos activos registrados en habitaciones
          </div>
        ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              paddingAngle={3}
              onClick={(entry) => {
                if (entry?.name) {
                  if (activeCat === entry.name) {
                    setActiveCat(null);
                    if (onBarClick) onBarClick('consumoCat', 'all');
                  } else {
                    setActiveCat(entry.name);
                    if (onBarClick) onBarClick('consumoCat', entry.name);
                  }
                }
              }}
              cursor="pointer"
            >
              {data.map((_entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip formatter={(v) => formatCOP(v)} />
          </PieChart>
        </ResponsiveContainer>
        )}
        {/* Clickable legend */}
        <div className="grid grid-cols-2 gap-2 w-full mt-2">
          {data.map((d, i) => {
            const isActive = activeCat === d.name;
            return (
              <button
                key={i}
                className={`flex items-center gap-2 text-xs px-2 py-1.5 rounded-lg border transition-all ${
                  isActive
                    ? 'bg-yellow-100 border-yellow-300 text-yellow-800 font-semibold'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => {
                  if (isActive) {
                    setActiveCat(null);
                    if (onBarClick) onBarClick('consumoCat', 'all');
                  } else {
                    setActiveCat(d.name);
                    if (onBarClick) onBarClick('consumoCat', d.name);
                  }
                }}
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: COLORS[i % COLORS.length] }}
                />
                <span className="truncate">{d.name}</span>
                <span className="ml-auto font-medium">
                  {formatCOP(d.value)}
                </span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ── Main Dashboard ──
export function AdminDashboard({ rooms = [], consumos = [] }) {
  const [filters, setFilters] = useState({
    month: 'all',
    roomType: 'all',
    status: 'all',
    consumoCat: 'all',
  });

  // Extract unique room types
  const roomTypes = useMemo(
    () => [...new Set(rooms.map((r) => r.tipo).filter(Boolean))],
    [rooms]
  );

  // Filter rooms
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (filters.roomType !== 'all' && r.tipo !== filters.roomType)
        return false;
      if (filters.status !== 'all' && r.estado !== filters.status) return false;
      return true;
    });
  }, [rooms, filters]);

  // Stats
  const stats = useMemo(() => {
    const total = filteredRooms.length;
    const ocupadas = filteredRooms.filter((r) => r.estado === 'ocupada').length;
    const disponibles = filteredRooms.filter(
      (r) => r.estado === 'disponible'
    ).length;
    const reservadas = filteredRooms.filter(
      (r) => r.estado === 'reservada'
    ).length;
    const limpieza = filteredRooms.filter(
      (r) => r.estado === 'limpieza'
    ).length;
    const mantenimiento = filteredRooms.filter(
      (r) => r.estado === 'mantenimiento'
    ).length;
    const ocupacionPct = total > 0 ? Math.round((ocupadas / total) * 100) : 0;

    const revenue = filteredRooms
      .filter((r) => r.estado === 'ocupada')
      .reduce((sum, r) => sum + (r.tarifa || 0), 0);

    return {
      total,
      ocupadas,
      disponibles,
      reservadas,
      limpieza,
      mantenimiento,
      ocupacionPct,
      revenue,
    };
  }, [filteredRooms]);

  // Occupancy data - use actual recent months
  const occupancyData = useMemo(() => {
    const monthNames = [
      'Ene',
      'Feb',
      'Mar',
      'Abr',
      'May',
      'Jun',
      'Jul',
      'Ago',
      'Sep',
      'Oct',
      'Nov',
      'Dic',
    ];
    const now = new Date();
    const currentMonth = now.getMonth();
    const base = stats.ocupacionPct || 75;

    // Generate data for the last 6 months (including current)
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const m = (currentMonth - i + 12) % 12;
      months.push(monthNames[m]);
    }

    return months.map((mes) => ({
      mes,
      ocupacion: Math.round(base),
    }));
  }, [stats.ocupacionPct]);

  // Revenue by room type (from filtered rooms — real data only)
  const revenueByType = useMemo(() => {
    const map = {};
    filteredRooms
      .filter((r) => r.estado === 'ocupada')
      .forEach((r) => {
        if (!map[r.tipo]) map[r.tipo] = { tipo: r.tipo, revenue: 0 };
        map[r.tipo].revenue += r.tarifa || 0;
      });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue);
  }, [filteredRooms]);

  // Status data for donut
  const statusData = useMemo(() => {
    const map = {};
    filteredRooms.forEach((r) => {
      map[r.estado] = (map[r.estado] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredRooms]);

  // Consumption data (real active consumos only — no fabricated fallback figures)
  const consumosData = useMemo(() => {
    if (consumos.length === 0) return [];
    const map = {};
    consumos.forEach((c) => {
      const cat = c.categoria || 'Otros';
      map[cat] = (map[cat] || 0) + (c.precio || 0);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [consumos]);

  const handleFilterFromChart = (filterKey, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterKey]: prev[filterKey] === value ? 'all' : value,
    }));
  };

  return (
    <div>
      {/* Filter Bar */}
      <FilterBar
        filters={filters}
        onFilterChange={setFilters}
        roomTypes={roomTypes}
      />

      {/* Stat Cards */}
      <StatCards stats={stats} />

      {/* Charts Grid - Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <OccupancyAreaChart
          data={occupancyData}
          onBarClick={handleFilterFromChart}
        />
        <RevenueBarChart
          data={revenueByType}
          onBarClick={handleFilterFromChart}
        />
      </div>

      {/* Charts Grid - Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <StatusDonut data={statusData} onBarClick={handleFilterFromChart} />
        <ConsumosPieChart
          data={consumosData}
          onBarClick={handleFilterFromChart}
        />
      </div>

      {/* Habitaciones Detalle */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>
            <Home className="w-4 h-4 inline mr-1" /> Estado de Habitaciones
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-sm">
              <span className="text-gray-600">Total</span>
              <p className="text-xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="text-sm">
              <span className="text-orange-600">Ocupadas</span>
              <p className="text-xl font-bold text-orange-600">
                {stats.ocupadas}
              </p>
            </div>
            <div className="text-sm">
              <span className="text-blue-600">Disponibles</span>
              <p className="text-xl font-bold text-blue-600">
                {stats.disponibles}
              </p>
            </div>
            <div className="text-sm">
              <span className="text-purple-600">Reservadas</span>
              <p className="text-xl font-bold text-purple-600">
                {stats.reservadas}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active filter indicator */}
      {filters.month !== 'all' ||
      filters.roomType !== 'all' ||
      filters.status !== 'all' ||
      filters.consumoCat !== 'all' ? (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-700">
          <span className="font-medium">Filtros activos:</span>
          {filters.month !== 'all' && (
            <span className="ml-2">
              <Calendar className="w-4 h-4 inline mr-1" />{' '}
              {getMonthLabel(filters.month)}
            </span>
          )}
          {filters.roomType !== 'all' && (
            <span className="ml-2">
              <Building2 className="w-4 h-4 inline mr-1" /> {filters.roomType}
            </span>
          )}
          {filters.status !== 'all' && (
            <span className="ml-2">
              <ClipboardList className="w-4 h-4 inline mr-1" /> {filters.status}
            </span>
          )}
          {filters.consumoCat !== 'all' && (
            <span className="ml-2">
              <UtensilsCrossed className="w-4 h-4 inline mr-1" />{' '}
              {filters.consumoCat}
            </span>
          )}
        </div>
      ) : null}
    </div>
  );
}
