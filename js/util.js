// https://stackoverflow.com/questions/3452546/how-do-i-get-the-youtube-video-id-from-a-url
export function getYoutubeIdFromUrl(url) {
    return url.match(
        /.*(?:youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=)([^#\&\?]*).*/,
    )?.[1] ?? '';
}

export function embed(video) {
    return `https://www.youtube.com/embed/${getYoutubeIdFromUrl(video)}`;
}

// Convert supported Medal share URLs into Medal's embeddable clip route.
// Medal uses /clip/{id} for iframe embeds (share pages commonly use /clips/{id}).
export function getMedalEmbedUrl(value) {
    if (!value) return '';
    try {
        const url = new URL(String(value));
        if (!/^([a-z0-9-]+\\.)*medal\\.tv$/i.test(url.hostname) || !['https:', 'http:'].includes(url.protocol)) return '';
        const parts = url.pathname.split('/').filter(Boolean);
        const clipIndex = parts.findIndex(part => part === 'clip' || part === 'clips');
        const clipId = parts[clipIndex + 1];
        if (clipIndex < 0 || !clipId || !/^[a-z0-9_-]+$/i.test(clipId)) return '';
        const gameIndex = parts.indexOf('games');
        const gameSlug = gameIndex >= 0 && gameIndex + 2 === clipIndex ? parts[gameIndex + 1] : '';
        const prefix = gameSlug ? 'games/' + encodeURIComponent(gameSlug) + '/' : '';
        return 'https://medal.tv/' + prefix + 'clip/' + encodeURIComponent(clipId);
    } catch {
        return '';
    }
}

export function localize(num) {
    return num.toLocaleString(undefined, { minimumFractionDigits: 3 });
}

export function getThumbnailFromId(id) {
    return `https://img.youtube.com/vi/${id}/mqdefault.jpg`;
}

// https://stackoverflow.com/questions/2450954/how-to-randomize-shuffle-a-javascript-array
export function shuffle(array) {
    let currentIndex = array.length, randomIndex;

    // While there remain elements to shuffle.
    while (currentIndex != 0) {
        // Pick a remaining element.
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        // And swap it with the current element.
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex],
            array[currentIndex],
        ];
    }

    return array;
}
