document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.search-form input[name="q"]').forEach(function (input) {
        if (input.value) {
            input.focus();
            input.setSelectionRange(input.value.length, input.value.length);
        }
    });

    document.querySelectorAll('.alert').forEach(function (alert) {
        setTimeout(function () {
            alert.classList.remove('show');
        }, 4000);
    });

    var themeRoot = document.documentElement;
    var themeMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var themeKey = 'matchday-theme';

    function readThemeMode() {
        try {
            var stored = localStorage.getItem(themeKey);
            return stored === 'dark' || stored === 'system' || stored === 'light' ? stored : 'light';
        } catch (e) {
            return 'light';
        }
    }

    function resolveTheme(mode) {
        return mode === 'dark' || (mode === 'system' && themeMedia && themeMedia.matches) ? 'dark' : 'light';
    }

    function syncThemeButtons(mode) {
        document.querySelectorAll('[data-theme-choice]').forEach(function (button) {
            var active = button.getAttribute('data-theme-choice') === mode;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    function applyTheme(mode) {
        var resolved = resolveTheme(mode);
        themeRoot.setAttribute('data-theme', resolved);
        themeRoot.setAttribute('data-bs-theme', resolved);
        themeRoot.classList.toggle('dark', resolved === 'dark');
        syncThemeButtons(mode);
    }

    document.querySelectorAll('[data-theme-choice]').forEach(function (button) {
        button.addEventListener('click', function () {
            var mode = button.getAttribute('data-theme-choice');
            try {
                localStorage.setItem(themeKey, mode);
            } catch (e) {}
            applyTheme(mode);
        });
    });

    if (themeMedia) {
        var onThemeMediaChange = function () {
            if (readThemeMode() === 'system') {
                applyTheme('system');
            }
        };
        if (themeMedia.addEventListener) {
            themeMedia.addEventListener('change', onThemeMediaChange);
        } else if (themeMedia.addListener) {
            themeMedia.addListener(onThemeMediaChange);
        }
    }

    window.addEventListener('storage', function (event) {
        if (event.key === themeKey) {
            applyTheme(readThemeMode());
        }
    });

    applyTheme(readThemeMode());

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
        return;
    }

    var targets = document.querySelectorAll('.stat-card, .panel, .page-toolbar, .grid-2 > *');
    if (!targets.length) {
        return;
    }

    targets.forEach(function (el, index) {
        el.classList.add('reveal');
        el.style.setProperty('--reveal-delay', (index % 6) * 60 + 'ms');
    });

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function (el) {
        observer.observe(el);
    });
});
