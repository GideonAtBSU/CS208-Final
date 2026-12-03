// icons.js
const ICON_EXT = '.png';
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function updateIcons() {
  const suffix = darkQuery.matches ? 'dark' : 'light';
  document.querySelectorAll('.icon').forEach(icon => {
    icon.src = `${icon.dataset.icon}-${suffix}${ICON_EXT}`;
  });
}

updateIcons();
darkQuery.addEventListener('change', updateIcons);