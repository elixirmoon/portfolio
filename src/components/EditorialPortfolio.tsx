"use client";

import React, { useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { ArrowUpRight, Check, Copy, Mail, Moon, Sun } from "lucide-react";
import { PORTFOLIO } from "@/data/portfolio";

export default function EditorialPortfolio() {
  const [dark, setDark] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleTheme = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextDark = !dark;
    const applyTheme = () => {
      if (nextDark) {
        document.documentElement.setAttribute("data-theme", "dark");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
      setDark(nextDark);
    };

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof document.startViewTransition !== "function" || prefersReduced) {
      applyTheme();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const rootEl = document.documentElement;
    rootEl.dataset.themeTransition = nextDark ? "out" : "in";

    const transition = document.startViewTransition(() => {
      flushSync(applyTheme);
    });

    await transition.ready;

    const anim = rootEl.animate(
      {
        clipPath: nextDark
          ? [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ]
          : [
              `circle(${maxRadius}px at ${x}px ${y}px)`,
              `circle(0px at ${x}px ${y}px)`,
            ],
      },
      {
        duration: 520,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        pseudoElement: nextDark
          ? "::view-transition-new(root)"
          : "::view-transition-old(root)",
        fill: "forwards",
      }
    );

    try {
      await Promise.all([anim.finished, transition.finished]);
    } finally {
      delete rootEl.dataset.themeTransition;
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  return (
    <main className="mx-auto max-w-[740px] px-6 py-12 sm:py-20 text-[15px] leading-[1.7]">
      {/* README Title */}
      <header className="flex items-center justify-between gap-4 border-b border-[var(--rule)] pb-5">
        <div className="flex items-center gap-4">
          <Image
            src="https://github.com/elixirmoon.png"
            alt={PORTFOLIO.name}
            width={48}
            height={48}
            unoptimized
            className="h-12 w-12 rounded-full object-cover border border-[var(--rule)]"
          />
          <div>
            <h1 className="text-[26px] font-bold tracking-tight leading-tight text-[var(--ink)]">
              {PORTFOLIO.name}
            </h1>
            <p className="mt-0.5 text-sm text-[var(--ink-muted)]">
              {PORTFOLIO.role} · <code className="text-[13px]">@{PORTFOLIO.handle}</code>
            </p>
          </div>
        </div>

        <button
          onClick={toggleTheme}
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          title={dark ? "Switch to light theme" : "Switch to dark theme"}
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink-muted)] transition-transform duration-150 hover:border-[var(--accent)] hover:text-[var(--ink)] active:scale-90 cursor-pointer"
        >
          <span
            style={{ viewTransitionName: "theme-icon" }}
            className="flex items-center justify-center"
          >
            {dark ? (
              <Sun className="h-4 w-4 text-[var(--accent)]" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--accent)]" />
            )}
          </span>
        </button>
      </header>

      {/* Intro */}
      <p className="mt-6 text-[var(--ink-muted)]">{PORTFOLIO.bio}</p>

      {/* Skills */}
      <section className="mt-10">
        <h2 className="border-b border-[var(--rule)] pb-2 text-lg font-semibold tracking-tight text-[var(--ink)]">
          Skills
        </h2>
        <ul className="mt-4 list-disc pl-5 space-y-2.5 text-[14.5px] text-[var(--ink-muted)] marker:text-[var(--accent)]">
          {PORTFOLIO.skills.map((skill) => (
            <li key={skill.id} className="pl-1">
              <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[13px] font-semibold text-[var(--ink)]">
                {skill.name}
              </code>{" "}
              <span className="text-[var(--ink-subtle)]">—</span> {skill.note}
            </li>
          ))}
        </ul>
      </section>

      {/* Projects */}
      <section className="mt-10">
        <h2 className="border-b border-[var(--rule)] pb-2 text-lg font-semibold tracking-tight text-[var(--ink)]">
          Projects
        </h2>
        <ul className="mt-4 list-disc pl-5 space-y-4 text-[14.5px] text-[var(--ink-muted)] marker:text-[var(--accent)]">
          {PORTFOLIO.projects.map((project) => (
            <li key={project.title} className="pl-1">
              <div>
                {project.href ? (
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {project.title}
                  </a>
                ) : (
                  <span className="font-semibold text-[var(--ink)]">{project.title}</span>
                )}{" "}
                <span className="text-xs text-[var(--ink-subtle)]">({project.tag})</span>
              </div>
              <p className="mt-1 text-[var(--ink-muted)]">{project.summary}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <code
                    key={tech}
                    className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[11.5px] text-[var(--ink-subtle)]"
                  >
                    {tech}
                  </code>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Contact */}
      <section className="mt-12">
        <div className="flex items-baseline justify-between border-b border-[var(--rule)] pb-2">
          <h2 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
            Contact
          </h2>
          <span className="text-xs text-[var(--ink-subtle)]">say hello</span>
        </div>

        {/* Direct Email Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--rule)] bg-[var(--surface)]/70 px-4 py-3">
          <a
            href={`mailto:${PORTFOLIO.email}`}
            className="inline-flex items-center gap-2.5 text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)]"
          >
            <Mail className="h-4 w-4 text-[var(--accent)]" />
            <span>{PORTFOLIO.email}</span>
          </a>

          <button
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--rule)] bg-[var(--bg)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Social Links Grid */}
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <a
            href={PORTFOLIO.github}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col justify-between rounded-lg border border-[var(--rule)] bg-[var(--surface)]/45 p-3 hover:border-[var(--accent)] hover:bg-[var(--surface)]"
          >
            <div className="flex items-center justify-between text-[var(--ink-muted)] group-hover:text-[var(--accent)]">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </div>
            <div className="mt-3">
              <div className="text-xs font-semibold text-[var(--ink)]">GitHub</div>
              <div className="truncate text-[11px] text-[var(--ink-subtle)]">@{PORTFOLIO.handle}</div>
            </div>
          </a>

          <a
            href={PORTFOLIO.linkedin}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col justify-between rounded-lg border border-[var(--rule)] bg-[var(--surface)]/45 p-3 hover:border-[var(--accent)] hover:bg-[var(--surface)]"
          >
            <div className="flex items-center justify-between text-[var(--ink-muted)] group-hover:text-[var(--accent)]">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
              </svg>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </div>
            <div className="mt-3">
              <div className="text-xs font-semibold text-[var(--ink)]">LinkedIn</div>
              <div className="truncate text-[11px] text-[var(--ink-subtle)]">{PORTFOLIO.linkedinHandle}</div>
            </div>
          </a>

          <a
            href={PORTFOLIO.instagram}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col justify-between rounded-lg border border-[var(--rule)] bg-[var(--surface)]/45 p-3 hover:border-[var(--accent)] hover:bg-[var(--surface)]"
          >
            <div className="flex items-center justify-between text-[var(--ink-muted)] group-hover:text-[var(--accent)]">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </div>
            <div className="mt-3">
              <div className="text-xs font-semibold text-[var(--ink)]">Instagram</div>
              <div className="truncate text-[11px] text-[var(--ink-subtle)]">@{PORTFOLIO.instagramHandle}</div>
            </div>
          </a>

          <a
            href={PORTFOLIO.discord}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col justify-between rounded-lg border border-[var(--rule)] bg-[var(--surface)]/45 p-3 hover:border-[var(--accent)] hover:bg-[var(--surface)]"
          >
            <div className="flex items-center justify-between text-[var(--ink-muted)] group-hover:text-[var(--accent)]">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
              </svg>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </div>
            <div className="mt-3">
              <div className="text-xs font-semibold text-[var(--ink)]">Discord</div>
              <div className="truncate text-[11px] text-[var(--ink-subtle)]">{PORTFOLIO.discordHandle}</div>
            </div>
          </a>
        </div>
      </section>

      <footer className="mt-14 border-t border-[var(--rule)] pt-6 text-xs text-[var(--ink-subtle)] flex items-center justify-between">
        <span>© {new Date().getFullYear()} {PORTFOLIO.name}</span>
        <span>moon.is-a.dev</span>
      </footer>
    </main>
  );
}
