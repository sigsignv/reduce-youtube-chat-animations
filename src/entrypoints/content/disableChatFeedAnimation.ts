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

export function disableChatFeedAnimation() {
  const flagMap = (window.yt?.config_ ?? window.ytcfg?.data_)?.EXPERIMENT_FLAGS;

  if (!flagMap) {
    if (document.readyState !== "complete") {
      setTimeout(disableChatFeedAnimation, 10);
    }
    return;
  }

  const overrideFlags: YtFlagMap = {
    live_chat_disable_chat_feed_animation: true,
  };

  for (const [key, value] of Object.entries(overrideFlags)) {
    if (flagMap[key] !== value) {
      Reflect.set(flagMap, key, value);
    }
  }
}
