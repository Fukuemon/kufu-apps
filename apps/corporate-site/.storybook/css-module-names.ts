import type { Integration } from "@storybook-astro/framework/integrations";

const NAME = "kufu-css-module-names";

/**
 * story の HTML を描画するサーバーと、CSS を作るクライアントのビルドで、CSS Modules の class 名をそろえる。
 * Astro はビルド以外で独自の命名を使うので、そろえないと story に `.module.css` が適用されない。
 *
 * limit: `renderMode` が `static`（未指定の既定）の描画だけで動く。server の描画と framework の vitest の設定は
 * integration を名前から作り直すので、この integration は渡せない。
 */
export function cssModuleNames(): Integration {
  return {
    name: NAME,
    dependencies: [],
    options: {},
    renderer: {},
    storybookEntryPreview: undefined,
    /** クライアントの entrypoint を持たないので、何も解決しない。 */
    resolveClient: () => undefined,
    /** class 名の命名だけを Vite の設定に足す Astro の integration を返す。 */
    loadIntegration: () =>
      Promise.resolve({
        name: NAME,
        hooks: {
          /** story の描画と CSS のビルドが読む Vite の設定に、同じ命名を指定する。 */
          "astro:config:setup": ({ updateConfig }) => {
            updateConfig({
              vite: {
                css: {
                  modules: { generateScopedName: "_[local]_[hash:base64:5]" },
                },
              },
            });
          },
        },
      }),
  };
}
