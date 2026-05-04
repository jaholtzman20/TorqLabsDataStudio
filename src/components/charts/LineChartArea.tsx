import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { IMUData } from '../../types';

interface Props {
  data: IMUData[];
  dataKeyPrefix: 'accelerometer' | 'gyroscope' | 'magnetometer';
  colorX?: string;
  colorY?: string;
  colorZ?: string;
}

export const LineChartArea: React.FC<Props> = ({ 
  data, 
  dataKeyPrefix, 
  colorX = '#ff3366', 
  colorY = '#00ffcc', 
  colorZ = '#e0e6ed' 
}) => {
  const chartData = data.map(d => ({
    time: d.timestamp,
    x: d[dataKeyPrefix].x,
    y: d[dataKeyPrefix].y,
    z: d[dataKeyPrefix].z,
  }));

  return (
    <div style={{ width: '100%', height: '150px', fontSize: '10px' }}>
      <ResponsiveContainer>
        <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2d333b" vertical={false} />
          <XAxis dataKey="time" hide />
          <YAxis stroke="#8b949e" tick={{fill: '#8b949e'}} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1a1e24', borderColor: '#2d333b', color: '#e0e6ed' }}
            itemStyle={{ color: '#e0e6ed' }}
            labelStyle={{ display: 'none' }}
          />
          <Line type="monotone" dataKey="x" stroke={colorX} dot={false} strokeWidth={2} isAnimationActive={false} />
          <Line type="monotone" dataKey="y" stroke={colorY} dot={false} strokeWidth={2} isAnimationActive={false} />
          <Line type="monotone" dataKey="z" stroke={colorZ} dot={false} strokeWidth={2} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
