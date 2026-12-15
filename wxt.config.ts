import { defineConfig, type UserManifest } from "wxt";

export default defineConfig({
  manifest: ({ browser }) => {
    const baseManifest = {
      name: "Reduce YouTube Chat Animations",
    };
    const firefoxManifest: UserManifest = {
      browser_specific_settings: {
        gecko: {
          id: "reduce-chat-animations@signote.cc",
          data_collection_permissions: {
            required: ["none"],
          },
        },
      },
    };
    return browser === "firefox"
      ? { ...baseManifest, ...firefoxManifest }
      : { ...baseManifest };
  },
  modules: ["@wxt-dev/auto-icons"],
  imports: false,
  srcDir: "src",
});
