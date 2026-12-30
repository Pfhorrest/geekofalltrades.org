import { describe, it, expect, beforeEach, vi } from "vitest";
import { enableFlexBalancing } from "./flexBalance";

const mockRectWidth = (el: HTMLElement, width: number) => {
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
    width,
    height: 40,
    top: 0,
    left: 0,
    bottom: 40,
    right: width,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
};

const mockContainerMetrics = (
  container: HTMLElement,
  {
    clientWidth = 400,
    columnGap = "0px",
    paddingLeft = "0px",
    paddingRight = "0px",
  }: {
    clientWidth?: number;
    columnGap?: string;
    paddingLeft?: string;
    paddingRight?: string;
  } = {},
) => {
  Object.defineProperty(container, "clientWidth", {
    value: clientWidth,
    configurable: true,
  });
  container.style.columnGap = columnGap;
  container.style.paddingLeft = paddingLeft;
  container.style.paddingRight = paddingRight;
};

const expectCalcMinWidth = (
  el: HTMLElement,
  expectedPercent: number,
  expectedGapPx = 0,
  precision = 3,
) => {
  const match = el.style.minWidth.match(
    /^calc\(\s*([\d.]+)%(?:\s*([+-])\s*([\d.]+)px)?\s*\)$/,
  );
  expect(match).not.toBeNull();

  const actualPercent = parseFloat(match![1]);
  const sign = match![2] === "+" ? -1 : 1;
  const actualGapPx = match![3] ? sign * parseFloat(match![3]) : 0;

  expect(actualPercent).toBeCloseTo(expectedPercent, precision);
  expect(actualGapPx).toBeCloseTo(expectedGapPx, precision);
};

describe("enableFlexBalancing", () => {
  let container: HTMLElement;
  let items: HTMLElement[];
  let resizeCallbacks: Map<Element, ResizeObserverCallback>;
  let mutationCallbacks: Map<Node, MutationCallback>;

  beforeEach(() => {
    document.body.innerHTML = "";
    resizeCallbacks = new Map();
    mutationCallbacks = new Map();

    container = document.createElement("div");
    container.className = "balanced-flex";

    items = Array.from({ length: 6 }, () => {
      const el = document.createElement("div");
      mockRectWidth(el, 100);
      container.appendChild(el);
      return el;
    });

    mockContainerMetrics(container, { clientWidth: 400 });
    document.body.appendChild(container);

    vi.stubGlobal(
      "ResizeObserver",
      vi.fn(function (
        this: {
          observe: ReturnType<typeof vi.fn>;
          disconnect: ReturnType<typeof vi.fn>;
        },
        cb: ResizeObserverCallback,
      ) {
        this.observe = vi.fn((target: Element) => {
          resizeCallbacks.set(target, cb);
        });
        this.disconnect = vi.fn();
      }),
    );

    vi.stubGlobal(
      "MutationObserver",
      vi.fn(function (
        this: {
          observe: ReturnType<typeof vi.fn>;
          disconnect: ReturnType<typeof vi.fn>;
        },
        cb: MutationCallback,
      ) {
        this.observe = vi.fn((target: Node) => {
          mutationCallbacks.set(target, cb);
        });
        this.disconnect = vi.fn();
      }),
    );
  });

  it("does nothing when fewer than two items exist", () => {
    container.innerHTML = "";
    const singleItem = document.createElement("div");
    mockRectWidth(singleItem, 100);
    container.appendChild(singleItem);

    enableFlexBalancing(".balanced-flex");

    expect(singleItem.style.minWidth).toBe("");
  });

  it("clears existing min-width when items fit on a single row", () => {
    mockContainerMetrics(container, { clientWidth: 800 });
    items.forEach((item) => {
      item.style.minWidth = "50%";
    });

    enableFlexBalancing(".balanced-flex");

    items.forEach((item) => {
      expect(item.style.minWidth).toBe("");
    });
  });

  it("distributes items evenly across rows using calc()", () => {
    enableFlexBalancing(".balanced-flex");

    items.forEach((item) => {
      expectCalcMinWidth(item, 100 / 3, 0);
    });
  });

  it("accounts for container horizontal padding and columnGap", () => {
    mockContainerMetrics(container, {
      clientWidth: 440,
      paddingLeft: "20px",
      paddingRight: "20px",
      columnGap: "10px",
    });

    enableFlexBalancing(".balanced-flex");

    items.forEach((item) => {
      expectCalcMinWidth(item, 100 / 3, (10 * 2) / 3);
    });
  });

  it("adds rows when the widest item cannot fit in the average column width", () => {
    // 4 items: [220, 60, 60, 60] = 400px total in a 400px container
    // Total width fits 1 row, but maxItemWidth (220px) allows at most 1 col per row (floor(400 / 220) = 1)
    container.innerHTML = "";
    const widths = [220, 60, 60, 60];
    const mixedItems = widths.map((w) => {
      const el = document.createElement("div");
      mockRectWidth(el, w);
      container.appendChild(el);
      return el;
    });

    enableFlexBalancing(".balanced-flex");

    mixedItems.forEach((item) => {
      expect(item.style.minWidth).toBe("calc(100% - 0px)");
    });
  });

  it("cleans up temporary measurement inline styles after balancing", () => {
    enableFlexBalancing(".balanced-flex");

    items.forEach((item) => {
      expect(item.style.transition).toBe("");
      expect(item.style.flexGrow).toBe("");
      expect(item.style.flexBasis).toBe("");
    });
  });

  it("re-balances when ResizeObserver fires", () => {
    enableFlexBalancing(".balanced-flex");
    expectCalcMinWidth(items[0], 100 / 3, 0);

    // Widen container so all 6 items fit on 1 row
    mockContainerMetrics(container, { clientWidth: 800 });
    const resizeCb = resizeCallbacks.get(container);
    expect(resizeCb).toBeDefined();
    resizeCb!([], {} as ResizeObserver);

    items.forEach((item) => {
      expect(item.style.minWidth).toBe("");
    });
  });

  it("re-balances when MutationObserver detects added or removed children", () => {
    enableFlexBalancing(".balanced-flex");
    expectCalcMinWidth(items[0], 100 / 3, 0);

    // Add 2 more 100px items (800px total in 400px -> 2 rows of 4 cols)
    for (let i = 0; i < 2; i++) {
      const extra = document.createElement("div");
      mockRectWidth(extra, 100);
      container.appendChild(extra);
    }

    const mutationCb = mutationCallbacks.get(container);
    expect(mutationCb).toBeDefined();
    mutationCb!([], {} as MutationObserver);

    Array.from(container.children).forEach((child) => {
      expect((child as HTMLElement).style.minWidth).toBe("calc(25% - 0px)");
    });
  });
});
