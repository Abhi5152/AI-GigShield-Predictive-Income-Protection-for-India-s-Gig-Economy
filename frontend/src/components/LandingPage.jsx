import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Float, MeshDistortMaterial, Sparkles, useTexture } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { Shield, Brain, Activity, Zap, ChevronDown, Hexagon } from 'lucide-react';
import Register from './Register';

function CyberSphere() {
  const sphereRef = useRef();
  const earthRef = useRef();

  useFrame((state) => {
    if (sphereRef.current) {
      sphereRef.current.rotation.x = state.clock.getElapsedTime() * 0.1;
      sphereRef.current.rotation.y = state.clock.getElapsedTime() * 0.2;
    }
    if (earthRef.current) {
      earthRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      {/* Outer Cyber Grid */}
      <mesh ref={sphereRef} scale={1.8}>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial 
          color="#0ea5e9"
          wireframe 
          transparent
          opacity={0.3}
          emissive="#38bdf8"
          emissiveIntensity={0.5}
        />
      </mesh>
      
      {/* Inner Earth */}
      <React.Suspense fallback={
        <mesh scale={1.2}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      }>
        <EarthGlobe />
      </React.Suspense>
    </Float>
  );
}

function EarthGlobe() {
  const earthRef = useRef();
  const [colorMap] = useTexture([
    'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg'
  ]);

  useFrame((state) => {
    if (earthRef.current) {
      earthRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <mesh ref={earthRef} scale={1.2}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial 
        map={colorMap}
        metalness={0.2}
        roughness={0.6}
        emissive="#112233"
        emissiveIntensity={0.2}
      />
    </mesh>
  );
}

export default function LandingPage() {
  const [showSignup, setShowSignup] = useState(false);
  const registerRef = useRef(null);

  const scrollToRegister = () => {
    setShowSignup(true);
    setTimeout(() => {
      registerRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflowY: 'auto', overflowX: 'hidden', background: '#020617' }}>
      
      {/* 3D Background */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0, pointerEvents: 'none' }}>
        <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
          <ambientLight intensity={1.2} />
          <directionalLight position={[10, 10, 10]} intensity={2} />
          <directionalLight position={[-5, 5, 5]} intensity={1.5} color="#38bdf8" />
          <pointLight position={[0, 0, 8]} intensity={1.2} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <Sparkles count={200} scale={12} size={2} color="#38bdf8" speed={0.4} opacity={0.5} />
          <CyberSphere />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
          <fog attach="fog" args={['#020617', 2, 8]} />
        </Canvas>
      </div>

      {/* Intro Section */}
      <div style={{ 
        position: 'relative', 
        zIndex: 1,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        boxSizing: 'border-box'
      }}>
        
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}
        >
          <div style={{ 
            position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', 
            width: '60px', height: '60px', background: 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(15,23,42,0.9))', 
            border: '1px solid rgba(56,189,248,0.5)', borderRadius: '16px', 
            boxShadow: '0 0 30px rgba(56,189,248,0.3)', overflow: 'hidden' 
          }}>
            <Hexagon size={50} strokeWidth={1} style={{ color: 'rgba(56,189,248,0.3)', position: 'absolute' }} />
            <Shield size={34} strokeWidth={2.5} style={{ color: 'var(--accent-cyan)', position: 'absolute' }} />
            <Activity size={16} strokeWidth={3} style={{ color: '#fff', position: 'absolute', marginTop: '2px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ 
              fontWeight: 900, fontSize: '2rem', lineHeight: '1',
              background: 'linear-gradient(90deg, #ffffff 0%, var(--accent-cyan) 80%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              letterSpacing: '2px', fontFamily: 'JetBrains Mono'
            }}>AI_GIGSHIELD</span>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '4px', color: 'var(--accent-cyan)' }}>
              DEFENSE MATRIX
            </span>
          </div>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          style={{ 
            fontSize: '5rem', fontWeight: 900, textAlign: 'center', lineHeight: 1.1,
            background: 'linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0.8) 50%, #38bdf8 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            textShadow: '0 0 60px rgba(56,189,248,0.4)', marginBottom: '1.5rem', maxWidth: '900px'
          }}
        >
          INTELLIGENT PROTECTION <br /> FOR THE GIG ECONOMY
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
          style={{ fontSize: '1.3rem', color: '#94a3b8', textAlign: 'center', maxWidth: '700px', marginBottom: '3rem', lineHeight: 1.6 }}
        >
          Next-generation parametric insurance powered by predictive neural networks. 
          Zero touch claims, dynamic pricing, and absolute security for every ride, delivery, and task.
        </motion.p>

        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8, delay: 0.9 }}
        >
          <button 
            onClick={scrollToRegister}
            style={{
              background: 'linear-gradient(135deg, #38bdf8, #a78bfa)',
              border: 'none', padding: '1.2rem 3rem', borderRadius: '30px', color: '#fff',
              fontSize: '1.2rem', fontWeight: 800, cursor: 'pointer', fontFamily: 'Outfit',
              letterSpacing: '2px', textTransform: 'uppercase', boxShadow: '0 0 30px rgba(56,189,248,0.5)',
              display: 'flex', alignItems: 'center', gap: '1rem', transition: 'all 0.3s'
            }}
            onMouseOver={(e) => { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.boxShadow = '0 0 40px rgba(56,189,248,0.8)'; }}
            onMouseOut={(e) => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 0 30px rgba(56,189,248,0.5)'; }}
          >
            <Shield fill="#fff" size={24} /> INITIALIZE LINK
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5, repeat: Infinity, repeatType: "reverse" }}
          style={{ position: 'absolute', bottom: '40px', color: 'var(--text-muted)' }}
        >
          <ChevronDown size={32} />
        </motion.div>
      </div>

      {/* Features & Form Section */}
      <div 
        ref={registerRef}
        style={{ 
          position: 'relative', zIndex: 1, minHeight: '100vh',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '4rem 8%', background: 'linear-gradient(180deg, transparent 0%, rgba(2,6,15,0.9) 30%, #020615 100%)'
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '4rem', width: '100%', maxWidth: '1400px' }}>
          
          {/* Features */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#fff' }}>SYSTEM ARCHITECTURE</h2>
            <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '3rem', lineHeight: 1.6 }}>
              Our decision intelligence matrix seamlessly integrates with your daily workflow to provide unprecedented coverage.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {[
                { icon: Zap, title: 'Zero-Touch Parametric Claims', desc: 'Smart contracts execute payouts instantly based on verified geospatial events.' },
                { icon: Brain, title: 'Neural Risk Forecast', desc: 'Advanced AI anticipates hazards and provides real-time route adjustments.' },
                { icon: Activity, title: 'Dynamic Premium Models', desc: 'Pay-per-risk algorithms that adjust costs based on live telemetry data.' }
              ].map((f, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.2 }}
                  style={{ display: 'flex', gap: '1.5rem', background: 'rgba(15,23,42,0.4)', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(56,189,248,0.1)' }}
                >
                  <div style={{ background: 'rgba(56,189,248,0.1)', padding: '1rem', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <f.icon size={28} color="#38bdf8" />
                  </div>
                  <div>
                    <h3 style={{ color: '#fff', fontSize: '1.3rem', marginBottom: '0.5rem' }}>{f.title}</h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.5 }}>{f.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Registration Form Wrapper */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
          >
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '30px', border: '1px solid rgba(56,189,248,0.2)', backdropFilter: 'blur(10px)' }}>
              {/* Reset margins for Register component to fit nicely here */}
              <div style={{ margin: '0' }} className="landing-register">
                <Register />
              </div>
            </div>
          </motion.div>
        
        </div>
      </div>
    </div>
  );
}
