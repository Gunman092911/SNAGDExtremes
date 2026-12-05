let viewer = null;
let previousFocus = null;
let previousOverflow = '';

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function closeViewer() {
    if (!viewer || viewer.overlay.hidden) return;
    viewer.overlay.hidden = true;
    document.body.classList.remove('snagd-avatar-preview-open');
    document.body.style.overflow = previousOverflow;
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    previousFocus = null;
}

function createViewer() {
    const overlay = makeElement('div', 'snagd-avatar-lightbox');
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Profile picture preview');

    const close = makeElement('button', 'snagd-avatar-lightbox-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close image preview');
    close.addEventListener('click', closeViewer);

    const content = makeElement('div', 'snagd-avatar-lightbox-content');
    const image = makeElement('img', 'snagd-avatar-lightbox-image');
    image.alt = 'Profile picture';
    const name = makeElement('strong', 'snagd-avatar-lightbox-name', '');
    const actions = makeElement('div', 'snagd-avatar-lightbox-actions');

    const original = makeElement('a', 'snagd-avatar-lightbox-action', 'Open original');
    original.target = '_blank';
    original.rel = 'noopener noreferrer';
    const save = makeElement('a', 'snagd-avatar-lightbox-action', 'Save image');

    actions.append(original, save);
    content.append(image, name, actions);
    overlay.append(close, content);
    overlay.addEventListener('click', event => {
        if (event.target === overlay) closeViewer();
    });
    document.body.appendChild(overlay);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeViewer();
    });

    return { overlay, close, image, name, original, save };
}

export function showAvatarPreview(source, displayName, filename) {
    if (typeof document === 'undefined' || !source) return;
    let url;
    try {
        url = new URL(source, window.location.href);
    } catch {
        return;
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return;

    if (!viewer) viewer = createViewer();
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;

    const label = String(displayName || 'Profile picture');
    viewer.image.src = url.href;
    viewer.image.alt = label + ' profile picture';
    viewer.name.textContent = label;
    viewer.overlay.setAttribute('aria-label', label + ' profile picture preview');
    viewer.original.href = url.href;
    viewer.save.href = url.href;
    viewer.save.download = String(filename || 'player') + '-avatar';

    document.body.style.overflow = 'hidden';
    document.body.classList.add('snagd-avatar-preview-open');
    viewer.overlay.hidden = false;
    viewer.close.focus();
}
