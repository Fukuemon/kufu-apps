# E2E をルートの e2e/ に置いたまま、workspace の package にする

## Context

- E2E と route の VRT は、ルートの `e2e/` にある。
- route の VRT の baseline は、`e2e/corporate-site/route-vrt.spec.ts-snapshots/` にある。
  - Playwright は、baseline の置き場をテストのファイルの場所から決める。
  - baseline のファイル名には、Playwright の project の名前が入る。
  - ADR: [VRT を story と route の 2 系統で導入する](visual-regression-testing-policy.md)
- buddy は、E2E を `packages/e2e` に置く。構成とツールチェーンの要求の文書の置き場の ADR は、`e2e/` をルートに残し、置き場は E2E のテストの設計で決めるとしている。
  - ADR: [PRD、Design Doc、ADR、spec を `docs/` の下に集める](documents-under-docs.md)
- 同じ要求のツールチェーンの ADR は、workspace が自分に要る script だけを持ち、ルートが `pnpm -r` で束ねると決めた。`pnpm typecheck` は、ルートの `tsc` と `pnpm -r typecheck` を実行する。`pnpm test` は、ブラウザのない CI の job で流れる。
  - ADR: [整形、lint、unit test を Vite+ で実行し、Turborepo を外す](vite-plus-toolchain.md)
- このリポジトリの `packages/` は、app が import する共有のものを置く場所である。E2E は、どの app からも import されない。

## Decision

- `e2e/` を、workspace の package `@kufu/e2e` にする。
- Playwright の設定、撮影の設定、書き方の規則、TypeScript の設定、E2E の依存は、`e2e/` に置く。
  - 規則を掛ける lint の設定は、ルートの `vite.config.ts` に置く。
    - ADR: [テストの書き方の規則を、ESLint を入れずに oxlint の JS プラグインで流す](oxlint-js-plugin-for-e2e-authoring-rule.md)
- テストのコードは `e2e/tests/` の層に置く。route の VRT のファイルと baseline は、`e2e/corporate-site/` に置く。
- Playwright の project を 2 つに分ける。
  - `e2e`: `tests/` の下の `.e2e.ts` を流す。
  - `route-vrt`: `corporate-site/route-vrt.spec.ts` を流す。baseline のファイル名に project の名前が入らないよう、baseline のパスの形を設定で渡す。
- `@kufu/e2e` は、`e2e`、`vrt:route:run`、`check`、`typecheck` の script を持つ。`test` の script は持たない。
  - ルートの `pnpm test` は、ブラウザのない job で workspace の `test` を流す。E2E が入ると、その job が失敗する。
  - ルートの `pnpm e2e` と `pnpm vrt:route` は、この workspace の script を呼ぶ。
- 型のチェックは、`@kufu/e2e` の `typecheck` で行い、ルートの `tsc` は持たない。
  - ツールチェーンの ADR の「`pnpm typecheck` は、ルートの `tsc` と `pnpm -r typecheck` を実行する」のうち、ルートの `tsc` をやめる。運営者がツールチェーンの ADR の決定を変えるものとして認めた。
- buddy と同じ `packages/e2e` にはしない。
  - `packages/` の意味（app が import する共有のもの）を変えない。
  - route の VRT の baseline、CI の artifact のパス、文書のパスを変えずに済む。

## Considered Options

| 選択肢                                                        | 強み                                                                                                                                           | 弱み                                                                                                      |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **採用:** ルートの `e2e/` のまま、workspace の package にする | E2E の依存と設定が 1 つのディレクトリにまとまる。ルートのコマンドから、workspace の script として流れる。route の VRT の baseline を動かさない | 置き場が buddy と違う                                                                                     |
| buddy と同じ `packages/e2e` に移す                            | 置き場が buddy と同じになる                                                                                                                    | baseline、CI の artifact のパス、文書のパスがすべて変わる。`packages/` に、app が import しないものが入る |
| ルートの `e2e/` のまま、workspace にしない                    | 記載なし                                                                                                                                       | E2E の依存と設定がルートに増える                                                                          |
| route の VRT も `e2e/tests/` の下に移す                       | テストのファイルが 1 つのディレクトリに集まる                                                                                                  | baseline の置き場が変わる。VRT のファイルに、E2E の書き方の規則が掛かる                                   |

## Consequences

### Positive

- E2E の依存と設定が、1 つのディレクトリに集まる。
- 型のチェックが、workspace の `typecheck` にそろう。
- route の VRT の baseline と、CI の baseline の artifact のパスが変わらない。

### Negative

- `e2e/` の下に、層のディレクトリ（`tests/`）と、VRT のディレクトリ（`corporate-site/`）が並ぶ。
- E2E の置き場が、buddy と違う。
- route の VRT の project に、baseline のパスの形の設定が 1 つ増える。
