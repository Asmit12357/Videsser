export type Theme = 'light' | 'dark';

/** The part of localStorage this module uses, so tests can pass in a fake. */
export type ThemeStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const THEME_KEY = 'theme';

/**
 * Runs in <head> before the page paints, so a saved choice never flashes the wrong theme first.
 * It is a string because it has to be inlined into the HTML; tests run it to keep it honest.
 */
export const BOOT_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

/** The saved choice, or null when the person hasn't picked one (the site then follows the device). */
export function savedTheme(store: ThemeStore | undefined): Theme | null {
  try {
    const value = store?.getItem(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null; // some browsers block site data, and then there is simply no saved choice
  }
}

export function saveTheme(store: ThemeStore | undefined, choice: Theme | null): void {
  try {
    if (choice) store?.setItem(THEME_KEY, choice);
    else store?.removeItem(THEME_KEY);
  } catch {
    // The button still works for this visit, it just isn't remembered.
  }
}

export function activeTheme(saved: Theme | null, deviceDark: boolean): Theme {
  return saved ?? (deviceDark ? 'dark' : 'light');
}

/**
 * What to remember after the button is pressed. Switching to the theme the device already uses
 * clears the choice instead of saving it, so the site goes back to following the device and
 * nobody ends up stuck on one theme.
 */
export function choiceAfterToggle(active: Theme, deviceDark: boolean): Theme | null {
  const next: Theme = active === 'dark' ? 'light' : 'dark';
  return next === (deviceDark ? 'dark' : 'light') ? null : next;
}

function browserStore(): ThemeStore | undefined {
  try {
    return localStorage;
  } catch {
    return undefined; // in some browsers even reading `localStorage` throws
  }
}

/** Wires up the header button. The colors themselves switch in CSS, from <html data-theme>. */
export function initTheme(button: HTMLElement): void {
  const root = document.documentElement;
  const store = browserStore();
  const device = matchMedia('(prefers-color-scheme: dark)');

  // <html data-theme> is what the page is showing, so it also works when the choice can't be saved.
  const showing = (): Theme => {
    const set = root.dataset.theme;
    return activeTheme(set === 'light' || set === 'dark' ? set : null, device.matches);
  };
  const syncButton = () => button.setAttribute('aria-pressed', String(showing() === 'dark'));

  /** Shows a choice: sets <html data-theme>, or clears it to follow the device, and updates the button. */
  function show(choice: Theme | null) {
    if (choice) root.dataset.theme = choice;
    else delete root.dataset.theme;
    syncButton();
  }

  /** Changes the theme of a page that is already showing. */
  function switchTo(choice: Theme | null) {
    // Buttons and tiles fade their colors while the text around them switches at once, so for a
    // moment the colors would not match. Switch everything together, with transitions off.
    root.classList.add('theme-switching');
    show(choice);
    void root.offsetHeight; // applies the new colors now, while the transitions are still off
    root.classList.remove('theme-switching');
  }

  show(savedTheme(store)); // normally already done by BOOT_SCRIPT; this is the safety net

  button.addEventListener('click', () => {
    const next = choiceAfterToggle(showing(), device.matches);
    saveTheme(store, next);
    switchTo(next);
  });

  // The device can switch while the page is open (sunset, or a settings change).
  device.addEventListener('change', syncButton);
  // Another tab changed the choice.
  addEventListener('storage', (event) => {
    if (event.key === THEME_KEY || event.key === null) switchTo(savedTheme(store));
  });
}
