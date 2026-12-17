export function throttleTicker() {
  const { requestAnimationFrame, cancelAnimationFrame } = window;

  const noop = () => {};

  const generatePseudoKey = () => {
    const id = requestAnimationFrame(noop);
    cancelAnimationFrame(id);

    return id;
  };

  window.addEventListener("load", () => {
    const tickerCallbacks = new WeakSet();

    Function.prototype.bind = new Proxy(Function.prototype.bind, {
      apply: (target, thisArg, args) => {
        const bound = Reflect.apply(target, thisArg, args);
        const self = args[0];

        if (self === null || typeof self !== "object") {
          return bound;
        }

        try {
          if ("countdownDurationMs" in self) {
            tickerCallbacks.add(bound);
          }
        } catch {}

        return bound;
      },
    });

    const tickerTasks = new Map<number, FrameRequestCallback | number>();
    let timer: number | null = null;

    const flushTickerTasks = () => {
      timer = null;

      for (const [key, task] of tickerTasks) {
        if (typeof task !== "function") {
          continue;
        }
        const id = requestAnimationFrame((time) => {
          tickerTasks.delete(key);
          task(time);
        });
        tickerTasks.set(key, id);
      }
    };

    window.requestAnimationFrame = new Proxy(window.requestAnimationFrame, {
      apply: (target, thisArg, args) => {
        const callback = args[0];
        if (typeof callback !== "function" || !tickerCallbacks.has(callback)) {
          return Reflect.apply(target, thisArg, args);
        }

        const key = generatePseudoKey();
        tickerTasks.set(key, callback);
        if (timer === null) {
          timer = window.setTimeout(flushTickerTasks, 2_000);
        }

        return key;
      },
    });

    window.cancelAnimationFrame = new Proxy(window.cancelAnimationFrame, {
      apply: (target, thisArg, args) => {
        Reflect.apply(target, thisArg, args);
        const key = args[0];

        const id = tickerTasks.get(key);
        if (typeof id === "number") {
          cancelAnimationFrame(id);
        }

        tickerTasks.delete(key);
      },
    });
  });
}
