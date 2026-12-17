import { describe, it, expect } from "vitest";
import { getThemeForTime } from "./cycleThemes";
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
            [2, 36],
            [3, 24],
            [8, 36],
            [9, 24],
            [11, 36],
            [12, 24],
            [14, 36],
            [15, 24],
            [20, 36],
            [21, 24],
            [23, 36],
        ];
        for (const [hour, minute] of transitionWindows) {
            expect(themeAt(hour, minute)).toBe("grays");
        }
    });
    it("switches themes immediately outside the gray windows", () => {
        expect(themeAt(2, 35)).toBe("cooler");
        expect(themeAt(3, 25)).toBe("alien");
        expect(themeAt(8, 35)).toBe("alien");
        expect(themeAt(9, 25)).toBe("cooler");
        expect(themeAt(23, 35)).toBe("natural");
        expect(themeAt(0, 25)).toBe("cooler");
    });
});
//# sourceMappingURL=cycleThemes.test.js.map