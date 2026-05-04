import React from 'react';
import type { SensorDevice } from '../types';
import { LineChartArea } from './charts/LineChartArea';
import { ModelArea } from './charts/ModelArea';
import { Activity, Compass, Target } from 'lucide-react';

interface Props {
  sensor: SensorDevice;
}

export const SensorCard: React.FC<Props> = ({ sensor }) => {
  return (
    <div className="glass-panel" style={{
      padding: '25px',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontWeight: 600, fontSize: '1.2rem', color: 'var(--torq-primary)' }}>
          {sensor.name}
        </h3>
        <span style={{ 
          fontSize: '0.8rem', 
          backgroundColor: sensor.connected ? 'rgba(0, 255, 204, 0.1)' : 'rgba(255, 51, 102, 0.1)',
          color: sensor.connected ? 'var(--torq-primary)' : 'var(--torq-secondary)',
          padding: '4px 8px',
          borderRadius: '4px',
          fontWeight: 600
        }}>
          {sensor.connected ? 'SYNCED' : 'OFFLINE'}
        </span>
      </div>

      {/* 3D Visualization */}
      <ModelArea data={sensor.lastData} />

      {/* Charts Array */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--torq-text-muted)' }}>
            <Activity size={16} color="var(--torq-primary)" />
            <span style={{ fontSize: '0.85rem' }}>Accelerometer (m/s²)</span>
          </div>
          <LineChartArea data={sensor.dataHistory} dataKeyPrefix="accelerometer" />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--torq-text-muted)' }}>
            <Target size={16} color="var(--torq-secondary)" />
            <span style={{ fontSize: '0.85rem' }}>Gyroscope (deg/s)</span>
          </div>
          <LineChartArea data={sensor.dataHistory} dataKeyPrefix="gyroscope" colorX="#a855f7" colorY="#3b82f6" colorZ="#eab308" />
        </div>
      </div>
    </div>
  );
};
