export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="display text-[clamp(34px,4vw,48px)]">{title}</h1>
      {children && <p className="mt-3 max-w-[60ch] text-muted-2">{children}</p>}
    </header>
  );
}
