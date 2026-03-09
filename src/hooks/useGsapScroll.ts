import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const useGsapScroll = () => {
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;

    // Hero section animation
    gsap.from(".gsap-hero-content", {
      opacity: 0,
      y: 50,
      duration: 1,
      ease: "power3.out",
    });

    // Stats section stagger animation
    gsap.from(".gsap-stat-card", {
      scrollTrigger: {
        trigger: ".gsap-stats-section",
        start: "top 80%",
        toggleActions: "play none none none",
      },
      opacity: 0,
      y: 30,
      stagger: 0.15,
      duration: 0.8,
      ease: "power2.out",
    });

    // Value cards stagger
    gsap.from(".gsap-value-card", {
      scrollTrigger: {
        trigger: ".gsap-value-section",
        start: "top 75%",
        toggleActions: "play none none none",
      },
      opacity: 0,
      y: 50,
      scale: 0.95,
      stagger: 0.2,
      duration: 0.7,
      ease: "back.out(1.2)",
    });

    // Top 25 section
    gsap.from(".gsap-top25-title", {
      scrollTrigger: {
        trigger: ".gsap-top25-section",
        start: "top 80%",
        toggleActions: "play none none none",
      },
      opacity: 0,
      x: -50,
      duration: 0.8,
      ease: "power2.out",
    });

    gsap.from(".gsap-talent-card", {
      scrollTrigger: {
        trigger: ".gsap-top25-section",
        start: "top 70%",
        toggleActions: "play none none none",
      },
      opacity: 0,
      y: 40,
      stagger: 0.1,
      duration: 0.6,
      ease: "power2.out",
    });

    // Company section
    gsap.from(".gsap-company-section", {
      scrollTrigger: {
        trigger: ".gsap-company-section",
        start: "top 80%",
        toggleActions: "play none none none",
      },
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: "power2.out",
    });

    // CTA sections with scale
    gsap.utils.toArray<HTMLElement>(".gsap-cta").forEach((cta) => {
      gsap.from(cta, {
        scrollTrigger: {
          trigger: cta,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        opacity: 0,
        scale: 0.9,
        duration: 0.7,
        ease: "power2.out",
      });
    });

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);
};
