import { setPreference } from "../preferences/setPreference";
const MINUTES_PER_DAY = 24 * 60;
const TRANSITION_QUARTER_WINDOW = 12 * 2;
const TRANSITION_HALF_WINDOW = 2 * TRANSITION_QUARTER_WINDOW;
const TRANSITION_LENGTH = 2 * TRANSITION_HALF_WINDOW;
const MAX_AUTOMATIC_UPDATE_GAP = TRANSITION_HALF_WINDOW;
// The midpoint and direction of each existing gray transition window.
const TRANSITIONS = [
    { at: 0, from: "natural", to: "cooler" },
    { at: 3 * 60 + TRANSITION_QUARTER_WINDOW, from: "cooler", to: "alien" },
    { at: 9 * 60 - TRANSITION_QUARTER_WINDOW, from: "alien", to: "cooler" },
    { at: 12 * 60, from: "cooler", to: "natural" },
    { at: 15 * 60 + TRANSITION_QUARTER_WINDOW, from: "natural", to: "warmer" },
    { at: 21 * 60 - TRANSITION_QUARTER_WINDOW, from: "warmer", to: "natural" },
];
const THEMES = ["grays", "cooler", "natural", "warmer", "alien"];
const modulo = (value, divisor) => ((value % divisor) + divisor) % divisor;
/**
 * Resolve the discrete theme and interpolation state for a time of day.
 *
 * The gray windows remain the same as the original schedule. Within each
 * window, progress runs from 0 to 1 between its surrounding themes.
 */
export const getThemeStateForMinutes = (minuteOfDay) => {
    const minute = modulo(minuteOfDay, MINUTES_PER_DAY);
    for (const transition of TRANSITIONS) {
        const start = modulo(transition.at - TRANSITION_HALF_WINDOW, MINUTES_PER_DAY);
        const elapsed = modulo(minute - start, MINUTES_PER_DAY);
        if (elapsed <= TRANSITION_LENGTH) {
            return {
                theme: "grays",
                from: transition.from,
                to: transition.to,
                progress: elapsed / TRANSITION_LENGTH,
            };
        }
    }
    let theme;
    if (minute < 3 * 60)
        theme = "cooler";
    else if (minute < 9 * 60)
        theme = "alien";
    else if (minute < 12 * 60)
        theme = "cooler";
    else if (minute < 15 * 60)
        theme = "natural";
    else if (minute < 21 * 60)
        theme = "warmer";
    else
        theme = "natural";
    return {
        theme,
        from: theme,
        to: theme,
        progress: 0,
    };
};
/**
 * Determine the discrete automatic theme for a given local time.
 */
export const getThemeForTime = (date = new Date()) => {
    return getThemeStateForMinutes(date.getHours() * 60 + date.getMinutes())
        .theme;
};
/**
 * Find registered custom-property syntaxes from CSS @property rules.
 *
 * CSSPropertyRule objects may be nested inside grouping rules such as
 * @media, so those are traversed recursively too.
 */
const getRegisteredPropertySyntaxes = () => {
    const syntaxes = new Map();
    const visitRules = (rules) => {
        for (let i = 0; i < rules.length; i++) {
            const rule = rules[i];
            if (typeof rule.name === "string" && typeof rule.syntax === "string") {
                syntaxes.set(rule.name, rule.syntax);
            }
            if (rule.cssRules) {
                visitRules(rule.cssRules);
            }
        }
    };
    for (let i = 0; i < document.styleSheets.length; i++) {
        try {
            visitRules(document.styleSheets[i].cssRules);
        }
        catch (_a) {
            // A cross-origin stylesheet may not permit inspection.
        }
    }
    return syntaxes;
};
/**
 * Find all --variable-theme-theme declarations in computed root styles.
 *
 * For example, --ho-natural-theme is recorded as the "natural" endpoint
 * for the underlying property --ho.
 */
const getThemeTokenValues = (styles) => {
    var _a;
    const values = new Map();
    for (let i = 0; i < styles.length; i++) {
        const name = styles.item(i);
        if (!name.startsWith("--"))
            continue;
        for (const theme of THEMES) {
            const suffix = `-${theme}-theme`;
            if (!name.endsWith(suffix))
                continue;
            const property = name.slice(0, -suffix.length);
            const value = styles.getPropertyValue(name).trim();
            const endpoints = (_a = values.get(property)) !== null && _a !== void 0 ? _a : {};
            endpoints[theme] = value || "midpoint";
            values.set(property, endpoints);
            break;
        }
    }
    return values;
};
const formatNumber = (value) => String(Number(value.toFixed(5)));
/**
 * Convert a literal CSS angle to degrees.
 *
 * Unitless values are treated as degrees when the destination property
 * is explicitly registered as an <angle>.
 */
const parseAngle = (value) => {
    var _a, _b;
    const match = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)(deg|grad|rad|turn)?$/i.exec(value.trim());
    if (!match)
        return null;
    const number = Number(match[1]);
    const unit = (_b = (_a = match[2]) === null || _a === void 0 ? void 0 : _a.toLowerCase()) !== null && _b !== void 0 ? _b : "deg";
    switch (unit) {
        case "deg":
            return number;
        case "grad":
            return number * 0.9;
        case "rad":
            return (number * 180) / Math.PI;
        case "turn":
            return number * 360;
        default:
            return null;
    }
};
const shortestAngleDifference = (from, to) => modulo(to - from + 180, 360) - 180;
/**
 * Choose the equivalent angle nearest the previous target.
 *
 * This prevents a sequence such as 358deg, 359deg, 0deg, 1deg from
 * making a CSS transition take an unintended long route.
 */
const nearestEquivalentAngle = (angle, reference) => angle + 360 * Math.round((reference - angle) / 360);
const isNumericCssValue = (value) => {
    const simpleNumber = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[a-z]+|%)?$/i;
    const mathFunction = /^(?:calc|min|max|clamp)\(/i;
    return simpleNumber.test(value) || mathFunction.test(value);
};
/**
 * Calculate the CSS values to assign to the underlying properties.
 */
const interpolateThemeTokens = (state, tokens, syntaxes, previousAngles) => {
    var _a;
    const results = new Map();
    for (const [property, endpoints] of tokens) {
        let from = endpoints[state.from];
        let to = endpoints[state.to];
        let progress = state.progress;
        let midpointSwitch = false;
        if (from === undefined || to === undefined)
            continue;
        const gray = endpoints.grays;
        if (state.theme === "grays" && gray !== undefined) {
            if (gray === "midpoint") {
                midpointSwitch = progress >= 0.5;
                if (midpointSwitch) {
                    from = to;
                }
                else {
                    to = from;
                }
                progress = 0;
            }
            else if (progress < 0.5) {
                to = gray;
                progress *= 2;
            }
            else {
                from = gray;
                progress = (progress - 0.5) * 2;
            }
        }
        const syntax = (_a = syntaxes.get(property)) !== null && _a !== void 0 ? _a : "";
        if (syntax.includes("<angle>")) {
            const fromAngle = parseAngle(from);
            const toAngle = parseAngle(to);
            if (fromAngle === null || toAngle === null)
                continue;
            const difference = shortestAngleDifference(fromAngle, toAngle);
            let angle = fromAngle + difference * progress;
            const previous = previousAngles.get(property);
            if (previous !== undefined) {
                angle = nearestEquivalentAngle(angle, previous);
            }
            results.set(property, {
                value: `${formatNumber(angle)}deg`,
                angle,
                instant: midpointSwitch,
            });
            continue;
        }
        if (syntax.includes("<color>")) {
            const fromWeight = 100 * (1 - progress);
            const toWeight = 100 * progress;
            results.set(property, {
                value: `color-mix(in oklab, ${from} ${formatNumber(fromWeight)}%, ` +
                    `${to} ${formatNumber(toWeight)}%)`,
            });
            continue;
        }
        if (!isNumericCssValue(from) || !isNumericCssValue(to))
            continue;
        const value = from === to
            ? from
            : `calc(${from} + (${to} - ${from}) * ${formatNumber(progress)})`;
        results.set(property, { value });
    }
    return results;
};
/**
 * Automatically cycles themes, or accepts a manually selected time preview.
 */
export const cycleThemes = (options = {}) => {
    const root = document.documentElement;
    const syntaxes = getRegisteredPropertySyntaxes();
    let mode = !root.getAttribute("data-theme") ||
        root.getAttribute("data-theme").endsWith("/auto")
        ? "auto"
        : "fixed";
    let timeoutId;
    let intervalId;
    let hasRendered = false;
    let lastAutomaticUpdateAt = null;
    const managedProperties = new Set();
    const originalValues = new Map();
    let previousAngles = new Map();
    const interpolationTimingProperties = [
        "--interpolationDuration",
        "--interpolationDurationMidpoint",
    ];
    const originalInterpolationTiming = new Map(interpolationTimingProperties.map((property) => [
        property,
        {
            value: root.style.getPropertyValue(property),
            priority: root.style.getPropertyPriority(property),
        },
    ]));
    const restoreInterpolationTiming = () => {
        for (const [property, original] of originalInterpolationTiming) {
            if (original.value) {
                root.style.setProperty(property, original.value, original.priority);
            }
            else {
                root.style.removeProperty(property);
            }
        }
    };
    const rememberOriginalValue = (property) => {
        if (originalValues.has(property))
            return;
        originalValues.set(property, {
            value: root.style.getPropertyValue(property),
            priority: root.style.getPropertyPriority(property),
        });
    };
    const restoreInlineValue = (property) => {
        const original = originalValues.get(property);
        if (original === null || original === void 0 ? void 0 : original.value) {
            root.style.setProperty(property, original.value, original.priority);
        }
        else {
            root.style.removeProperty(property);
        }
        originalValues.delete(property);
    };
    const clearManagedProperties = () => {
        // Make a manually selected theme take effect immediately.
        root.style.setProperty("--interpolationDuration", "0ms");
        root.style.setProperty("--interpolationDurationMidpoint", "0ms");
        for (const property of managedProperties) {
            restoreInlineValue(property);
        }
        managedProperties.clear();
        previousAngles.clear();
    };
    const getCurrentMinutes = () => {
        const now = new Date();
        return now.getHours() * 60 + now.getMinutes();
    };
    const applyTime = (minutes, automatic, immediate = false) => {
        var _a;
        const safeMinutes = Math.max(0, Math.min(MINUTES_PER_DAY, minutes));
        // The initial rendering and manual previews are immediate.
        // Subsequent automatic updates transition over one minute.
        const now = Date.now();
        const resumedAfterGap = automatic &&
            lastAutomaticUpdateAt !== null &&
            now - lastAutomaticUpdateAt > MAX_AUTOMATIC_UPDATE_GAP * 60000;
        const synchronizeImmediately = immediate || resumedAfterGap;
        const duration = automatic && hasRendered && !synchronizeImmediately ? 60000 : 0;
        const state = getThemeStateForMinutes(safeMinutes);
        root.style.setProperty("--interpolationDuration", `${duration}ms`);
        root.style.setProperty("--interpolationDurationMidpoint", `${duration}ms`);
        const themeAttribute = automatic ? `${state.theme}/auto` : state.theme;
        if (root.getAttribute("data-theme") !== themeAttribute) {
            root.setAttribute("data-theme", themeAttribute);
        }
        setPreference("theme", themeAttribute);
        // All endpoint tokens are expected to be available simultaneously.
        const styles = getComputedStyle(root);
        const tokens = getThemeTokenValues(styles);
        const targets = interpolateThemeTokens(state, tokens, syntaxes, previousAngles);
        const instantHueSwitch = [...targets.values()].some((target) => target.angle !== undefined && target.instant);
        if (instantHueSwitch) {
            root.style.setProperty("--interpolationDurationMidpoint", "0ms");
        }
        // If a property no longer has both required endpoints, restore its
        // stylesheet-defined value rather than leaving a stale inline value.
        for (const property of managedProperties) {
            if (!targets.has(property)) {
                restoreInlineValue(property);
            }
        }
        const nextAngles = new Map();
        for (const [property, target] of targets) {
            rememberOriginalValue(property);
            root.style.setProperty(property, target.value);
            if (target.angle !== undefined) {
                nextAngles.set(property, target.angle);
            }
        }
        managedProperties.clear();
        for (const property of targets.keys()) {
            managedProperties.add(property);
        }
        previousAngles = nextAngles;
        hasRendered = true;
        if (instantHueSwitch) {
            getComputedStyle(root).getPropertyValue("--ho");
            root.style.setProperty("--interpolationDurationMidpoint", `${duration}ms`);
        }
        if (automatic) {
            lastAutomaticUpdateAt = now;
            // Restore the normal automatic duration after an immediate update.
            if (duration === 0) {
                getComputedStyle(root).getPropertyValue("--ho");
                root.style.setProperty("--interpolationDuration", "60000ms");
                root.style.setProperty("--interpolationDurationMidpoint", "60000ms");
            }
        }
        (_a = options.onTimeUpdate) === null || _a === void 0 ? void 0 : _a.call(options, safeMinutes, !automatic);
    };
    const stopClock = () => {
        if (timeoutId !== undefined) {
            window.clearTimeout(timeoutId);
            timeoutId = undefined;
        }
        if (intervalId !== undefined) {
            window.clearInterval(intervalId);
            intervalId = undefined;
        }
    };
    const tick = () => {
        if (mode === "auto") {
            applyTime(getCurrentMinutes(), true);
        }
    };
    const startClock = () => {
        stopClock();
        if (mode !== "auto")
            return;
        // Keep updates aligned with minute boundaries.
        timeoutId = window.setTimeout(() => {
            timeoutId = undefined;
            tick();
            intervalId = window.setInterval(tick, 60000);
        }, 60000 - (Date.now() % 60000));
    };
    // Respect the initial data-theme state.
    if (mode === "auto") {
        applyTime(getCurrentMinutes(), true);
        startClock();
    }
    return {
        setTheme(theme) {
            mode = "fixed";
            stopClock();
            clearManagedProperties();
            root.setAttribute("data-theme", theme);
            setPreference("theme", `${theme}/auto`);
        },
        setPreviewTime(minutes) {
            mode = "preview";
            stopClock();
            const safeMinutes = Number.isFinite(minutes) ? minutes : 0;
            // Preview updates should follow the slider immediately, not
            // transition toward each new thumb position over 60 seconds.
            applyTime(safeMinutes, false);
        },
        setAuto() {
            var _a;
            const enteringAuto = mode !== "auto";
            mode = "auto";
            const minutes = getCurrentMinutes();
            // Synchronize immediately when entering Auto.
            applyTime(minutes, true, enteringAuto);
            startClock();
            return (_a = root.getAttribute("data-theme")) !== null && _a !== void 0 ? _a : "natural/auto";
        },
        stop() {
            mode = "fixed";
            stopClock();
            clearManagedProperties();
            restoreInterpolationTiming();
        },
    };
};
//# sourceMappingURL=cycleThemes.js.map