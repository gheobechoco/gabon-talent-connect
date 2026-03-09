import { useRef, useEffect, ReactNode } from "react";

interface PixelCardProps {
  children: ReactNode;
  className?: string;
  gap?: number;
  speed?: number;
  colors?: string;
  noFocus?: boolean;
}

const PixelCard = ({
  children,
  className = "",
  gap = 5,
  speed = 50,
  colors = "#f0f0f0,#c0c0c0,#909090",
  noFocus = false,
}: PixelCardProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelsRef = useRef<any[]>([]);
  const animationRef = useRef<number>();
  const timePreviousRef = useRef<number>(performance.now());

  const colorArray = colors.split(",");

  const getRandomColor = () => {
    return colorArray[Math.floor(Math.random() * colorArray.length)];
  };

  const createPixel = (x: number, y: number) => {
    return {
      x,
      y,
      color: getRandomColor(),
      delay: Math.random() * 600,
      duration: 300 + Math.random() * 300,
      startTime: 0,
      visible: false,
    };
  };

  const initPixels = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const pixels: any[] = [];
    for (let x = 0; x < canvas.width; x += gap) {
      for (let y = 0; y < canvas.height; y += gap) {
        pixels.push(createPixel(x, y));
      }
    }
    pixelsRef.current = pixels;
  };

  const animatePixels = (timestamp: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const elapsed = timestamp - timePreviousRef.current;

    if (elapsed > 1000 / 60) {
      timePreviousRef.current = timestamp;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let allDone = true;
      pixelsRef.current.forEach((pixel) => {
        if (!pixel.visible) {
          if (pixel.delay > 0) {
            pixel.delay -= elapsed;
          } else {
            pixel.visible = true;
            pixel.startTime = timestamp;
          }
          allDone = false;
        } else {
          const progress = (timestamp - pixel.startTime) / pixel.duration;
          if (progress < 1) {
            const opacity = progress;
            ctx.fillStyle = pixel.color;
            ctx.globalAlpha = opacity;
            ctx.fillRect(pixel.x, pixel.y, gap - 1, gap - 1);
            allDone = false;
          } else {
            ctx.fillStyle = pixel.color;
            ctx.globalAlpha = 1;
            ctx.fillRect(pixel.x, pixel.y, gap - 1, gap - 1);
          }
        }
      });

      if (!allDone) {
        animationRef.current = requestAnimationFrame(animatePixels);
      }
    } else {
      animationRef.current = requestAnimationFrame(animatePixels);
    }
  };

  const handleHover = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    pixelsRef.current = pixelsRef.current.map((p) => ({
      ...p,
      visible: false,
      delay: Math.random() * 600,
      startTime: 0,
    }));
    timePreviousRef.current = performance.now();
    animationRef.current = requestAnimationFrame(animatePixels);
  };

  useEffect(() => {
    initPixels();
    const handleResize = () => initPixels();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gap]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      onMouseEnter={handleHover}
      onFocus={noFocus ? undefined : handleHover}
      tabIndex={noFocus ? -1 : 0}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
        style={{ opacity: 0.15 }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export default PixelCard;
