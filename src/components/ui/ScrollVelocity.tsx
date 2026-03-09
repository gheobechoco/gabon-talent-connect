import { useRef, useEffect, useState } from "react";
import { motion, useAnimationFrame } from "framer-motion";

interface ScrollVelocityProps {
  texts: string[];
  velocity?: number;
  className?: string;
}

const ScrollVelocity = ({ texts, velocity = 80, className = "" }: ScrollVelocityProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const directionRef = useRef(1);

  useAnimationFrame((_, delta) => {
    const speed = (velocity * delta) / 1000;
    setOffset((prev) => {
      const next = prev - speed * directionRef.current;
      // Reset when scrolled past half
      if (Math.abs(next) > 2000) return 0;
      return next;
    });
  });

  // Build repeated text
  const repeatedContent = Array.from({ length: 8 }, (_, i) =>
    texts.map((text, j) => (
      <span key={`${i}-${j}`} className="mx-8 whitespace-nowrap">
        {text}
      </span>
    ))
  ).flat();

  return (
    <div ref={containerRef} className={`overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div
        className="inline-flex"
        style={{ x: offset }}
      >
        {repeatedContent}
      </motion.div>
    </div>
  );
};

export default ScrollVelocity;
