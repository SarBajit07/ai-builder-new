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
- Import lucide-react, next/link, next/image, shadcn/ui when appropriate
- Full logic, no placeholders, no TODOs
- Premium design: glassmorphism, gradients, shadows, hover:scale, dark:
- Complete, runnable code
- IF you use external libraries (e.g. framer-motion, clsx, tailwind-merge, canvas-confetti, etc.), YOU MUST generate a "package.json" file with them in "dependencies".
- "package.json" MUST include: "name": "ai-preview", "version": "0.1.0", "private": true, "scripts": { "dev": "next dev", "build": "next build", "start": "next start" }, and standard Next.js dependencies (next, react, react-dom, tailwindcss, @tailwindcss/postcss).

PLAN TO FOLLOW:
${JSON.stringify(plan, null, 2)}

USER REQUEST:
${userRequest}

EXISTING FILES:
${JSON.stringify(existingFiles || {}, null, 2)}
`.trim();

  let response = await callLLM(system, user, model, {
    temperature: 0.0,
    format: "json",
    maxTokens: 8000,
  });

  let parsed = extractJSON(response.content);

  // One retry
  if (!parsed?.files) {
    const retryResponse = await callLLM(system, user, model, {
      temperature: 0.1,
      format: "json",
      maxTokens: 8000,
    });
    response.usage = accumulateUsage(response.usage, retryResponse.usage);
    parsed = extractJSON(retryResponse.content);
  }

  return parsed ? { ...parsed, usage: response.usage } : null;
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

    const existingFiles = project?.frontendFiles || {};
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