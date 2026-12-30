/**
 * Balances the items in the given flex container by distributing them evenly across rows.
 * @param {HTMLElement} container - The container element to balance.
 *
 * @returns {void}
 */
const balanceFlexRows = (container) => {
    const items = Array.from(container.children).filter((el) => el instanceof HTMLElement);
    if (items.length < 2)
        return;
    for (const item of items) {
        item.style.transitionDuration = "0s";
        item.style.opacity = "0";
        item.style.removeProperty("min-width");
        item.style.flexGrow = "0";
        item.style.flexBasis = "max-content";
    }
    const style = getComputedStyle(container);
    const paddingX = (parseFloat(style.paddingLeft) || 0) +
        (parseFloat(style.paddingRight) || 0);
    const innerWidth = container.clientWidth - paddingX;
    const gap = parseFloat(style.columnGap) || 0;
    const widths = items.map((item) => Math.min(innerWidth, item.getBoundingClientRect().width));
    for (const item of items) {
        item.style.removeProperty("flex-grow");
        item.style.removeProperty("flex-basis");
    }
    if (innerWidth <= 0)
        return;
    const totalWidth = widths.reduce((sum, w) => sum + w, 0);
    const maxItemWidth = Math.max(...widths);
    // Max columns that can fit the widest item without shrinking it
    const maxColsByLargest = Math.max(1, Math.floor((innerWidth + gap) / (maxItemWidth + gap)));
    // Min rows needed to fit the combined width of all items and gaps
    const minRowsByTotal = Math.max(1, Math.ceil((totalWidth + gap * items.length) / (innerWidth + gap)));
    const rowCount = Math.max(minRowsByTotal, Math.ceil(items.length / maxColsByLargest));
    if (rowCount > 1) {
        const colCount = Math.ceil(items.length / rowCount);
        const gapShare = (gap * (colCount - 1)) / colCount;
        for (const item of items) {
            item.style.minWidth = `calc(100% / ${colCount} - ${gapShare}px)`;
        }
    }
    requestAnimationFrame(() => {
        for (const item of items) {
            item.style.removeProperty("opacity");
            item.style.removeProperty("transition-duration");
        }
    });
};
/**
 * Enables flex balancing for all elements that match the given selector.
 * @param {string} [selector=".balanced-flex"] - The CSS selector to match.
 * @returns {void}
 */
export const enableFlexBalancing = (selector) => {
    const containers = Array.from(document.querySelectorAll(selector));
    for (const container of containers) {
        const doBalance = () => balanceFlexRows(container);
        // Initial run
        doBalance();
        // ResizeObserver for layout-affecting container changes
        const resizeObserver = new ResizeObserver(doBalance);
        resizeObserver.observe(container);
        // MutationObserver for children and attributes
        const mutationObserver = new MutationObserver(doBalance);
        mutationObserver.observe(container, {
            childList: true,
            attributes: true,
            subtree: false,
        });
    }
};
//# sourceMappingURL=flexBalance.js.map