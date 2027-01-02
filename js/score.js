/**
 * Pointercrate-compatible Demonlist score curve.
 *
 * A full completion is worth the placement's base score. Main-list progress
 * records (positions 1-75) receive an exponential fraction of that score,
 * starting at one tenth of the base score at the qualification threshold.
 * Extended-list progress records and placements beyond #150 award no points.
 *
 * Source: Pointercrate's current Demon::score implementation.
 */

const scale = 3;

/**
 * Calculate the score awarded for a record at a given list position.
 * @param {number} rank Current list position (1-based)
 * @param {number} percent Record percentage
 * @param {number|string} minPercent Minimum qualifying percentage
 * @returns {number} Unrounded Pointercrate points
 */
export function score(rank, percent, minPercent = 100) {
    const position = Number(rank);
    const progress = Number(percent);
    const rawRequirement = minPercent === '' || minPercent === null || minPercent === undefined
        ? 100
        : Number(minPercent);
    const requirement = Number.isFinite(rawRequirement)
        ? Math.min(100, Math.max(0, rawRequirement))
        : 100;

    if (!Number.isFinite(position) || !Number.isFinite(progress)) return 0;
    if (!Number.isInteger(position) || position < 1 || position > 150) return 0;
    if (progress < 0 || progress > 100) return 0;

    // Pointercrate only awards progress points on the Main List (#1-75).
    if (position > 75 && progress !== 100) return 0;
    if (progress < requirement) return 0;

    let beatenScore = 0;
    if (position >= 56 && position <= 150) {
        beatenScore = 1.039035131 *
            ((185.7 * Math.exp(-0.02715 * position)) + 14.84);
    } else if (position >= 36 && position <= 55) {
        beatenScore = 1.0371139743 *
            ((212.61 * Math.pow(1.036, 1 - position)) + 25.071);
    } else if (position >= 21 && position <= 35) {
        beatenScore = (
            (250 - 83.389) * Math.pow(1.0099685, 2 - position) - 31.152
        ) * 1.0371139743;
    } else if (position >= 4 && position <= 20) {
        beatenScore = (
            (326.1 * Math.exp(-0.0871 * position)) + 51.09
        ) * 1.037117142;
    } else if (position >= 1 && position <= 3) {
        beatenScore = (-18.2899079915 * position) + 368.2899079915;
    }

    if (!Number.isFinite(beatenScore) || beatenScore <= 0) return 0;
    if (progress === 100) return beatenScore;

    // The completion branch above handles a 100% requirement without a
    // divide-by-zero. A non-completion can never qualify when requirement=100.
    if (requirement >= 100) return 0;

    return (
        beatenScore *
        Math.pow(5, (progress - requirement) / (100 - requirement))
    ) / 10;
}

/** Round only for presentation; totals are accumulated using raw points. */
export function round(num) {
    const value = Number(num);
    if (!Number.isFinite(value)) return 0;
    return Number(value.toFixed(scale));
}


/**
 * Score a level using external difficulty data when available.
 *
 * Full completions use AREDL's official per-level completion points.
 * Partial progress uses Pointercrate-style exponential scaling against
 * that AREDL point base, and only on AREDL Main List ranks #1-75.
 * If the AREDL points field is missing, fall back to the existing
 * Pointercrate curve using AREDL rank, then SNALIST local placement.
 */
export function scoreForLevel(level, localRank, percent, minPercent = 100) {
    const progress = Number(percent);
    const rawRequirement = minPercent === '' || minPercent === null || minPercent === undefined
        ? 100
        : Number(minPercent);
    const requirement = Number.isFinite(rawRequirement)
        ? Math.min(100, Math.max(0, rawRequirement))
        : 100;

    if (!Number.isFinite(progress) || progress < 0 || progress > 100) return 0;
    if (progress < requirement) return 0;

    // Rated levels use the exact AREDL points value. Unrated levels use the
    // same-scale placement estimate assigned in fetchList().
    const comparablePoints = Number(level?.scorePoints);
    if (Number.isFinite(comparablePoints) && comparablePoints > 0) {
        if (progress === 100) return comparablePoints;
        // SNALIST's own Main List follows Pointercrate-style partial scoring.
        // AREDL itself awards points for full completions, not partial runs.
        const position = Number(localRank);
        if (!Number.isInteger(position) || position < 1 || position > 75 || requirement >= 100) return 0;
        return (
            comparablePoints *
            Math.pow(5, (progress - requirement) / (100 - requirement))
        ) / 10;
    }

    // Safe fallback if the AREDL snapshot cannot be loaded at all.
    return score(localRank, progress, requirement);
}
