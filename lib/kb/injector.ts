// lib/kb/injector.ts
/**
 * Knowledge Base Injector
 * Injects KB content into system prompts
 */

import { KBResult } from './types';

/**
 * Group KB files by category (core, framework, project, agent, runtime)
 */
function groupByCategory(files: KBResult['files']): Record<string, string[]> {
    const groups: Record<string, string[]> = {
        core: [],
        framework: [],
        project: [],
        agent: [],
        runtime: [],
        other: [],
    };

    for (const file of files) {
        const category = file.path.split('/')[0];

        if (category === 'frameworks') {
            groups.framework.push(file.content);
        } else if (groups[category]) {
            groups[category].push(file.content);
        } else {
            groups.other.push(file.content);
        }
    }

    return groups;
}

/**
 * Inject KB content into a system prompt
 */
export function injectKB(
    basePrompt: string,
    kbResult: KBResult,
    debug: boolean = false
): string {
    if (kbResult.files.length === 0) {
        return basePrompt;
    }

    const groups = groupByCategory(kbResult.files);
    let injectedPrompt = basePrompt + '\n\n';

    injectedPrompt += '=== KNOWLEDGE BASE RULES ===\n\n';

    // Inject core rules
    if (groups.core.length > 0) {
        injectedPrompt += '[CORE RULES]\n';
        injectedPrompt += groups.core.join('\n\n') + '\n\n';
    }

    // Inject framework rules
    if (groups.framework.length > 0) {
        injectedPrompt += '[FRAMEWORK RULES]\n';
        injectedPrompt += groups.framework.join('\n\n') + '\n\n';
    }

    // Inject project constraints
    if (groups.project.length > 0) {
        injectedPrompt += '[PROJECT CONSTRAINTS]\n';
        injectedPrompt += groups.project.join('\n\n') + '\n\n';
    }

    // Inject agent-specific rules
    if (groups.agent.length > 0) {
        injectedPrompt += '[AGENT RULES]\n';
        injectedPrompt += groups.agent.join('\n\n') + '\n\n';
    }

    // Inject runtime rules
    if (groups.runtime.length > 0) {
        injectedPrompt += '[RUNTIME RULES]\n';
        injectedPrompt += groups.runtime.join('\n\n') + '\n\n';
    }

    // Inject other rules
    if (groups.other.length > 0) {
        injectedPrompt += '[ADDITIONAL RULES]\n';
        injectedPrompt += groups.other.join('\n\n') + '\n\n';
    }

    // Add debug info if requested
    if (debug && kbResult.debugInfo) {
        injectedPrompt += '[DEBUG: KB_USED]\n';
        injectedPrompt += kbResult.debugInfo.selectedFiles.join('\n') + '\n';
        injectedPrompt += `Total tokens: ${kbResult.totalTokens}\n`;

        if (kbResult.debugInfo.droppedFiles) {
            injectedPrompt += '\n[DEBUG: KB_DROPPED]\n';
            injectedPrompt += kbResult.debugInfo.droppedFiles.join('\n') + '\n';
        }

        injectedPrompt += '\n';
    }

    injectedPrompt += '=== END KNOWLEDGE BASE ===\n\n';

    return injectedPrompt;
}
