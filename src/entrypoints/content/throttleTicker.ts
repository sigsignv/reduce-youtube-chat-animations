export function throttleTicker() {
  const { requestAnimationFrame, cancelAnimationFrame } = window;

  const noop = () => {};

  const generatePseudoKey = () => {
    const id = requestAnimationFrame(noop);
    cancelAnimationFrame(id);

    return id;
  };

  const enableThrottling = () => {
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

    const pendingTasks = new Map<number, FrameRequestCallback>();
    const scheduledTasks = new Map<number, number>();
    let timer: number | null = null;

    const flushTickerTasks = () => {
      timer = null;

      for (const [key, task] of pendingTasks) {
        const id = requestAnimationFrame((time) => {
          scheduledTasks.delete(key);
          task(time);
        });
        scheduledTasks.set(key, id);
      }
      pendingTasks.clear();
    };

    window.requestAnimationFrame = new Proxy(window.requestAnimationFrame, {
      apply: (target, thisArg, args) => {
        const callback = args[0];
        if (typeof callback !== "function" || !tickerCallbacks.has(callback)) {
          return Reflect.apply(target, thisArg, args);
        }

        const key = generatePseudoKey();
        pendingTasks.set(key, callback);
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

        const id = scheduledTasks.get(key);
        if (typeof id === "number") {
          cancelAnimationFrame(id);
          scheduledTasks.delete(key);
        } else {
          pendingTasks.delete(key);
        }
      },
    });
  };

  window.addEventListener("load", enableThrottling, { once: true });
}
