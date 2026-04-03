import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SeedData, FlowerData, Point, FLOWER_COLORS, COLORS } from '../types';
import confetti from 'canvas-confetti';

interface GameSceneProps {
  gesture: 'pinch' | 'open' | 'none';
  handPos: Point | null;
}

export const GameScene: React.FC<GameSceneProps> = ({ gesture, handPos }) => {
  const [seeds, setSeeds] = useState<SeedData[]>([]);
  const [flowers, setFlowers] = useState<FlowerData[]>([]);
  const lastPinchTime = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Drop seeds when pinching
  useEffect(() => {
    if (gesture === 'pinch' && handPos && containerRef.current) {
      const now = Date.now();
      if (now - lastPinchTime.current > 300) {
        const rect = containerRef.current.getBoundingClientRect();
        const colorSet = FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)];
        const newSeed: SeedData = {
          id: Math.random().toString(36).substr(2, 9),
          x: handPos.x * rect.width,
          y: handPos.y * rect.height,
          color: colorSet.main,
          isLanded: false,
        };
        setSeeds(prev => [...prev, newSeed]);
        lastPinchTime.current = now;
      }
    }
  }, [gesture, handPos]);

  // Sprout flowers when opening hand
  useEffect(() => {
    if (gesture === 'open') {
      setSeeds(prevSeeds => {
        if (prevSeeds.length === 0) return prevSeeds;

        const newFlowers: FlowerData[] = prevSeeds.map(seed => {
          const colorSet = FLOWER_COLORS.find(c => c.main === seed.color) || FLOWER_COLORS[0];
          return {
            id: seed.id,
            x: seed.x,
            y: seed.y,
            color: colorSet.main,
            petalColor: colorSet.petals,
            stage: 'stem',
            stemHeight: 140 + Math.random() * 120,
            variation: Math.floor(Math.random() * 6),
          };
        });
        
        setFlowers(prevFlowers => [...prevFlowers, ...newFlowers]);
        
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.85 },
          colors: FLOWER_COLORS.map(c => c.main),
        });

        return []; // Clear all seeds as they've all sprouted
      });
    }
  }, [gesture]); // Only trigger on gesture change

  const handleSeedLanded = (id: string) => {
    setSeeds(prev => prev.map(s => s.id === id ? { ...s, isLanded: true } : s));
  };

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden select-none">
      {/* Film Grain / Paper Texture Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-50 mix-blend-multiply" 
           style={{ backgroundImage: 'url(https://www.transparenttextures.com/patterns/paper-fibers.png)' }} />
      
      {/* Warm Sunlight Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-orange-200/5 via-transparent to-yellow-100/10 z-40" />

      {/* Flowers */}
      <div className="absolute inset-0 z-30">
        {flowers.map(flower => (
          <DaisyFlower key={flower.id} data={flower} />
        ))}
      </div>

      {/* Ground Line - Ghibli Grass/Soil Style */}
      <div className="absolute bottom-0 left-0 w-full h-10 z-20">
        <div className="absolute inset-0 bg-[#3A4D39] border-t-2 border-[#2C392B] rounded-t-[40px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#4F6F52]/40 to-transparent rounded-t-[40px]" />
        {/* Grass Tufts */}
        {[...Array(20)].map((_, i) => (
          <div key={i} className="absolute bottom-full w-4 h-6 bg-[#4F6F52]" 
               style={{ 
                 left: `${i * 5}%`, 
                 borderRadius: '100% 0 0 0', 
                 transform: `rotate(${Math.sin(i) * 10}deg)`,
                 borderLeft: '1px solid rgba(0,0,0,0.1)'
               }} />
        ))}
      </div>

      {/* Seeds - Hand-drawn Acorn/Seed look */}
      <AnimatePresence>
        {seeds.map(seed => (
          <motion.div
            key={seed.id}
            initial={{ left: seed.x, top: seed.y, scale: 0, opacity: 0 }}
            animate={{ 
              top: 'calc(100% - 40px)', 
              scale: 1, 
              opacity: 1,
              rotate: 360
            }}
            transition={{ 
              top: { type: 'spring', damping: 25, stiffness: 35, mass: 1.2 },
              rotate: { duration: 4, repeat: Infinity, ease: 'linear' },
              scale: { duration: 0.4 }
            }}
            onAnimationComplete={() => handleSeedLanded(seed.id)}
            className="absolute w-7 h-8 z-40"
            style={{ 
              backgroundColor: seed.color,
              border: '1.5px solid rgba(40, 30, 20, 0.5)',
              borderRadius: '40% 40% 60% 60% / 70% 70% 30% 30%', // Acorn shape
              boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
            }}
          >
            {/* Seed Detail */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/3 bg-black/10 rounded-t-full" />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Hand Indicator */}
      {handPos && (
        <motion.div
          className="absolute pointer-events-none z-50"
          animate={{ 
            x: handPos.x * (containerRef.current?.clientWidth || 0) - 20,
            y: handPos.y * (containerRef.current?.clientHeight || 0) - 20,
            scale: gesture === 'pinch' ? 0.7 : gesture === 'open' ? 1.4 : 1
          }}
          transition={{ type: 'spring', damping: 25, stiffness: 400 }}
        >
          <div className={`w-10 h-10 rounded-full border-4 ${gesture === 'pinch' ? 'border-pink-500 bg-pink-500/30' : gesture === 'open' ? 'border-cyan-400 bg-cyan-400/30' : 'border-white/20'} backdrop-blur-sm transition-all duration-200`} />
        </motion.div>
      )}
    </div>
  );
};

const DaisyFlower: React.FC<{ data: FlowerData }> = ({ data }) => {
  return (
    <div 
      className="absolute bottom-0 origin-bottom z-10"
      style={{ left: data.x - 48 }}
    >
      <div className="relative flex flex-col items-center">
        {/* Bloom (Daisy Style) - Ghibli Hand-drawn look */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 4, duration: 1.2, type: 'spring', damping: 18 }}
          className="relative w-24 h-24 z-30"
        >
          {/* Soft Diffuse Glow (Sunlight effect) */}
          <div className="absolute inset-[-40px] rounded-full bg-orange-100/20 blur-3xl" />
          
          {/* Petals with hand-drawn outlines */}
          {[...Array(10 + data.variation)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 4.2 + i * 0.06, duration: 0.8 }}
              className="absolute top-1/2 left-1/2 w-14 h-6 origin-left"
              style={{ 
                backgroundColor: data.petalColor,
                rotate: `${i * (360 / (10 + data.variation))}deg`,
                border: '1.2px solid rgba(40, 30, 20, 0.4)', // Soft hand-drawn outline
                borderRadius: '50% 50% 50% 50% / 100% 100% 0% 0%', // Organic petal shape
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
              }}
            />
          ))}

          {/* Center (Pollen) - Soft texture */}
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 4.5, type: 'spring' }}
            className="absolute top-1/2 left-1/2 w-10 h-10 rounded-full -translate-x-1/2 -translate-y-1/2 z-40"
            style={{ 
              backgroundColor: data.color,
              border: '1.2px solid rgba(40, 30, 20, 0.4)',
              boxShadow: 'inset 2px 2px 6px rgba(0,0,0,0.1), 0 2px 10px rgba(0,0,0,0.05)'
            }}
          />

          {/* Pollen Dust Particles (Sunlight motes) */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ 
                y: [0, -100],
                x: [0, (i % 2 === 0 ? 40 : -40)],
                opacity: [0, 0.6, 0],
                scale: [0, 1, 0.5]
              }}
              transition={{ 
                duration: 4 + Math.random() * 3,
                repeat: Infinity,
                delay: 5 + i * 0.5
              }}
              className="absolute top-1/2 left-1/2 w-1.5 h-1.5 rounded-full blur-[0.5px] z-50"
              style={{ backgroundColor: '#FFF9C4', opacity: 0.4 }}
            />
          ))}
        </motion.div>

        {/* Bud - Soft rounded shape */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 0] }}
          transition={{ 
            times: [0, 0.8, 1],
            delay: 3, 
            duration: 1.5 
          }}
          className="absolute top-0 w-10 h-12 bg-green-200 rounded-full z-20 border-[1.2px] border-green-800/30"
          style={{ borderRadius: '50% 50% 45% 45%' }}
        />

        {/* Sprout - Hand-drawn leaf look */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.3, 1] }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="absolute bottom-0 w-10 h-10 bg-green-300 z-20"
          style={{ 
            borderRadius: '100% 0 100% 0', 
            border: '1.2px solid rgba(20, 40, 20, 0.3)',
            boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
          }}
        />

        {/* Stem - Soft green gradient with outline */}
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: data.stemHeight }}
          transition={{ delay: 1, duration: 2.5, ease: "easeInOut" }}
          className="w-3 bg-gradient-to-b from-green-200 to-green-400 relative z-10"
          style={{ 
            borderLeft: '1.2px solid rgba(20, 40, 20, 0.3)',
            borderRight: '1.2px solid rgba(20, 40, 20, 0.3)',
            borderRadius: '4px'
          }}
        >
          {/* Hand-drawn leaves on stem */}
          <motion.div 
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: -35 }}
            transition={{ delay: 2.2 }}
            className="absolute top-1/2 -left-7 w-9 h-5 bg-green-300 origin-right"
            style={{ 
              borderRadius: '100% 0 100% 0',
              border: '1.2px solid rgba(20, 40, 20, 0.3)'
            }}
          />
          <motion.div 
            initial={{ scale: 0, rotate: 45 }}
            animate={{ scale: 1, rotate: 35 }}
            transition={{ delay: 2.7 }}
            className="absolute top-1/4 -right-7 w-9 h-5 bg-green-300 origin-left"
            style={{ 
              borderRadius: '0 100% 0 100%',
              border: '1.2px solid rgba(20, 40, 20, 0.3)'
            }}
          />
        </motion.div>
      </div>
    </div>
  );
};
