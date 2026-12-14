import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { isOurImageUrl } from "./upload";

export const OG_SIZE = { width: 1200, height: 630 };

type Font = { name: string; data: Buffer; weight: 400 | 700; style: "normal" };
let fonts: Promise<Font[]> | null = null;

/** Geist (OFL) — the default OG font has no bold weight. */
export function ogFonts() {
  const dir = path.join(process.cwd(), "assets", "fonts");
  fonts ??= Promise.all([
    readFile(path.join(dir, "Geist-Regular.ttf")).then((data): Font => ({ name: "Geist", data, weight: 400, style: "normal" })),
    readFile(path.join(dir, "Geist-Bold.ttf")).then((data): Font => ({ name: "Geist", data, weight: 700, style: "normal" })),
    readFile(path.join(dir, "GeistMono-Bold.ttf")).then((data): Font => ({ name: "Geist Mono", data, weight: 700, style: "normal" })),
  ]);
  return fonts;
}

/** Options for every ImageResponse: size plus fonts. */
export async function ogOptions() {
  return { ...OG_SIZE, fonts: await ogFonts() };
}

const C = { ink: "#0b0b0c", bg: "#f6f6f3", border: "#e4e4df", fill: "#efefeb", muted: "#64645f", faint: "#b3b3ac", green: "#ffbf24", tint: "#ffedb9", greenText: "#593b00", board: "#0b0b0c", boardText: "#d6d6d0" };
export { C as OG_COLORS };

/** Satori renders PNG, JPEG and GIF. Returns a data URL, or null for anything else. */
export async function ogImage(url: string | null): Promise<string | null> {
  if (!url || !isOurImageUrl(url)) return null;
  try {
    let buf: Buffer;
    if (url.startsWith("/uploads/")) {
      buf = await readFile(path.join(process.cwd(), "public", url));
    } else {
      const res = await fetch(url);
      if (!res.ok) return null;
      buf = Buffer.from(await res.arrayBuffer());
    }
    const type =
      buf[0] === 0x89 && buf[1] === 0x50 ? "image/png" : buf[0] === 0xff && buf[1] === 0xd8 ? "image/jpeg" : buf.subarray(0, 3).toString() === "GIF" ? "image/gif" : null;
    return type ? `data:${type};base64,${buf.toString("base64")}` : null;
  } catch {
    return null;
  }
}

export function Mark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <g fill={C.green}>
        <rect x="2" y="6" width="6" height="19" rx="1.3" />
        <rect x="10" y="2" width="6" height="23" rx="1.3" />
        <rect x="18" y="5" width="6" height="20" rx="1.3" transform="rotate(-15 18 5)" />
        <rect x="1" y="27" width="30" height="3" rx="1.5" />
      </g>
    </svg>
  );
}

export function Brand({ size = 30, dark }: { size?: number; dark?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <Mark size={size + 14} />
      <div style={{ fontSize: size, fontWeight: 700, color: dark ? "#fff" : C.ink }}>buildshelf</div>
    </div>
  );
}

/** A project image, or its initial on a fill when there's no usable image. */
export function Thumb({ src, name, width, height, radius = 16, fontSize = 64 }: { src: string | null; name: string; width: number; height: number; radius?: number; fontSize?: number }) {
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={width} height={height} style={{ width, height, borderRadius: radius, objectFit: "cover" }} />;
  return (
    <div style={{ width, height, borderRadius: radius, background: C.fill, display: "flex", alignItems: "center", justifyContent: "center", fontSize, fontWeight: 700, color: C.faint }}>
      {(name[0] || "?").toUpperCase()}
    </div>
  );
}

export const clamp = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
