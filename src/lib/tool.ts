import type { Engine } from './engine';
import { etaText, formatBytes, formatDuration, parseSizeToBytes, savedPercent } from './format';
import { shouldSaveToDisk, targetProblem, type SourceInfo } from './plan';
import { supportsCompression, supportsHardwareEncode, supportsHevcEncode } from './support';
import {
  DEFAULT_SETTINGS,
  PRESETS,
  type Codec,
  type CompressSettings,
  type PresetId,
  type ResolutionId,
} from './settings';

type State = 'idle' | 'ready' | 'working' | 'done' | 'error';

const VIDEO_EXTENSIONS = /\.(mp4|mov|mkv|webm|m4v|3gp|mpe?g|ts|mts|m2ts|avi|wmv|flv)$/i;
const LARGE_FILE_BYTES = 1024 ** 3;

type SavePicker = (options: {
  suggestedName: string;
  types: { description: string; accept: Record<string, string[]> }[];
}) => Promise<FileSystemFileHandle>;

/**
 * The video library is large, so it loads on demand instead of with the page. When it can't be
 * fetched (offline, or the site was updated mid-visit) the browser's own error names a script URL,
 * so say what to do instead.
 */
const loadEngine = () =>
  import('./engine').catch((error: unknown) => {
    console.error('[tool] could not load the video library', error);
    throw new Error("The compressor couldn't load. Check your internet connection, then reload the page.");
  });

function isVideo(file: File): boolean {
  return file.type.startsWith('video/') || VIDEO_EXTENSIONS.test(file.name);
}

function tookText(ms: number): string {
  const s = Math.max(1, Math.round(ms / 1000));
  return s < 60 ? `${s} second${s === 1 ? '' : 's'}` : formatDuration(s);
}

export function initTool(root: HTMLElement): void {
  const $ = <T extends HTMLElement = HTMLElement>(name: string) => {
    const el = root.querySelector<T>(`[data-el="${name}"]`);
    if (!el) throw new Error(`Missing [data-el="${name}"]`);
    return el;
  };
  const panels = new Map<State, HTMLElement>();
  root.querySelectorAll<HTMLElement>('[data-panel]').forEach((el) => {
    el.tabIndex = -1;
    el.classList.add('outline-none');
    panels.set(el.dataset.panel as State, el);
  });

  let engine: Engine | null = null;
  /** Set when Cancel is pressed before the video library has finished loading. */
  let cancelRequested = false;
  let file: File | null = null;
  let info: SourceInfo | null = null;
  let thumbUrl: string | null = null;
  let resultUrl: string | null = null;
  let settings: CompressSettings = { ...DEFAULT_SETTINGS };

  // ---------- state ----------

  function announce(text: string) {
    $('live').textContent = text;
  }

  // A long job shouldn't be cut short because the computer fell asleep. Browsers drop the lock when
  // the tab is hidden, so it is taken again when the person comes back.
  let wakeLock: WakeLockSentinel | null = null;
  async function keepAwake(on: boolean) {
    try {
      if (!on) {
        await wakeLock?.release();
        wakeLock = null;
      } else if (!wakeLock || wakeLock.released) {
        wakeLock = (await navigator.wakeLock?.request('screen')) ?? null;
      }
    } catch {
      wakeLock = null; // not supported, or the battery is low: compression still works
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && root.dataset.state === 'working') void keepAwake(true);
  });

  function setState(next: State, focus = true) {
    root.dataset.state = next;
    void keepAwake(next === 'working');
    panels.forEach((panel, name) => {
      panel.hidden = name !== next;
    });
    if (focus) panels.get(next)?.focus({ preventScroll: true });
    window.onbeforeunload = next === 'working' ? () => 'Your video is still being compressed.' : null;
  }

  function showError(message: string) {
    $('errorMessage').textContent = message;
    announce(message);
    setState('error');
  }

  /** Stops a video element reading its file, so the file's URL can be released without errors. */
  function detach(video: HTMLVideoElement) {
    video.removeAttribute('src');
    video.load();
  }

  function releaseResult() {
    detach($<HTMLVideoElement>('preview'));
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = null;
  }

  function releaseFile() {
    releaseResult();
    detach($<HTMLVideoElement>('thumb'));
    if (thumbUrl) URL.revokeObjectURL(thumbUrl);
    thumbUrl = null;
    file = null;
    info = null;
    $<HTMLInputElement>('input').value = '';
  }

  // ---------- picking a file ----------

  async function selectFile(picked: File) {
    if (!isVideo(picked)) {
      showError("That doesn't look like a video. Choose an MP4, MOV, MKV or WebM file.");
      return;
    }
    releaseFile();
    file = picked;

    thumbUrl = URL.createObjectURL(picked);
    $<HTMLVideoElement>('thumb').src = `${thumbUrl}#t=0.1`;
    $('fileName').textContent = picked.name;
    const warning = $('fileWarning');
    warning.hidden = picked.size < LARGE_FILE_BYTES;
    warning.textContent = 'This is a large file, so it can take a while. Keep this tab open until it finishes.';
    $('fileMeta').textContent = formatBytes(picked.size);
    $('engineStatus').textContent = 'Reading your video';
    $<HTMLButtonElement>('compressButton').disabled = true;
    refreshTargetHint();
    setState('ready');
    announce(`${picked.name} selected.`);

    try {
      const { inspect } = await loadEngine();
      const read = await inspect(picked);
      if (file !== picked) return;
      info = read;
      $('engineStatus').textContent = '';
      $<HTMLButtonElement>('compressButton').disabled = false;
      renderMeta();
      refreshTargetHint();
      suggestResolution(read);
      if (Math.min(read.width, read.height) > 1080 && $<HTMLSelectElement>('resolution').value === 'original') {
        void supportsHardwareEncode(read.width, read.height, 'h264').then((fast) => {
          if (fast || file !== picked) return;
          warning.hidden = false;
          warning.textContent =
            "This device has no fast encoder for video this sharp, so keeping the original size can take a long time. Choosing 1080p is much faster.";
        });
      }
    } catch (error) {
      if (file !== picked) return;
      releaseFile();
      showError(error instanceof Error ? error.message : "This file couldn't be read.");
    }
  }

  function renderMeta() {
    if (!file || !info) return;
    $('fileMeta').textContent = [
      formatBytes(file.size),
      formatDuration(info.durationSec),
      `${info.width}×${info.height}`,
    ].join(', ');
  }

  // ---------- settings ----------

  const RESOLUTION_HINT = $('resolutionHint').textContent ?? '';
  /** True while the resolution is one picked for a big video, rather than one the person chose. */
  let autoResolution = false;

  /**
   * Videos sharper than 1080p are made 1080p unless the person chose a resolution themselves.
   * Encoding 4K is about four times the work of 1080p, and 1080p still looks sharp on phones and laptops.
   */
  function suggestResolution(read: SourceInfo) {
    const select = $<HTMLSelectElement>('resolution');
    const short = Math.min(read.width, read.height);
    if (short > 1080 && select.value === 'original') {
      select.value = '1080';
      autoResolution = true;
    } else if (short <= 1080 && autoResolution) {
      select.value = 'original';
      autoResolution = false;
    }
    $('resolutionHint').textContent =
      autoResolution && short > 1080
        ? `Set to 1080p for this ${short >= 2160 ? '4K' : `${short}p`} video: much faster to compress, and still sharp on phones and laptops. Choose Keep original for full detail.`
        : RESOLUTION_HINT;
  }

  const radio = (name: string) =>
    root.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? '';

  function targetBytes(): number | null {
    return parseSizeToBytes(
      Number($<HTMLInputElement>('targetValue').value),
      $<HTMLSelectElement>('targetUnit').value as 'MB' | 'GB',
    );
  }

  function readSettings(): CompressSettings {
    const fps = $<HTMLSelectElement>('fps').value;
    return {
      mode: radio('mode') === 'target' ? 'target' : 'preset',
      preset: (radio('preset') || DEFAULT_SETTINGS.preset) as PresetId,
      resolution: $<HTMLSelectElement>('resolution').value as ResolutionId,
      targetBytes: targetBytes() ?? DEFAULT_SETTINGS.targetBytes,
      codec: (radio('codec') || 'h264') as Codec,
      crf: $<HTMLInputElement>('crfOn').checked ? Number($<HTMLInputElement>('crf').value) : null,
      fps: fps ? Number(fps) : null,
      muteAudio: $<HTMLInputElement>('mute').checked,
    };
  }

  /** Explains the size target, and returns what's wrong with it (null when it's fine). */
  function refreshTargetHint(): string | null {
    const hint = $('targetHint');
    if (!file || !info) {
      hint.textContent = '';
      return null;
    }
    const bytes = targetBytes();
    const problem = targetProblem(bytes, file.size, info, $<HTMLInputElement>('mute').checked);

    if (problem) hint.textContent = problem;
    else if (bytes) {
      hint.textContent = `${formatBytes(file.size)} to about ${formatBytes(bytes)}, ${savedPercent(file.size, bytes)}% smaller. The result can land a little under the target.`;
    }
    hint.classList.toggle('text-danger', problem !== null);
    hint.classList.toggle('text-muted', problem === null);
    return problem;
  }

  function syncMode() {
    const target = radio('mode') === 'target';
    $('presetPanel').hidden = target;
    $('targetPanel').hidden = !target;
    $('crfRow').hidden = target;
    refreshTargetHint();
  }

  function syncCrf() {
    const on = $<HTMLInputElement>('crfOn').checked;
    const slider = $<HTMLInputElement>('crf');
    slider.disabled = !on;
    $('crfHint').textContent = on
      ? `Quality level ${slider.value}. Lower numbers look better and make bigger files.`
      : 'Lower numbers look better and make bigger files.';
  }

  // ---------- compressing ----------

  let firstProgressAt = 0;

  function setProgress(fraction: number) {
    const percent = Math.round(fraction * 100);
    $('percent').textContent = `${percent}%`;
    $('barFill').style.width = `${percent}%`;
    $('bar').setAttribute('aria-valuenow', String(percent));
    if (!firstProgressAt && fraction > 0) firstProgressAt = performance.now();
    if (firstProgressAt && fraction > 0.05 && fraction < 1) {
      const elapsed = (performance.now() - firstProgressAt) / 1000;
      $('eta').textContent = etaText((elapsed * (1 - fraction)) / fraction);
    }
  }

  async function compress() {
    if (!file || !info) return;
    settings = readSettings();
    if (settings.mode === 'target' && refreshTargetHint()) {
      $('targetValue').focus();
      return;
    }

    // Very large results are written straight to disk. The picker needs the click that started this.
    let saveTo: FileSystemFileHandle | undefined;
    const picker = (window as unknown as { showSaveFilePicker?: SavePicker }).showSaveFilePicker;
    if (picker && shouldSaveToDisk(settings, info)) {
      try {
        saveTo = await picker.call(window, {
          suggestedName: `${file.name.replace(/\.[^.]+$/, '') || 'video'}-compressed.mp4`,
          types: [{ description: 'MP4 video', accept: { 'video/mp4': ['.mp4'] } }],
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    cancelRequested = false;
    firstProgressAt = 0;
    $('eta').textContent = '';
    setProgress(0);
    setState('working');
    announce('Compressing. This can take a few minutes.');

    const source = file;
    try {
      const { Engine: EngineClass } = await loadEngine();
      if (cancelRequested) {
        announce('Cancelled.');
        setState('ready');
        return;
      }
      engine ??= new EngineClass();
      const { blob, elapsedMs, warnings, savedToDisk } = await engine.compress(source, settings, info, setProgress, {
        saveTo,
        onRetry: (message) => {
          firstProgressAt = 0;
          $('eta').textContent = message;
          announce(message);
        },
      });
      if (file !== source) return;
      showResult(source, blob, elapsedMs, warnings, savedToDisk ? (saveTo?.name ?? null) : null);
    } catch (error) {
      if (file !== source) return;
      if (error instanceof Error && error.name === 'EngineError' && (error as { kind?: string }).kind === 'cancelled') {
        announce('Cancelled.');
        setState('ready');
        return;
      }
      showError(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    }
  }

  function showResult(source: File, blob: Blob, elapsedMs: number, warnings: string[], savedAs: string | null) {
    releaseResult();
    resultUrl = URL.createObjectURL(blob);

    const before = source.size;
    const after = blob.size;
    const saved = savedPercent(before, after);
    const smaller = after < before;
    const baseName = source.name.replace(/\.[^.]+$/, '') || 'video';

    $('savedBig').textContent = smaller ? `−${saved}%` : 'No savings';
    $('savedLine').textContent = smaller
      ? `Your video went from ${formatBytes(before)} to ${formatBytes(after)} in ${tookText(elapsedMs)}.`
      : `This video was already well compressed, so the result is ${Math.abs(saved)}% bigger. Try the smallest file setting or a lower resolution.`;
    $('sizeBefore').textContent = formatBytes(before);
    $('sizeAfter').textContent = formatBytes(after);
    $('sizeBar').setAttribute(
      'aria-label',
      smaller
        ? `The compressed video is ${100 - saved}% of the original size`
        : 'The compressed video is not smaller than the original',
    );

    // Draw the bar full, then squeeze it down on the next frame so the shrink is visible.
    const kept = $('sizeBarKept');
    kept.style.transition = 'none';
    kept.style.width = '100%';
    $('sizeBarSaved').style.display = smaller ? '' : 'none';

    const download = $<HTMLAnchorElement>('download');
    download.href = resultUrl;
    download.download = `${baseName}-compressed.mp4`;
    download.textContent = smaller ? 'Download compressed video' : 'Download anyway';
    download.hidden = savedAs !== null;

    $<HTMLVideoElement>('preview').src = `${resultUrl}#t=0.1`;
    const notes = [...warnings];
    if (savedAs) notes.unshift(`Saved to your computer as ${savedAs}, in the place you chose.`);
    if (settings.codec === 'h265') {
      notes.push(
        "H.265 files are smaller, but some players and browsers can't open them. If the preview stays blank, compress again with H.264.",
      );
    }
    const note = $('doneNote');
    note.hidden = notes.length === 0;
    note.textContent = notes.join(' ');

    setState('done');
    announce(smaller ? `Done. Saved ${saved} percent.` : 'Done. The result is not smaller than the original.');

    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        kept.style.transition = '';
        if (smaller) kept.style.width = `${Math.max((after / before) * 100, 2)}%`;
      }),
    );
  }

  // ---------- wiring ----------

  const input = $<HTMLInputElement>('input');
  input.addEventListener('change', () => {
    const picked = input.files?.[0];
    if (picked) void selectFile(picked);
  });

  const drop = $('drop');
  const setOver = (over: boolean) => (drop.dataset.over = String(over));
  const canPick = () => root.dataset.state === 'idle' || root.dataset.state === 'ready';
  // Stop the browser from opening a file that is dropped outside the drop zone.
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());
  root.addEventListener('dragenter', () => canPick() && setOver(true));
  root.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (canPick()) setOver(true);
  });
  root.addEventListener('dragleave', (e) => {
    if (!root.contains(e.relatedTarget as Node | null)) setOver(false);
  });
  root.addEventListener('drop', (e) => {
    e.preventDefault();
    setOver(false);
    const dropped = e.dataTransfer?.files[0];
    if (dropped && canPick()) void selectFile(dropped);
  });

  document.addEventListener('paste', (e) => {
    const pasted = e.clipboardData?.files[0];
    if (pasted && isVideo(pasted) && canPick()) void selectFile(pasted);
  });

  root.addEventListener('click', (e) => {
    const action = (e.target as HTMLElement).closest<HTMLElement>('[data-action]')?.dataset.action;
    if (action === 'compress') void compress();
    else if (action === 'cancel') {
      cancelRequested = true;
      engine?.cancel();
    }
    else if (action === 'adjust') {
      releaseResult();
      setState(file ? 'ready' : 'idle');
    } else if (action === 'change-file' || action === 'another') {
      releaseFile();
      setState('idle');
    }
  });

  root.addEventListener('input', (e) => {
    const target = e.target as HTMLElement;
    if (target.matches('input[name="mode"]')) syncMode();
    else if (target.matches('[data-el="targetValue"], [data-el="targetUnit"], [data-el="mute"]')) refreshTargetHint();
    else if (target.matches('[data-el="crfOn"], [data-el="crf"]')) syncCrf();
    else if (target.matches('[data-el="resolution"]')) {
      autoResolution = false;
      $('resolutionHint').textContent = RESOLUTION_HINT;
    }
  });

  // Keep the manual quality slider in step with the chosen preset.
  root.querySelectorAll('input[name="preset"]').forEach((el) =>
    el.addEventListener('change', () => {
      $<HTMLInputElement>('crf').value = String(PRESETS[radio('preset') as PresetId].crf);
      syncCrf();
    }),
  );

  syncMode();
  syncCrf();

  if (!supportsCompression()) {
    showError("This browser can't compress video yet. Try the latest Chrome, Edge, Safari or Firefox on a computer.");
  } else {
    setState('idle', false);
    // Fetch the video library once the page is idle, so choosing a file feels instant. If that
    // fails, it is tried again (and explained) when a file is chosen.
    const warm = () => void loadEngine().catch(() => {});
    if ('requestIdleCallback' in window) requestIdleCallback(warm);
    else setTimeout(warm, 2000);
    void supportsHevcEncode().then((ok) => {
      $('hevcOption').hidden = !ok;
    });
  }
}
