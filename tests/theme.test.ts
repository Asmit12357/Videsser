import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import {
  BOOT_SCRIPT,
  THEME_KEY,
  activeTheme,
  choiceAfterToggle,
  saveTheme,
  savedTheme,
  type ThemeStore,
} from '../src/lib/theme';

function fakeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const store: ThemeStore & { data: Map<string, string> } = {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  return store;
}

/** A store like the one in a browser that blocks site data: every call throws. */
const blockedStore: ThemeStore = {
  getItem: () => {
    throw new DOMException('Access is denied', 'SecurityError');
  },
  setItem: () => {
    throw new DOMException('Access is denied', 'SecurityError');
  },
  removeItem: () => {
    throw new DOMException('Access is denied', 'SecurityError');
  },
};

describe('savedTheme', () => {
  it('returns the choice that was saved', () => {
    expect(savedTheme(fakeStore({ [THEME_KEY]: 'dark' }))).toBe('dark');
    expect(savedTheme(fakeStore({ [THEME_KEY]: 'light' }))).toBe('light');
  });

  it('means "follow the device" when nothing was saved', () => {
    expect(savedTheme(fakeStore())).toBeNull();
  });

  it('ignores values it does not know', () => {
    for (const junk of ['', 'blue', 'DARK', 'system', 'null', '{"theme":"dark"}']) {
      expect(savedTheme(fakeStore({ [THEME_KEY]: junk }))).toBeNull();
    }
  });

  it('does not break when storage is missing or blocked', () => {
    expect(savedTheme(undefined)).toBeNull();
    expect(savedTheme(blockedStore)).toBeNull();
  });
});

describe('saveTheme', () => {
  it('remembers a choice', () => {
    const store = fakeStore();
    saveTheme(store, 'dark');
    expect(store.data.get(THEME_KEY)).toBe('dark');
    saveTheme(store, 'light');
    expect(store.data.get(THEME_KEY)).toBe('light');
  });

  it('forgets the choice when given null', () => {
    const store = fakeStore({ [THEME_KEY]: 'dark' });
    saveTheme(store, null);
    expect(store.data.has(THEME_KEY)).toBe(false);
  });

  it('does not break when storage is missing or blocked', () => {
    expect(() => saveTheme(undefined, 'dark')).not.toThrow();
    expect(() => saveTheme(blockedStore, 'dark')).not.toThrow();
    expect(() => saveTheme(blockedStore, null)).not.toThrow();
  });
});

describe('activeTheme', () => {
  it('uses the saved choice, whatever the device prefers', () => {
    expect(activeTheme('dark', false)).toBe('dark');
    expect(activeTheme('light', true)).toBe('light');
  });

  it('follows the device when nothing is saved', () => {
    expect(activeTheme(null, true)).toBe('dark');
    expect(activeTheme(null, false)).toBe('light');
  });
});

describe('choiceAfterToggle', () => {
  it.each([
    // showing, device is dark, what gets remembered
    ['light', false, 'dark'], // light device, going dark: remember it
    ['dark', false, null], // light device, back to light: that is the device, so forget the choice
    ['dark', true, 'light'], // dark device, going light: remember it
    ['light', true, null], // dark device, back to dark: that is the device, so forget the choice
  ] as const)('showing %s on a device with dark=%s remembers %s', (active, deviceDark, expected) => {
    expect(choiceAfterToggle(active, deviceDark)).toBe(expected);
  });

  it('never leaves anyone stuck: two presses end up following the device again', () => {
    for (const deviceDark of [false, true]) {
      const store = fakeStore();
      for (let press = 0; press < 2; press++) {
        const active = activeTheme(savedTheme(store), deviceDark);
        saveTheme(store, choiceAfterToggle(active, deviceDark));
      }
      expect(savedTheme(store)).toBeNull();
      expect(store.data.size).toBe(0);
    }
  });

  it('flips the theme on every press', () => {
    for (const deviceDark of [false, true]) {
      const store = fakeStore();
      let shown = activeTheme(savedTheme(store), deviceDark);
      for (let press = 0; press < 6; press++) {
        saveTheme(store, choiceAfterToggle(shown, deviceDark));
        const next = activeTheme(savedTheme(store), deviceDark);
        expect(next).not.toBe(shown);
        shown = next;
      }
    }
  });
});

describe('BOOT_SCRIPT (runs in <head> before the page paints)', () => {
  /** Runs the script the way a page would, and returns what it put on <html data-theme>. */
  function boot(globals: object) {
    const dataset: Record<string, string> = {};
    const context = { document: { documentElement: { dataset } } };
    // Copy the property descriptors, not the values: a getter that throws must only fire inside the script.
    Object.defineProperties(context, Object.getOwnPropertyDescriptors(globals));
    runInNewContext(BOOT_SCRIPT, context);
    return dataset.theme;
  }

  it('applies a saved choice so the wrong theme never flashes', () => {
    expect(boot({ localStorage: fakeStore({ [THEME_KEY]: 'dark' }) })).toBe('dark');
    expect(boot({ localStorage: fakeStore({ [THEME_KEY]: 'light' }) })).toBe('light');
  });

  it('leaves the page following the device when there is no choice', () => {
    expect(boot({ localStorage: fakeStore() })).toBeUndefined();
  });

  it('ignores values it does not know', () => {
    expect(boot({ localStorage: fakeStore({ [THEME_KEY]: 'blue' }) })).toBeUndefined();
  });

  it('agrees with saveTheme about where the choice lives', () => {
    const store = fakeStore();
    saveTheme(store, 'dark');
    expect(boot({ localStorage: store })).toBe('dark');
  });

  it('does not break the page when storage is blocked', () => {
    expect(boot({ localStorage: blockedStore })).toBeUndefined();
    const denied = {};
    Object.defineProperty(denied, 'localStorage', {
      enumerable: true,
      get() {
        throw new DOMException('Access is denied', 'SecurityError');
      },
    });
    expect(() => boot(denied)).not.toThrow();
  });
});
