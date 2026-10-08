"use client";

import { useEffect, useRef, useState } from "react";
import type { ProposalMessage } from "@/lib/qualent-proposals";
import s from "./proposal.module.css";

function FileIcon({ icon }: { icon: "id" | "doc" }) {
  return icon === "id" ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16c.7-1.3 1.8-2 3-2s2.3.7 3 2M14 10h4M14 13h3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
    </svg>
  );
}

/**
 * The demo conversation. Rendered in full on the server, so it reads without
 * JavaScript and with reduced motion. Otherwise it empties on mount and types
 * itself out, one message at a time, the first time it scrolls into view.
 */
export function ProposalChat({ messages }: { messages: ProposalMessage[] }) {
  const chatRef = useRef<HTMLOListElement>(null);
  // null = show everything (server render, reduced motion, no observer)
  const [shown, setShown] = useState<number | null>(null);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const chat = chatRef.current;
    if (!chat || messages.length < 2) return;
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));

    setShown(0);
    setBusy(true);

    const play = () => {
      let t = 300;
      messages.forEach((m, i) => {
        const len = m.text.length;
        if (m.from === "qualent") {
          // Qualent "types" before each message, in proportion to its length.
          const typingFor = Math.min(1600, 500 + len * 12);
          const at = t;
          later(() => setTyping(true), at);
          later(() => {
            setTyping(false);
            setShown(i + 1);
          }, at + typingFor);
          t += typingFor + 500 + Math.min(1400, len * 18);
        } else {
          later(() => setShown(i + 1), t);
          t += 900 + Math.min(1000, len * 14);
        }
        if (i === messages.length - 1) later(() => setBusy(false), t);
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(chat);

    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
    // The conversation comes from static data and does not change after mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the newest bubble in view while the conversation plays.
  useEffect(() => {
    const chat = chatRef.current;
    if (chat && shown !== null) chat.scrollTop = chat.scrollHeight;
  }, [shown, typing]);

  return (
    <ol
      ref={chatRef}
      className={s.chat}
      aria-label="Conversación de ejemplo por WhatsApp"
      aria-busy={busy || undefined}
    >
      {messages.map((m, i) => (
        <li
          key={i}
          hidden={shown !== null && i >= shown}
          className={[
            s.msg,
            m.from === "qualent" ? s.in : s.out,
            m.kind === "file" ? s.file : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {m.kind === "file" ? (
            <>
              <FileIcon icon={m.icon} />
              <span>{m.text}</span>
            </>
          ) : (
            m.text
          )}
        </li>
      ))}
      {typing && (
        <li className={`${s.msg} ${s.in} ${s.typing}`} aria-hidden="true">
          <i />
          <i />
          <i />
        </li>
      )}
    </ol>
  );
}
