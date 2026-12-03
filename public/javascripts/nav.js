const toggle = document.querySelectorAll('.nav-toggle');
const nav = document.getElementById('site-nav');

if (toggle && nav) {
    function setOpen(btn, open) {
        btn.setAttribute('aria-expanded', String(open));
        nav.classList.toggle('open', open);
    }

    toggle.forEach((btn) => {
        btn.addEventListener('click', () => {
            setOpen(btn, btn.getAttribute('aria-expanded') !== 'true');
        });
    });

    // Escape closes the menu and returns focus to the button
    document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
        setOpen(false);
        toggle.focus();
    }
    });

    // Close after choosing a link
    nav.addEventListener('click', (e) => {
        if (e.target.closest('a')) setOpen(false);
    });

    // Reset if the window grows past the mobile breakpoint
    window.matchMedia('(width > 768px)').addEventListener('change', (e) => {
        if (e.matches) setOpen(false);
    });
}