# ADR の索引

今有効な ADR を話題ごとに並べる。仕様検討の途中メモや一時的な比較は `docs/specs/` に置き、長期参照価値のある判断だけを ADR にする。
ファイル名は主題のスラッグ（`<topic-slug>.md`）にする。前提が変わって不要になった決定は、削除するか置き換える。

## 範囲とサイトの構成

| ADR                                                                                           | 決定                                                                                                          |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [phase1-corporate-site-only-and-cms-deferred](phase1-corporate-site-only-and-cms-deferred.md) | Phase 1 は `apps/corporate-site` だけを実装し、`apps/cms` の設計を後続へ送る                                  |
| [astro-static-corporate-site](astro-static-corporate-site.md)                                 | コーポレートサイトを Astro の静的な生成で作り、UI を共有の package に置き、CMS を最初から作らない             |
| [corporate-site-three-route-ia](corporate-site-three-route-ia.md)                             | corporate-site の IA を 5 ページ構成から 3 route の統合構成へ変更する                                         |
| [corporate-site-sections-architecture](corporate-site-sections-architecture.md)               | corporate-site の component を section 単位のフラットな構成にし、公開面を index.ts と独自のチェックで固定する |
| [corporate-site-contact-form-on-worker](corporate-site-contact-form-on-worker.md)             | corporate-site の問い合わせの送信は Cloudflare Workers の Worker script で中継する                            |

## 基盤と配信

| ADR                                                                                       | 決定                                                                                                                                 |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [infra-monorepo-workers-terraform-wrangler](infra-monorepo-workers-terraform-wrangler.md) | infra code を Kufu Monorepo に置き、Workers static assets で配信し、基盤を Terraform、deploy と runtime の設定を Wrangler で管理する |
| [subdomains-and-workers](subdomains-and-workers.md)                                       | サブドメインに分ける規則を決め、1 つの配信物を 1 つの Worker とホスト名に割り当てる                                                  |

## リポジトリとツールチェーン

| ADR                                                                       | 決定                                                                                                      |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [documents-under-docs](documents-under-docs.md)                           | PRD、Design Doc、ADR、spec を `docs/` の下に集める                                                        |
| [vite-plus-toolchain](vite-plus-toolchain.md)                             | 整形、lint、unit test を Vite+ で実行し、Turborepo を外す                                                 |
| [workspace-package-contract](workspace-package-contract.md)               | workspace の package はソースを export し、ビルドの成果物、project references、packages/config を持たない |
| [hook-path-resolution-via-ghq-root](hook-path-resolution-via-ghq-root.md) | AI エージェントの hook の PATH の解決を `$(ghq root)/<repo-path>` ベースに統一する                        |

## 開発の流れと文書

| ADR                                                                               | 決定                                                                                          |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [design-source-of-truth-implementation](design-source-of-truth-implementation.md) | デザインの基準を実装（コードと Storybook）にし、Pencil（.pen）を廃止する                      |
| [designdoc-present-facts-only](designdoc-present-facts-only.md)                   | Design Doc の各節には今の事実だけを書き、将来の計画は Open Questions / Future Work 節に集める |
| [specs-closeout-enforcement](specs-closeout-enforcement.md)                       | spec を残し、issue を閉じるときの削除をチェックと削除の pull request の自動の起票で徹底する   |
| [ci-local-hook-responsibility](ci-local-hook-responsibility.md)                   | CI とローカルのフックの役割を、同じチェックを両方で動かすことを許す形で分ける                 |

## デザインシステム

画面を作るときに使う側の規則は、[DESIGN.md](../../packages/ui/DESIGN.md) にある。この話題の ADR は、その規則を決めた理由と、比べた案を持つ。

| ADR                                                               | 決定                                                                                                                                                |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [design-tokens-json-source](design-tokens-json-source.md)         | トークンを、JSON を正とするプリミティブトークンとセマンティックトークンの 2 つの層で持ち、CSS を生成してコミットする                                |
| [styling-css-modules](styling-css-modules.md)                     | 画面とコンポーネントの見た目を CSS Modules で書き、Tailwind CSS を外す                                                                              |
| [ui-components-native-elements](ui-components-native-elements.md) | packages/ui のコンポーネントを、ネイティブの要素と clsx で書いた Base と Case にし、shadcn と Base UI を外す                                        |
| [corporate-site-island-policy](corporate-site-island-policy.md)   | corporate-site は @kufu/ui のコンポーネントを静的に描画して使い、client:\\\* の island は操作が要るものに限る                                       |
| [storybook-catalog](storybook-catalog.md)                         | packages/ui の Storybook をカタログの本体にし、corporate-site の Storybook を画面のカタログとして並べて公開する                                     |
| [kufu-identity-japanese-labels](kufu-identity-japanese-labels.md) | Kufu の色、書体、ロゴ、装飾の語彙を残し、状態の色、フォーカス、文字の最小の大きさ、押せる領域を DADS に合わせ、見出しの上のラベルを日本語だけにする |

## テスト

| ADR                                                                                   | 決定                                                                    |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [visual-regression-testing-policy](visual-regression-testing-policy.md)               | VRT（visual regression testing）を story と route の 2 系統で導入する   |
| [e2e-test-code-layers](e2e-test-code-layers.md)                                       | E2E のテストのコードを層に分けて書き、ページ単位の Page Object をやめる |
| [oxlint-js-plugin-for-e2e-authoring-rule](oxlint-js-plugin-for-e2e-authoring-rule.md) | テストの書き方の規則を、ESLint を入れずに oxlint の JS プラグインで流す |
| [e2e-workspace-at-root](e2e-workspace-at-root.md)                                     | E2E をルートの e2e/ に置いたまま、workspace の package にする           |
| [playwright-upgrade](playwright-upgrade.md)                                           | Playwright を 1.64.1 に上げる                                           |
| [verification-scenarios-and-evidence](verification-scenarios-and-evidence.md)         | 検証のシナリオを文書として置き、エビデンスを pull request に載せる      |
| [capture-evidence-with-playwright](capture-evidence-with-playwright.md)               | エビデンスを、Playwright の録画と字幕で撮る                             |

## ADR にする判断

- コーポレートサイトの技術選定や rendering 方針を固定した。
- app / package の責務境界を固定した。
- UI の共有の方針や、共有のコンポーネントの書き方を固定した。
- React Compiler 対応方針を固定した。
- CMS/API、認証、管理画面など将来拡張の採否を決めた。
- 代替案比較を経て、採用方針を明示的に残す必要がある。

テンプレートは [template.md](template.md) を使う。
