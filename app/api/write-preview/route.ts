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

/**
 * Auto-migrate Tailwind v3 directives to v4.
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

  let hasV3 = false;
  for (const re of v3Directives) {
    if (re.test(fixed)) {
      fixed = fixed.replace(re, "");
      hasV3 = true;
    }
  }

  if (hasV3) {
    console.log(`[AUTO-FIX] Migrating ${filename} to Tailwind v4 syntax.`);
    fixed = `@import "tailwindcss";\n\n` + fixed.trim();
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

    // Clear previous project files to ensure isolation
    await clearPreviewDirectory();

    // Ensure layout exists (ONLY if missing)
    const layoutPath = path.join(PREVIEW_ROOT, "app/layout.tsx");
    try {
      await fs.access(layoutPath);
    } catch {
      await fs.mkdir(path.dirname(layoutPath), { recursive: true });
      await fs.writeFile(
        layoutPath,
        `
import "./globals.css";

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

      // Auto-migrate Tailwind v3 to v4
      content = fixTailwindDirectives(content, normalized);

      const fullPath = path.join(PREVIEW_ROOT, normalized);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, content, "utf-8");
      console.log(`[WRITE-PREVIEW] Wrote ${normalized} (${content.length} chars)`);

      written.push(normalized);
    }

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
        `@import "tailwindcss";

@theme {
  --color-background: hsl(var(--background));
  --color-foreground: hsl(var(--foreground));
  --color-card: hsl(var(--card));
  --color-card-foreground: hsl(var(--card-foreground));
  --color-popover: hsl(var(--popover));
  --color-popover-foreground: hsl(var(--popover-foreground));
  --color-primary: hsl(var(--primary));
  --color-primary-foreground: hsl(var(--primary-foreground));
  --color-secondary: hsl(var(--secondary));
  --color-secondary-foreground: hsl(var(--secondary-foreground));
  --color-muted: hsl(var(--muted));
  --color-muted-foreground: hsl(var(--muted-foreground));
  --color-accent: hsl(var(--accent));
  --color-accent-foreground: hsl(var(--accent-foreground));
  --color-destructive: hsl(var(--destructive));
  --color-destructive-foreground: hsl(var(--destructive-foreground));
  --color-border: hsl(var(--border));
  --color-input: hsl(var(--input));
  --color-ring: hsl(var(--ring));
  --radius: 0.75rem;
}

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 84% 4.9%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 84% 4.9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
  }
  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 84% 4.9%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 94.1%;
  }
}

@layer base {
  * { border-color: var(--color-border); }
  body { background-color: var(--color-background); color: var(--color-foreground); }
}
`.trim(),
        "utf-8"
      );
      written.push("app/globals.css (fallback)");
    }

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