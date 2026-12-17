declare global {
  interface Window {
    yt?: { config_?: YtConfig };
    ytcfg?: { data_?: YtConfig };
  }
}

type YtConfig = {
  EXPERIMENT_FLAGS?: YtFlagMap;
};

type YtFlagMap = Record<string, unknown>;

function getFlagMap(): YtFlagMap | null {
  return (window.yt?.config_ ?? window.ytcfg?.data_)?.EXPERIMENT_FLAGS ?? null;
}

function overrideFlags(flagMap: YtFlagMap, flags: YtFlagMap) {
  for (const [key, value] of Object.entries(flags)) {
    if (flagMap[key] !== value) {
      Reflect.set(flagMap, key, value);
    }
  }
}

function retrySetup(setup: () => boolean) {
  if (setup()) {
    return;
  }

  const id = setInterval(() => {
    if (setup()) {
      clearInterval(id);
    }
  }, 10);

  window.addEventListener("load", () => clearInterval(id), { once: true });
}

export function disableChatFeedAnimation() {
  const flags: YtFlagMap = {
    live_chat_disable_chat_feed_animation: true,
  };

  retrySetup(() => {
    const flagMap = getFlagMap();
    if (!flagMap) {
      return false;
    }

    overrideFlags(flagMap, flags);
    return true;
  });
}
