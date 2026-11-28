import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: ({ browser }) => ({
    name: 'Anti-Scam',
    description: "Détecte en temps réel les sites d'arnaque et de dropshipping.",
    homepage_url: 'https://github.com/polo5922/anti-scam',
    permissions: ['storage', 'tabs'],
    host_permissions: ['<all_urls>', 'https://rdap.org/*', 'https://*.aliexpress.com/*'],
    action: { default_title: 'Anti-Scam' },
    // Réservé à Firefox : Chrome signalerait une clé inconnue.
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'anti-scam@polo5922',
          strict_min_version: '115.0',
          // Déclaration exigée par addons.mozilla.org : le nom de domaine (âge via RDAP)
          // et le titre du produit (comparaison AliExpress) quittent le navigateur.
          data_collection_permissions: { required: ['browsingActivity', 'websiteContent'] },
        },
      },
    }),
  }),
});
