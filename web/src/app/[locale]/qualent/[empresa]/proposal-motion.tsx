"use client";

import { useEffect, useState } from "react";
import s from "./proposal.module.css";

/** Class on <html> that arms the entrance animations. See REVEAL_BOOTSTRAP. */
const JS_CLASS = "qlp-js";

declare global {
  interface Window {
    __qlpReady?: boolean;
  }
}

/**
 * Runs before first paint, so elements that fade in never flash visible first.
 * If the page's script never arrives, it gives up and shows everything.
 */
export const REVEAL_BOOTSTRAP = `(function(){var d=document.documentElement;d.classList.add("${JS_CLASS}");setTimeout(function(){if(!window.__qlpReady)d.classList.remove("${JS_CLASS}")},4000)})()`;

/** Fades each `.reveal` element in the first time it scrolls into view. */
export function ProposalReveal() {
  useEffect(() => {
    const root = document.documentElement;
    window.__qlpReady = true;
    root.classList.add(JS_CLASS);

    const reveals = document.querySelectorAll(`.${s.reveal}`);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let io: IntersectionObserver | undefined;

    if ("IntersectionObserver" in window && !reduceMotion) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add(s.isIn);
              io?.unobserve(e.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      reveals.forEach((el) => io?.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add(s.isIn));
    }

    return () => {
      io?.disconnect();
      root.classList.remove(JS_CLASS);
      window.__qlpReady = false;
    };
  }, []);

  return null;
}

/**
 * The call to action pinned to the bottom of the screen on phones. It appears
 * once the hero's button has scrolled off the top, and steps aside while the
 * closing section, which has its own button, is on screen.
 */
export function StickyCta({ href, children }: { href: string; children: React.ReactNode }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const heroCta = document.querySelector("[data-hero-cta]");
    const closeSec = document.querySelector("[data-close]");
    if (!heroCta || !("IntersectionObserver" in window)) return;

    let heroGone = false;
    let closeIn = false;
    const update = () => setOn(heroGone && !closeIn);

    const heroIo = new IntersectionObserver((entries) => {
      // Only once the hero's button is above the viewport, not below it.
      heroGone = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
      update();
    });
    heroIo.observe(heroCta);

    let closeIo: IntersectionObserver | undefined;
    if (closeSec) {
      closeIo = new IntersectionObserver(
        (entries) => {
          closeIn = entries[0].isIntersecting;
          update();
        },
        { threshold: 0.25 }
      );
      closeIo.observe(closeSec);
    }

    return () => {
      heroIo.disconnect();
      closeIo?.disconnect();
    };
  }, []);

  return (
    <div className={`${s.stickyCta} ${on ? s.isOn : ""}`} aria-hidden={on ? "false" : "true"}>
      <a
        className={`${s.btn} ${s.btnCta}`}
        href={href}
        target="_blank"
        rel="noopener"
        tabIndex={on ? 0 : -1}
      >
        {children}
      </a>
    </div>
  );
}
