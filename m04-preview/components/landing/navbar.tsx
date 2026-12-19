"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Action } from "@/components/landing/action";
import { Brand } from "@/components/landing/brand";
import { Button } from "@/components/ui/button";
import { navigation, productNavigation } from "@/data/marketing";

const sectionIds = new Set<string>([
  "beranda",
  "faq",
  ...productNavigation.map(({ id }) => id),
  ...navigation.map(({ id }) => id),
]);

export function Navbar({ login, startFree }: { login: string; startFree: string }) {
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [active, setActive] = useState<string>("beranda");
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const productsButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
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

  useEffect(() => {
    if (!open && !productsOpen) return;

    function closeOnOutsideClick(event: MouseEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) {
        setOpen(false);
        setProductsOpen(false);
      }
    }

    const mobileViewport = window.matchMedia("(max-width: 1023px)");
    function closeOnViewportChange() {
      setOpen(false);
      setProductsOpen(false);
    }

    document.addEventListener("click", closeOnOutsideClick);
    mobileViewport.addEventListener("change", closeOnViewportChange);
    return () => {
      document.removeEventListener("click", closeOnOutsideClick);
      mobileViewport.removeEventListener("change", closeOnViewportChange);
    };
  }, [open, productsOpen]);

  function closeMenu() {
    setOpen(false);
    setProductsOpen(false);
  }

  function sectionLink({ label, id }: { label: string; id: string }) {
    return (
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
    );
  }

  return (
    <header
      ref={header}
      className="site-header"
      id="site-header"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (productsOpen) {
          setProductsOpen(false);
          productsButton.current?.focus();
        } else if (open) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}
    >
      <div className="container-shell navbar">
        <Brand href="#beranda" onClick={closeMenu} />
        <Button
          ref={menuButton}
          className="menu-toggle"
          variant="ghost"
          aria-expanded={open}
          aria-controls="site-navigation"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => {
            if (open) closeMenu();
            else setOpen(true);
          }}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </Button>
        <nav id="site-navigation" aria-label="Navigasi utama" className={open ? "navigation is-open" : "navigation"}>
          <ul className="nav-links">
            <li className="nav-product">
              <button
                ref={productsButton}
                type="button"
                className="nav-disclosure"
                aria-expanded={productsOpen}
                aria-controls="nav-product-links"
                data-active={productNavigation.some(({ id }) => id === active)}
                onClick={() => setProductsOpen((value) => !value)}
              >
                Produk <ChevronDown size={15} aria-hidden="true" />
              </button>
              <ul className="nav-product-links" id="nav-product-links" hidden={!productsOpen}>
                {productNavigation.map(sectionLink)}
              </ul>
            </li>
            {navigation.map(sectionLink)}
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
