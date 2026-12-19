import React, { useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { computeLine } from '../lib/cartMath';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  PieChart,
  CreditCard,
  Banknote,
  QrCode,
  Building2,
  Award,
  Lock,
  Calendar,
  Tag,
} from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const { transactions, storeProfile, can } = useStore();
  const canViewProfits = can('view_profits');

  const completedTxs = useMemo(() => {
    return transactions.filter(t => t.status === 'completed');
  }, [transactions]);

  const totalRevenue = useMemo(() => {
    return completedTxs.reduce((sum, t) => sum + t.total, 0);
  }, [completedTxs]);

  const totalCost = useMemo(() => {
    if (!canViewProfits) return 0;
    return completedTxs.reduce((sum, t) =>
      sum + t.items.reduce((s, i) => s + i.product.cost * i.quantity, 0), 0);
  }, [completedTxs, canViewProfits]);

  const totalProfit = totalRevenue - totalCost;
  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  const totalItemsSold = useMemo(() => {
    return completedTxs.reduce((sum, t) => sum + t.items.reduce((acc, i) => acc + i.quantity, 0), 0);
  }, [completedTxs]);

  const avgTicket = completedTxs.length > 0 ? totalRevenue / completedTxs.length : 0;
  const voidedCount = transactions.length - completedTxs.length;
  const voidRate = transactions.length > 0 ? (voidedCount / transactions.length) * 100 : 0;

  const paymentBreakdown = useMemo(() => {
    const map: Record<string, { count: number; total: number }> = {
      cash: { count: 0, total: 0 },
      card: { count: 0, total: 0 },
      qr: { count: 0, total: 0 },
      transfer: { count: 0, total: 0 },
    };
    completedTxs.forEach((t) => {
      if (map[t.paymentMethod]) {
        map[t.paymentMethod].count += 1;
        map[t.paymentMethod].total += t.total;
      }
    });
    return map;
  }, [completedTxs]);

  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; quantity: number; revenue: number; cost: number; category: string }> = {};
    completedTxs.forEach((t) => {
      t.items.forEach((item) => {
        if (!map[item.product.id]) {
          map[item.product.id] = {
            name: item.product.name,
            quantity: 0,
            revenue: 0,
            cost: 0,
            category: item.product.category,
          };
        }
        map[item.product.id].quantity += item.quantity;
        map[item.product.id].revenue += computeLine(item, storeProfile.defaultTaxRate).net;
        map[item.product.id].cost += item.product.cost * item.quantity;
      });
    });
    return Object.values(map)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [completedTxs, storeProfile.defaultTaxRate]);

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, { revenue: number; cost: number; quantity: number }> = {};
    completedTxs.forEach((t) => {
      t.items.forEach((item) => {
        const cat = item.product.category || 'Sin categoría';
        if (!map[cat]) map[cat] = { revenue: 0, cost: 0, quantity: 0 };
        map[cat].revenue += computeLine(item, storeProfile.defaultTaxRate).net;
        map[cat].cost += item.product.cost * item.quantity;
        map[cat].quantity += item.quantity;
      });
    });
    return Object.entries(map)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [completedTxs, storeProfile.defaultTaxRate]);

  const dailyTrend = useMemo(() => {
    const map = new Map<string, { date: string; label: string; revenue: number; cost: number; txCount: number }>();
    for (const tx of completedTxs) {
      const date = new Date(tx.timestamp).toLocaleDateString();
      let day = map.get(date);
      if (!day) {
        const d = new Date(tx.timestamp);
        const label = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
        day = { date, label, revenue: 0, cost: 0, txCount: 0 };
        map.set(date, day);
      }
      day.revenue += tx.total;
      day.cost += tx.items.reduce((s, i) => s + i.product.cost * i.quantity, 0);
      day.txCount += 1;
    }
    return Array.from(map.values()).sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ).slice(0, 7);
  }, [completedTxs]);

  const maxDayRevenue = dailyTrend.length > 0 ? Math.max(...dailyTrend.map(d => d.revenue)) : 1;

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto overscroll-contain bg-[#F8FAFC] p-4 md:p-6 space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-[#0284C7]" />
          Rendimiento Comercial & Métricas Clave
        </h2>
        <p className="text-xs md:text-sm text-slate-500 mt-0.5">
          Análisis de ingresos, métodos de cobro y rotación de catálogo
        </p>
      </div>

      {/* KPI Display Banners */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Ingresos Totales</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tabular-nums mt-2">
            {storeProfile.currencySymbol}{totalRevenue.toFixed(2)}
          </div>
          <div className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Ventas cobradas, impuestos incluidos</span>
          </div>
        </div>

        {canViewProfits ? (
          <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              <span>Ganancia Neta</span>
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className={`text-2xl font-black tabular-nums mt-2 ${totalProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {totalProfit >= 0 ? '+' : ''}{storeProfile.currencySymbol}{totalProfit.toFixed(2)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Margen: {profitMargin.toFixed(1)}%
            </div>
          </div>
        ) : (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              <span>Ticket Promedio</span>
              <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-blue-900 tabular-nums mt-2">
              {storeProfile.currencySymbol}{avgTicket.toFixed(2)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Por transacción cerrada
            </div>
          </div>
        )}

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Unidades Vendidas</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800 tabular-nums mt-2">
            {totalItemsSold} pz
          </div>
          <div className="text-xs text-slate-400 mt-1">
            En {completedTxs.length} pedidos
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Tasa de Anulación</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800 tabular-nums mt-2">
            {voidRate.toFixed(1)}%
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {voidedCount} de {transactions.length} tickets anulados
          </div>
        </div>
      </div>

      {/* Daily Trend Chart — owner only */}
      {canViewProfits && dailyTrend.length > 0 && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-sky-600" />
            <h3 className="font-bold text-slate-900 text-sm">Ventas y Ganancias — Últimos 7 días</h3>
            <span className="ml-auto text-[10px] text-slate-400 font-medium bg-slate-100 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Lock className="w-3 h-3" /> Solo encargado
            </span>
          </div>
          <div className="space-y-2">
            {dailyTrend.map(day => {
              const profit = day.revenue - day.cost;
              const pct = maxDayRevenue > 0 ? (day.revenue / maxDayRevenue) * 100 : 0;
              return (
                <div key={day.date} className="flex items-center gap-3">
                  <div className="w-20 text-xs font-medium text-slate-600 shrink-0 truncate">
                    {day.label}
                  </div>
                  <div className="flex-1 relative">
                    <div className="w-full h-7 bg-slate-100 rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-sky-500/20 rounded-lg flex items-center"
                        style={{ width: `${Math.max(pct, 2)}%` }}
                      >
                        <div
                          className="h-full bg-emerald-500 rounded-lg"
                          style={{ width: day.revenue > 0 ? `${((day.revenue - day.cost) / day.revenue) * 100}%` : '0%' }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 w-28">
                    <div className="text-xs font-bold text-slate-700 tabular-nums">
                      {storeProfile.currencySymbol}{day.revenue.toFixed(2)}
                    </div>
                    <div className={`text-[10px] font-semibold tabular-nums ${profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {profit >= 0 ? '+' : ''}{storeProfile.currencySymbol}{profit.toFixed(2)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <div className="w-3 h-3 bg-sky-500/20 rounded" /> Venta total
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <div className="w-3 h-3 bg-emerald-500 rounded" /> Ganancia
            </div>
          </div>
        </div>
      )}

      {/* Grid: Payment breakdown, Category breakdown, Top products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods Breakdown */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-sky-600" />
            Distribución por Método de Pago
          </h3>
          <div className="space-y-4">
            {[
              { id: 'cash', label: 'Efectivo', icon: Banknote, color: 'bg-emerald-500', data: paymentBreakdown.cash },
              { id: 'card', label: 'Tarjeta (Crédito / Débito)', icon: CreditCard, color: 'bg-sky-500', data: paymentBreakdown.card },
              { id: 'qr', label: 'QR Digital / Móvil', icon: QrCode, color: 'bg-purple-500', data: paymentBreakdown.qr },
              { id: 'transfer', label: 'Transferencia Bancaria', icon: Building2, color: 'bg-amber-500', data: paymentBreakdown.transfer },
            ].map((m) => {
              const Icon = m.icon;
              const pct = totalRevenue > 0 ? (m.data.total / totalRevenue) * 100 : 0;
              return (
                <div key={m.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 text-slate-500" />
                      {m.label} ({m.data.count} ops)
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {storeProfile.currencySymbol}{m.data.total.toFixed(2)} ({pct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${m.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            Top 5 Productos Más Vendidos
          </h3>
          {topProducts.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Aún no hay suficientes ventas para generar el ranking.
            </div>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p, idx) => (
                <div
                  key={p.name + idx}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-blue-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-xs truncate">
                        {p.name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {p.category}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-xs text-slate-900 tabular-nums">
                      {p.quantity} unidades
                    </div>
                    <div className="text-[10px] text-emerald-600 font-semibold tabular-nums">
                      {storeProfile.currencySymbol}{p.revenue.toFixed(2)}
                    </div>
                    {canViewProfits && p.cost > 0 && (
                      <div className="text-[10px] text-slate-400 tabular-nums">
                        Ganancia: {storeProfile.currencySymbol}{(p.revenue - p.cost).toFixed(2)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category Breakdown */}
      {categoryBreakdown.length > 0 && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
            <Tag className="w-4 h-4 text-indigo-500" />
            Ventas por Categoría
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categoryBreakdown.map(cat => {
              const pct = totalRevenue > 0 ? (cat.revenue / totalRevenue) * 100 : 0;
              return (
                <div key={cat.name} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-800 truncate">{cat.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{pct.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-2">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] tabular-nums">
                    <span className="text-slate-500">{cat.quantity} pz</span>
                    <span className="font-bold text-slate-700">{storeProfile.currencySymbol}{cat.revenue.toFixed(2)}</span>
                  </div>
                  {canViewProfits && (
                    <div className="text-right text-[10px] tabular-nums mt-0.5">
                      <span className={`font-semibold ${cat.revenue - cat.cost >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        Ganancia: {storeProfile.currencySymbol}{(cat.revenue - cat.cost).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
