import confetti from "canvas-confetti";

export const useConfetti = () => {
  const fireConfetti = () => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const count = 200;
    const defaults = {
      origin: { y: 0.7 },
      zIndex: 9999,
    };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
      colors: ["#FFD700", "#FFA500", "#FF6347"],
    });

    fire(0.2, {
      spread: 60,
      colors: ["#00CED1", "#20B2AA", "#48D1CC"],
    });

    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
      colors: ["#9370DB", "#8A2BE2", "#BA55D3"],
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
      colors: ["#32CD32", "#00FF7F", "#7CFC00"],
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 45,
      colors: ["#FF69B4", "#FF1493", "#DB7093"],
    });
  };

  const fireSuccess = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#10B981", "#34D399", "#6EE7B7"],
      zIndex: 9999,
    });
  };

  const fireSideConfetti = () => {
    const end = Date.now() + 1000;

    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ["#FFD700", "#FF6347", "#00CED1"],
        zIndex: 9999,
      });

      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ["#9370DB", "#32CD32", "#FF69B4"],
        zIndex: 9999,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  };

  const fireStars = () => {
    const defaults = {
      spread: 360,
      ticks: 50,
      gravity: 0,
      decay: 0.94,
      startVelocity: 30,
      shapes: ["star"] as confetti.Shape[],
      colors: ["#FFD700", "#FFA500", "#FFFF00"],
      zIndex: 9999,
    };

    confetti({
      ...defaults,
      particleCount: 40,
      scalar: 1.2,
      origin: { x: 0.5, y: 0.5 },
    });

    confetti({
      ...defaults,
      particleCount: 10,
      scalar: 0.75,
      origin: { x: 0.5, y: 0.5 },
    });
  };

  return {
    fireConfetti,
    fireSuccess,
    fireSideConfetti,
    fireStars,
  };
};
