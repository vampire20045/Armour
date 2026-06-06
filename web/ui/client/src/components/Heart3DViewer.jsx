import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, useGLTF, Environment, ContactShadows, Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const HeartModel = ({ pulseRate = 72 }) => {
    const { scene } = useGLTF('/model/heart/scene.gltf');
    const heartRef = useRef();

    useFrame((state) => {
        if (heartRef.current) {
            // Pulsing animation
            const speed = (pulseRate / 60) * 2; // Adjust speed based on BPM
            const scale = 1 + Math.sin(state.clock.elapsedTime * speed * Math.PI) * 0.1;
            heartRef.current.scale.set(scale, scale, scale);

            // Subtle floating rotation
            heartRef.current.rotation.y += 0.005;
        }
    });

    return <primitive object={scene} ref={heartRef} position={[0, 0, 0]} />;
};

const Heart3DViewer = ({ pulseRate }) => {
    return (
        <div className="glass-card" style={{ height: '600px', width: '100%', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', zIndex: 10 }}>
                <h3 className="card-title">Cardiac Dynamics</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status: {pulseRate > 100 ? '⚠️ High Activity' : '✅ Rhythm Stable'}</p>
            </div>

            <Canvas shadows dpr={[1, 2]}>
                <Suspense fallback={null}>
                    <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={35} />
                    <OrbitControls
                        enableDamping
                        dampingFactor={0.05}
                        minDistance={3}
                        maxDistance={8}
                        autoRotate
                        autoRotateSpeed={0.8}
                    />

                    <ambientLight intensity={0.5} />
                    <pointLight position={[10, 10, 10]} intensity={1} color="var(--accent-danger)" />
                    <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

                    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                        <HeartModel pulseRate={pulseRate} />
                    </Float>

                    <Sparkles count={50} scale={2} size={2} speed={0.4} color="var(--accent-danger)" />

                    <Environment preset="city" />
                    <ContactShadows position={[0, -2, 0]} opacity={0.4} scale={5} blur={2.5} far={4} color="#000000" />
                </Suspense>
            </Canvas>

            <div style={{ position: 'absolute', bottom: '1.5rem', right: '1.5rem', background: 'rgba(0,0,0,0.6)', padding: '0.8rem', borderRadius: '12px', border: '1px solid var(--glass-border)', backdropFilter: 'blur(8px)' }}>
                <p style={{ color: 'var(--accent-danger)', fontSize: '0.75rem', fontWeight: 'bold' }}>● REAL-TIME PPG VISUALIZATION</p>
            </div>
        </div>
    );
};

export default Heart3DViewer;
