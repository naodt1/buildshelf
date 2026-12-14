import { PageHeader } from "@/components/PageHeader";
import { ArrowUp } from "@/components/icons";

export const metadata = { title: "Brand kit", alternates: { canonical: "/brand" } };

export default function BrandPage() {
  return (
    <article className="mx-auto max-w-[820px] pt-4">
      <PageHeader title="Brand kit">Buildshelf uses Archivo, with an amber mark on near black.</PageHeader>
      {[
        ["logo", "Logo on dark"],
        ["logo-light", "Logo on light"],
        ["mark", "Shelf mark"],
      ].map(([file, label]) => (
        <section key={file} className="mb-7">
          <div className={`grid h-36 place-items-center rounded-xl ${file === "logo-light" ? "bg-foreground" : "bg-card"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/brand/buildshelf-${file}.svg`} alt={label} className="h-14 max-w-[82%]" />
          </div>
          <div className="mt-3 flex items-center gap-5 text-sm">
            <h2 className="mr-auto font-semibold">{label}</h2>
            {["svg", "png"].map(ext => (
              <a key={ext} download href={`/brand/buildshelf-${file}.${ext}`} aria-label={`Download ${label} as ${ext}`} className="inline-flex items-center gap-1 py-1 text-accent uppercase">
                <ArrowUp size={14} className="rotate-180" /> {ext}
              </a>
            ))}
          </div>
        </section>
      ))}
      <div className="flex flex-wrap gap-5 text-sm text-muted">
        {["#FFBF24", "#0B0B0C", "#FAF9F7"].map(color => <span className="flex items-center gap-2" key={color}><span className="size-6 rounded border border-outline" style={{ backgroundColor: color }} />{color}</span>)}
      </div>
    </article>
  );
}
