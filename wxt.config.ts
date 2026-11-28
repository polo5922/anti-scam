import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Anti-Scam',
    description: "Détecte en temps réel les sites d'arnaque et de dropshipping.",
    permissions: ['storage', 'tabs'],
    host_permissions: ['<all_urls>', 'https://rdap.org/*', 'https://*.aliexpress.com/*'],
    action: { default_title: 'Anti-Scam' },
  },
});
