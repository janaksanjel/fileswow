"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

type Theme = "dark" | "light";
export type ThemeMode = "light" | "dark" | "system";
type Origin = { x: number; y: number };

interface ThemeContextValue {
  theme: Theme;
  mode: ThemeMode;
  toggle: (origin?: Origin) => void;
  set: (t: Theme, origin?: Origin) => void;
  setMode: (m: ThemeMode, origin?: Origin) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  mode: "light",
  toggle: () => {},
  set: () => {},
  setMode: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

/* Minimal View Transitions API typing (DOM lib may not ship it). */
interface ViewTransitionLike {
  ready: Promise<void>;
}
type DocumentWithViewTransition = Document & {
  startViewTransition?: (
    update: () => void | Promise<void>
  ) => ViewTransitionLike;
};

/* How long the fallback color fade runs (keep in sync with the
   `html.theme-fade` transition durations in globals.css). */
const THEME_FADE_MS = 350;
/* Duration of the circular reveal, in ms. */
const REVEAL_DURATION_MS = 550;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mode, setModeState] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);
  const themeRef = useRef<Theme>("light");

  // Read stored preference or system preference on mount
  useEffect(() => {
    queueMicrotask(() => {
      const storedMode = localStorage.getItem("theme-mode") as ThemeMode | null;
      const storedTheme = localStorage.getItem("theme") as Theme | null;
      if (storedMode === "system") {
        setModeState("system");
        const sysDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
        setTheme(sysDark ? "dark" : "light");
      } else if (storedTheme === "dark" || storedTheme === "light") {
        setModeState(storedTheme);
        setTheme(storedTheme);
      } else {
        setModeState("light");
        setTheme("light");
      }
      setMounted(true);
    });
  }, []);

  // Listen to OS color scheme changes when in "system" mode
  useEffect(() => {
    if (!mounted || mode !== "system") return;
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => {
      const resolved: Theme = e.matches ? "dark" : "light";
      setTheme(resolved);
      themeRef.current = resolved;
      document.documentElement.setAttribute("data-theme", resolved);
      localStorage.setItem("theme", resolved);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mounted, mode]);

  // Apply theme to DOM
  useEffect(() => {
    if (!mounted) return;
    themeRef.current = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    localStorage.setItem("theme-mode", mode);
  }, [theme, mode, mounted]);

  /** Synchronously swap the theme (state + DOM + storage). */
  const applyTheme = useCallback((next: Theme) => {
    flushSync(() => setTheme(next));
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  }, []);

  /** Animated theme change: circular reveal from the click point,
      falling back to a short color fade where unsupported. */
  const changeTheme = useCallback(
    (next: Theme, origin?: Origin) => {
      if (typeof window === "undefined") return;

      const reducedMotion =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ??
        false;
      const doc = document as DocumentWithViewTransition;

      if (reducedMotion) {
        applyTheme(next);
        return;
      }

      // Fallback: brief cross-fade of theme colors.
      if (typeof doc.startViewTransition !== "function") {
        const root = document.documentElement;
        root.classList.add("theme-fade");
        applyTheme(next);
        window.setTimeout(
          () => root.classList.remove("theme-fade"),
          THEME_FADE_MS + 50
        );
        return;
      }

      // Reveal the new theme with a circle expanding from the click.
      const transition = doc.startViewTransition(() => applyTheme(next));
      transition.ready
        .then(() => {
          const x = origin?.x ?? window.innerWidth / 2;
          const y = origin?.y ?? window.innerHeight / 3;
          const radius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
          );
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: REVEAL_DURATION_MS,
              easing: "cubic-bezier(0.33, 0, 0.2, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          // Transition skipped (e.g. rapid re-toggle) — nothing to do.
        });
    },
    [applyTheme]
  );

  const toggle = useCallback(
    (origin?: Origin) => {
      const next: Theme = themeRef.current === "dark" ? "light" : "dark";
      setModeState(next);
      localStorage.setItem("theme-mode", next);
      changeTheme(next, origin);
    },
    [changeTheme]
  );

  const set = useCallback(
    (t: Theme, origin?: Origin) => {
      setModeState(t);
      localStorage.setItem("theme-mode", t);
      changeTheme(t, origin);
    },
    [changeTheme]
  );

  const setMode = useCallback(
    (m: ThemeMode, origin?: Origin) => {
      setModeState(m);
      localStorage.setItem("theme-mode", m);
      const resolved: Theme =
        m === "system"
          ? window.matchMedia?.("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : m;
      changeTheme(resolved, origin);
    },
    [changeTheme]
  );

  // Prevent flash: render nothing until mounted
  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ theme, mode, toggle, set, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}
