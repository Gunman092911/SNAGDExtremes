let viewer = null;
let previousFocus = null;
let previousOverflow = '';

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function normalizeImageUrl(source) {
    try {
        const url = new URL(source, window.location.href);
        if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

        // Discord's CDN accepts a size parameter. Ask it for a larger rendition
        // when the stored image URL was saved with a small thumbnail size.
        if ((url.hostname === 'cdn.discordapp.com' || url.hostname === 'media.discordapp.net')
            && url.pathname.includes('/avatars/')) {
            url.searchParams.set('size', '1024');
        }
        return url.href;
    } catch {
        return null;
    }
}

function restorePageState() {
    document.body.style.overflow = previousOverflow;
    document.body.classList.remove('snagd-avatar-preview-open');
    if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
    }
    previousFocus = null;
}

function createViewer() {
    const dialog = element('dialog', 'snagd-avatar-dialog');
    dialog.setAttribute('aria-label', 'Profile picture preview');

    const close = element('button', 'snagd-avatar-dialog-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close image preview');
    close.addEventListener('click', () => dialog.close());

    const card = element('div', 'snagd-avatar-dialog-card');
    const avatar = element('div', 'snagd-avatar-dialog-avatar');
    const image = element('img', 'snagd-avatar-dialog-image');
    image.alt = 'Profile picture';
    const decoration = element('img', 'snagd-avatar-dialog-decoration');
    decoration.alt = '';
    decoration.hidden = true;
    avatar.append(image, decoration);

    const name = element('strong', 'snagd-avatar-dialog-name', '');
    const actions = element('div', 'snagd-avatar-dialog-actions');
    const original = element('a', 'snagd-avatar-dialog-action', 'Open original');
    original.target = '_blank';
    original.rel = 'noopener noreferrer';
    const save = element('a', 'snagd-avatar-dialog-action', 'Save image');

    actions.append(original, save);
    card.append(avatar, name, actions);
    dialog.append(close, card);

    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', restorePageState);
    document.body.appendChild(dialog);

    return { dialog, close, image, decoration, name, original, save };
}

export function showAvatarPreview(source, displayName, filename, decorationSource = '') {
    if (typeof document === 'undefined' || !source) return;

    const imageUrl = normalizeImageUrl(source);
    if (!imageUrl) return;

    const decorationUrl = decorationSource ? normalizeImageUrl(decorationSource) : null;
    if (!viewer) viewer = createViewer();

    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;

    const label = String(displayName || 'Profile picture');
    const file = String(filename || 'player');

    viewer.image.src = imageUrl;
    viewer.image.alt = label + ' profile picture';
    viewer.name.textContent = label;

    if (decorationUrl) {
        viewer.decoration.src = decorationUrl;
        viewer.decoration.hidden = false;
    } else {
        viewer.decoration.removeAttribute('src');
        viewer.decoration.hidden = true;
    }

    viewer.original.href = imageUrl;
    viewer.save.href = imageUrl;
    viewer.save.download = file + '-avatar';

    document.body.style.overflow = 'hidden';
    document.body.classList.add('snagd-avatar-preview-open');

    if (!viewer.dialog.open) {
        try {
            viewer.dialog.showModal();
            viewer.close.focus();
        } catch (error) {
            restorePageState();
            console.error('Could not open avatar preview:', error);
        }
    }
}
