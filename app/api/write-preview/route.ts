// app/api/write-preview/route.ts
import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { spawn, ChildProcess } from "child_process";
import net from "net";

const PREVIEW_ROOT = path.join(process.cwd(), "ai-preview");
const PORT = 3001;

let devServer: ChildProcess | null = null;
let isStarting = false;

/* -------------------- Utils -------------------- */

function cleanContent(raw: unknown): string {
  if (typeof raw !== "string") return "";

  let c = raw.trim();

  c = c
    .replace(/^```[\s\S]*?\n/, "")
    .replace(/```$/, "")
    .replace(/^json\s*/i, "")
    .trim();

  // REMOVED: c = c.replace(/^["']/, "").replace(/["']$/, "");
  // This was stripping the opening quote of "use client"; if it was the first line.

  for (let i = 0; i < 3; i++) {
    try {
      const p = JSON.parse(c);
      if (typeof p === "string") return p.trim();
      if (p?.content) return String(p.content).trim();
    } catch {
      break;
    }
  }

  return c.trim();
}


function normalizePath(file: string): string | null {
  if (
    file.includes("..") ||
    file.startsWith("/") ||
    file.startsWith("\\") ||
    file.startsWith("pages/")
  ) {
    return null;
  }

  if (file === "pages/_app.tsx") return "app/layout.tsx";
  if (file === "styles/globals.css") return "app/globals.css";

  return file;
}

async function isPortOpen(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once("error", () => resolve(true));
    s.once("listening", () => {
      s.close();
      resolve(false);
    });
    s.listen(port);
  });
}

/* -------------------- Dev Server -------------------- */

async function restartDevServer() {
  if (isStarting) return;
  isStarting = true;

  if (devServer && !devServer.killed) {
    console.log("🛑 Killing preview server...");
    devServer.kill("SIGTERM");
    devServer = null;
  }

  const inUse = await isPortOpen(PORT);
  if (inUse) {
    console.warn("⚠️ Port still busy, retrying in 500ms...");
    await new Promise(r => setTimeout(r, 500));
  }

  console.log("🚀 Starting preview server on http://localhost:3001");

  const isWindows = process.platform === "win32";

  devServer = spawn(
    isWindows ? "cmd" : "npx",
    isWindows
      ? ["/c", "npx", "next", "dev", "-p", String(PORT)]
      : ["next", "dev", "-p", String(PORT)],
    {
      cwd: PREVIEW_ROOT,
      stdio: "inherit",
      env: { ...process.env, NODE_ENV: "development" },
    }
  );

  devServer.on("exit", () => {
    devServer = null;
    isStarting = false;
  });

  devServer.on("error", (err) => {
    console.error("❌ Preview server failed:", err);
    devServer = null;
    isStarting = false;
  });

  isStarting = false;
}

/**
 * Auto-correct broken "use client" directives before writing to disk.
 */
function fixUseClientDirective(content: string): string {
  const lines = content.split("\n");
  if (lines.length === 0) return content;

  const firstLine = lines[0].trim();

  // Detect common broken patterns (e.g. use client"; or "use client without semicolon)
  const brokenPatterns = [
    /^use\s*client["']?;?$/i,
    /^["']?use\s*client"?;?$/i,
    /^["']use\s*client["']?$/i,
    /^["']use\s*client["'];?$/i,
  ];

  const isBroken = brokenPatterns.some(re => re.test(firstLine));

  if (isBroken) {
    console.log("[AUTO-FIX] Correcting broken 'use client' directive → \"use client\";");
    lines[0] = '"use client";';
    if (lines[1]?.trim() === "") {
      lines.splice(1, 1);
    }
  }

  return lines.join("\n");
}

<<<<<<< HEAD
/* -------------------- API -------------------- */

=======
/**
 * Auto-migrate Tailwind v3 directives to v4.
 */
/**
 * Ensure app/globals.css has the mandatory Tailwind v4 boilerplate
 */
const V4_BOILERPLATE = `
@theme {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --radius-lg: var(--radius);
  --radius-md: calc(var(--radius) - 2px);
  --radius-sm: calc(var(--radius) - 4px);
}

:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --radius: 0.5rem;
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
}
`.trim();

/**
 * Auto-migrate Tailwind v3 directives to v4 and ensure @theme is present.
 */
function fixTailwindDirectives(content: string, filename: string): string {
  if (!filename.endsWith(".css")) return content;

  let fixed = content;

  // Replace v3 directives
  const v3Directives = [
    /@tailwind\s+base;?/g,
    /@tailwind\s+components;?/g,
    /@tailwind\s+utilities;?/g
  ];

  let needsV4 = !fixed.includes("@import \"tailwindcss\"");
  for (const re of v3Directives) {
    if (re.test(fixed)) {
      fixed = fixed.replace(re, "");
      needsV4 = true;
    }
  }

  if (needsV4) {
    if (!fixed.includes("@import")) {
      fixed = `@import "tailwindcss";\n\n` + fixed.trim();
    }
  }

  // Ensure @theme exists if border-border or other variables are referenced
  if (fixed.includes("border-border") || fixed.includes("bg-background") || fixed.includes("text-foreground")) {
    if (!fixed.includes("@theme")) {
      console.log(`[AUTO-FIX] Injecting Tailwind v4 @theme boilerplate into ${filename}.`);
      fixed = fixed.replace("@import \"tailwindcss\";", `@import "tailwindcss";\n\n${V4_BOILERPLATE}`);
    }
  }

  return fixed;
}

/* -------------------- API -------------------- */

async function clearPreviewDirectory() {
  const whitelist = new Set([
    "node_modules", ".next", "package.json", "package-lock.json",
    "yarn.lock", "pnpm-lock.yaml", "bun.lockb",
    "tsconfig.json", "next.config.js", "next.config.mjs", "next.config.ts",
    "next-env.d.ts", ".env", ".env.local", ".gitignore", ".npmrc",
    "eslintrc.json", ".eslintrc.json", "components.json",
    "tailwind.config.ts", "tailwind.config.js", "postcss.config.js", "postcss.config.mjs",
    "README.md", "jsconfig.json", "public",
    "app/layout.tsx", "app/globals.css"
  ]);

  try {
    const files = await fs.readdir(PREVIEW_ROOT);
    for (const file of files) {
      if (!whitelist.has(file)) {
        await fs.rm(path.join(PREVIEW_ROOT, file), { recursive: true, force: true });
      }
    }
  } catch (error) {
    // Ignore error (e.g. dir not found)
  }
}

>>>>>>> rajni
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { frontendFiles } = body;

    if (!frontendFiles || typeof frontendFiles !== "object") {
      console.error("[WRITE-PREVIEW] Invalid body:", body);
      return NextResponse.json({ success: false, error: "Invalid body" }, { status: 400 });
    }

    const written: string[] = [];
    const files = Object.entries(frontendFiles);
    console.log(`[WRITE-PREVIEW] Received ${files.length} files to write.`);

<<<<<<< HEAD
=======
    // Clear previous project files to ensure isolation
    await clearPreviewDirectory();

>>>>>>> rajni
    // Ensure layout exists (ONLY if missing)
    const layoutPath = path.join(PREVIEW_ROOT, "app/layout.tsx");
    try {
      await fs.access(layoutPath);
    } catch {
      await fs.mkdir(path.dirname(layoutPath), { recursive: true });
      await fs.writeFile(
        layoutPath,
        `
<<<<<<< HEAD
=======
import "./globals.css";

>>>>>>> rajni
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`.trim(),
        "utf-8"
      );
      written.push("app/layout.tsx (fallback)");
    }

    for (const [file, raw] of files) {
      const normalized = normalizePath(file);
      if (!normalized) {
        console.warn(`[WRITE-PREVIEW] Skipping invalid path: ${file}`);
        continue;
      }

      let content = cleanContent(raw);
      if (!content) {
        console.warn(`[WRITE-PREVIEW] Content for ${file} resolved to empty after cleaning.`);
        // Write a minimal component instead of nothing to avoid Next.js errors
        content = `export default function Page() { return <div>Empty page generated for ${file}</div>; }`;
      }

      // Apply auto-fix for broken "use client" directives
      content = fixUseClientDirective(content);

<<<<<<< HEAD
=======
      // Auto-migrate Tailwind v3 to v4
      content = fixTailwindDirectives(content, normalized);

>>>>>>> rajni
      const fullPath = path.join(PREVIEW_ROOT, normalized);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, content, "utf-8");
      console.log(`[WRITE-PREVIEW] Wrote ${normalized} (${content.length} chars)`);

      written.push(normalized);
    }

<<<<<<< HEAD
=======
    // Check for package.json updates
    const newPackageJsonEntry = files.find(([f]) => f === "package.json");
    if (newPackageJsonEntry) {
      const [, newContent] = newPackageJsonEntry;
      const packageJsonPath = path.join(PREVIEW_ROOT, "package.json");
      let currentContent = "";
      try {
        currentContent = await fs.readFile(packageJsonPath, "utf-8");
      } catch {
        // File doesn't exist
      }

      if (String(currentContent).trim() !== String(newContent).trim()) {
        console.log("[WRITE-PREVIEW] package.json changed, running npm install...");
        try {
          const isWindows = process.platform === "win32";
          await new Promise((resolve, reject) => {
            const install = spawn(isWindows ? "cmd" : "npm", isWindows ? ["/c", "npm", "install"] : ["install"], {
              cwd: PREVIEW_ROOT,
              stdio: "inherit",
              env: process.env,
            });
            install.on("close", (code) => {
              if (code === 0) resolve(true);
              else reject(new Error(`npm install failed with code ${code}`));
            });
            install.on("error", reject);
          });
          console.log("[WRITE-PREVIEW] npm install completed.");
        } catch (e) {
          console.error("[WRITE-PREVIEW] npm install failed:", e);
        }
      } else {
        console.log("[WRITE-PREVIEW] package.json unchanged, skipping npm install.");
      }
    }

    // Ensure globals.css exists (fallback)
    const globalsPath = path.join(PREVIEW_ROOT, "app/globals.css");
    try {
      await fs.access(globalsPath);
    } catch {
      await fs.mkdir(path.dirname(globalsPath), { recursive: true });
      await fs.writeFile(
        globalsPath,
        `@import "tailwindcss";\n\n${V4_BOILERPLATE}\n\n@layer base {\n  * {\n    @apply border-border;\n  }\n  body {\n    @apply bg-background text-foreground;\n  }\n}`,
        "utf-8"
      );
      written.push("app/globals.css (fallback)");
    }

>>>>>>> rajni
    await restartDevServer();

    return NextResponse.json({
      success: true,
      writtenFiles: written,
    });
  } catch (err: any) {
    console.error("WRITE-PREVIEW ERROR:", err);
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}