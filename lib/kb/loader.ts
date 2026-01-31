// lib/kb/loader.ts
/**
 * Knowledge Base Loader
 * Handles loading, caching, and validation of KB files
 */

import fs from 'fs';
import path from 'path';
import { KBManifest, KBFileContent, KBFileFrontmatter } from './types';

const KB_DIR = path.join(process.cwd(), 'kb');
const MANIFEST_PATH = path.join(KB_DIR, 'manifest.json');

// Simple in-memory cache
const cache: {
    manifest?: KBManifest;
    files: Map<string, KBFileContent>;
} = {
    files: new Map(),
};

/**
 * Load and parse the KB manifest
 */
export function loadManifest(): KBManifest {
    if (cache.manifest) {
        return cache.manifest;
    }

    try {
        const content = fs.readFileSync(MANIFEST_PATH, 'utf-8');
        cache.manifest = JSON.parse(content);
        return cache.manifest;
    } catch (error) {
        console.error('[KB] Failed to load manifest:', error);
        // Return minimal fallback manifest
        return {
            kb_version: '1.0.0',
            token_budget: 1500,
            files: {},
        };
    }
}

/**
 * Parse frontmatter from KB markdown file
 */
function parseFrontmatter(content: string): {
    frontmatter: KBFileFrontmatter | null;
    bodyContent: string;
} {
    const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
    const match = content.match(frontmatterRegex);

    if (!match) {
        return { frontmatter: null, bodyContent: content };
    }

    const frontmatterText = match[1];
    const bodyContent = match[2];

    const frontmatter: any = {};
    frontmatterText.split('\n').forEach(line => {
        const [key, ...valueParts] = line.split(':');
        if (key && valueParts.length > 0) {
            const value = valueParts.join(':').trim();
            frontmatter[key.trim()] = isNaN(Number(value)) ? value : Number(value);
        }
    });

    return { frontmatter: frontmatter as KBFileFrontmatter, bodyContent };
}

/**
 * Estimate token count (rough approximation: ~4 chars per token)
 */
function estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
}

/**
 * Load a single KB file
 */
export function loadKBFile(relativePath: string): KBFileContent | null {
    // Check cache first
    if (cache.files.has(relativePath)) {
        return cache.files.get(relativePath)!;
    }

    const filePath = path.join(KB_DIR, relativePath);

    try {
        if (!fs.existsSync(filePath)) {
            console.warn(`[KB] File not found: ${relativePath}`);
            return null;
        }

        const content = fs.readFileSync(filePath, 'utf-8');
        const { frontmatter, bodyContent } = parseFrontmatter(content);

        const manifest = loadManifest();
        const metadata = manifest.files[relativePath];

        const kbFile: KBFileContent = {
            path: relativePath,
            version: frontmatter?.['KB-VERSION'] || '1.0.0',
            priority: frontmatter?.PRIORITY || metadata?.priority || 50,
            scope: frontmatter?.SCOPE || metadata?.scope,
            lastUpdated: frontmatter?.['LAST-UPDATED'],
            content: bodyContent.trim(),
            tokenCount: estimateTokens(bodyContent),
        };

        // Cache the result
        cache.files.set(relativePath, kbFile);

        return kbFile;
    } catch (error) {
        console.error(`[KB] Failed to load file ${relativePath}:`, error);
        return null;
    }
}

/**
 * Validate a KB file format
 */
export function validateKBFile(content: string): {
    valid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    // Check for frontmatter
    if (!content.startsWith('---\n')) {
        errors.push('Missing frontmatter header');
    }

    const { frontmatter } = parseFrontmatter(content);

    if (!frontmatter) {
        errors.push('Failed to parse frontmatter');
    } else {
        if (!frontmatter['KB-VERSION']) {
            errors.push('Missing KB-VERSION in frontmatter');
        }
        if (frontmatter.PRIORITY === undefined) {
            errors.push('Missing PRIORITY in frontmatter');
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Clear the KB cache (useful for hot reload)
 */
export function clearCache(): void {
    cache.manifest = undefined;
    cache.files.clear();
}

/**
 * Load all KB files from the kb directory
 */
export function loadKBFiles(): KBFileContent[] {
    const manifest = loadManifest();
    const kbFiles: KBFileContent[] = [];

    // Get all file paths from manifest
    const filePaths = Object.keys(manifest.files);

    // If manifest is empty, scan directory
    if (filePaths.length === 0) {
        const files = scanKBDirectory();
        files.forEach(relativePath => {
            const file = loadKBFile(relativePath);
            if (file) {
                kbFiles.push(file);
            }
        });
    } else {
        // Load files from manifest
        filePaths.forEach(relativePath => {
            const file = loadKBFile(relativePath);
            if (file) {
                kbFiles.push(file);
            }
        });
    }

    return kbFiles;
}

/**
 * Recursively scan KB directory for .md files
 */
function scanKBDirectory(dir: string = ''): string[] {
    const fullPath = path.join(KB_DIR, dir);
    const files: string[] = [];

    try {
        const entries = fs.readdirSync(fullPath, { withFileTypes: true });

        for (const entry of entries) {
            const relativePath = path.join(dir, entry.name);

            if (entry.isDirectory()) {
                // Skip hidden directories and node_modules
                if (!entry.name.startsWith('.') && entry.name !== 'node_modules') {
                    files.push(...scanKBDirectory(relativePath));
                }
            } else if (entry.isFile() && entry.name.endsWith('.md')) {
                // Convert Windows paths to forward slashes
                files.push(relativePath.replace(/\\/g, '/'));
            }
        }
    } catch (error) {
        console.error(`[KB] Error scanning directory ${dir}:`, error);
    }

    return files;
}
