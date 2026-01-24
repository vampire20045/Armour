import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars, Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

const Trajectory = ({ data, color, scale = 1 }) => {
    const lineRef = useRef();

    // Transform history data into an array of points for the trajectory
    const points = useMemo(() => {
        return data
            .filter(d => d.x !== undefined && d.y !== undefined && d.z !== undefined)
            .map(d => new THREE.Vector3(d.x * scale, d.y * scale, d.z * scale));
    }, [data, scale]);

    const lineGeometry = useMemo(() => {
        if (points.length < 2) return new THREE.BufferGeometry();
        return new THREE.BufferGeometry().setFromPoints(points);
    }, [points]);

    const positions = useMemo(() => {
        const pos = new Float32Array(points.length * 3);
        points.forEach((p, i) => {
            pos[i * 3] = p.x;
            pos[i * 3 + 1] = p.y;
            pos[i * 3 + 2] = p.z;
        });
        return pos;
    }, [points]);

    return (
        <group>
            {/* Line connecting the points */}
            {points.length >= 2 && (
                <line ref={lineRef} geometry={lineGeometry}>
                    <lineBasicMaterial attach="material" color={color} linewidth={2} transparent opacity={0.6} />
                </line>
            )}

            {/* Point cloud for individual readings */}
            {points.length > 0 && (
                <Points positions={positions}>
                    <PointMaterial
                        transparent
                        color={color}
                        size={0.15}
                        sizeAttenuation={true}
                        depthWrite={false}
                        blending={THREE.AdditiveBlending}
                    />
                </Points>
            )}

            {/* Current Position Marker */}
            {points.length > 0 && (
                <mesh position={points[points.length - 1]}>
                    <sphereGeometry args={[0.2, 16, 16]} />
                    <meshStandardMaterial
                        color="#fff"
                        emissive={color}
                        emissiveIntensity={2}
                    />
                </mesh>
            )}
        </group>
    );
};

const Sensor3DPathGraph = ({ title, data, color = "#38bdf8", scale = 1 }) => {
    return (
        <div className="glass-card" style={{ height: '350px', width: '100%', position: 'relative', overflow: 'hidden' }}>
            <h3 className="card-title" style={{ position: 'absolute', top: '1rem', left: '1.5rem', zIndex: 10 }}>{title} Space</h3>
            <Canvas>
                <PerspectiveCamera makeDefault position={[8, 8, 8]} fov={50} />
                <OrbitControls enableDamping dampingFactor={0.05} />

                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1.5} />

                <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />

                <Trajectory data={data} color={color} scale={scale} />

                <gridHelper args={[20, 20, 0x334155, 0x1e293b]} />
                <axesHelper args={[5]} />
            </Canvas>
            <div style={{ position: 'absolute', bottom: '1rem', right: '1.5rem', fontSize: '0.7rem', color: 'var(--text-secondary)', textAlign: 'right' }}>
                <p>Scaling: {scale}x</p>
                <p>History: {data.filter(d => d.x !== undefined).length} points</p>
            </div>
        </div>
    );
};

export default Sensor3DPathGraph;
