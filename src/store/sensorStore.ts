import { create } from 'zustand';
import type { SensorDevice, IMUData, ConnectionMode } from '../types';

interface SensorStore {
  mode: ConnectionMode;
  sensors: Record<string, SensorDevice>;
  maxHistory: number;
  
  setMode: (mode: ConnectionMode) => void;
  addSensor: (id: string, name: string) => void;
  removeSensor: (id: string) => void;
  updateSensorData: (id: string, data: IMUData) => void;
  setSensorConnection: (id: string, connected: boolean) => void;
}

export const useSensorStore = create<SensorStore>((set) => ({
  mode: 'live',
  sensors: {},
  maxHistory: 100, // Keep last 100 points for charts
  
  setMode: (mode) => set({ mode }),
  
  addSensor: (id, name) => set((state) => {
    if (state.sensors[id]) return state; // Already exists
    return {
      sensors: {
        ...state.sensors,
        [id]: {
          id,
          name,
          connected: true,
          dataHistory: []
        }
      }
    };
  }),
  
  removeSensor: (id) => set((state) => {
    const newSensors = { ...state.sensors };
    delete newSensors[id];
    return { sensors: newSensors };
  }),
  
  updateSensorData: (id, data) => set((state) => {
    const sensor = state.sensors[id];
    if (!sensor) return state;
    
    const newHistory = [...sensor.dataHistory, data].slice(-state.maxHistory);
    
    return {
      sensors: {
        ...state.sensors,
        [id]: {
          ...sensor,
          lastData: data,
          dataHistory: newHistory
        }
      }
    };
  }),
  
  setSensorConnection: (id, connected) => set((state) => {
    const sensor = state.sensors[id];
    if (!sensor) return state;
    return {
      sensors: {
        ...state.sensors,
        [id]: { ...sensor, connected }
      }
    };
  })
}));
