import { setPreference } from "../preferences/setPreference.js";
import { deletePreference } from "../preferences/deletePreference.js";
import { cycleThemes } from "./cycleThemes.js";
/**
 * Creates color-scheme-switcher buttons and adds event listeners to control them
 *
 * @returns {void}
 */
export const hydrateColorSwitcher = () => {
    // Get the footer element
    const footer = document.querySelector("footer");
    // Only run if it exists
    if (footer) {
        // Reusable function to create a control with the given class and text
        const createControl = (container, className, text) => {
            var _a;
            return (_a = document.getElementById(container)) === null || _a === void 0 ? void 0 : _a.appendChild(Object.assign(document.createElement("a"), {
                className,
                innerText: text,
                role: "button",
            }));
        };
        // Set up the color-scheme-switcher container
        const lightOrDarkSwitcher = footer.appendChild(document.createElement("div"));
        lightOrDarkSwitcher.id = "lightOrDarkSwitcher";
        lightOrDarkSwitcher.classList.add("color-scheme-switcher");
        // Create the controls
        const lightMode = createControl("lightOrDarkSwitcher", "lightMode", "Light Mode");
        if (lightMode) {
            // console.log("created lightMode:", lightMode);
        }
        const autoMode = createControl("lightOrDarkSwitcher", "autoMode", "Auto Mode");
        if (autoMode) {
            // console.log("created autoMode:", autoMode);
        }
        const darkMode = createControl("lightOrDarkSwitcher", "darkMode", "Dark Mode");
        if (darkMode) {
            // console.log("created darkMode:", darkMode);
        }
        // Add event listeners
        document.querySelectorAll(".lightMode").forEach((control) => {
            // console.log("Setting up event listener on", control);
            control.addEventListener("click", () => {
                // console.log("Switch to light mode");
                document.documentElement.setAttribute("data-color-scheme", "light");
                setPreference("color-scheme", "light");
            });
        });
        document.querySelectorAll(".autoMode").forEach((control) => {
            // console.log("Setting up event listener on", control);
            control.addEventListener("click", () => {
                // console.log("Revert to automatic mode");
                document.documentElement.removeAttribute("data-color-scheme");
                deletePreference("color-scheme");
            });
        });
        document.querySelectorAll(".darkMode").forEach((control) => {
            // console.log("Setting up event listener on", control);
            control.addEventListener("click", () => {
                // console.log("Switch to dark mode");
                document.documentElement.setAttribute("data-color-scheme", "dark");
                setPreference("color-scheme", "dark");
            });
        });
        // Discrete theme controls.
        const themeSwitcher = footer.appendChild(document.createElement("div"));
        themeSwitcher.id = "themeSwitcher";
        themeSwitcher.classList.add("color-scheme-switcher");
        const themes = [
            "grays",
            "alien",
            "cooler",
            "natural",
            "warmer",
        ];
        for (const theme of themes) {
            createControl("themeSwitcher", `${theme}-theme`, theme.charAt(0).toUpperCase() + theme.slice(1));
        }
        const autoThemeControl = createControl("themeSwitcher", "auto-theme", "Auto");
        // Continuous time-of-day preview control.
        const timeSwitcher = footer.appendChild(document.createElement("div"));
        timeSwitcher.id = "themeTimeSwitcher";
        timeSwitcher.classList.add("theme-time-switcher");
        const timeLabel = timeSwitcher.appendChild(document.createElement("label"));
        timeLabel.htmlFor = "themeTimePreview";
        timeLabel.textContent = "Time of day";
        const timeOutput = timeSwitcher.appendChild(document.createElement("output"));
        timeOutput.htmlFor = "themeTimePreview";
        const timeSlider = timeSwitcher.appendChild(document.createElement("input"));
        timeSlider.id = "themeTimePreview";
        timeSlider.type = "range";
        timeSlider.min = "360";
        timeSlider.max = "1080";
        timeSlider.step = "any";
        timeSlider.setAttribute("aria-label", "Preview the theme at a selected time of day");
        const formatTime = (minutes) => {
            const wrapped = Math.round(minutes) % 1440;
            const hours = Math.floor(wrapped / 60);
            const remainingMinutes = wrapped % 60;
            const suffix = hours < 12 ? "AM" : "PM";
            const displayHour = hours % 12 || 12;
            return (`${displayHour}:` +
                `${remainingMinutes < 10 ? "0" : ""}${remainingMinutes} ${suffix}`);
        };
        // Ping-pong function to wrap the slider value between min and max,
        // creating a back-and-forth effect.
        const pingPong = (value, min, max) => {
            const span = max - min;
            if (span <= 0)
                return min;
            const period = span * 2;
            // Euclidean modulo handles negative offsets properly
            const offset = (((value - min) % period) + period) % period;
            return offset <= span ? min + offset : max - (offset - span);
        };
        // Start the cycler and keep the slider synchronized with its time source.
        const themeCycler = cycleThemes({
            onTimeUpdate: (minutes, preview) => {
                timeSlider.value = String(pingPong(minutes, 360, 1080));
                timeOutput.textContent = `${preview ? "Preview" : "Current"}: ${formatTime(minutes)}`;
            },
        });
        timeSlider.addEventListener("input", () => {
            themeCycler.setPreviewTime(Number(timeSlider.value));
        });
        // Fixed theme selection.
        for (const theme of themes) {
            document.querySelectorAll(`.${theme}-theme`).forEach((control) => {
                control.addEventListener("click", () => {
                    themeCycler.setTheme(theme);
                    setPreference("theme", theme);
                });
            });
        }
        // Restore automatic cycling using the actual local time.
        autoThemeControl === null || autoThemeControl === void 0 ? void 0 : autoThemeControl.addEventListener("click", () => {
            setPreference("theme", themeCycler.setAuto());
        });
    }
};
//# sourceMappingURL=hydrateColorSwitcher.js.map