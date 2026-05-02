import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Helper: only animate if at least one matching element exists
const safeFrom = (selector: string, vars: gsap.TweenVars) => {
  if (typeof document === "undefined") return;
  const els = document.querySelectorAll(selector);
  if (els.length === 0) return;
  gsap.from(els, vars);
};

export const useGsapScroll = () => {
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;

    // Defer to next frame so DOM is fully mounted
    const id = requestAnimationFrame(() => {
      safeFrom(".gsap-hero-content", {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: "power3.out",
      });

      if (document.querySelector(".gsap-stats-section")) {
        safeFrom(".gsap-stat-card", {
          scrollTrigger: { trigger: ".gsap-stats-section", start: "top 80%", toggleActions: "play none none none" },
          opacity: 0, y: 30, stagger: 0.15, duration: 0.8, ease: "power2.out",
        });
      }

      if (document.querySelector(".gsap-value-section")) {
        safeFrom(".gsap-value-card", {
          scrollTrigger: { trigger: ".gsap-value-section", start: "top 75%", toggleActions: "play none none none" },
          opacity: 0, y: 50, scale: 0.95, stagger: 0.2, duration: 0.7, ease: "back.out(1.2)",
        });
      }

      if (document.querySelector(".gsap-top25-section")) {
        safeFrom(".gsap-top25-title", {
          scrollTrigger: { trigger: ".gsap-top25-section", start: "top 80%", toggleActions: "play none none none" },
          opacity: 0, x: -50, duration: 0.8, ease: "power2.out",
        });
        safeFrom(".gsap-talent-card", {
          scrollTrigger: { trigger: ".gsap-top25-section", start: "top 70%", toggleActions: "play none none none" },
          opacity: 0, y: 40, stagger: 0.1, duration: 0.6, ease: "power2.out",
        });
      }

      if (document.querySelector(".gsap-company-section")) {
        safeFrom(".gsap-company-section", {
          scrollTrigger: { trigger: ".gsap-company-section", start: "top 80%", toggleActions: "play none none none" },
          opacity: 0, y: 30, duration: 0.8, ease: "power2.out",
        });
      }

      gsap.utils.toArray<HTMLElement>(".gsap-cta").forEach((cta) => {
        gsap.from(cta, {
          scrollTrigger: { trigger: cta, start: "top 85%", toggleActions: "play none none none" },
          opacity: 0, scale: 0.9, duration: 0.7, ease: "power2.out",
        });
      });
    });

    return () => {
      cancelAnimationFrame(id);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);
};
