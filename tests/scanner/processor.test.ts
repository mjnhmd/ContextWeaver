import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { processFiles } from '../../src/scanner/processor.js';

const tempDirs: string[] = [];

async function createTempDir(prefix: string): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

async function writeRepoFiles(repoRoot: string, files: Record<string, string>): Promise<void> {
  await Promise.all(
    Object.entries(files).map(async ([relativePath, content]) => {
      const fullPath = path.join(repoRoot, relativePath);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, content, 'utf-8');
    }),
  );
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })));
});

describe('scanner processor', () => {
  it('uses plain-text chunks for indexable languages without AST parsers', async () => {
    const repoRoot = await createTempDir('cw-processor-');
    const files = {
      'app/src/main/java/com/example/MainActivity.kt':
        'class MainActivity {\n  fun render() = Unit\n}\n',
      'app/src/main/res/layout/activity_main.xml':
        '<LinearLayout>\n  <TextView android:id="@+id/title" />\n</LinearLayout>\n',
      'app/build.gradle': 'plugins { id "com.android.application" }\n',
      'config/site.yaml': 'site:\n  title: ContextWeaver\n',
    };

    await writeRepoFiles(repoRoot, files);

    const results = await processFiles(
      repoRoot,
      Object.keys(files).map((relativePath) => path.join(repoRoot, relativePath)),
      new Map(),
    );

    expect(results).toHaveLength(4);
    for (const result of results) {
      expect(result.status).toBe('added');
      expect(result.skipReason).toBeUndefined();
      expect(result.chunks.length).toBeGreaterThan(0);
      expect(result.chunks[0]?.metadata.contextPath).toEqual([result.relPath]);
    }

    expect(Object.fromEntries(results.map((result) => [result.relPath, result.language]))).toEqual({
      'app/build.gradle': 'gradle',
      'app/src/main/java/com/example/MainActivity.kt': 'kotlin',
      'app/src/main/res/layout/activity_main.xml': 'xml',
      'config/site.yaml': 'yaml',
    });
  });
});
