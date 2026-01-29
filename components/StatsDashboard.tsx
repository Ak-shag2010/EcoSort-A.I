
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ClassificationResult, EWasteCategory } from '../types';

interface StatsDashboardProps {
  history: ClassificationResult[];
}

const StatsDashboard: React.FC<StatsDashboardProps> = ({ history }) => {
  const data = useMemo(() => {
    const counts = history.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return [
      { name: 'Metal', count: counts[EWasteCategory.METAL] || 0, color: '#3b82f6' },
      { name: 'Plastic', count: counts[EWasteCategory.PLASTIC] || 0, color: '#a855f7' },
      { name: 'Battery', count: counts[EWasteCategory.BATTERY] || 0, color: '#eab308' },
    ];
  }, [history]);

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 h-[400px]">
      <h3 className="font-semibold text-zinc-200 mb-6">Segregation Metrics</h3>
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="#71717a" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#71717a" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip 
              cursor={{ fill: '#27272a' }}
              contentStyle={{ 
                backgroundColor: '#18181b', 
                borderColor: '#3f3f46',
                borderRadius: '8px',
                color: '#fafafa'
              }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={40}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StatsDashboard;
