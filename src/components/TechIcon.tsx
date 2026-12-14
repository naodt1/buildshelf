// Local SVG symbols from Simple Icons. Keys normalize display names such as Next.js and Next.js 16.
const brands: Record<string, string> = {
  claude: "claude", claudecode: "claudecode", claudeapi: "claude", claudeartifact: "claude",
  anthropic: "anthropic", cursor: "cursor", chatgpt: "openai", openai: "openai",
  githubcopilot: "githubcopilot", copilot: "githubcopilot", gemini: "googlegemini", v0: "v0", replit: "replit",
  nextjs: "nextdotjs", next: "nextdotjs", prisma: "prisma", mcp: "modelcontextprotocol",
  react: "react", reactnative: "react", python: "python", fastapi: "fastapi", nodejs: "nodedotjs",
  javascript: "javascript", typescript: "typescript", supabase: "supabase", postgres: "postgresql",
  postgresql: "postgresql", swift: "swift", swiftui: "swift", go: "go", golang: "go",
  github: "github", githubapi: "github", slack: "slack", slackapi: "slack", chromeextension: "googlechrome",
  docker: "docker", css: "css", html: "html5", html5: "html5", tailwind: "tailwindcss", tailwindcss: "tailwindcss",
  mongodb: "mongodb", vercel: "vercel", angular: "angular", vite: "vite", rust: "rust", vue: "vuedotjs",
  vuejs: "vuedotjs", svelte: "svelte", php: "php", django: "django", astro: "astro", bun: "bun", redis: "redis",
  stripe: "stripe", sqlite: "sqlite", express: "express", expressjs: "express", flutter: "flutter", nuxt: "nuxt",
  ruby: "ruby", drizzle: "drizzle", laravel: "laravel", figma: "figma", firebase: "firebase", cloudflare: "cloudflare",
  kotlin: "kotlin", dart: "dart", linux: "linux", net: "dotnet", "c++": "cplusplus", svg: "svg",
};

const colors: Record<string, string> = {
  claude: "#de8565", claudecode: "#de8565", googlegemini: "#75a8ff", python: "#71b5e8", fastapi: "#32caba",
  javascript: "#f7df1e", typescript: "#579eff", nodedotjs: "#89c869", react: "#61dafb", go: "#2ad3ed",
  postgresql: "#7fb4df", supabase: "#3ecf8e", swift: "#ff7853", docker: "#399dff",
  tailwindcss: "#38bdf8", mongodb: "#57bf67", vuedotjs: "#42b883", svelte: "#ff683d", stripe: "#958aff",
};

export function brandFor(name: string) {
  const key = name.toLowerCase().replace(/\s+v?\d+(\.\d+)*$/, "").replace(/[^a-z0-9+]/g, "");
  return Object.hasOwn(brands, key) ? brands[key] : undefined;
}

export function TechIcon({ name, size = 21, monochrome = false }: { name: string; size?: number; monochrome?: boolean }) {
  const brand = brandFor(name);
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="currentColor"
      style={{ color: brand && !monochrome ? colors[brand] : undefined }} className="shrink-0">
      {brand ? <use href={`/tech.svg#${brand}`} /> : name.toLowerCase() === "codex" ? (
        <path d="M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm1 5 3 3-3 3m6 0h4"
          fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="m6.5 6-5 6 5 6m11-12 5 6-5 6M14 3l-4 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}
