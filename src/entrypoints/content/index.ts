import { defineContentScript } from "#imports";
import { disableChatFeedAnimation } from "./disableChatFeedAnimation";
import { throttleTicker } from "./throttleTicker";

export default defineContentScript({
  matches: [
    "https://www.youtube.com/live_chat?*",
    "https://www.youtube.com/live_chat_replay?*",
  ],
  runAt: "document_start",
  allFrames: true,
  world: "MAIN",

  main() {
    disableChatFeedAnimation();
    throttleTicker();
  },
});
