// Fullscreen the document so the HUD, menus and touch controls stay with the canvas.
export function setupFullscreen() {
  const root = document.documentElement;
  const request = root.requestFullscreen ?? root.webkitRequestFullscreen;
  const exit = document.exitFullscreen ?? document.webkitExitFullscreen;
  if (
    !request ||
    !exit ||
    (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) === false
  )
    return false;

  const icon = document.getElementById('full');
  const option = document.getElementById('fullOption');
  const active = () => !!(document.fullscreenElement ?? document.webkitFullscreenElement);
  function sync() {
    const full = active();
    const label = full ? 'Exit full screen' : 'Full screen';
    option.textContent = label;
    icon.title = label + ' (Alt+Enter)';
    icon.setAttribute('aria-label', label);
    icon
      .querySelector('path')
      .setAttribute(
        'd',
        full
          ? 'M7 2h3v8H2V7h5zm7 0h3v5h5v3h-8zM2 14h8v8H7v-5H2zm12 0h8v3h-5v5h-3z'
          : 'M2 2h8v3H5v5H2zm12 0h8v8h-3V5h-5zM2 14h3v5h5v3H2zm17 0h3v8h-8v-3h5z',
      );
  }
  async function toggle() {
    try {
      if (active()) await exit.call(document);
      else await request.call(root);
    } catch {
      // A denied request leaves the current screen and controls intact.
      sync();
    }
  }
  icon.hidden = false;
  icon.onclick = option.onclick = toggle;
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
  document.addEventListener('keydown', (e) => {
    if (
      !e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.key !== 'Enter' ||
      e.target instanceof HTMLInputElement
    )
      return;
    e.preventDefault();
    if (!e.repeat) toggle();
  });
  sync();
  return true;
}
