import { useSensorStore } from '../store/sensorStore';
import type { IMUData } from '../types';

class SimulationManager {
  private intervals: NodeJS.Timeout[] = [];
  private isSimulating: boolean = false;

  startSimulation(numSensors: number = 13, pollingHz: number = 10) {
    if (this.isSimulating) return;
    this.isSimulating = true;
    
    useSensorStore.getState().setMode('mock');

    for (let i = 1; i <= numSensors; i++) {
      const sensorId = `TORQ-SIM-${i.toString().padStart(2, '0')}`;
      useSensorStore.getState().addSensor(sensorId, `Sensor ${i}`);
      
      let angle = 0;

      const interval = setInterval(() => {
        angle += 0.1 * i;
        
        const syntheticData: IMUData = {
          timestamp: Date.now(),
          accelerometer: {
            x: Math.sin(angle) * 9.8,
            y: Math.cos(angle) * 9.8,
            z: (Math.sin(angle * 0.5) * 2) + 9.8, 
          },
          gyroscope: {
            x: Math.sin(angle * 2) * 100,
            y: Math.cos(angle * 2) * 100,
            z: Math.sin(angle * 4) * 50,
          },
          magnetometer: {
            x: Math.random() * 50,
            y: Math.random() * 50,
            z: Math.random() * 50,
          }
        };

        useSensorStore.getState().updateSensorData(sensorId, syntheticData);
      }, 1000 / pollingHz);

      this.intervals.push(interval);
    }
  }

  stopSimulation() {
    this.isSimulating = false;
    this.intervals.forEach(clearInterval);
    this.intervals = [];
  }
}

export const simulationManager = new SimulationManager();
