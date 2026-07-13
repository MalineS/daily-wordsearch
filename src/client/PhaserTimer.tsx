import { useEffect, useRef, forwardRef, useImperativeHandle, useState } from 'react';
import Phaser from 'phaser';
 
export type PhaserTimerHandle = {
  getElapsedSeconds: () => number;
  celebrateWordFound: (theme: string, cellPositions: { x: number; y: number }[]) => void;
  revealFinishTime: () => void;
  shakeWrong: () => void;
  launchConfetti: () => void;
};
 
const THEME_COLORS: Record<string, [number, number]> = {
  Space:      [0xfbbf24, 0x7c3aed],
  Ocean:      [0x22d3ee, 0x0891b2],
  Animals:    [0xd97706, 0x86efac],
  Food:       [0xf97316, 0xfde68a],
  Sports:     [0x16a34a, 0xe8b563],
  Music:      [0xa78bfa, 0xf472b6],
  Movies:     [0xfbbf24, 0xffffff],
  Technology: [0x06b6d4, 0x22c55e],
};
 
const DEFAULT_COLORS: [number, number] = [0xe8b563, 0x5fd0c0];
 
export const PhaserTimer = forwardRef<PhaserTimerHandle, {}>((_props, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const fullscreenRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const fullscreenGameRef = useRef<Phaser.Game | null>(null);
  const burstGameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<Phaser.Scene | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const elapsedRef = useRef<number>(0);
  const stoppedRef = useRef<boolean>(false);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [burstData, setBurstData] = useState<{
    theme: string;
    cells: { x: number; y: number }[];
  } | null>(null);
 
  useImperativeHandle(ref, () => ({
    getElapsedSeconds: () => elapsedRef.current,
 
    celebrateWordFound: (theme: string, cellPositions: { x: number; y: number }[]) => {
      sceneRef.current?.events.emit('wordFound');
      setBurstData({ theme, cells: cellPositions });
      setTimeout(() => setBurstData(null), 1500);
    },
 
    revealFinishTime: () => {
      if (!stoppedRef.current) {
        elapsedRef.current = (Date.now() - startTimeRef.current) / 1000;
        stoppedRef.current = true;
      }
      sceneRef.current?.events.emit('reveal', elapsedRef.current);
    },
 
    shakeWrong: () => {
      sceneRef.current?.cameras.main.shake(250, 0.006);
    },
 
    launchConfetti: () => {
      setShowFullscreen(true);
      setTimeout(() => setShowFullscreen(false), 3500);
    },
  }));
 
  // Main small scene
  useEffect(() => {
    if (!containerRef.current) return;
 
    class MainScene extends Phaser.Scene {
      create() {
        sceneRef.current = this;
 
        this.events.on('wordFound', () => {
          const burst = this.add
            .text(160, 20, '✨ Found!', {
              fontFamily: 'sans-serif',
              fontSize: '18px',
              color: '#4ade80',
            })
            .setOrigin(0.5);
 
          this.tweens.add({
            targets: burst,
            y: burst.y - 25,
            alpha: 0,
            duration: 800,
            ease: 'Power2',
            onComplete: () => burst.destroy(),
          });
        });
 
        this.events.on('reveal', (seconds: number) => {
          const message = this.add
            .text(160, 25, `🎉 Solved in ${seconds.toFixed(1)}s!`, {
              fontFamily: 'sans-serif',
              fontSize: '20px',
              color: '#fbbf24',
              fontStyle: 'bold',
            })
            .setOrigin(0.5)
            .setScale(0);
 
          this.tweens.add({
            targets: message,
            scale: 1,
            duration: 500,
            ease: 'Back.Out',
          });
        });
      }
    }
 
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      width: 320,
      height: 50,
      parent: containerRef.current,
      transparent: true,
      scene: MainScene,
    });
 
    gameRef.current = game;
    return () => { game.destroy(true); };
  }, []);
 
  // Ripple wave
  useEffect(() => {
    if (!burstData || !burstRef.current) return;
 
    const width = window.innerWidth;
    const height = window.innerHeight;
    const [primaryColor, secondaryColor] = THEME_COLORS[burstData.theme] ?? DEFAULT_COLORS;
    const cells = burstData.cells.map(c => ({ ...c }));
 
    class RippleScene extends Phaser.Scene {
      create() {
        cells.forEach((cell, index) => {
          const delay = index * 80;
 
          const ring = this.add.graphics();
          ring.lineStyle(4, primaryColor, 1);
          ring.strokeCircle(0, 0, 10);
          ring.setPosition(cell.x, cell.y);
          ring.setScale(0.3);
 
          this.tweens.add({
            targets: ring,
            scale: { from: 0.3, to: 4 },
            alpha: { from: 1, to: 0 },
            duration: 700,
            ease: 'Sine.Out',
            delay,
            onComplete: () => ring.destroy(),
          });
 
          const glow = this.add.graphics();
          glow.fillStyle(secondaryColor, 0.7);
          glow.fillCircle(0, 0, 14);
          glow.setPosition(cell.x, cell.y);
          glow.setScale(0);
 
          this.tweens.add({
            targets: glow,
            scale: { from: 0, to: 2.2 },
            alpha: { from: 0.9, to: 0 },
            duration: 600,
            ease: 'Sine.Out',
            delay,
            onComplete: () => glow.destroy(),
          });
 
          const spark = this.add.graphics();
          spark.fillStyle(0xffffff, 1);
          spark.fillCircle(0, 0, 5);
          spark.setPosition(cell.x, cell.y);
          spark.setScale(0);
 
          this.tweens.add({
            targets: spark,
            scale: { from: 0, to: 1.5 },
            alpha: { from: 1, to: 0 },
            duration: 400,
            ease: 'Back.Out',
            delay,
            onComplete: () => spark.destroy(),
          });
        });
      }
    }
 
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      width,
      height,
      parent: burstRef.current,
      transparent: true,
      scene: RippleScene,
    });
 
    burstGameRef.current = game;
    return () => { game.destroy(true); };
  }, [burstData]);
 
  // Full-screen confetti
  useEffect(() => {
    if (!showFullscreen || !fullscreenRef.current) return;
 
    const width = window.innerWidth;
    const height = window.innerHeight;
 
    class ConfettiScene extends Phaser.Scene {
      create() {
        const colors = [
          0xe8b563, 0x5fd0c0, 0xff6b6b,
          0x4ade80, 0xa78bfa, 0xfbbf24,
          0x60a5fa, 0xf472b6, 0xffffff,
        ];
 
        for (let i = 0; i < 150; i++) {
          const x = Math.random() * width;
          const color = colors[Math.floor(Math.random() * colors.length)] ?? 0xffffff;
          const size = 6 + Math.random() * 8;
          const particle = this.add.rectangle(x, -20, size, size, color);
          const targetX = x + (Math.random() - 0.5) * 300;
          const duration = 1500 + Math.random() * 1500;
 
          this.tweens.add({
            targets: particle,
            x: targetX,
            y: height + 30,
            angle: (Math.random() - 0.5) * 2160,
            alpha: { from: 1, to: 0.3 },
            scaleX: { from: 1, to: 0.5 },
            duration,
            ease: 'Power1',
            delay: Math.random() * 800,
            onComplete: () => particle.destroy(),
          });
        }
      }
    }
 
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      width,
      height,
      parent: fullscreenRef.current,
      transparent: true,
      scene: ConfettiScene,
    });
 
    fullscreenGameRef.current = game;
    return () => { game.destroy(true); };
  }, [showFullscreen]);
 
  return (
    <>
      <div ref={containerRef} />
      {burstData && (
        <div
          ref={burstRef}
          className="fixed inset-0 z-50 pointer-events-none"
        />
      )}
      {showFullscreen && (
        <div
          ref={fullscreenRef}
          className="fixed inset-0 z-60 pointer-events-none"
        />
      )}
    </>
  );
});