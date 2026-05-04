export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface IMUData {
  timestamp: number;
  accelerometer: Vector3D;
  gyroscope: Vector3D;
  magnetometer: Vector3D;
}

export interface SensorDevice {
  id: string; // E.g. 'Sensor 1' or MAC address
  name: string;
  connected: boolean;
  batteryLevel?: number;
  lastData?: IMUData;
  dataHistory: IMUData[];
}

export type ConnectionMode = 'live' | 'mock';
