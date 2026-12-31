"use client";
import Markdown from "react-markdown";
import raw from "rehype-raw";
import sanitize from "rehype-sanitize";
import gfm from "remark-gfm";
import { useRef, useState } from "react";
import { Copy } from "./share";

function Picture({ src, alt }: { src?: string; alt?: string }) {
  const [broken, set] = useState(false);
  if (!src || broken)
    return <small>{alt || "README image"} (image unavailable)</small>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt || "README illustration"}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => set(true)}
    />
  );
}
function Code({ children }: { children?: React.ReactNode }) {
  const ref = useRef<HTMLPreElement>(null);
  return (
    <div>
      <Copy label="Copy" text={() => ref.current?.textContent || ""} />
      <pre ref={ref}>{children}</pre>
    </div>
  );
}
export function ReadmeBody({
  id,
  text,
  branch,
  path,
}: {
  id: string;
  text: string;
  branch?: string;
  path?: string;
}) {
  function resolve(value: string, key: string) {
    if (!value) return "";
    if (value.startsWith("#")) return "#user-content-" + value.slice(1);
    const img = key === "src";
    const root =
      (img ? "https://raw.githubusercontent.com/" : "https://github.com/") +
      id +
      (img ? "/" : "/blob/") +
      encodeURIComponent(branch || "HEAD") +
      "/";
    try {
      const url = new URL(
        value.startsWith("/") && !value.startsWith("//")
          ? value.slice(1)
          : value,
        value.startsWith("/") ? root : root + (path || "README.md"),
      );
      return url.protocol === "https:" ||
        (!img && ["http:", "mailto:"].includes(url.protocol))
        ? url.href
        : "";
    } catch {
      return "";
    }
  }
  return (
    <div className="panel markdown">
      <Markdown
        remarkPlugins={[gfm]}
        rehypePlugins={[raw, sanitize]}
        urlTransform={resolve}
        components={{
          h1: ({ children }) => <h2>{children}</h2>,
          pre: ({ children }) => <Code>{children}</Code>,
          img: ({ src, alt }) => (
            <Picture src={typeof src === "string" ? src : ""} alt={alt} />
          ),
          a: ({ href, children }) =>
            href ? (
              <a
                href={href}
                target={href.startsWith("#") ? undefined : "_blank"}
                rel="noopener noreferrer"
              >
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}
