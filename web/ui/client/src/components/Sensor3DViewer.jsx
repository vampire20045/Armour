import React, { useRef, Suspense, Component } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars, useGLTF, Environment, ContactShadows, Html, Stage, Center } from '@react-three/drei';
import * as THREE from 'three';

// --------------------------------------------------------------------------------
// 1. ERROR BOUNDARY (Bulletproof)
// --------------------------------------------------------------------------------
class SceneErrorBoundary extends Component {
    state = { hasError: false };
    static getDerivedStateFromError() { return { hasError: true }; }
    componentDidCatch(error) { console.error("3D Scene Error:", error); }
    render() {
        if (this.state.hasError) return (
            <Html center>
                <div style={{ color: '#94a3b8', textAlign: 'center', background: 'rgba(0,0,0,0.8)', padding: '2rem', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
                    <p>3D Engine Notice</p>
                    <button onClick={() => this.setState({ hasError: false })} style={{ marginTop: '1rem', background: 'var(--accent-blue)', border: 'none', padding: '0.5rem 1rem', borderRadius: '0.5rem', cursor: 'pointer' }}>
                        Resume Visualization
                    </button>
                </div>
            </Html>
        );
        return this.props.children;
    }
}

// --------------------------------------------------------------------------------
// 2. PROCEDURAL REALISTIC HUMAN (No external files - 100% Reliable)
// --------------------------------------------------------------------------------
const ProceduralHuman = ({ gyroscope, accelerometer }) => {
    const armGroup = useRef();
    const sensorRef = useRef();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        const breathing = Math.sin(t * 1.5) * 0.02;
        const sway = Math.sin(t * 0.5) * 0.05;

        if (armGroup.current) {
            armGroup.current.rotation.x = THREE.MathUtils.lerp(armGroup.current.rotation.x, (gyroscope.x * 1.5) + breathing, 0.1);
            armGroup.current.rotation.y = THREE.MathUtils.lerp(armGroup.current.rotation.y, (gyroscope.y * 1.5) + sway, 0.1);
            armGroup.current.rotation.z = THREE.MathUtils.lerp(armGroup.current.rotation.z, (gyroscope.z * 1.5), 0.1);
        }
        if (sensorRef.current) {
            const activity = Math.abs(accelerometer.x) + Math.abs(accelerometer.y) + Math.abs(accelerometer.z);
            sensorRef.current.scale.setScalar(1 + Math.sin(t * 10) * 0.15 * (activity / 5 + 0.1));
        }
    });

    const skinMaterial = new THREE.MeshStandardMaterial({
        color: "#f8fafc",
        roughness: 0.1,
        metalness: 0.1,
    });

    const muscleMaterial = new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        emissive: "#38bdf8",
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.6,
    });

    return (
        <group position={[0, -2.8, 0]} scale={0.9}>
            {/* Torso - Realistic V-Shape */}
            <mesh position={[0, 2, 0]}>
                <coneGeometry args={[0.45, 1.2, 16, 1]} />
                <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh position={[0, 1.3, 0]}>
                <sphereGeometry args={[0.38, 16, 16]} />
                <meshStandardMaterial color="#1e293b" />
            </mesh>

            {/* Neck & Head */}
            <mesh position={[0, 2.7, 0]}>
                <cylinderGeometry args={[0.1, 0.12, 0.2, 16]} />
                <meshStandardMaterial {...skinMaterial} />
            </mesh>
            <mesh position={[0, 3.1, 0]}>
                <sphereGeometry args={[0.25, 32, 32]} />
                <meshStandardMaterial {...skinMaterial} />
            </mesh>

            {/* Shoulders */}
            <mesh position={[-0.45, 2.5, 0]}>
                <sphereGeometry args={[0.15, 16, 16]} />
                <meshStandardMaterial {...skinMaterial} />
            </mesh>

            {/* Right Arm - ARTICULATED */}
            <group position={[0.45, 2.5, 0]} ref={armGroup}>
                <mesh>
                    <sphereGeometry args={[0.15, 16, 16]} />
                    <meshStandardMaterial {...skinMaterial} />
                </mesh>
                {/* Upper Arm */}
                <mesh position={[0.3, -0.5, 0]} rotation={[0, 0, -0.3]}>
                    <capsuleGeometry args={[0.11, 0.7, 8, 16]} />
                    <meshStandardMaterial {...skinMaterial} />
                </mesh>
                {/* Elbow Joint */}
                <group position={[0.5, -1.1, 0]}>
                    <mesh>
                        <sphereGeometry args={[0.08, 16, 16]} />
                        <meshStandardMaterial {...muscleMaterial} />
                    </mesh>
                    {/* Forearm */}
                    <group position={[0.2, -0.6, 0]}>
                        <mesh rotation={[0, 0, -0.2]}>
                            <capsuleGeometry args={[0.09, 0.7, 8, 16]} />
                            <meshStandardMaterial {...skinMaterial} />
                        </mesh>
                        {/* Hand/Wrist SENSOR */}
                        <group position={[0.1, -0.4, 0]}>
                            <mesh ref={sensorRef}>
                                <boxGeometry args={[0.12, 0.05, 0.15]} />
                                <meshStandardMaterial color="#fb7185" emissive="#fb7185" emissiveIntensity={5} />
                            </mesh>
                            <pointLight color="#fb7185" intensity={2} distance={1} />
                        </group>
                    </group>
                </group>
            </group>

            {/* Legs */}
            <group position={[-0.22, 1, 0]}>
                <capsuleGeometry args={[0.18, 1.8, 8, 16]} />
                <meshStandardMaterial color="#0f172a" />
            </group>
            <group position={[0.22, 1, 0]}>
                <capsuleGeometry args={[0.18, 1.8, 8, 16]} />
                <meshStandardMaterial color="#0f172a" />
            </group>
        </group>
    );
};


// --------------------------------------------------------------------------------
// 3. LOCAL MODEL (Custom Human)
// --------------------------------------------------------------------------------
const LocalHumanModel = ({ gyroscope, accelerometer }) => {
    const { scene } = useGLTF('/model/scene.gltf');
    const modelRef = useRef();
    const sensorRef = useRef();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();

        if (modelRef.current) {
            // Idle "breathing" and subtle swaying
            const breathing = Math.sin(t * 1.5) * 0.02;
            const sway = Math.sin(t * 0.5) * 0.05;

            // Combine idle with gyroscope data
            modelRef.current.rotation.y = THREE.MathUtils.lerp(
                modelRef.current.rotation.y,
                (gyroscope.y * 0.5) + sway,
                0.05
            );
            modelRef.current.rotation.x = THREE.MathUtils.lerp(
                modelRef.current.rotation.x,
                (gyroscope.x * 0.5) + breathing,
                0.05
            );

            // Scale breathing effect
            modelRef.current.scale.setScalar(1 + breathing * 0.5);
        }

        if (sensorRef.current) {
            const activity = Math.abs(accelerometer.x) + Math.abs(accelerometer.y) + Math.abs(accelerometer.z);
            const pulse = (1 + Math.sin(t * 10) * 0.2) * (activity / 5 + 0.1);
            sensorRef.current.scale.setScalar(1 + pulse);
        }
    });

    return (
        <Center top>
            <group ref={modelRef}>
                <primitive object={scene} />
                <mesh position={[0.4, 1.2, 0.1]} ref={sensorRef}>
                    <boxGeometry args={[0.08, 0.04, 0.1]} />
                    <meshStandardMaterial color="#fb7185" emissive="#fb7185" emissiveIntensity={5} />
                    <pointLight color="#fb7185" intensity={2} distance={1} />
                </mesh>
            </group>
        </Center>
    );
};

// --------------------------------------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------------------------------------
const Sensor3DViewer = ({ gyroscope, accelerometer }) => {
    return (
        <div className="glass-card" style={{ height: '750px', width: '100%', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', zIndex: 10 }}>
                <h3 className="card-title">Anatomical Sensor Mapping</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status: Active Bio-Tracking</p>
            </div>

            <Canvas shadows dpr={[1, 2]}>
                <Suspense fallback={<ProceduralHuman gyroscope={gyroscope} accelerometer={accelerometer} />}>
                    <SceneErrorBoundary>
                        <PerspectiveCamera makeDefault position={[0, 0, 12]} fov={40} />
                        <OrbitControls
                            enableDamping
                            dampingFactor={0.05}
                            minDistance={4}
                            maxDistance={20}
                            target={[0, 0, 0]}
                            autoRotate
                            autoRotateSpeed={0.5}
                        />

                        <ambientLight intensity={0.5} />
                        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
                        <Environment preset="city" />

                        <LocalHumanModel gyroscope={gyroscope} accelerometer={accelerometer} />

                        <ContactShadows position={[0, -3.5, 0]} opacity={0.4} scale={10} blur={2.5} far={4} color="#000000" />
                        <Stars radius={100} depth={50} count={5000} factor={4} saturation={1} fade />
                    </SceneErrorBoundary>
                </Suspense>
            </Canvas>

            <div style={{ position: 'absolute', bottom: '1.5rem', right: '1.5rem', background: 'rgba(0,0,0,0.6)', padding: '0.8rem', borderRadius: '12px', border: '1px solid var(--glass-border)', backdropFilter: 'blur(8px)' }}>
                <p style={{ color: '#fb7185', fontSize: '0.75rem', fontWeight: 'bold' }}>● LIVE SENSOR ON RIGHT HAND</p>
            </div>
        </div>
    );
};

export default Sensor3DViewer;
