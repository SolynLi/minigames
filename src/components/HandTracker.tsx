import React, { useEffect, useRef, useState } from 'react';
import { Hands, Results, HAND_CONNECTIONS } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { Gesture, Point } from '../types';

interface HandTrackerProps {
  onGesture: (gesture: Gesture, point: Point | null) => void;
  debug?: boolean;
}

export const HandTracker: React.FC<HandTrackerProps> = ({ onGesture, debug = false }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!videoRef.current) return;

    const hands = new Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    hands.onResults((results: Results) => {
      if (canvasRef.current) {
        const canvasCtx = canvasRef.current.getContext('2d');
        if (canvasCtx) {
          canvasCtx.save();
          canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          
          // Draw the video frame to the canvas
          canvasCtx.translate(canvasRef.current.width, 0);
          canvasCtx.scale(-1, 1); // Mirror horizontally
          canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);
          canvasCtx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform

          if (debug && results.multiHandLandmarks) {
            for (const landmarks of results.multiHandLandmarks) {
              // We need to mirror the landmarks for drawing if we mirrored the image
              const mirroredLandmarks = landmarks.map(l => ({ ...l, x: 1 - l.x }));
              drawConnectors(canvasCtx, mirroredLandmarks, HAND_CONNECTIONS, { color: '#00BCD4', lineWidth: 5 });
              drawLandmarks(canvasCtx, mirroredLandmarks, { color: '#FF4081', lineWidth: 2 });
            }
          }
          canvasCtx.restore();
        }
      }

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        // Detection Logic
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];

        // Distance between thumb and index for pinch
        const pinchDist = Math.sqrt(
          Math.pow(thumbTip.x - indexTip.x, 2) + 
          Math.pow(thumbTip.y - indexTip.y, 2)
        );

        // Open hand detection: Tips should be significantly above their MCP joints
        // Landmarks: Index(8, 5), Middle(12, 9), Ring(16, 13), Pinky(20, 17)
        const isExtended = (tip: number, mcp: number) => landmarks[tip].y < landmarks[mcp].y - 0.03;
        
        const allFingersOpen = 
          isExtended(8, 5) && 
          isExtended(12, 9) && 
          isExtended(16, 13) && 
          isExtended(20, 17);

        // Mirror the X coordinate for the game scene to match the mirrored video
        const handPos = { x: 1 - indexTip.x, y: indexTip.y };

        if (pinchDist < 0.05) { // Slightly more lenient pinch
          onGesture('pinch', handPos);
        } else if (allFingersOpen) {
          onGesture('open', handPos);
        } else {
          onGesture('none', handPos);
        }
      } else {
        onGesture('none', null);
      }
    });

    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        if (videoRef.current) {
          await hands.send({ image: videoRef.current });
        }
      },
      width: 1280,
      height: 720,
    });

    camera.start().then(() => setIsLoading(false));

    return () => {
      camera.stop();
      hands.close();
    };
  }, [onGesture, debug]);

  return (
    <div className="fixed inset-0 w-full h-full bg-black">
      <video ref={videoRef} className="hidden" playsInline muted />
      <canvas 
        ref={canvasRef} 
        className="w-full h-full object-cover"
        width={1280} 
        height={720} 
      />
      
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm z-50">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-white text-xl font-bold tracking-widest uppercase">Initializing Garden...</p>
          </div>
        </div>
      )}
    </div>
  );
};
