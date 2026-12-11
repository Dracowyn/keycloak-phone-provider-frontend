import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { keycloakify } from "keycloakify/vite-plugin";

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        keycloakify({
            themeName: "phone",
            accountThemeImplementation: "Single-Page",
            // 只面向 Keycloak 26（keycloak-phone-provider 2.4.x 基线 26.8.x）出一个 jar
            keycloakVersionTargets: {
                "22-to-25": false,
                "all-other-versions": "keycloak-theme-phone-kc-26.jar"
            }
        })
    ]
});
