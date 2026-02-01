import { watch } from 'fs';
import { exec } from 'child_process';
import path from 'path';

const KB_DIR = path.join(process.cwd(), 'kb');
const SYNC_SCRIPT = path.join(process.cwd(), 'scripts', 'sync-kb.ts');

console.log(`[WATCHER] Starting KB Watcher on: ${KB_DIR}`);
console.log(`[WATCHER] Any change in .md files will trigger sync-kb.ts`);

let isSyncing = false;
let timeout: NodeJS.Timeout | null = null;

function triggerSync() {
    if (isSyncing) return;

    // Debounce to prevent multiple triggers during rapid saving
    if (timeout) clearTimeout(timeout);

    timeout = setTimeout(() => {
        isSyncing = true;
        console.log(`\n[WATCHER] Change detected. Starting Sync...`);

        const child = exec(`npx tsx "${SYNC_SCRIPT}"`);

        child.stdout?.on('data', (data) => {
            process.stdout.write(data);
        });

        child.stderr?.on('data', (data) => {
            process.stderr.write(data);
        });

        child.on('close', (code) => {
            console.log(`[WATCHER] Sync completed with code ${code}`);
            isSyncing = false;
        });
    }, 500); // 500ms debounce
}

// Watch recursively for changes in the KB directory
watch(KB_DIR, { recursive: true }, (event, filename) => {
    if (filename && filename.endsWith('.md')) {
        triggerSync();
    }
});
