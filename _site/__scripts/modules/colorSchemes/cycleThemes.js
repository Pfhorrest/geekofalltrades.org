const MINUTES_PER_DAY = 24 * 60;
const GRAY_WINDOW = 24;
// Times at which the automatic theme changes.
const TRANSITIONS = [
    0, // Midnight
    3 * 60, // 3 AM
    9 * 60, // 9 AM
    12 * 60, // Noon
    15 * 60, // 3 PM
    21 * 60, // 9 PM
];
/**
 * Determine the automatic theme for a given local time.
 *
 * @param date The date/time to evaluate (defaults to now).
 * @returns The name of the appropriate theme.
 */
export const getThemeForTime = (date = new Date()) => {
    const minuteOfDay = date.getHours() * 60 + date.getMinutes();
    // Check whether we're within 24 minutes of any transition.
    // Circular distance accounts for the transition at midnight.
    const nearTransition = TRANSITIONS.some((transition) => {
        const difference = Math.abs(minuteOfDay - transition);
        const distance = Math.min(difference, MINUTES_PER_DAY - difference);
        return distance <= GRAY_WINDOW;
    });
    if (nearTransition)
        return "grays";
    // Determine the theme based on the time of day.
    if (minuteOfDay < 3 * 60)
        return "cooler";
    if (minuteOfDay < 9 * 60)
        return "alien";
    if (minuteOfDay < 12 * 60)
        return "cooler";
    if (minuteOfDay < 15 * 60)
        return "natural";
    if (minuteOfDay < 21 * 60)
        return "warmer";
    return "natural";
};
/**
 * Automatically cycles through themes according to local time.
 *
 * Only operates when data-theme is unset or ends in "/auto".
 *
 * @returns A function that stops the automatic cycling.
 */
export const cycleThemes = () => {
    const html = document.documentElement;
    const updateTheme = () => {
        const currentTheme = html.getAttribute("data-theme");
        // Respect manually selected themes.
        if (currentTheme !== null && !currentTheme.endsWith("/auto")) {
            return;
        }
        const newTheme = `${getThemeForTime()}/auto`;
        // Avoid unnecessary attribute mutations.
        if (currentTheme !== newTheme) {
            html.setAttribute("data-theme", newTheme);
        }
    };
    // Set the appropriate theme immediately.
    updateTheme();
    // Watch for changes to the data-theme attribute.
    const observer = new MutationObserver(() => {
        updateTheme();
    });
    observer.observe(html, {
        attributes: true,
        attributeFilter: ["data-theme"],
    });
    // Synchronize subsequent checks with the beginning of each minute.
    let intervalId;
    const timeoutId = window.setTimeout(() => {
        updateTheme();
        intervalId = window.setInterval(updateTheme, 60000);
    }, 60000 - (Date.now() % 60000));
    // Return a cleanup function.
    return () => {
        observer.disconnect();
        window.clearTimeout(timeoutId);
        if (intervalId !== undefined) {
            window.clearInterval(intervalId);
        }
    };
};
//# sourceMappingURL=cycleThemes.js.map