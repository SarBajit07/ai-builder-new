// test

// app / api / agent / route.ts
import { NextRequest, NextResponse } from "next/server";
import { retrieve_kb_context, formatKBContext } from "@/lib/kb/retrieve";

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

async function callOllama(
  prompt: string,
  model = "qwen2.5-coder:7b-instruct-q5_K_M",
  temperature = 0.0,
  format: "json" | undefined = "json",
): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 600_000); // Increased to 10 minutes

  const payload: OllamaPayload = {
    model,
    prompt,
    stream: false,
    format,
    options: {
      temperature: 0.15,
      top_p: 0.92,
      top_k: 40,
      repeat_penalty: 1.2,
      num_ctx: 16384, // Further increased context for complex projects
      num_predict: -1, // Use -1 for unlimited generation or a high number
    },
  };

  try {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error(`Model '${model}' not found in Ollama. Please run 'ollama pull ${model}' in your terminal.`);
      }
      throw new Error(`Ollama error ${res.status}`);
    }

    const data = await res.json();
    return String(data.response ?? "").trim();
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") throw new Error("Ollama timeout (600s)");
    throw err;
  }
}

/**
 * Auto-correct broken "use client" directives.
 */
function fixUseClientDirective(content: string): string {
  const lines = content.split("\n");
  if (lines.length === 0) return content;

  const firstLine = lines[0].trim();

  const brokenPatterns = [
    /^use\s*client["']?;?$/i,
    /^["']?use\s*client"?;?$/i,
    /^["']use\s*client["']?$/i,
    /^["']use\s*client["'];?$/i,
  ];

  const isBroken = brokenPatterns.some(re => re.test(firstLine));

  if (isBroken) {
    lines[0] = '"use client";';
    if (lines[1]?.trim() === "") {
      lines.splice(1, 1);
    }
  }

  return lines.join("\n");
}

function extractJSON(raw: string): any | null {
  if (!raw) return null;

  let text = raw
    .replace(/```(?:json|tsx|ts|js|jsx|text)?\s*/gi, "")
    .replace(/```/g, "")
    .replace(/^json\s*/i, "")
    .trim();

  const start = text.indexOf("{");
  if (start === -1) return null;

  let braceCount = 0;
  let end = -1;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "{") braceCount++;
    if (text[i] === "}") braceCount--;
    if (braceCount === 0) {
      end = i + 1;
      break;
    }
  }

  if (end === -1) return null;
  text = text.slice(start, end);

  try {
    return JSON.parse(text);
  } catch {
    try {
      // More robust cleanup: remove trailing commas in objects/arrays
      text = text.replace(/,\s*([}\]])/g, "$1");
      // Fix unquoted keys (though rare in LLM output)
      text = text.replace(/([a-zA-Z0-9_]+):/g, '"$1":');
      return JSON.parse(text);
    } catch {
      return null;
    }
  }
}

function validateGeneratedFile(file: string, content: string): string | null {
  const lines = content.split("\n");
  const firstLineRaw = lines[0] || "";
  const firstLineTrim = firstLineRaw.trim();

  const hasHooks = [
    "useState", "useEffect", "useContext", "useReducer",
    "useMemo", "useCallback", "useRef", "useImperativeHandle",
    "useLayoutEffect", "useTransition", "useDeferredValue"
  ].some(hook => content.includes(hook));

  const validDirectives = ['"use client";', "'use client';"];

  const isValid = validDirectives.includes(firstLineRaw) || validDirectives.includes(firstLineTrim);

  if (hasHooks) {
    if (!isValid) {
      let msg = `REJECTED: Invalid "use client" in ${file}\n`;
      msg += `   Raw first line: ${JSON.stringify(firstLineRaw)}\n`;
      msg += `   Must be exactly: "use client"; or 'use client';\n`;

      if (firstLineTrim.startsWith("use client")) msg += "   → Possible missing quotes or semicolon\n";
      if (!firstLineRaw.endsWith(";")) msg += "   → Missing semicolon\n";

      return msg;
    }
  }

  // Removed restrictive export check to allow more flexibility in AI-generated code.
  // Next.js will provide specific build errors if exports are genuinely missing.

  // Enhanced JSX balance check with tolerance for fragments and self-closing
  const openTags = (content.match(/<[^/!][^>]*>/g) || []).length; // Exclude comments and closing
  const closeTags = (content.match(/<\/[^>]+>/g) || []).length;
  const selfClosing = (content.match(/<[^>]+\/>/g) || []).length;
  const effectiveOpen = openTags - selfClosing / 2; // Approximate adjustment
  if (Math.abs(effectiveOpen - closeTags) > 3) {
    return `Unbalanced JSX in ${file} (effective open: ${effectiveOpen}, close: ${closeTags})`;
  }

  return null;
}

async function generatePlan(prompt: string, existingFiles: any, model?: string): Promise<Plan | null> {
  // Retrieve KB context for the prompt
  let kbContext = '';
  try {
    console.time("[AGENT] KB Search");
    const kbResult = await retrieve_kb_context(prompt, 5, 0.65, false);
    console.timeEnd("[AGENT] KB Search");
    if (kbResult.files.length > 0) {
      kbContext = formatKBContext(kbResult);
      const fileNames = kbResult.files.map(f => f.filePath).join(', ');
      console.log(`[Agent] PLANNING: Retrieved ${kbResult.files.length} KB files: ${fileNames} (avg score: ${(kbResult.avgScore * 100).toFixed(1)}%)`);
    }
  } catch (error) {
    console.error('[Agent] KB retrieval failed, continuing without KB context:', error);
  }

  const planSystemPrompt = `You are an expert Next.js architect specializing in App Router projects. Your task is to create a detailed plan for building a website based on the user request.
${kbContext}
MANDATORY RULES:
1. Output ONLY valid JSON in this exact format:
{
  "plan": "Detailed step-by-step plan as a string, including file structure, components, features, and integrations",
  "files_to_generate": ["array", "of", "file/paths.tsx"],
  "message": "Short summary of the plan"
}

2. Analyze the user request deeply: identify key features, pages, components, state management, APIs, authentication if needed.
3. Ensure the plan covers:
   - Full file structure (app/, components/, lib/, etc.)
   - Routing with App Router
   - Data fetching (server components where possible)
   - UI/UX: premium, responsive, dark mode, Tailwind, lucide-react icons
   - Functionality: complete logic, no placeholders
   - Integrations: if user mentions databases, APIs, etc., plan for them (e.g., Prisma, Supabase)
   - Scalability and best practices

4. **GENERATION RULES**:
   - Use App Router patterns ONLY
   - NEVER generate plain HTML (no <html>, <body>, <head> tags) EXCEPT for the root layout (app/layout.tsx) which requires <html> and <body>.
   - All .tsx files MUST have a default export (export default function...)
   - All imports use "@/" root alias
   - All components export default
   - Strictly include "use client" directive in any file using the Next.js <Link> component.
   - No placeholder hrefs (use real routes)
   - **DATA MUTATIONS**: Prefer Server Actions (in \`app/actions.ts\`) over API routes for forms.
   - **STATE MANAGEMENT**: Prefer URL search params (\`useSearchParams\`) for shareable UI state (tabs, filters).
   - **STRICT TYPING**: NO \`any\` types. Define interfaces for all props and data.
   - **ERROR HANDLING**: Use \`try/catch\` in Server Actions/Components; handle undefined props gracefully.

5. If the request is vague, make reasonable assumptions for a complete MVP.
6. Integrate with existing files: build upon or modify them without breaking.

USER REQUEST: ${prompt}

EXISTING FILES: ${JSON.stringify(existingFiles, null, 2)}`;

  const rawPlan = await callOllama(planSystemPrompt, model, 0.2); // Slightly higher temp for creativity in planning
  return extractJSON(rawPlan);
}

async function generateFilesFromPlan(
  prompt: string,
  plan: Plan,
  existingFiles: any,
  model?: string,
): Promise<any> {
  // Retrieve KB context for code generation
  let kbContext = '';
  try {
    console.time("[AGENT] KB Search");
    const kbResult = await retrieve_kb_context(prompt, 5, 0.65, false);
    console.timeEnd("[AGENT] KB Search");

    if (kbResult.files.length > 0) {
      kbContext = formatKBContext(kbResult);
      const fileNames = kbResult.files.map(f => f.filePath).join(', ');
      console.log(`[Agent] CODING: Retrieved ${kbResult.files.length} KB files: ${fileNames} (avg score: ${(kbResult.avgScore * 100).toFixed(1)}%)`);
    }
  } catch (error) {
    console.error('[Agent] KB retrieval failed for code generation, continuing without KB context:', error);
  }

  const generateSystemPrompt = `You are an expert Next.js 16 App Router developer with premium UI/UX skills.
${kbContext}
MANDATORY RULES - VIOLATION = REJECTED:

1. Output ONLY valid JSON. Nothing else.

2. Exact JSON format:
{
  "files": { "path/to/file.tsx": "FULL complete code", ... },
  "message": "short summary"
}

3. Generate ONLY the files specified in the plan's "files_to_generate".
4. "use client" - ONLY in client components, exactly '"use client";' as first line (double quotes + semicolon).
5. Use server components by default; client only for interactivity.

6. **CRITICAL COMPLETENESS & DESIGN RULES**:
   - Generate FULLY FUNCTIONAL code — implement ALL planned features, logic, UI, state, effects, error handling.
   - NO placeholders, NO TODOs, NO incomplete sections — everything ready to run.
   - Modern Tailwind: glassmorphism, gradients, shadows, hover/transition effects, responsive (sm/md/lg breakpoints), dark mode (dark: classes).
   - Components: reusable, typed props, lucide-react icons.
   - Typography: font-sans, text-xl/font-bold, proper padding/margins.
   - Visuals: stunning premium design — cards with backdrop-blur, buttons with gradients and scale effects.
   - Accessibility: aria-labels, keyboard nav where relevant.
   - Performance: optimize imports, use dynamic imports if heavy.

7. Complete valid TSX/TS: all imports (e.g., import { Button } from '@/components/ui/button' if shadcn), export default, balanced JSX, TypeScript types.
8. Integrate with existing files: reference/use them appropriately.
9. If plan includes backend/DB: generate necessary lib/ files, but assume local setup (e.g., in-memory data if no DB specified).

Follow this PLAN exactly:
${JSON.stringify(plan, null, 2)}

USER REQUEST: ${prompt}

EXISTING FILES: ${JSON.stringify(existingFiles, null, 2)}`;

  let raw = await callOllama(generateSystemPrompt, model, 0.0);
  let parsed = extractJSON(raw);

  // If generation fails, retry once with stricter temperature
  if (!parsed || !parsed.files) {
    raw = await callOllama(generateSystemPrompt, model, 0.0);
    parsed = extractJSON(raw);
  }

  return parsed;
}

async function reviewAndRefineFiles(
  generated: any,
  plan: Plan,
  prompt: string,
  model?: string,
): Promise<any> {
  const reviewSystemPrompt = `You are a code reviewer for Next.js projects. Review the generated files against the plan and user request.

MANDATORY RULES:
1. Output ONLY valid JSON:
{
  "refinements": { "path/to/file.tsx": "Updated full code with fixes", ... },
  "message": "Review summary: issues found and fixed"
}
If no issues, output empty "refinements": {}.

2. Check for:
   - Completeness: all plan features implemented?
   - Correctness: syntax, logic, best practices.
   - Design: premium UI as specified?
   - Integration: with existing files?
   - Rules violations: "use client", exports, balance.

3. If issues, provide FULL updated code for affected files only.

PLAN: ${JSON.stringify(plan, null, 2)}
GENERATED FILES: ${JSON.stringify(generated.files, null, 2)}
USER REQUEST: ${prompt}`;

  const rawReview = await callOllama(reviewSystemPrompt, model, 0.3, undefined); // Text format for review, higher temp for insights
  const parsedReview = extractJSON(rawReview);

  if (parsedReview && parsedReview.refinements && Object.keys(parsedReview.refinements).length > 0) {
    // Merge refinements into generated files
    for (const [file, content] of Object.entries(parsedReview.refinements)) {
      generated.files[file] = content;
    }
    generated.message = parsedReview.message || generated.message;
  }

  return generated;
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, project, model, phase, planData } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ success: false, error: "Missing/invalid prompt" }, { status: 400 });
    }

    // Guardrail: Check if model is external but no keys set
    const isAnthropic = model?.startsWith("claude");
    if (isAnthropic) {
      return NextResponse.json({
        success: false,
        error: "Anthropic models (Claude) are not yet supported in this local build. Please select an Ollama model."
      }, { status: 400 });
    }

    const existingFiles = project?.frontendFiles || {};

    // Phase 1: Planning
    if (phase === "plan") {
      const plan = await generatePlan(prompt, existingFiles, model);
      if (!plan || !plan.plan || !Array.isArray(plan.files_to_generate)) {
        return NextResponse.json({ success: false, error: "Planning failed" }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        plan: plan.plan,
        files_to_generate: plan.files_to_generate,
        message: plan.message,
      });
    }

    // Phase 2: Generation (if phase matched 'generate' or not provided)
    let plan = planData;
    if (!plan) {
      // Fallback: If no planData provided, generate one on the fly (legacy behavior)
      plan = await generatePlan(prompt, existingFiles, model);
    }

    if (!plan || !plan.plan) {
      return NextResponse.json({ success: false, error: "No plan available for generation" }, { status: 400 });
    }

    // Generate Files based on Plan
    let generated = await generateFilesFromPlan(prompt, plan, existingFiles, model);
    if (!generated || !generated.files) {
      console.error("[AGENT] File generation failed. Raw response:", generated);
      return NextResponse.json({ success: false, error: "Generation failed", raw: generated }, { status: 500 });
    }

    // Step 3: Review and Refine
    generated = await reviewAndRefineFiles(generated, plan, prompt, model);

    // Clean up unwanted files
    delete generated.files["app/layout.tsx"];
    delete generated.files["app/layout.ts"];

    // Validate all files
    for (const [file, content] of Object.entries(generated.files)) {
      if (typeof content !== "string") continue;

      let processedContent = content;

      // Apply auto-fix for broken "use client" directives
      processedContent = fixUseClientDirective(processedContent);

      const trimmed = processedContent.trim();
      if (trimmed.length < 50 && !file.endsWith(".css")) {
        console.warn(`[AGENT] Rejecting ${file} because it's too short (${trimmed.length} chars). Content:`, trimmed);
        return NextResponse.json({ success: false, error: `Generated file ${file} is too short or empty. The AI might have failed to provide complete code.` }, { status: 500 });
      }


      if (processedContent.includes("next/app")) {
        return NextResponse.json({ success: false, error: `Pages Router import in ${file}` }, { status: 400 });
      }

      const error = validateGeneratedFile(file, processedContent);
      if (error) {
        return NextResponse.json({ success: false, error, file }, { status: 400 });
      }
    }

    return NextResponse.json({
      success: true,
      files: generated.files,
      message: generated.message || "Generated successfully",
    });
  } catch (err: any) {
    console.error("[AGENT ERROR]", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


