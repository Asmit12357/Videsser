import { build } from 'vite';

/** The part of Vite's build result used here. */
interface Bundled {
  output: { type: 'chunk' | 'asset'; isEntry?: boolean; code?: string }[];
}

/**
 * Bundles a page script and everything it imports from src/ into one module, so a test or the
 * benchmark can serve it to Chrome from memory.
 */
export async function bundle(entry: string): Promise<string> {
  const result = (await build({
    configFile: false,
    logLevel: 'warn',
    build: {
      write: false,
      lib: { entry, formats: ['es'], fileName: 'page' },
      rolldownOptions: { output: { codeSplitting: false } },
    },
  })) as Bundled | Bundled[];
  const chunk = [result]
    .flat()
    .flatMap((out) => out.output)
    .find((item) => item.type === 'chunk' && item.isEntry);
  if (!chunk?.code) throw new Error(`${entry} did not bundle.`);
  return chunk.code;
}
