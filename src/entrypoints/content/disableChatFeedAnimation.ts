declare global {
  interface Window {
    yt?: { config_?: YtConfigStore };
    ytcfg?: YtConfig;
  }
}

type YtConfig = {
  data_?: YtConfigStore;
  set(...args: unknown[]): unknown;
};

type YtConfigStore = {
  EXPERIMENT_FLAGS?: YtFlagMap;
};

type YtFlagMap = Record<string, unknown>;

function getFlagMap(): YtFlagMap | null {
  return (window.yt?.config_ ?? window.ytcfg?.data_)?.EXPERIMENT_FLAGS ?? null;
}

function overrideFlags(map: YtFlagMap, flags: YtFlagMap) {
  for (const [key, value] of Object.entries(flags)) {
    if (map[key] !== value) {
      Reflect.set(map, key, value);
    }
  }
}

function interceptFlags(config: YtConfig, setup: (map: YtFlagMap) => void) {
  const map = getFlagMap();
  if (map) {
    setup(map);
    return;
  }

  if (typeof config.set !== "function") {
    console.error("Cannot intercept flags: ytcfg.set is not a function.");
    return;
  }

  const proxy = new Proxy(config.set, {
    apply(target, thisArg, args) {
      const result = Reflect.apply(target, thisArg, args);
      const map = getFlagMap();
      if (map) {
        Reflect.set(config, "set", target);
        setup(map);
      }
      return result;
    },
  });
  Reflect.set(config, "set", proxy);
}

function interceptConfig(setup: (config: YtConfig) => void) {
  const config = window.ytcfg;

  if (config) {
    setup(config);
  } else {
    Reflect.defineProperty(window, "ytcfg", {
      configurable: true,
      enumerable: true,
      get: () => undefined,
      set(value: YtConfig) {
        Reflect.defineProperty(window, "ytcfg", {
          configurable: true,
          enumerable: true,
          writable: true,
          value,
        });
        setup(value);
      },
    });
  }
}

export function disableChatFeedAnimation() {
  interceptConfig((config) => {
    interceptFlags(config, (map) => {
      const flags: YtFlagMap = {
        live_chat_disable_chat_feed_animation: true,
      };

      overrideFlags(map, flags);
    });
  });
}
