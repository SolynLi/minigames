import React, { useState, useCallback } from 'react';
import { HandTracker } from './components/HandTracker';
import { GameScene } from './components/GameScene';
import { Gesture, Point, COLORS } from './types';
import { Camera, Hand, Sparkles, Info, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [gesture, setGesture] = useState<Gesture>('none');
  const [handPos, setHandPos] = useState<Point | null>(null);
  const [debug, setDebug] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  const handleGesture = useCallback((g: Gesture, p: Point | null) => {
    setGesture(g);
    setHandPos(p);
  }, []);

  return (
    <div className="fixed inset-0 bg-black overflow-hidden font-sans">
      {/* Full Screen Camera Background */}
      <HandTracker onGesture={handleGesture} debug={debug} />

      {/* Game Scene Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <GameScene gesture={gesture} handPos={handPos} />
      </div>

      {/* Minimal UI Overlay */}
      <div className="absolute top-8 left-8 right-8 flex justify-between items-start z-20 pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg">
            <Sparkles className="w-8 h-8 text-pink-500" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-2xl font-bold text-white drop-shadow-lg tracking-tight">Bloom Garden</h1>
            <p className="text-sm text-white/80 font-medium drop-shadow-md">Magical Hand Training</p>
          </div>
        </div>

        <div className="flex gap-4 pointer-events-auto">
          <button 
            onClick={() => setDebug(!debug)}
            className={`p-4 rounded-2xl shadow-lg transition-all active:scale-95 backdrop-blur-md ${debug ? 'bg-cyan-500 text-white' : 'bg-white/80 text-gray-600'}`}
          >
            <Camera className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setShowIntro(true)}
            className="p-4 bg-white/80 text-gray-600 rounded-2xl shadow-lg active:scale-95 backdrop-blur-md"
          >
            <Info className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Gesture Status Indicators */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-6 z-20 pointer-events-none">
        <motion.div 
          animate={{ scale: gesture === 'pinch' ? 1.2 : 1, opacity: gesture === 'pinch' ? 1 : 0.4 }}
          className={`px-6 py-3 rounded-full backdrop-blur-md border-2 transition-colors ${gesture === 'pinch' ? 'bg-pink-500 border-pink-300 text-white shadow-xl' : 'bg-white/20 border-white/30 text-white'}`}
        >
          <span className="font-bold uppercase tracking-widest text-sm">🤏 Pinch to Drop</span>
        </motion.div>
        <motion.div 
          animate={{ scale: gesture === 'open' ? 1.2 : 1, opacity: gesture === 'open' ? 1 : 0.4 }}
          className={`px-6 py-3 rounded-full backdrop-blur-md border-2 transition-colors ${gesture === 'open' ? 'bg-cyan-500 border-cyan-300 text-white shadow-xl' : 'bg-white/20 border-white/30 text-white'}`}
        >
          <span className="font-bold uppercase tracking-widest text-sm">✋ Open to Bloom</span>
        </motion.div>
      </div>

      {/* Intro Modal */}
      <AnimatePresence>
        {showIntro && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#0e0e0e]/40 backdrop-blur-xl"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[48px] p-10 max-w-lg w-full shadow-2xl text-center border-8 border-cyan-100"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-cyan-400 to-pink-400 rounded-3xl mx-auto mb-8 flex items-center justify-center shadow-xl rotate-3">
                <Sparkles className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-4xl font-black text-dark-teal mb-4">Welcome to Bloom!</h2>
              <p className="text-xl text-gray-500 mb-10 leading-relaxed">
                A magical garden that grows with your touch. 
                Perfect for keeping your hands happy and healthy.
              </p>
              
              <div className="grid grid-cols-2 gap-6 mb-10">
                <div className="bg-pink-50 p-6 rounded-[32px] border-2 border-pink-100">
                  <div className="text-3xl mb-2">🤏</div>
                  <div className="font-bold text-pink-600 uppercase text-xs tracking-widest mb-1">Step 1</div>
                  <div className="text-sm text-pink-800 font-medium">Pinch fingers to drop seeds</div>
                </div>
                <div className="bg-cyan-50 p-6 rounded-[32px] border-2 border-cyan-100">
                  <div className="text-3xl mb-2">✋</div>
                  <div className="font-bold text-cyan-600 uppercase text-xs tracking-widest mb-1">Step 2</div>
                  <div className="text-sm text-cyan-800 font-medium">Open hand to grow flowers</div>
                </div>
              </div>

              <button 
                onClick={() => setShowIntro(false)}
                className="w-full py-6 bg-dark-teal text-white rounded-[32px] text-2xl font-bold shadow-xl hover:bg-cyan-600 transition-colors active:scale-95"
              >
                Let's Play!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
