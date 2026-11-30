import { useCallback } from 'react';
import confetti from 'canvas-confetti';

/**
 * Efek konfeti untuk jawaban benar dan perayaan podium akhir kuis.
 */
export function useConfetti() {
  const fireAnswerConfetti = useCallback(() => {
    confetti({
      particleCount: 45,
      spread: 65,
      origin: { y: 0.55 },
      colors: ['#34D399', '#22D3EE', '#FBBF24', '#60A5FA'],
      disableForReducedMotion: true,
    });
  }, []);

  const firePodiumConfetti = useCallback(() => {
    const end = Date.now() + 900;
    const colors = ['#FBBF24', '#22D3EE', '#34D399', '#F97316', '#818CF8'];

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0.15, y: 0.6 },
        colors,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 0.85, y: 0.6 },
        colors,
        disableForReducedMotion: true,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  return { fireAnswerConfetti, firePodiumConfetti };
}
