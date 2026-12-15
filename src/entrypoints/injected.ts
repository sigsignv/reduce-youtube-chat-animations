import { defineUnlistedScript } from "#imports";
import { throttleTicker } from "~/utils/throttleTicker";

export default defineUnlistedScript(() => {
  throttleTicker();
});
