import { ImageResponse } from "next/og";
import { Brand, ogOptions, OG_COLORS as C, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Buildshelf: a shelf for everything you build with AI";

const BOOKS: [string, string, number][] = [["moodring", "#ffbf24", 300], ["tabnap", "#f4f4f0", 360], ["gitgrass", "#ffbf24", 330], ["envy", "#9a9a94", 280]];

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.board, padding: 64, gap: 48, color: "#fff", fontFamily: "Geist" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <Brand dark />
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2, marginTop: 56 }}>Your builds. One shelf.</div>
          <div style={{ display: "flex", fontSize: 28, color: C.boardText, marginTop: 24, lineHeight: 1.3 }}>Showcase what you build with AI, finished or not.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: 400 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, paddingLeft: 20 }}>
            {BOOKS.map(([name, color, h], i) => (
              <div key={name} style={{ display: "flex", width: 72, height: h, background: color, borderRadius: 10, alignItems: "flex-end", justifyContent: "center", paddingBottom: 18, ...(i === 3 ? { transform: "rotate(10deg)" } : {}) }}>
                <div style={{ display: "flex", color: "#0b0b0c", fontSize: 22, fontWeight: 700, fontFamily: "Geist Mono", transform: "rotate(-90deg)", width: h - 40, justifyContent: "flex-start", whiteSpace: "nowrap", marginBottom: (h - 40) / 2 - 18 }}>{name}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", height: 16, background: "#3a3a40", borderRadius: 8 }} />
        </div>
      </div>
    ),
    await ogOptions(),
  );
}
