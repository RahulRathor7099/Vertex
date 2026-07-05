import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchAllProducts } from '../api/productsApi';
import { StatCard } from '../components/analytics/StatCard';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { Package, Star, DollarSign, BarChart2 } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchAllProducts,
    staleTime: 5 * 60 * 1000,
  });

  const stats = useMemo(() => {
    if (!products) {
      return {
        totalProducts: 0,
        averageRating: '0.00',
        totalInventory: '$0.00',
        chartData: [],
      };
    }

    const totalCount = products.length;
    
    const sumRating = products.reduce((acc, p) => acc + p.rating, 0);
    const avgRating = totalCount > 0 ? (sumRating / totalCount).toFixed(2) : '0.00';

    const inventorySum = products.reduce((acc, p) => acc + (p.price * p.stock), 0);
    const formattedInventory = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(inventorySum);

    const categoryMap: Record<string, number> = {};
    products.forEach((p) => {
      categoryMap[p.category] = (categoryMap[p.category] || 0) + 1;
    });

    const chartData = Object.entries(categoryMap).map(([category, count]) => ({
      name: category.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      count,
    })).sort((a, b) => b.count - a.count);

    return {
      totalProducts: totalCount,
      averageRating: avgRating,
      totalInventory: formattedInventory,
      chartData,
    };
  }, [products]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-panel border-cyber-border h-32 p-6 flex justify-between items-center bg-cyber-card/30">
              <div className="space-y-3 flex-1">
                <div className="h-3 w-1/3 bg-cyber-border/40 rounded" />
                <div className="h-8 w-1/2 bg-cyber-border/40 rounded" />
                <div className="h-3 w-2/3 bg-cyber-border/40 rounded" />
              </div>
              <div className="h-12 w-12 bg-cyber-border/40 rounded-xl" />
            </div>
          ))}
        </div>

        <div className="glass-panel border-cyber-border h-[400px] p-6 bg-cyber-card/30 flex flex-col justify-between">
          <div className="h-4 w-1/4 bg-cyber-border/40 rounded" />
          <div className="h-[280px] w-full bg-cyber-border/30 rounded" />
          <div className="h-3 w-1/3 bg-cyber-border/40 rounded self-center" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          label="Catalog Capacity"
          value={stats.totalProducts}
          description="Total items registered in database index"
          icon={Package}
          colorClass="bg-cyber-cyan text-cyber-cyan border-cyber-cyan"
        />
        <StatCard
          label="Average Operator Rating"
          value={stats.averageRating}
          description="Mean feedback rating across all items"
          icon={Star}
          colorClass="bg-cyber-amber text-cyber-amber border-cyber-amber"
        />
        <StatCard
          label="Total Inventory Value"
          value={stats.totalInventory}
          description="Estimated market value of stock (Price × Units)"
          icon={DollarSign}
          colorClass="bg-cyber-violet text-cyber-violet border-cyber-violet"
        />
      </div>

      {/* Category Chart */}
      <div className="glass-panel border-cyber-border bg-cyber-card/25 p-6 shadow-glow-cyan/5">
        <div className="flex items-center gap-2 mb-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-cyber-cyan via-[#6366f1] to-cyber-violet p-[1px] shadow-glow-cyan">
            <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#070a1a] text-cyber-cyan">
              <BarChart2 size={16} />
            </div>
          </div>
          <div>
            <h2 className="text-base font-bold text-cyber-text tracking-tight">Category Distribution</h2>
            <p className="text-xs text-cyber-mute">Visual representation of product densities in categories</p>
          </div>
        </div>

        {/* Recharts responsive container */}
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stats.chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
            >
              <defs>
                {/* Google Gemini Radiant Linear Gradient */}
                <linearGradient id="geminiGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="50%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#131b33" opacity={0.5} />
              <XAxis 
                dataKey="name" 
                stroke="#9ca3af" 
                fontSize={9} 
                tickLine={false}
                angle={-35}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                stroke="#9ca3af" 
                fontSize={9} 
                tickLine={false} 
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#070a1a',
                  borderColor: '#131b33',
                  borderRadius: '12px',
                  color: '#f3f4f6',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  boxShadow: '0 0 20px rgba(6, 182, 212, 0.2)',
                }}
                itemStyle={{ color: '#06b6d4' }}
                labelClassName="text-cyber-mute font-bold mb-1"
              />
              <Legend 
                wrapperStyle={{ 
                  fontSize: '10px', 
                  fontFamily: 'monospace',
                  paddingTop: '10px'
                }}
              />
              <Bar 
                name="Units Count" 
                dataKey="count" 
                fill="url(#geminiGradient)" 
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
export default AnalyticsPage;
