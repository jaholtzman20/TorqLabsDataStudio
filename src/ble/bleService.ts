import { useSensorStore } from '../store/sensorStore';
import type { IMUData } from '../types';

// Firmware UUIDs specified by Torq Labs Documentation
const TORQ_BASE = '86fe{VAL}-dce9-46b6-b240-a2591514ad3c';

// GYROSCOPE
const GYRO_SERVICE = TORQ_BASE.replace('{VAL}', 'aa51');
const GYRO_PITCH = TORQ_BASE.replace('{VAL}', 'aa52');
const GYRO_ROLL = TORQ_BASE.replace('{VAL}', 'aa53');
const GYRO_YAW = TORQ_BASE.replace('{VAL}', 'aa54');

// ACCELEROMETER
const ACCEL_SERVICE = TORQ_BASE.replace('{VAL}', 'aa55');
const ACCEL_X = TORQ_BASE.replace('{VAL}', 'aa56');
const ACCEL_Y = TORQ_BASE.replace('{VAL}', 'aa57');
const ACCEL_Z = TORQ_BASE.replace('{VAL}', 'aa58');

// MAGNETOMETER
const MAG_SERVICE = TORQ_BASE.replace('{VAL}', 'aa59');

class BleService {
  private buffer: any[] = [];

  constructor() {
    window.setInterval(() => this.flushDataToBackend(), 1000);
  }

  async scanAndConnect() {
    try {
      // @ts-ignore
      if (!navigator.bluetooth) {
        alert("Web Bluetooth is disabled! Ensure you enabled the insecure origin flag if on a local network.");
        return;
      }

      console.log('Requesting Bluetooth Device with Torq Services...');
      // @ts-ignore
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [GYRO_SERVICE, ACCEL_SERVICE, MAG_SERVICE]
      });

      if (!device.gatt) throw new Error("No GATT server");

      const server = await device.gatt.connect();
      console.log('Connected natively to:', device.name);
      
      const sensorId = device.id;
      useSensorStore.getState().addSensor(sensorId, device.name || 'Torq Sensor');

      device.addEventListener('gattserverdisconnected', () => {
        console.log(`Device ${device.name} disconnected`);
        useSensorStore.getState().setSensorConnection(sensorId, false);
      });

      // Hook up characteristics
      await this.bindCharacteristics(server, sensorId);

      return server;
    } catch (error) {
      console.error('Bluetooth error:', error);
      alert('Bluetooth connection failed: ' + error);
    }
  }

  private async bindCharacteristics(server: any, sensorId: string) {
    try {
      // Temporary state to hold asynchronous axis arrivals
      let latestData: IMUData = {
        timestamp: Date.now(),
        accelerometer: { x: 0, y: 0, z: 0 },
        gyroscope: { x: 0, y: 0, z: 0 },
        magnetometer: { x: 0, y: 0, z: 0 }
      };

      const updateState = () => {
        latestData.timestamp = Date.now();
        useSensorStore.getState().updateSensorData(sensorId, { ...latestData });
        
        this.buffer.push({
          timestamp: latestData.timestamp,
          sensor_id: sensorId,
          accel: latestData.accelerometer,
          gyro: latestData.gyroscope,
          mag: latestData.magnetometer
        });
      };

      // ACCELEROMETER BINDING
      const accelSvc = await server.getPrimaryService(ACCEL_SERVICE);
      const subscribeAxis = async (svc: any, charId: string, callback: (val: number) => void) => {
        const char = await svc.getCharacteristic(charId);
        await char.startNotifications();
        char.addEventListener('characteristicvaluechanged', (e: any) => {
          const value = (e.target as any).value;
          const floatValue = value.getFloat32(0, true); // Little endian
          callback(floatValue);
          updateState();
        });
      };

      await subscribeAxis(accelSvc, ACCEL_X, (v: number) => latestData.accelerometer.x = v);
      await subscribeAxis(accelSvc, ACCEL_Y, (v: number) => latestData.accelerometer.y = v);
      await subscribeAxis(accelSvc, ACCEL_Z, (v: number) => latestData.accelerometer.z = v);

      // GYRO BINDING
      const gyroSvc = await server.getPrimaryService(GYRO_SERVICE);
      await subscribeAxis(gyroSvc, GYRO_PITCH, (v: number) => latestData.gyroscope.x = v); 
      await subscribeAxis(gyroSvc, GYRO_ROLL, (v: number) => latestData.gyroscope.y = v);
      await subscribeAxis(gyroSvc, GYRO_YAW, (v: number) => latestData.gyroscope.z = v);

      console.log('All characteristics successfully bound for', sensorId);

    } catch (e) {
      console.warn("Could not bind some services. Device may not support all Torq features: ", e);
    }
  }

  private async flushDataToBackend() {
    if (this.buffer.length === 0) return;
    
    const payload = [...this.buffer];
    this.buffer = [];

    try {
      await fetch('http://localhost:3000/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      // Silent fail if backend isn't running to prevent UI locking
    }
  }
}

export const bleService = new BleService();
