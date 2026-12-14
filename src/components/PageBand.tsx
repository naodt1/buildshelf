/** Full-bleed pegboard band that sits flush under the header. */
export function PageBand({ children, className = "", inner = "" }: { children: React.ReactNode; className?: string; inner?: string }) {
  return (
    <section className={`pegboard relative left-1/2 -mt-6 mb-8 w-screen -translate-x-1/2 sm:-mt-8 ${className}`}>
      <div className={`mx-auto max-w-[1180px] px-4 pt-8 pb-8 sm:px-6 sm:pt-10 ${inner}`}>{children}</div>
    </section>
  );
}
