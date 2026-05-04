import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Box } from '@react-three/drei';
import * as THREE from 'three';
import type { IMUData } from '../../types';

interface SceneProps {
  data?: IMUData;
}

const SensorMesh: React.FC<SceneProps> = ({ data }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (!meshRef.current || !data) return;

    // Very rudimentary conversion of Accelerometer to Pitch/Roll for demo
    // In a production app, use sensor fusion (Madgwick/Mahony) or direct Quaternions from the hardware
    const { x, y, z } = data.accelerometer;
    
    // Pitch (around X axis)
    const pitch = Math.atan2(y, Math.sqrt(x * x + z * z));
    // Roll (around Y axis)
    const roll = Math.atan2(-x, z);

    // Smooth standard rotation
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, pitch, 0.1);
    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, roll, 0.1);
    
    // Use Gyro for yaw (Z axis) estimation as a hack for visual flair
    // In reality, yaw comes from magnetometer/gyro fusion
    meshRef.current.rotation.y += (data.gyroscope.z / 1000) || 0.01;
  });

  return (
    <Box ref={meshRef} args={[2.5, 0.4, 4]}>
      <meshStandardMaterial attach="material-0" color="#2d333b" /> {/* Right */}
      <meshStandardMaterial attach="material-1" color="#2d333b" /> {/* Left */}
      <meshStandardMaterial attach="material-2" color="#00ffcc" /> {/* Top (Torq Teal) */}
      <meshStandardMaterial attach="material-3" color="#1a1e24" /> {/* Bottom */}
      <meshStandardMaterial attach="material-4" color="#ff3366" /> {/* Front (Torq Pink) */}
      <meshStandardMaterial attach="material-5" color="#2d333b" /> {/* Back */}
    </Box>
  );
};

export const ModelArea: React.FC<SceneProps> = ({ data }) => {
  return (
    <div style={{ width: '100%', height: '180px', borderRadius: '8px', overflow: 'hidden', background: '#1a1e24' }}>
      <Canvas camera={{ position: [0, 5, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#ffffff" />
        <SensorMesh data={data} />
      </Canvas>
    </div>
  );
};
