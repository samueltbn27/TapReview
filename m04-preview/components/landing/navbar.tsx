"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Action } from "@/components/landing/action";
import { Brand } from "@/components/landing/brand";
import { Button } from "@/components/ui/button";
import { navigation } from "@/data/marketing";

export function Navbar({ login, startFree }: { login: string; startFree: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("beranda");
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sectionIds = new Set<string>(navigation.map(({ id }) => id));
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"))
      .filter(({ id }) => sectionIds.has(id));
    let frame = 0;

    function updateActive() {
      const headerHeight = document.getElementById("site-header")?.offsetHeight ?? 72;
      const current = sections.findLast((section) => section.getBoundingClientRect().top <= headerHeight + 34);
      setActive(current?.id ?? "beranda");
    }

    function scheduleUpdate() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActive);
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header
      className="site-header"
      id="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}
    >
      <div className="container-shell navbar">
        <Brand href="#beranda" />
        <Button
          ref={menuButton}
          className="menu-toggle"
          variant="ghost"
          aria-expanded={open}
          aria-controls="site-navigation"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </Button>
        <nav id="site-navigation" aria-label="Navigasi utama" className={open ? "navigation is-open" : "navigation"}>
          <ul className="nav-links">
            {navigation.map(({ label, id }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "location" : undefined}
                  onClick={() => {
                    document.getElementById(id)?.focus({ preventScroll: true });
                    setActive(id);
                    closeMenu();
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="nav-actions">
            <Action variant="ghost" size="compact" href={login} onClick={closeMenu}>Masuk</Action>
            <Action size="compact" href={startFree} onClick={closeMenu}>Mulai Gratis</Action>
          </div>
        </nav>
      </div>
    </header>
  );
}
