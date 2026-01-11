
import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  Line,
  Bar,
  Pie,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ReferenceLine
} from 'recharts';
import { useTheme } from '../../hooks/useTheme';

type ChartType = 'line' | 'bar' | 'pie' | 'scatter';

interface ChartProps {
  type: ChartType;
  data: any[];
  dataKey: string;
  categoryKey?: string;
  zKey?: string; // for scatter Z-axis (dot names)
  scatterData?: { [key: string]: any[] }; // for scatter with multiple series
  domain?: [number | string, number | string]; // for scatter y-axis
  xAxisLabel?: string;
  yAxisLabel?: string;
  referenceLines?: { x?: number; y?: number; label: string }[];
}


const Chart: React.FC<ChartProps> = ({ type, data, dataKey, categoryKey, scatterData, zKey, domain, xAxisLabel, yAxisLabel, referenceLines }) => {
  const { theme } = useTheme();
  const colors = ['#10b981', '#3b82f6', '#ef4444', '#f97316', '#8b5cf6'];
  const tickColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  const gridColor = theme === 'dark' ? '#374151' : '#e5e7eb';

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center w-full h-[300px] text-gray-500 dark:text-gray-400">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <span>No data available</span>
      </div>
    );
  }

  const renderChart = () => {
    switch (type) {
      case 'line':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey={categoryKey} stroke={tickColor} />
            <YAxis stroke={tickColor} />
            <Tooltip
                contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff', 
                    borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' 
                }} 
            />
            <Legend />
            <Line type="monotone" dataKey={dataKey} stroke={colors[0]} strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
          </LineChart>
        );
      case 'bar':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey={categoryKey} stroke={tickColor} />
            <YAxis stroke={tickColor} />
            <Tooltip
                contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff', 
                    borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' 
                }} 
            />
            <Legend />
            <Bar dataKey={dataKey} fill={colors[0]}>
                 {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
            </Bar>
          </BarChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie data={data} dataKey={dataKey} nameKey={categoryKey} cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
             <Tooltip
                contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff', 
                    borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' 
                }} 
            />
            <Legend />
          </PieChart>
        );
      case 'scatter':
        return (
          <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
            <CartesianGrid stroke={gridColor} />
            <XAxis 
                type="number" 
                dataKey={categoryKey} 
                name={xAxisLabel} 
                stroke={tickColor} 
                label={{ value: xAxisLabel, position: 'insideBottom', offset: -10 }}
            />
            <YAxis 
                type="number" 
                dataKey={dataKey} 
                name={yAxisLabel} 
                stroke={tickColor} 
                domain={domain || ['auto', 'auto']}
                tickFormatter={(tick) => `${tick}%`}
                label={{ value: yAxisLabel, angle: -90, position: 'insideLeft', offset: 0 }}
            />
            <ZAxis dataKey={zKey} name="name" />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{
                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                borderColor: theme ==='dark' ? '#374151' : '#e5e7eb',
              }}
              formatter={(value, name, props) => {
                  if (name === yAxisLabel) return [`${(value as number).toFixed(2)}%`, name];
                  return [value, name];
              }}
            />
            <Legend />
            {referenceLines?.map((line, i) => (
                <ReferenceLine 
                    key={`ref-line-${i}`} 
                    x={line.x} 
                    y={line.y} 
                    stroke={theme === 'dark' ? '#a0aec0' : '#4a5568'}
                    strokeDasharray="4 4"
                    label={{ value: line.label, position: 'insideTopLeft', fill: theme === 'dark' ? '#a0aec0' : '#4a5568' }}
                />
            ))}
            {scatterData && Object.keys(scatterData).map((key, index) => (
              <Scatter key={key} name={key} data={scatterData[key]} fill={colors[index % colors.length]} />
            ))}
          </ScatterChart>
        );
      default:
        return null;
    }
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      {renderChart()}
    </ResponsiveContainer>
  );
};

export default Chart;