export function getTheme() {
    const applied = document.documentElement.dataset.theme;
    if (applied === 'light' || applied === 'dark') return applied;
    try {
        const saved = localStorage.getItem('hopon-theme');
        if (saved === 'light' || saved === 'dark') return saved;
    } catch { /* Use the theme already applied to the page. */ }
    return 'light';
}

export function setTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    document.cookie = `hopon-theme=${next};path=/;max-age=31536000;SameSite=Lax`;
    try {
        localStorage.setItem('hopon-theme', next);
    } catch {
        // The theme still works when the browser blocks persistent storage.
    }
    return next;
}

export function toggleTheme() {
    return setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
}
