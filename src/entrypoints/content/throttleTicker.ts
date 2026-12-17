export function throttleTicker() {
  const { requestAnimationFrame, cancelAnimationFrame } = window;

  const generatePseudoKey = () => {
    return requestAnimationFrame(() => {});
  };

  window.addEventListener("load", () => {
    const tickerUpdates = new WeakSet();

    Function.prototype.bind = new Proxy(Function.prototype.bind, {
      apply: (target, thisArg, args) => {
        const bound = Reflect.apply(target, thisArg, args);
        const [self] = args;

        if (self === null || typeof self !== "object") {
          return bound;
        }

        if ("countdownDurationMs" in self) {
          tickerUpdates.add(bound);
        }

        return bound;
      },
    });

    const tickerTasks = new Map<number, FrameRequestCallback | number>();
    let timer: number | null = null;

    window.requestAnimationFrame = new Proxy(window.requestAnimationFrame, {
      apply: (target, thisArg, argumentsList) => {
        const [cb] = argumentsList;
        if (typeof cb !== "function" || !tickerUpdates.has(cb)) {
          return Reflect.apply(target, thisArg, argumentsList);
        }
        tickerUpdates.delete(cb);

        const key = generatePseudoKey();
        tickerTasks.set(key, cb);

        if (timer === null) {
          timer = window.setTimeout(() => {
            timer = null;
            for (const [key, task] of tickerTasks) {
              if (typeof task !== "function") continue;

              const id = requestAnimationFrame((time) => {
                tickerTasks.delete(key);
                task(time);
              });
              tickerTasks.set(key, id);
            }
          }, 2_000);
        }

        return key;
      },
    });

    window.cancelAnimationFrame = new Proxy(window.cancelAnimationFrame, {
      apply: (target, thisArg, argumentsList) => {
        Reflect.apply(target, thisArg, argumentsList);

        const [key] = argumentsList;
        const id = tickerTasks.get(key);
        if (typeof id === "number") {
          cancelAnimationFrame(id);
        }
        tickerTasks.delete(key);
      },
    });
  });
}
