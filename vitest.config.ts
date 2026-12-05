import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "core",
          include: [
            "packages/{geometry,model,catalog,rules,i18n}/src/**/*.test.ts",
            "apps/web/src/lib/**/*.test.ts",
          ],
          environment: "node",
        },
      },
      {
        test: {
          name: "dom",
          include: ["packages/{ui,editor}/src/**/*.test.{ts,tsx}"],
          environment: "jsdom",
          globals: true,
          setupFiles: ["fake-indexeddb/auto"],
        },
      },
    ],
  },
});
