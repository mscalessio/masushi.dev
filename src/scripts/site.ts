type Theme = 'light' | 'dark';

function isTheme(value: string | undefined): value is Theme {
  return value === 'light' || value === 'dark';
}

function nextTheme(theme: Theme): Theme {
  switch (theme) {
    case 'light':
      return 'dark';
    case 'dark':
      return 'light';
    default: {
      const unreachable: never = theme;
      return unreachable;
    }
  }
}

function currentTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return isTheme(value) ? value : 'light';
}

function syncToggle(button: HTMLButtonElement, theme: Theme): void {
  const dark = theme === 'dark';
  button.setAttribute('aria-pressed', dark ? 'true' : 'false');
  button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}

function setupTheme(): void {
  const button = document.querySelector<HTMLButtonElement>('#theme-toggle');
  if (!button) return;
  syncToggle(button, currentTheme());
  button.addEventListener('click', () => {
    const theme = nextTheme(currentTheme());
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Storage can be blocked. The choice still applies to this view.
    }
    syncToggle(button, theme);
  });
}

function setupCopyButtons(): void {
  document.querySelectorAll<HTMLElement>('pre').forEach((pre) => {
    if (pre.querySelector('.copy-code')) return;
    const code = pre.querySelector('code');
    if (!code) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-code';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code');

    let timer = 0;
    button.addEventListener('click', () => {
      window.clearTimeout(timer);
      const text = code.innerText;
      void navigator.clipboard.writeText(text).then(
        () => {
          button.textContent = 'Copied';
          button.setAttribute('aria-label', 'Copied');
          timer = window.setTimeout(() => {
            button.textContent = 'Copy';
            button.setAttribute('aria-label', 'Copy code');
          }, 2000);
        },
        () => {
          button.textContent = 'Failed';
          button.setAttribute('aria-label', 'Copy failed');
          timer = window.setTimeout(() => {
            button.textContent = 'Copy';
            button.setAttribute('aria-label', 'Copy code');
          }, 2000);
        },
      );
    });

    pre.append(button);
  });
}

setupTheme();
setupCopyButtons();
