import React, { useEffect, useState } from 'react';
import { useSensorStore } from '../store/sensorStore';
import { SensorCard } from './SensorCard';
import { simulationManager } from '../lib/SimulationManager';
import { Activity, Beaker, Bluetooth, Settings, Zap } from 'lucide-react';
import { bleService } from '../ble/bleService';

export const Dashboard: React.FC = () => {
  const { mode, sensors, setMode } = useSensorStore();
  const [numSensorsToSimulate, setNumSensorsToSimulate] = useState(1);
  const [pollingHz, setPollingHz] = useState(10);
  const sensorArray = Object.values(sensors);

  const toggleSimulation = () => {
    if (mode === 'mock') {
      simulationManager.stopSimulation();
      setMode('live');
    } else {
      setMode('mock');
      simulationManager.startSimulation(numSensorsToSimulate, pollingHz);
    }
  };

  useEffect(() => {
    // Cleanup on unmount
    return () => simulationManager.stopSimulation();
  }, []);

  return (
    <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '40px 20px' }}>
      
      {/* Header Panel */}
      <header className="glass-panel" style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        padding: '25px 40px', 
        marginBottom: '40px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ padding: '10px', background: 'rgba(0, 255, 204, 0.1)', borderRadius: '8px' }}>
            <Zap size={32} color="var(--torq-primary)" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 700 }}>Torq Data Studio</h1>
            <p style={{ margin: 0, color: 'var(--torq-text-muted)' }}>Multi-Sensor Wearable Telemetry</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          {/* Controls for Simulation Count */}
          {mode !== 'mock' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--torq-text-muted)' }}>Mocks:</span>
              <input 
                type="number" 
                min="1" max="13" 
                value={numSensorsToSimulate} 
                onChange={(e) => setNumSensorsToSimulate(parseInt(e.target.value) || 1)}
                style={{ 
                  background: 'var(--torq-surface-light)', border: '1px solid var(--torq-border)', 
                  color: 'white', padding: '8px', borderRadius: '4px', width: '60px' 
                }}
              />

              <span style={{ fontSize: '0.9rem', color: 'var(--torq-text-muted)', marginLeft: '10px' }}>Polling Hz:</span>
              <input 
                type="number" 
                min="1" max="104" 
                value={pollingHz} 
                onChange={(e) => setPollingHz(parseInt(e.target.value) || 10)}
                style={{ 
                  background: 'var(--torq-surface-light)', border: '1px solid var(--torq-border)', 
                  color: 'white', padding: '8px', borderRadius: '4px', width: '70px' 
                }}
              />
            </div>
          )}

          <button 
            onClick={toggleSimulation}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: mode === 'mock' ? 'rgba(255, 51, 102, 0.1)' : 'rgba(0, 255, 204, 0.1)',
              color: mode === 'mock' ? 'var(--torq-secondary)' : 'var(--torq-primary)',
              border: `1px solid ${mode === 'mock' ? 'var(--torq-secondary)' : 'var(--torq-primary)'}`,
              padding: '10px 20px',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {mode === 'mock' ? <Activity size={18} /> : <Beaker size={18} />}
            {mode === 'mock' ? 'STOP SIMULATION' : 'START SIMULATION'}
          </button>

          <button 
            onClick={() => bleService.scanAndConnect()}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'var(--torq-primary)',
              color: '#000',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
              opacity: mode === 'mock' ? 0.5 : 1
            }}
            disabled={mode === 'mock'}
          >
            <Bluetooth size={18} />
            SCAN BLE
          </button>
        </div>
      </header>

      {/* Sensor Grid */}
      {sensorArray.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '100px 20px', color: 'var(--torq-text-muted)' }}>
          <Settings size={64} opacity={0.2} style={{ marginBottom: '20px' }} />
          <h2>No Sensors Connected</h2>
          <p>Click "Start Simulation" or "Scan BLE" to begin telemetry stream.</p>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', 
          gap: '24px' 
        }}>
          {sensorArray.map(sensor => (
            <SensorCard key={sensor.id} sensor={sensor} />
          ))}
        </div>
      )}
    </div>
  );
};
