// app/api/agent/route.ts
import { NextRequest, NextResponse } from "next/server";
import { selectKBHybrid, injectKB } from '@/lib/kb';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface OllamaPayload {
  model: string;
  prompt: string;
  stream: boolean;
  format?: "json";
  options: {
    temperature: number;
    top_p: number;
    top_k: number;
    repeat_penalty?: number;
    num_ctx?: number;
    num_predict?: number;
  };
}

interface Plan {
  plan: string;
  files_to_generate: string[];
  message: string;
}

interface LLMResponse {
  content: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    cost: number;
  };
}

// ────────────────────────────────────────────────
// Model aliases – friendly names from frontend
// ────────────────────────────────────────────────
const MODEL_ALIASES: Record<string, string> = {
  "best": "claude-3-5-sonnet-20241022",
  "sonnet": "claude-3-5-sonnet-20241022",
  "claude-latest": "claude-3-5-sonnet-20241022",
  "cloud-sonett-4.5": "claude-3-5-sonnet-20241022", // your old alias
  "claude-3.5-sonnet": "claude-3-5-sonnet-20241022",
  "claude-opus": "claude-3-opus-20240229",
  "claude-haiku": "claude-3-haiku-20240307",
};

function resolveModel(requested: string): string {
  const key = requested.toLowerCase().trim();
  return MODEL_ALIASES[key] || requested;
}

// Helper to safely accumulate usage
function accumulateUsage(...usages: (LLMResponse['usage'] | undefined)[]): LLMResponse['usage'] {
  const zero = { inputTokens: 0, outputTokens: 0, totalTokens: 0, cost: 0 };
  return usages.reduce((acc, u) => {
    if (!u) return acc;
    return {
      inputTokens: acc.inputTokens + u.inputTokens,
      outputTokens: acc.outputTokens + u.outputTokens,
      totalTokens: acc.totalTokens + u.totalTokens,
      cost: acc.cost + u.cost,
    };
  }, zero);
}

async function callOllama(
  prompt: string,
  model = "qwen2.5-coder:7b-instruct-q5_K_M",
  temperature = 0.0,
  format: "json" | undefined = "json",
): Promise<LLMResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 600_000);

  const payload: OllamaPayload = {
    model,
    prompt,
    stream: true,
    format,
    options: {
      temperature,
      top_p: 0.92,
      top_k: 40,
      repeat_penalty: 1.15,
      num_ctx: 16384,
      num_predict: 4096,
    },
  };

  try {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`Ollama error ${res.status}`);
    if (!res.body) throw new Error("No response body");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = "";
    let buffer = "";
    let finalUsage = { inputTokens: 0, outputTokens: 0, totalTokens: 0, cost: 0 };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const parsed = JSON.parse(line);
          if (parsed.response) accumulated += parsed.response;
          if (parsed.done) {
            finalUsage.outputTokens = parsed.eval_count ?? finalUsage.outputTokens;
            finalUsage.inputTokens = parsed.prompt_eval_count ?? finalUsage.inputTokens;
            finalUsage.totalTokens = finalUsage.inputTokens + finalUsage.outputTokens;
          }
        } catch { }
      }
    }

    if (buffer.trim()) {
      try {
        const parsed = JSON.parse(buffer);
        if (parsed.response) accumulated += parsed.response;
        if (parsed.done) {
          finalUsage.outputTokens = parsed.eval_count ?? finalUsage.outputTokens;
          finalUsage.inputTokens = parsed.prompt_eval_count ?? finalUsage.inputTokens;
          finalUsage.totalTokens = finalUsage.inputTokens + finalUsage.outputTokens;
        }
      } catch { }
    }

    clearTimeout(timeoutId);
    return { content: accumulated.trim(), usage: finalUsage };
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") throw new Error("Ollama timeout");
    throw err;
  }
}

async function callAnthropic(
  system: string,
  user: string,
  requestedModel: string = "claude-3-5-sonnet-20241022", // ← best reliable high-quality model
  temperature = 0.0,
  max_tokens = 8000, // increased for full websites/apps
): Promise<LLMResponse> {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY missing");

  const modelChain = [
    resolveModel(requestedModel),                    // user requested
    "claude-3-5-sonnet-20241022",                    // strongest reliable 3.5 Sonnet
    "claude-3-opus-20240229",                        // very strong fallback
    "claude-3-haiku-20240307",                       // fast last resort
  ];

  let lastError: any;

  for (const model of modelChain) {
    try {
      // Clamp max_tokens for models with 4096 limit
      let effectiveMaxTokens = max_tokens;
      if (model.includes("haiku") || model.includes("opus")) {
        effectiveMaxTokens = Math.min(max_tokens, 4096);
      }

      const msg = await anthropic.messages.create({
        model,
        max_tokens: effectiveMaxTokens,
        temperature,
        system: system.trim(),
        messages: [{ role: "user", content: user.trim() }],
      });

      const block = msg.content[0];
      if (block.type !== "text") throw new Error("Unexpected content type");

      const inputTokens = msg.usage.input_tokens;
      const outputTokens = msg.usage.output_tokens;

      // Pricing (approximate Jan 2026)
      let inputRate = 3.00;
      let outputRate = 15.00;
      if (model.includes("opus")) { inputRate = 15.00; outputRate = 75.00; }
      if (model.includes("haiku")) { inputRate = 0.25; outputRate = 1.25; }

      const cost = (inputTokens * inputRate + outputTokens * outputRate) / 1_000_000;

      return {
        content: block.text.trim(),
        usage: {
          inputTokens,
          outputTokens,
          totalTokens: inputTokens + outputTokens,
          cost,
        },
      };
    } catch (err: any) {
      lastError = err;
      console.warn(`[Anthropic] Model ${model} failed: ${err.message || err}`);

      // Critical errors that should abort immediately
      if (err.status === 401) throw err; // Invalid Key

      // For 404 (Not Found), 400 (Bad Request), timeouts, 5xx, or 429... try next model in chain
      // Continue to next iteration
    }
  }

  throw lastError || new Error("All Anthropic models failed");
}

async function callLLM(
  systemPrompt: string,
  userPrompt: string,
  modelInput: string,
  options: { temperature?: number; format?: "json"; maxTokens?: number } = {}
): Promise<LLMResponse> {
  const temperature = options.temperature ?? 0.0;
  const maxTokens = options.maxTokens ?? (options.format === "json" ? 8000 : 2048);
  const model = resolveModel(modelInput);

  const isClaude = model.toLowerCase().includes("claude");

  console.log(`[LLM] ${isClaude ? "Claude" : "Ollama"} → ${model}`);

  if (isClaude) {
    let finalUser = userPrompt;
    if (options.format === "json") {
      finalUser += `
CRITICAL JSON RULES:
- Output MUST be valid JSON only — no markdown, no fences, no explanations.
- Escape newlines in strings as \\n
- Escape quotes in strings as \\"
- No trailing commas
- Strict JSON syntax`;
    }
    return callAnthropic(systemPrompt, finalUser, model, temperature, maxTokens);
  }

  const combined = `${systemPrompt}\n\n${userPrompt}`.trim();
  return callOllama(combined, model, temperature, options.format);
}

// ────────────────────────────────────────────────
//  Helper functions
// ────────────────────────────────────────────────

function tryParse(jsonString: string): any {
  try {
    return JSON.parse(jsonString);
  } catch (e) {
    return null;
  }
}

/**
 * Auto-correct broken "use client" directives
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
 * Ensure app/globals.css has the mandatory Tailwind v4 boilerplate
 */
function ensureTailwindBoilerplate(files: Record<string, string>) {
  const cssPath = "app/globals.css";
  const boilerplate = `
@import "tailwindcss";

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

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}
  `.trim();

  // If CSS is missing or doesn't have @theme, overwrite it or prepand
  if (!files[cssPath] || !files[cssPath].includes("@theme")) {
    console.log("[AUTO-FIX] Injecting mandatory Tailwind v4 boilerplate into globals.css");
    files[cssPath] = boilerplate + (files[cssPath] ? "\n\n" + files[cssPath] : "");
  }
}

/**
 * Extract JSON from LLM response, handling markdown code blocks and other wrapping
 */
function extractJSON(raw: string): any {
  if (!raw) return null;

  let cleaned = raw.trim();

  // Remove markdown code fences
  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  // 1. Try direct parsing
  let result = tryParse(cleaned);
  if (result) return result;

  // 2. Try finding JSON object
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    result = tryParse(jsonMatch[0]);
    if (result) return result;

    // 3. Try to fix common issues (newlines in strings)
    let fixedJson = jsonMatch[0]
      .replace(/"([^"]*?)(\r?\n)([^"]*?)"/g, (match, before, newline, after) => {
        return `"${before}\\n${after}"`;
      });
    result = tryParse(fixedJson);
    if (result) return result;
  }

  // 4. Try finding JSON array
  const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    result = tryParse(arrayMatch[0]);
    if (result) return result;
  }

  return null;
}

/**
 * Validate generated file content for common issues
 */
function validateGeneratedFile(file: string, content: string): string | null {
  // Check for HTML instead of JSX
  if (content.includes("<div>") || content.includes("<button>")) {
    if (!content.includes("export") && !content.includes("function")) {
      return `File ${file} contains HTML instead of JSX/TSX`;
    }
  }

  // Check for broken "use client" (should be caught by fixUseClientDirective, but double-check)
  const firstLine = content.split("\n")[0]?.trim();
  if (firstLine && /^use\s*client/i.test(firstLine) && firstLine !== '"use client";') {
    return `File ${file} has malformed "use client" directive: ${firstLine}`;
  }

  // Check for Pages Router imports
  if (content.includes("next/app")) {
    return `File ${file} contains Pages Router import (next/app)`;
  }

  // Check for inline styles (should use Tailwind)
  if (content.includes('style="') || content.includes("style='")) {
    console.warn(`[WARN] File ${file} contains inline styles, should use Tailwind`);
  }

  // Check for placeholder content
  const placeholders = ["TODO", "PLACEHOLDER", "// Add", "// Implement"];
  for (const placeholder of placeholders) {
    if (content.includes(placeholder)) {
      console.warn(`[WARN] File ${file} may contain placeholder: ${placeholder}`);
    }
  }

  // Check for critical missing dependencies (Self-Correction Trigger)
  // If file contains imports from external libraries but no package.json is present in the same generation batch (or previous regex check fails),
  // we might flag it. But since we batch, we might miss package.json.
  // Instead, let's just check for specific known troublesome patterns.

  if (file.endsWith(".ts") || file.endsWith(".tsx")) {
    if (content.includes("from 'framer-motion'") || content.includes('from "framer-motion"')) {
      // Ideally we check if package.json has it, but for now just warn if we suspect it's missing.
      // In a real self-repair, we would pass the *current state* of package.json to validation.
      // For now, let's keep validation simple: syntax & basic rules.
    }

    // Strict check for "use client" in hooks
    if (
      (content.includes("useState") || content.includes("useEffect") || content.includes("useRouter"))
      && !content.match(/^["']use client["'];?/m)
    ) {
      return `File ${file} uses client hooks (useState, useEffect, etc.) but is missing "use client"; directive at the top.`;
    }
  }

  return null; // No errors
}

async function generatePlan(
  userRequest: string,
  existingFiles: any,
  model: string
): Promise<(Plan & { usage: LLMResponse['usage'] }) | null> {
  const kb = await selectKBHybrid({
    prompt: userRequest,
    agentRole: 'planner',
    projectStack: ['nextjs', 'react', 'tailwind'],
    mode: 'planning',
  });

  const system = injectKB("You are an expert Next.js App Router architect.", kb);

  const user = `
MANDATORY RULES - output ONLY valid JSON:

{
  "plan": "detailed step-by-step plan string",
  "files_to_generate": ["path/to/file.tsx", ...],
  "message": "short summary"
}

Rules:
- App Router only
- Server components by default
- Premium Tailwind UI + dark mode + lucide-react
- Complete MVP - no placeholders
- Build on existing files if provided

USER REQUEST:
${userRequest}

EXISTING FILES:
${JSON.stringify(existingFiles || {}, null, 2)}
`.trim();

  const response = await callLLM(system, user, model, { temperature: 0.15, maxTokens: 2048, format: "json" });
  const parsed = extractJSON(response.content);
  return parsed ? { ...parsed, usage: response.usage } : null;
}


async function repairFiles(
  filesToRepair: Record<string, string>,
  errors: Record<string, string>,
  userRequest: string,
  model: string
) {
  const system = `You are an expert code repair agent. 
  Fix the errors in the provided code. 
  Output ONLY valid JSON with the fixed files: { "files": { "path": "fixed code" } }`;

  const user = `
  The following files have validation errors. Please fix them.

  ERRORS:
  ${JSON.stringify(errors, null, 2)}

  FILES TO FIX:
  ${JSON.stringify(filesToRepair, null, 2)}

  Original User Request: ${userRequest}
  `;

  console.log(`[AGENT] Attempting to repair ${Object.keys(filesToRepair).length} files...`);

  const response = await callLLM(system, user, model, {
    temperature: 0.0,
    format: "json",
    maxTokens: 8000,
  });

  const parsed = extractJSON(response.content);
  return {
    fixedFiles: parsed?.files || {},
    usage: response.usage
  };
}

import pLimit from "p-limit";

const BATCH_SIZE = 5;
const CONCURRENCY_LIMIT = 3;

async function generateFilesFromPlan(
  userRequest: string,
  plan: Plan,
  existingFiles: any,
  model: string
) {
  const kb = await selectKBHybrid({
    prompt: userRequest,
    agentRole: 'coder',
    projectStack: ['nextjs', 'react', 'tailwind'],
    mode: 'generation',
  });

  const system = injectKB("You are an expert Next.js 15+ App Router developer creating premium UI/UX.", kb);
  const allFiles: Record<string, string> = {};
  let totalUsage = { inputTokens: 0, outputTokens: 0, totalTokens: 0, cost: 0 };

  const limit = pLimit(CONCURRENCY_LIMIT);

  // Split files into chunks
  const fileList = plan.files_to_generate;
  const chunks = [];
  for (let i = 0; i < fileList.length; i += BATCH_SIZE) {
    chunks.push(fileList.slice(i, i + BATCH_SIZE));
  }

  console.log(`[AGENT] split ${fileList.length} files into ${chunks.length} batches. Concurrency: ${CONCURRENCY_LIMIT}`);

  const batchPromises = chunks.map((batch, i) =>
    limit(async () => {
      console.log(`[AGENT] Starting batch ${i + 1}/${chunks.length}:`, batch);

      const user = `
MANDATORY RULES - VIOLATION = REJECTED. Output ONLY valid JSON.

{
  "files": { "path/to/file.tsx": "full complete code string", ... },
  "message": "short summary"
}

CRITICAL RULES:
- NEVER output HTML <div>, <button>, etc. — ALWAYS use JSX/TSX
- Use Tailwind classes only — no style=""
- "use client"; EXACTLY (double quotes + semicolon) only when needed
- Server components by default
- IF you use "app/globals.css", YOU MUST include a full Tailwind v4 @theme block with: --color-background, --color-foreground, --color-border, --color-primary, --color-secondary, --color-accent, --color-muted, --color-destructive, --color-input, --color-ring, and corresponding CSS variables (oklch) for :root and .dark.
- Premium design: glassmorphism, gradients, shadows, hover:scale, dark:
- Complete, runnable code
- IF you use external libraries (e.g. framer-motion, clsx, tailwind-merge, canvas-confetti, etc.), YOU MUST generate a "package.json" file with them in "dependencies".

PLAN TO FOLLOW:
${JSON.stringify({ ...plan, files_to_generate: batch }, null, 2)}

Existing Files in this project (names only):
${JSON.stringify(Object.keys(existingFiles))}

USER REQUEST:
${userRequest}

EXISTING FILES CONTENT (Relevance-Pruned):
${JSON.stringify(existingFiles || {}, null, 2)}
`.trim();

      let response = await callLLM(system, user, model, {
        temperature: 0.0,
        format: "json",
        maxTokens: 8000,
      });

      let parsed = extractJSON(response.content);

      // One retry per batch (basic retry for empty response)
      if (!parsed?.files) {
        console.log(`[AGENT] Batch ${i + 1} failed, retrying...`);
        const retryResponse = await callLLM(system, user, model, {
          temperature: 0.1,
          format: "json",
          maxTokens: 8000,
        });
        parsed = extractJSON(retryResponse.content);
        return { files: parsed?.files || {}, usage: accumulateUsage(response.usage, retryResponse.usage) };
      }

      if (parsed?.files) {
        // --- SELF-CORRECTION LOOP ---
        const filesToVerify = parsed.files;
        const invalidFiles: Record<string, string> = {};
        const validationErrors: Record<string, string> = {};

        for (const [path, code] of Object.entries(filesToVerify as Record<string, string>)) {
          const error = validateGeneratedFile(path, code);
          if (error) {
            console.log(`[AGENT] Validation failed for ${path}: ${error}`);
            invalidFiles[path] = code;
            validationErrors[path] = error;
          }
        }

        if (Object.keys(invalidFiles).length > 0) {
          console.log(`[AGENT] Triggering repair for ${Object.keys(invalidFiles).length} files in batch ${i + 1}...`);
          const { fixedFiles, usage: repairUsage } = await repairFiles(invalidFiles, validationErrors, userRequest, model);
          Object.assign(parsed.files, fixedFiles);
          return { files: parsed.files, usage: accumulateUsage(response.usage, repairUsage) };
        }
      }

      return { files: parsed?.files || {}, usage: response.usage };
    })
  );

  const results = await Promise.all(batchPromises);

  for (const result of results) {
    Object.assign(allFiles, result.files);
    totalUsage = accumulateUsage(totalUsage, result.usage);
  }

  return { files: allFiles, message: "Generated successfully", usage: totalUsage };
}

async function reviewAndRefineFiles(
  generated: any,
  plan: Plan,
  userRequest: string,
  model: string
) {
  const kb = await selectKBHybrid({
    prompt: userRequest,
    agentRole: 'reviewer',
    projectStack: ['nextjs', 'react', 'tailwind'],
    mode: 'review',
  });

  const system = injectKB("You are a strict Next.js code reviewer.", kb);

  const user = `
Review the generated code against the plan.

Output ONLY JSON:
{
  "refinements": { "path/to/file.tsx": "FULL corrected code or empty string if no change", ... },
  "message": "short review summary"
}

Only include files that need fixes. If no changes needed → "refinements": {}

PLAN:
${JSON.stringify(plan, null, 2)}

GENERATED:
${JSON.stringify(generated.files, null, 2)}

REQUEST:
${userRequest}
`.trim();

  const response = await callLLM(system, user, model, {
    temperature: 0.15,
    format: "json",
    maxTokens: 6000,
  });

  const parsed = extractJSON(response.content);

  if (parsed?.refinements && Object.keys(parsed.refinements).length > 0) {
    for (const [file, code] of Object.entries(parsed.refinements as Record<string, string>)) {
      if (code && code.trim()) {
        generated.files[file] = code;
      }
    }
    generated.message = parsed.message || generated.message;
  }

  const totalUsage = accumulateUsage(generated.usage, response.usage);

  return { ...generated, usage: totalUsage };
}

// ────────────────────────────────────────────────
// Main endpoint – always return usage
// ────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, project, phase, planData, model: reqModel } = body;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ success: false, error: "Missing/invalid prompt" }, { status: 400 });
    }


    // Default to strong, reliable model for high-quality generation
    const model = reqModel || "claude-3-5-sonnet-20241022";

    // Pruning strategy to save tokens
    const pruneExistingFiles = (files: any, userPrompt: string) => {
      const pruned: Record<string, string> = {};
      const coreFiles = ["package.json", "tsconfig.json", "next.config.ts", "app/globals.css", "app/layout.tsx", "lib/db/schema.ts", "lib/db/data-source.ts"];
      const promptLower = userPrompt.toLowerCase();

      let inputTokens = 0;
      let keptCount = 0;

      for (const [path, content] of Object.entries(files as Record<string, string>)) {
        // ALWAYS keep the path (empty content if pruned) so agent knows the file exists
        const isCore = coreFiles.some(c => path.endsWith(c));
        const isSmall = content.length < 1000;
        // Simple keyword matching for relevance
        const pathParts = path.toLowerCase().split(/[/-]/);
        const isRelevant = pathParts.some(p => p.length > 3 && promptLower.includes(p));

        if (isCore || isRelevant || (isSmall && keptCount < 50)) {
          pruned[path] = content;
          inputTokens += content.length / 4; // Approx
          keptCount++;
        } else {
          pruned[path] = ""; // Pruned content, kept existence
        }
      }

      console.log(`[AGENT] Pruned existing files context: ${Object.keys(files).length} -> ${keptCount} full files (est. ${Math.round(inputTokens)} tokens)`);
      return pruned;
    };

    const rawExistingFiles = project?.frontendFiles || {};
    const existingFiles = pruneExistingFiles(rawExistingFiles, prompt);

    let totalUsage = { inputTokens: 0, outputTokens: 0, totalTokens: 0, cost: 0 };


    // Plan phase
    if (phase === "plan") {
      const planResult = await generatePlan(prompt, existingFiles, model);
      if (!planResult?.files_to_generate?.length) {
        return NextResponse.json({ success: false, error: "Plan failed", phase: "plan" }, { status: 500 });
      }
      totalUsage = accumulateUsage(totalUsage, planResult.usage);

      return NextResponse.json({
        success: true,
        phase: "plan",
        plan: planResult.plan,
        files_to_generate: planResult.files_to_generate,
        message: planResult.message,
        usage: totalUsage,
      });
    }

    // Generate phase
    if (phase === "generate" && planData) {
      let result = await generateFilesFromPlan(prompt, planData, existingFiles, model);
      if (!result?.files) {
        return NextResponse.json({ success: false, error: "Generation failed" }, { status: 500 });
      }
      totalUsage = accumulateUsage(totalUsage, result.usage);

      result = await reviewAndRefineFiles(result, planData, prompt, model);
      totalUsage = accumulateUsage(totalUsage, result.usage);

      delete result.files["app/layout.tsx"];
      delete result.files["app/layout.ts"];

      ensureTailwindBoilerplate(result.files);

      let hasPackageJson = result.files["package.json"];


      // Validation loop
      for (const [file, rawContent] of Object.entries(result.files as Record<string, string>)) {
        let content = fixUseClientDirective(rawContent);

        if (content.trim().length < 60 && !file.endsWith(".css")) {
          return NextResponse.json({ success: false, error: `File too short: ${file}` }, { status: 400 });
        }

        if (content.includes("next/app")) {
          return NextResponse.json({ success: false, error: `Pages Router import in ${file}` }, { status: 400 });
        }

        const err = validateGeneratedFile(file, content);
        if (err) {
          return NextResponse.json({ success: false, error: err, file }, { status: 400 });
        }

        result.files[file] = content;
      }

      return NextResponse.json({
        success: true,
        phase: "generate",
        files: result.files,
        message: result.message || "Generated successfully",
        usage: totalUsage,
      });
    }

    // Full flow (no phase)
    const planResult = await generatePlan(prompt, existingFiles, model);
    if (!planResult?.files_to_generate?.length) {
      // Fallback logic (your existing or simple one)
      const fallbackPrompt = `Output ONLY valid JSON with {"files": {...}}`;
      const fallbackRes = await callLLM("You are a code generator.", fallbackPrompt, model, { format: "json" });
      const parsedFallback = extractJSON(fallbackRes.content);

      if (parsedFallback?.files) {
        return NextResponse.json({
          success: true,
          files: parsedFallback.files,
          message: "Generated via fallback",
          usage: fallbackRes.usage,
        });
      }
      return NextResponse.json({ success: false, error: "Planning failed" }, { status: 500 });
    }

    totalUsage = accumulateUsage(totalUsage, planResult.usage);

    let generated = await generateFilesFromPlan(prompt, planResult, existingFiles, model);
    if (!generated?.files) {
      return NextResponse.json({ success: false, error: "Generation failed" }, { status: 500 });
    }
    totalUsage = accumulateUsage(totalUsage, generated.usage);

    generated = await reviewAndRefineFiles(generated, planResult, prompt, model);
    totalUsage = accumulateUsage(totalUsage, generated.usage);

    delete generated.files["app/layout.tsx"];
    delete generated.files["app/layout.ts"];

    ensureTailwindBoilerplate(generated.files);


    // Validation loop
    for (const [file, rawContent] of Object.entries(generated.files as Record<string, string>)) {
      let content = fixUseClientDirective(rawContent);

      if (content.trim().length < 60 && !file.endsWith(".css")) {
        return NextResponse.json({ success: false, error: `File too short: ${file}` }, { status: 400 });
      }

      if (content.includes("next/app")) {
        return NextResponse.json({ success: false, error: `Pages Router import in ${file}` }, { status: 400 });
      }

      const err = validateGeneratedFile(file, content);
      if (err) {
        return NextResponse.json({ success: false, error: err, file }, { status: 400 });
      }

      generated.files[file] = content;
    }

    return NextResponse.json({
      success: true,
      files: generated.files,
      message: generated.message || "Generated successfully",
      usage: totalUsage,
    });
  } catch (err: any) {
    console.error("[AGENT ERROR]", err);
    return NextResponse.json(
      { success: false, error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}