"use client";
import {
  useState,
  useContext,
  createContext,
  useEffect,
  useCallback,
  useRef,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  TrendingUp,
  GitCompare,
  Bookmark,
  Sun,
  Moon,
  Menu,
  Github,
} from "lucide-react";
import { validId } from "./filters";
const initial = {
  compare: [] as string[],
  saved: [] as string[],
  recent: [] as string[],
  history: [] as string[],
  theme: [] as string[],
};
type Key = keyof typeof initial;
const Context = createContext({
  ...initial,
  ready: false,
  notice: (s: string) => {
    void s;
  },
  change: (key: Key, id?: string) => {
    void key;
    void id;
  },
});
export const useLibrary = () => useContext(Context);
const limits = { compare: 4, saved: 200, recent: 8, history: 10, theme: 1 };
const nav = [
  ["/", "Discover", Compass],
  ["/trending", "Trending", TrendingUp],
  ["/compare", "Compare", GitCompare],
  ["/saved", "Saved", Bookmark],
] as const;
export function Shell({ children }: { children: React.ReactNode }) {
  const [menu, open] = useState(false);
  const [data, set] = useState(initial);
  const [ready, start] = useState(false);
  const [toast, show] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const notice = useCallback((s: string) => {
    show(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => show(""), 3500);
  }, []);
  useEffect(() => {
    const next = { ...initial };
    for (const key of Object.keys(initial) as Key[]) {
      try {
        const list = JSON.parse(localStorage.getItem("scout:" + key) || "[]");
        if (Array.isArray(list))
          next[key] = [
            ...new Set(
              list.filter(
                (v) =>
                  typeof v === "string" &&
                  (key === "theme"
                    ? v === "light"
                    : key === "history"
                      ? v.length <= 500
                      : validId(v)),
              ),
            ),
          ].slice(0, limits[key]);
      } catch {
        queueMicrotask(() =>
          notice(
            "Browser storage unavailable or damaged. Changes may only last this visit.",
          ),
        );
      }
    }
    queueMicrotask(() => {
      set(next);
      start(true);
    });
  }, [notice]);
  const change = useCallback(
    (key: Key, id?: string) => {
      const list = data[key];
      const toggle = ["compare", "saved", "theme"].includes(key);
      const removing = id && toggle && list.includes(id);
      if (id && toggle && !removing && list.length >= limits[key])
        return notice("Remove an item first. Limit of " + limits[key] + ".");
      const rest = list.filter((v) => v !== id);
      const next = !id
        ? []
        : removing
          ? rest
          : [id, ...rest].slice(0, limits[key]);
      if (key === "compare" || key === "saved")
        notice(
          !id
            ? "List cleared"
            : removing
              ? "Repository removed"
              : key === "saved"
                ? "Saved in this browser"
                : "Added to comparison",
        );
      set((prev) => ({ ...prev, [key]: next }));
      try {
        localStorage.setItem("scout:" + key, JSON.stringify(next));
      } catch {
        notice("Storage unavailable. Changes last this visit only.");
      }
    },
    [data, notice],
  );
  const light = !!data.theme.length;
  return (
    <Context.Provider value={{ ...data, change, ready, notice }}>
      <div className={light ? "site light" : "site"}>
        <header>
          <div className="wrap bar">
            <Link href="/" className="brand">
              <span className="mark">
                <Compass aria-hidden="true" size={24} />
              </span>
              OpenScout <em>AI</em>
            </Link>
            <Suspense fallback={null}>
              <Navigation menu={menu} open={open} />
            </Suspense>
            <div className="row">
              <Feedback />
              <button
                className="bare"
                aria-label="Toggle color theme"
                onClick={() => change("theme", "light")}
              >
                {light ? (
                  <Moon aria-hidden="true" />
                ) : (
                  <Sun aria-hidden="true" />
                )}
              </button>
              <a
                className="btn source"
                href="https://github.com/neerajmauryaskills-spec/openscout-ai"
              >
                <Github aria-hidden="true" /> GitHub
              </a>
              <button
                className="mobile"
                aria-label="Navigation"
                aria-expanded={menu}
                onClick={() => open(!menu)}
              >
                <Menu aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <Suspense fallback={null}>
          <SiteAnalytics />
        </Suspense>
        <footer className="wrap between">
          <Link href="/">OpenScout AI</Link>
          <div className="row footer-links">
            <Link href="/search">Search</Link>
            <Link href="/features">Features</Link>
            <Link href="/methodology">Ranking methodology</Link>
            <Link href="/about">About</Link>
            <Link href="/privacy">Privacy</Link>
          </div>
          <a href="mailto:neerajmaurya20052005@gmail.com">
            Created by Neeraj Maurya
          </a>
        </footer>
        <div role="status">
          {toast && <span className="toast">{toast}</span>}
        </div>
      </div>
    </Context.Provider>
  );
}
import { Suspense } from "react";
import { Feedback } from "./feedback";
import { SiteAnalytics } from "./analytics";
function Navigation({
  menu,
  open,
}: {
  menu: boolean;
  open: (v: boolean) => void;
}) {
  const path = usePathname();
  const data = useLibrary();
  return (
    <nav className={menu ? "open" : ""}>
      {nav.map(([href, label, Icon]) => (
        <Link
          key={href}
          onClick={() => open(false)}
          aria-current={
            path === href || (href === "/" && path === "/search")
              ? "page"
              : undefined
          }
          href={href}
        >
          <Icon aria-hidden="true" />
          {label}
          {href === "/compare" && data.compare.length > 0 && (
            <b>{data.compare.length}</b>
          )}
        </Link>
      ))}
    </nav>
  );
}
