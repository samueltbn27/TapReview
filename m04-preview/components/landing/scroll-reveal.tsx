"use client";

import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sections = document.querySelectorAll<HTMLElement>(".landing-page > .section > .container-shell");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue;
        target.dataset.scrollReveal = "shown";
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px 24px 0px" });

    for (const section of sections) {
      if (section.getBoundingClientRect().top < window.innerHeight) continue;
      section.dataset.scrollReveal = "pending";
      observer.observe(section);
    }

    return () => {
      observer.disconnect();
      for (const section of sections) delete section.dataset.scrollReveal;
    };
  }, []);

  return null;
}
