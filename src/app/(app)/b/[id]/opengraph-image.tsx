import { ImageResponse } from "next/og";
import { getBuild } from "@/lib/build-queries";
import { statusLabel } from "@/lib/builds";
import { Brand, clamp, ogImage, ogOptions, OG_COLORS as C, OG_SIZE, Thumb } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A build on Buildshelf";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  // Never reveal a private build in a preview image.
  const b = await getBuild((await params).id, null);
  const shot = b ? await ogImage(b.shots[0]?.url ?? null) : null;
  const title = b?.title ?? "Buildshelf";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.bg, color: C.ink, fontFamily: "Geist" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 520, padding: "56px 0 56px 56px" }}>
          <Brand size={24} />
          <div style={{ display: "flex", fontSize: title.length > 24 ? 52 : 64, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5, marginTop: 48 }}>{clamp(title, 48)}</div>
          {b?.tagline && <div style={{ display: "flex", fontSize: 26, color: C.muted, marginTop: 18, lineHeight: 1.3 }}>{clamp(b.tagline, 90)}</div>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
            {b && (
              <div style={{ display: "flex", fontSize: 20, fontWeight: 700, padding: "6px 14px", borderRadius: 999, background: b.status === "shipped" ? C.ink : C.tint, color: b.status === "shipped" ? "#fff" : C.greenText }}>
                {statusLabel(b.status)}
              </div>
            )}
            {(b?.madeWith ?? []).slice(0, 2).map((t) => (
              <div key={t} style={{ display: "flex", fontSize: 20, fontWeight: 700, padding: "6px 14px", borderRadius: 999, border: `2px solid ${C.border}`, color: C.muted }}>{t}</div>
            ))}
          </div>
          {b && <div style={{ display: "flex", fontSize: 22, color: C.muted, marginTop: 18 }}>{b.partner ? `@${b.user.handle} & @${b.partner.handle}` : `@${b.user.handle}`}</div>}
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", paddingLeft: 48 }}>
          <div style={{ display: "flex", width: 632, height: 470, background: "#fff", border: `2px solid ${C.border}`, borderRight: "none", borderRadius: "20px 0 0 20px", overflow: "hidden", flexDirection: "column" }}>
            <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderBottom: `2px solid ${C.border}` }}>
              {[0, 1, 2].map((i) => <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: C.border }} />)}
            </div>
            <Thumb src={shot} name={title} width={630} height={428} radius={0} fontSize={160} />
          </div>
        </div>
      </div>
    ),
    await ogOptions(),
  );
}
