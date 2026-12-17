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
        // Set up the color-scheme-switcher container
        const themeSwitcher = footer.appendChild(document.createElement("div"));
        themeSwitcher.id = "themeSwitcher";
        themeSwitcher.classList.add("color-scheme-switcher");
        // Create the controls
        const grays = createControl("themeSwitcher", "grays-theme", "Grays");
        if (grays) {
            // console.log("created Grays:", grays);
        }
        const cooler = createControl("themeSwitcher", "cooler-theme", "Cooler");
        if (cooler) {
            // console.log("created Cooler:", cooler);
        }
        const natural = createControl("themeSwitcher", "natural-theme", "Natural");
        if (natural) {
            // console.log("created Natural:", natural);
        }
        const warmer = createControl("themeSwitcher", "warmer-theme", "Warmer");
        if (warmer) {
            // console.log("created Warmer:", warmer);
        }
        const alien = createControl("themeSwitcher", "alien-theme", "Alien");
        if (alien) {
            // console.log("created Alien:", alien);
        }
        const autoTheme = createControl("themeSwitcher", "auto-theme", "Auto");
        if (autoTheme) {
            // console.log("created Auto:", autoTheme);
        }
        // Add event listeners
        document.querySelectorAll(".grays-theme").forEach((control) => {
            // console.log("Setting up event listener on", control);
            control.addEventListener("click", () => {
                // console.log("Switch to grays theme");
                document.documentElement.setAttribute("data-theme", "grays");
                setPreference("theme", "grays");
            });
        });
        document.querySelectorAll(".warmer-theme").forEach((control) => {
            // console.log("Setting up event listener on", control);
            control.addEventListener("click", () => {
                // console.log("Switch to warmer theme");
                document.documentElement.setAttribute("data-theme", "warmer");
                setPreference("theme", "warmer");
            });
        });
        document.querySelectorAll(".natural-theme").forEach((control) => {
            // console.log("Setting up event listener on", control);
            control.addEventListener("click", () => {
                // console.log("Switch to natural theme");
                document.documentElement.setAttribute("data-theme", "natural");
                setPreference("theme", "natural");
            });
        });
        document.querySelectorAll(".cooler-theme").forEach((control) => {
            // console.log("Setting up event listener on", control);
            control.addEventListener("click", () => {
                // console.log("Switch to cooler theme");
                document.documentElement.setAttribute("data-theme", "cooler");
                setPreference("theme", "cooler");
            });
        });
        document.querySelectorAll(".alien-theme").forEach((control) => {
            // console.log("Setting up event listener on", control);
            control.addEventListener("click", () => {
                // console.log("Switch to alien theme");
                document.documentElement.setAttribute("data-theme", "alien");
                setPreference("theme", "alien");
            });
        });
        document.querySelectorAll(".auto-theme").forEach((control) => {
            // console.log("Setting up event listener on", control);
            control.addEventListener("click", () => {
                // console.log("Switch to auto theme");
                let currentTheme = document.documentElement.getAttribute("data-theme");
                if (!currentTheme) {
                    currentTheme = "natural"; // Default to natural if no theme is set
                }
                const newTheme = currentTheme.split("/")[0]; // Remove any existing "/auto" suffix
                document.documentElement.setAttribute("data-theme", `${newTheme}/auto`);
                setPreference("theme", `${newTheme}/auto`);
            });
        });
        cycleThemes(); // Start the automatic theme cycling
    }
};
//# sourceMappingURL=hydrateColorSwitcher.js.map