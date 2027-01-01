import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
	plugins: [
		tanstackRouter({
			target: "react",
			generatedRouteTree: "./src/app/routeTree.gen.ts",
		}),
		react(),
		tailwindcss(),
	],
	define: { __APP_VERSION__: JSON.stringify(pkg.version) },
	resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
