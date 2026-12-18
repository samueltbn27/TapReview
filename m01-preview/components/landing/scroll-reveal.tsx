"use client";

import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sections = document.querySelectorAll<HTMLElement>(".landing-page > .section > .container-shell");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue;
        if (!target.closest(":target") && !target.querySelector(":target")) target.dataset.scrollReveal = "shown";
        observer.unobserve(target);
      }
    });
    for (const section of sections) {
      if (section.getBoundingClientRect().top >= window.innerHeight) observer.observe(section);
    }
    return () => {
      observer.disconnect();
      for (const section of sections) delete section.dataset.scrollReveal;
    };
  }, []);

  return null;
}
