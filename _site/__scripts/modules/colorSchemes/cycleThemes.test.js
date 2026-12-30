// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cycleThemes, getThemeForTime, getThemeStateForMinutes, } from "./cycleThemes";
const MINUTE = 60000;
let computedValues;
let originalStyleSheetsDescriptor;
const computedStyle = {
    get length() {
        return Object.keys(computedValues).length;
    },
    item(index) {
        var _a;
        return (_a = Object.keys(computedValues)[index]) !== null && _a !== void 0 ? _a : "";
    },
    getPropertyValue(property) {
        var _a;
        return (_a = computedValues[property]) !== null && _a !== void 0 ? _a : "";
    },
};
function mockStyleSheets(sheets) {
    Object.defineProperty(document, "styleSheets", {
        configurable: true,
        value: sheets,
    });
}
function propertyRule(name, syntax) {
    return { name, syntax };
}
function groupingRule(...rules) {
    return { cssRules: rules };
}
function captureClockCallbacks() {
    let timeoutCallback;
    let intervalCallback;
    let timeoutDelay;
    vi.spyOn(window, "setTimeout").mockImplementation(((handler, delay) => {
        timeoutCallback = handler;
        timeoutDelay = delay;
        return 1;
    }));
    vi.spyOn(window, "setInterval").mockImplementation(((handler) => {
        intervalCallback = handler;
        return 2;
    }));
    vi.spyOn(window, "clearTimeout").mockImplementation(() => { });
    vi.spyOn(window, "clearInterval").mockImplementation(() => { });
    return {
        get timeoutDelay() {
            return timeoutDelay;
        },
        runTimeout() {
            if (!timeoutCallback)
                throw new Error("No timeout callback was scheduled");
            timeoutCallback();
        },
        runInterval() {
            if (!intervalCallback)
                throw new Error("No interval callback was scheduled");
            intervalCallback();
        },
    };
}
beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 8, 23, 30));
    document.head.innerHTML = "";
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.cssText = "";
    localStorage.clear();
    originalStyleSheetsDescriptor = Object.getOwnPropertyDescriptor(document, "styleSheets");
    mockStyleSheets([]);
    computedValues = {};
    vi.stubGlobal("getComputedStyle", vi.fn(() => computedStyle));
});
afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    if (originalStyleSheetsDescriptor) {
        Object.defineProperty(document, "styleSheets", originalStyleSheetsDescriptor);
    }
    else {
        Reflect.deleteProperty(document, "styleSheets");
    }
    document.head.innerHTML = "";
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.cssText = "";
    localStorage.clear();
});
describe("getThemeForTime", () => {
    const themeAt = (hour, minute = 0) => getThemeForTime(new Date(2026, 0, 1, hour, minute));
    it("selects the appropriate theme throughout the day", () => {
        expect(themeAt(1)).toBe("cooler");
        expect(themeAt(6)).toBe("alien");
        expect(themeAt(10)).toBe("cooler");
        expect(themeAt(13)).toBe("natural");
        expect(themeAt(18)).toBe("warmer");
        expect(themeAt(22)).toBe("natural");
    });
    it("uses grays within 24 minutes of every transition", () => {
        const transitionWindows = [
            [0, 24],
            [2, 48],
            [3, 36],
            [8, 24],
            [9, 12],
            [11, 36],
            [12, 24],
            [14, 48],
            [15, 36],
            [20, 24],
            [21, 12],
            [23, 36],
        ];
        for (const [hour, minute] of transitionWindows) {
            expect(themeAt(hour, minute)).toBe("grays");
        }
    });
    it("switches themes immediately outside the gray windows", () => {
        expect(themeAt(2, 47)).toBe("cooler");
        expect(themeAt(3, 37)).toBe("alien");
        expect(themeAt(8, 23)).toBe("alien");
        expect(themeAt(9, 13)).toBe("cooler");
        expect(themeAt(23, 35)).toBe("natural");
        expect(themeAt(0, 25)).toBe("cooler");
    });
    it("wraps values before and after midnight", () => {
        expect(getThemeStateForMinutes(-24)).toEqual({
            theme: "grays",
            from: "natural",
            to: "cooler",
            progress: 0,
        });
        expect(getThemeStateForMinutes(24 * 60 + 24)).toEqual({
            theme: "grays",
            from: "natural",
            to: "cooler",
            progress: 1,
        });
    });
});
describe("cycleThemes", () => {
    it("initializes auto mode immediately and schedules the next minute boundary", () => {
        const clock = captureClockCallbacks();
        const onTimeUpdate = vi.fn();
        const cycler = cycleThemes({ onTimeUpdate });
        expect(document.documentElement.getAttribute("data-theme")).toBe("alien/auto");
        expect(clock.timeoutDelay).toBe(30000);
        expect(document.documentElement.style.getPropertyValue("--interpolationDuration")).toBe("60000ms");
        expect(onTimeUpdate).toHaveBeenCalledWith(8 * 60 + 23, false);
        expect(localStorage.getItem("theme")).toBe("alien/auto");
        cycler.stop();
        expect(window.clearTimeout).toHaveBeenCalledWith(1);
    });
    it("interpolates angle, color, and numeric tokens and skips unusable endpoints", () => {
        const root = document.documentElement;
        root.setAttribute("data-theme", "natural");
        root.style.setProperty("--hue", "77deg", "important");
        root.style.setProperty("--size", "8rem");
        computedValues = {
            "--hue-natural-theme": "350deg",
            "--hue-cooler-theme": "10deg",
            "--grad-angle-natural-theme": "0grad",
            "--grad-angle-cooler-theme": "200grad",
            "--rad-angle-natural-theme": "0rad",
            "--rad-angle-cooler-theme": `${Math.PI}rad`,
            "--turn-angle-natural-theme": "0turn",
            "--turn-angle-cooler-theme": "0.5turn",
            "--tone-natural-theme": "red",
            "--tone-cooler-theme": "blue",
            "--size-natural-theme": "2rem",
            "--size-cooler-theme": "10px",
            "--bad-angle-natural-theme": "not-an-angle",
            "--bad-angle-cooler-theme": "20deg",
            "--missing-natural-theme": "1px",
            "--invalid-number-natural-theme": "auto",
            "--invalid-number-cooler-theme": "none",
            "--math-natural-theme": "calc(1px + 2%)",
            "--math-cooler-theme": "max(3px, 4%)",
            color: "not-a-custom-property",
            "--not-a-theme-token": "ignored",
            "--empty-natural-theme": "",
        };
        const blockedSheet = Object.defineProperty({}, "cssRules", {
            get() {
                throw new Error("Cross-origin stylesheet access denied");
            },
        });
        mockStyleSheets([
            blockedSheet,
            {
                cssRules: [
                    propertyRule("--hue", "<angle>"),
                    groupingRule(propertyRule("--grad-angle", "<angle>"), propertyRule("--rad-angle", "<angle>"), propertyRule("--turn-angle", "<angle>"), propertyRule("--tone", "<color>"), propertyRule("--size", "<length>"), propertyRule("--bad-angle", "<angle>")),
                ],
            },
        ]);
        const onTimeUpdate = vi.fn();
        const cycler = cycleThemes({ onTimeUpdate });
        // At 23:50, the midnight transition is 14/48 of the way through.
        cycler.setPreviewTime(23 * 60 + 50);
        expect(root.style.getPropertyValue("--hue")).toBe("355.83333deg");
        // The next preview crosses 360 degrees. It should continue forward rather
        // than taking the long route back through zero.
        cycler.setPreviewTime(0);
        expect(root.style.getPropertyValue("--hue")).toBe("360deg");
        expect(root.style.getPropertyValue("--grad-angle")).toBe("-90deg");
        expect(root.style.getPropertyValue("--rad-angle")).toBe("-90deg");
        expect(root.style.getPropertyValue("--turn-angle")).toBe("-90deg");
        expect(root.style.getPropertyValue("--tone")).toBe("color-mix(in oklab, red 50%, blue 50%)");
        expect(root.style.getPropertyValue("--size")).toBe("calc(2rem + (10px - 2rem) * 0.5)");
        expect(root.style.getPropertyValue("--math")).toBe("calc(calc(1px + 2%) + (max(3px, 4%) - calc(1px + 2%)) * 0.5)");
        expect(root.style.getPropertyValue("--bad-angle")).toBe("");
        expect(root.style.getPropertyValue("--missing")).toBe("");
        expect(root.style.getPropertyValue("--invalid-number")).toBe("");
        expect(onTimeUpdate).toHaveBeenNthCalledWith(1, 23 * 60 + 50, true);
        expect(onTimeUpdate).toHaveBeenNthCalledWith(2, 0, true);
        // When a previously managed token loses an endpoint, its original inline
        // declaration is restored instead of leaving behind a stale interpolation.
        delete computedValues["--size-cooler-theme"];
        cycler.setPreviewTime(0);
        expect(root.style.getPropertyValue("--size")).toBe("8rem");
        cycler.stop();
        expect(root.style.getPropertyValue("--hue")).toBe("77deg");
        expect(root.style.getPropertyPriority("--hue")).toBe("important");
    });
    it("uses a single endpoint directly when the selected state is not transitioning", () => {
        const root = document.documentElement;
        root.setAttribute("data-theme", "natural");
        computedValues = {
            "--fixed-alien-theme": "7rem",
        };
        const cycler = cycleThemes();
        cycler.setPreviewTime(6 * 60);
        expect(root.getAttribute("data-theme")).toBe("alien");
        expect(root.style.getPropertyValue("--fixed")).toBe("7rem");
        cycler.stop();
    });
    it("clamps preview values and treats non-finite input as midnight", () => {
        document.documentElement.setAttribute("data-theme", "natural");
        const onTimeUpdate = vi.fn();
        const cycler = cycleThemes({ onTimeUpdate });
        cycler.setPreviewTime(Number.NaN);
        cycler.setPreviewTime(-10);
        cycler.setPreviewTime(2000);
        expect(onTimeUpdate.mock.calls).toEqual([
            [0, true],
            [0, true],
            [24 * 60, true],
        ]);
        expect(document.documentElement.getAttribute("data-theme")).toBe("grays");
        cycler.stop();
    });
    it("updates hue and saturation delays when entering and leaving a gray window", () => {
        const clock = captureClockCallbacks();
        const cycler = cycleThemes();
        expect(document.documentElement.getAttribute("data-theme")).toBe("alien/auto");
        // The first aligned update enters the 8:24 gray window.
        vi.setSystemTime(new Date(2026, 0, 1, 8, 24, 0));
        clock.runTimeout();
        expect(document.documentElement.getAttribute("data-theme")).toBe("grays/auto");
        // Continue with ordinary one-minute updates until the gray window ends.
        // Each update is well within the long-gap threshold.
        for (let minute = 0; minute < 49; minute++) {
            vi.setSystemTime(new Date(Date.now() + MINUTE));
            clock.runInterval();
        }
        expect(document.documentElement.getAttribute("data-theme")).toBe("cooler/auto");
        cycler.stop();
    });
    it("keeps the normal transition when the update gap equals the gray-window length", () => {
        const clock = captureClockCallbacks();
        const cycler = cycleThemes();
        const setProperty = vi.spyOn(document.documentElement.style, "setProperty");
        vi.setSystemTime(new Date(Date.now() + 24 * MINUTE));
        clock.runTimeout();
        const durationWrites = setProperty.mock.calls
            .filter(([property]) => property === "--interpolationDuration")
            .map(([, value]) => value);
        expect(durationWrites).toEqual(["60000ms"]);
        expect(document.documentElement.getAttribute("data-theme")).toBe("grays/auto");
        cycler.stop();
    });
    it("snaps after an automatic update gap longer than the gray-window length", () => {
        const clock = captureClockCallbacks();
        const cycler = cycleThemes();
        const setProperty = vi.spyOn(document.documentElement.style, "setProperty");
        // Simulate a suspended tab: wall-clock time advances, but its pending
        // timeout callback has not run until now.
        vi.setSystemTime(new Date(Date.now() + 25 * MINUTE));
        clock.runTimeout();
        const durationWrites = setProperty.mock.calls
            .filter(([property]) => property === "--interpolationDuration")
            .map(([, value]) => value);
        expect(durationWrites.slice(-2)).toEqual(["0ms", "60000ms"]);
        expect(document.documentElement.style.getPropertyValue("--interpolationDuration")).toBe("60000ms");
        cycler.stop();
    });
    it("enters auto immediately from preview, then uses normal transitions on later calls", () => {
        const root = document.documentElement;
        root.setAttribute("data-theme", "natural");
        const clock = captureClockCallbacks();
        const onTimeUpdate = vi.fn();
        const cycler = cycleThemes({ onTimeUpdate });
        cycler.setPreviewTime(0);
        const selectedTheme = cycler.setAuto();
        expect(selectedTheme).toBe("alien/auto");
        expect(root.getAttribute("data-theme")).toBe("alien/auto");
        expect(root.style.getPropertyValue("--interpolationDuration")).toBe("60000ms");
        expect(onTimeUpdate).toHaveBeenLastCalledWith(8 * 60 + 23, false);
        expect(clock.timeoutDelay).toBe(30000);
        const setProperty = vi.spyOn(root.style, "setProperty");
        cycler.setAuto();
        const durationWrites = setProperty.mock.calls
            .filter(([property]) => property === "--interpolationDuration")
            .map(([, value]) => value);
        expect(durationWrites).toContain("60000ms");
        expect(durationWrites).not.toContain("0ms");
        cycler.stop();
    });
    it("switches to a fixed theme and restores managed values", () => {
        const root = document.documentElement;
        root.setAttribute("data-theme", "natural");
        root.style.setProperty("--sample", "original");
        computedValues = {
            "--sample-natural-theme": "1px",
            "--sample-cooler-theme": "2px",
        };
        const cycler = cycleThemes();
        cycler.setPreviewTime(0);
        expect(root.style.getPropertyValue("--sample")).toContain("calc(");
        cycler.setTheme("warmer");
        expect(root.getAttribute("data-theme")).toBe("warmer");
        expect(root.style.getPropertyValue("--sample")).toBe("original");
        expect(localStorage.getItem("theme")).toBe("warmer/auto");
        cycler.stop();
    });
    it("restores original interpolation timing values and priorities when stopped", () => {
        const root = document.documentElement;
        root.setAttribute("data-theme", "natural");
        root.style.setProperty("--interpolationDuration", "250ms", "important");
        root.style.setProperty("--sample", "original", "important");
        computedValues = {
            "--sample-natural-theme": "1px",
            "--sample-cooler-theme": "2px",
        };
        const cycler = cycleThemes();
        cycler.setPreviewTime(0);
        expect(root.style.getPropertyValue("--sample")).not.toBe("original");
        cycler.stop();
        expect(root.style.getPropertyValue("--sample")).toBe("original");
        expect(root.style.getPropertyPriority("--sample")).toBe("important");
        expect(root.style.getPropertyValue("--interpolationDuration")).toBe("250ms");
        expect(root.style.getPropertyPriority("--interpolationDuration")).toBe("important");
    });
    it("interpolates through a concrete gray endpoint over both halves", () => {
        const root = document.documentElement;
        root.setAttribute("data-theme", "natural");
        computedValues = {
            "--sample-natural-theme": "0px",
            "--sample-grays-theme": "100px",
            "--sample-cooler-theme": "200px",
        };
        mockStyleSheets([
            {
                cssRules: [propertyRule("--sample", "<length>")],
            },
        ]);
        root.style.setProperty("--interpolationDurationMidpoint", "350ms", "important");
        const cycler = cycleThemes();
        // 25% through the transition: halfway from natural to grays.
        cycler.setPreviewTime(23 * 60 + 48);
        expect(root.style.getPropertyValue("--sample")).toBe("calc(0px + (100px - 0px) * 0.5)");
        // 50% through: exactly the gray endpoint.
        cycler.setPreviewTime(0);
        expect(root.style.getPropertyValue("--sample")).toBe("calc(100px + (200px - 100px) * 0)");
        // 75% through: halfway from grays to cooler.
        cycler.setPreviewTime(12);
        expect(root.style.getPropertyValue("--sample")).toBe("calc(100px + (200px - 100px) * 0.5)");
        cycler.stop();
        expect(root.style.getPropertyValue("--interpolationDurationMidpoint")).toBe("350ms");
        expect(root.style.getPropertyPriority("--interpolationDurationMidpoint")).toBe("important");
    });
    it("holds the earlier value until the midpoint, then switches to the later value", () => {
        const root = document.documentElement;
        root.setAttribute("data-theme", "natural");
        computedValues = {
            "--sample-natural-theme": "1px",
            "--sample-grays-theme": "midpoint",
            "--sample-cooler-theme": "9px",
        };
        mockStyleSheets([
            {
                cssRules: [propertyRule("--sample", "<length>")],
            },
        ]);
        const cycler = cycleThemes();
        cycler.setPreviewTime(23 * 60 + 48);
        expect(root.style.getPropertyValue("--sample")).toBe("1px");
        cycler.setPreviewTime(0);
        expect(root.style.getPropertyValue("--sample")).toBe("9px");
        cycler.setPreviewTime(12);
        expect(root.style.getPropertyValue("--sample")).toBe("9px");
        cycler.stop();
    });
    it("treats an empty gray endpoint as a midpoint switch", () => {
        const root = document.documentElement;
        root.setAttribute("data-theme", "natural");
        computedValues = {
            "--sample-natural-theme": "1px",
            "--sample-grays-theme": "",
            "--sample-cooler-theme": "9px",
        };
        mockStyleSheets([
            {
                cssRules: [propertyRule("--sample", "<length>")],
            },
        ]);
        const cycler = cycleThemes();
        cycler.setPreviewTime(23 * 60 + 48);
        expect(root.style.getPropertyValue("--sample")).toBe("1px");
        cycler.setPreviewTime(0);
        expect(root.style.getPropertyValue("--sample")).toBe("9px");
        cycler.stop();
    });
    it("interpolates directly when no gray endpoint is declared", () => {
        const root = document.documentElement;
        root.setAttribute("data-theme", "natural");
        computedValues = {
            "--sample-natural-theme": "0px",
            "--sample-cooler-theme": "200px",
        };
        mockStyleSheets([
            {
                cssRules: [propertyRule("--sample", "<length>")],
            },
        ]);
        const cycler = cycleThemes();
        cycler.setPreviewTime(23 * 60 + 48);
        expect(root.style.getPropertyValue("--sample")).toBe("calc(0px + (200px - 0px) * 0.25)");
        cycler.setPreviewTime(0);
        expect(root.style.getPropertyValue("--sample")).toBe("calc(0px + (200px - 0px) * 0.5)");
        cycler.setPreviewTime(12);
        expect(root.style.getPropertyValue("--sample")).toBe("calc(0px + (200px - 0px) * 0.75)");
        cycler.stop();
    });
    it("switches midpoint angles instantly while retaining normal hue duration otherwise", () => {
        const root = document.documentElement;
        vi.setSystemTime(new Date(2026, 0, 1, 23, 59, 30));
        computedValues = {
            "--hue-natural-theme": "0deg",
            "--hue-grays-theme": "midpoint",
            "--hue-cooler-theme": "120deg",
            "--ordinary-natural-theme": "0deg",
            "--ordinary-cooler-theme": "120deg",
        };
        mockStyleSheets([
            {
                cssRules: [
                    propertyRule("--hue", "<angle>"),
                    propertyRule("--ordinary", "<angle>"),
                ],
            },
        ]);
        const clock = captureClockCallbacks();
        const cycler = cycleThemes();
        const setProperty = vi.spyOn(root.style, "setProperty");
        // Cross the midnight midpoint on the next automatic update.
        vi.setSystemTime(new Date(2026, 0, 2, 0, 0, 0));
        clock.runTimeout();
        const hueDurationWrites = setProperty.mock.calls
            .filter(([property]) => property === "--interpolationDurationMidpoint")
            .map(([, value]) => value);
        expect(hueDurationWrites).toContain("0ms");
        expect(hueDurationWrites[hueDurationWrites.length - 1]).toBe("60000ms");
        // The ordinary duration remains unaffected by the instantaneous switch.
        expect(root.style.getPropertyValue("--interpolationDuration")).toBe("60000ms");
        cycler.stop();
    });
});
//# sourceMappingURL=cycleThemes.test.js.map