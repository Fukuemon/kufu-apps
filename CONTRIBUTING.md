# 開発の準備

必要なものは mise である。Node.js と apm のバージョンは `mise.toml` に、pnpm のバージョンは `package.json` の `packageManager` にある。

```sh
mise install
pnpm install
```

`pnpm install` は、`prepare` で lefthook の Git のフックを入れる。

スキルとフックは apm で配置し、Git で追跡しない。  
clone した後の最初のセッションで、セッションの開始のフックが配置する。手で配置するときは次を実行する。

```sh
apm install --frozen
```

`apm install` の後に配置先を `.gitignore` に足す post-install は、マシンごとに 1 度信頼させる。

```sh
apm lifecycle trust
```

## 文書を直すとき

文章の規則は textlint で、経緯の混入とリンクは docs のスクリプトで確認する。指摘された語は言い換え、`--fix` は使わない。

```sh
pnpm exec textlint <直した Markdown>
node .claude/hooks/docs/hooks/check-history.mts
node .claude/hooks/docs/hooks/check-links.mts
```

既存の文書には textlint の指摘が残っている。直した文書だけに掛け、CI も pull request で変えた Markdown だけを見る。

`verified_commit` の後に実装が変わった文書は、`node .claude/hooks/docs/hooks/list-drift.mts` で一覧する。実装と読み比べてから `verified_commit` を進める。

## E2E のテストを直すとき

E2E は、workspace の `@kufu/e2e`（`e2e/`）にある。テストのコードは `e2e/tests/` の層に置き、書き方の規則は `pnpm check` が流す。

```sh
pnpm e2e
pnpm check
pnpm typecheck
```

testid の形と付け方は、[画面仕様書の規約](docs/screens/rules.md#要素-id-の付け方)にある。層と、書き方の規則の更新の手順は、[context/testing/e2e.md](context/testing/e2e.md) にある。

## デザインシステムを直すとき

トークン、コンポーネント、デザインシステムの文書、カタログのページは、同じ変更で直す。書き方の規則は、スキル write-design-system と [DESIGN.md](packages/ui/DESIGN.md) にある。

文書は `packages/ui/DESIGN.md` と `packages/ui/design/` にある。

トークンは `packages/ui/src/tokens/` にある。

- `primitive.json` と `semantic.json`: プリミティブトークンとセマンティックトークンの値。値はここで直す。
- `tokens.css`: 2 つの JSON から生成する CSS。手で直さない。
- `surface-inverse.css`: 暗い面（`.surface-inverse`）のセマンティックトークン。手で書く。

共有の CSS は `packages/ui/src/styles/` にあり、手で書く。

- `global.css`: `@kufu/ui/global.css` のエントリ。`@layer theme, base, components, utilities;` の順を明示し、`tokens.css`、`surface-inverse.css`、`reset.css`、`shared.css` を読み込む。
- `reset.css`: 要素の初期化。Tailwind CSS の preflight を写したもので、`@layer base` に置く。
- `shared.css`: 見出しの折り返し（`@layer base`）、フォーカスの表示（`focus-ring`、`@layer utilities`）、動きを減らす設定での止め方（`@layer utilities`）。

JSON を直したら、次のコマンドで `tokens.css` を作り直し、JSON と同じコミットに入れる。

```sh
pnpm build:tokens
```

生成した CSS と JSON の食い違い、コントラスト、色の値、デザインシステムの原則のチェックは、次のコマンドで流す。`pnpm check` と CI も、このコマンドを流す。

```sh
pnpm check:design
```

`check:design` は、次を順に流す。

- `pnpm build:tokens --check`: `tokens.css` が JSON から生成した内容と一致するか
- `node scripts/check-contrast.mjs`: 通常の面のセマンティックトークンの組のコントラスト
- `node scripts/check-contrast.mjs --root .surface-inverse <tokens.css と surface-inverse.css>`: 暗い面の組のコントラスト
- `node scripts/check-raw-values.mjs`: corporate-site と `packages/ui` のコードの、色の値とプリミティブトークンの名前
- `node scripts/check-design-rules.mjs --doc packages/ui/DESIGN.md`: `*.module.css` 以外のコードの `FOCUS-ONE` と `MOTION-REDUCE`。`DESIGN.md` の原則 ID も確認する

`check-design-rules.mjs` や `stylelint.config.mjs` の規則を直したら、`pnpm test` も流す。テストは `scripts/check-design-rules.test.mjs` と `scripts/lint/stylelint-config.test.mjs` にある。

チェックから外している組と理由は、[packages/ui/design/tokens.md](packages/ui/design/tokens.md) にある。

`*.module.css` の書き方は、次のコマンドで確認する。`pnpm check` と CI も、このコマンドを流す。

```sh
pnpm check:css
```

規則は [stylelint.config.mjs](stylelint.config.mjs) にある。行を外すときは、`/* stylelint-disable-next-line <規則名> -- <理由> */` のように理由を書く。

Safari などに向けた接頭辞は、ビルド時に付く。開発サーバーでは接頭辞が付かない。`*.module.css` には接頭辞なしの宣言だけを書く。`-webkit-font-smoothing` のように、接頭辞なしのプロパティが存在しないものは、そのまま書く。corporate-site の対象ブラウザは、[astro.config.mjs](apps/corporate-site/astro.config.mjs) の `vite.build.cssTarget` にある。

`packages/ui` と corporate-site の class の名前の型は、cmk（`@css-modules-kit/codegen`）がそれぞれの `generated/` に作る。型のファイルはコミットしない。

- `pnpm typecheck` は、型を作り直してから型を確認する。`.module.css` に無い class の名前を書くと失敗する。
- `pnpm dev` は、`.module.css` の変更を監視して型を作り直す。`pnpm dev:corporate` は corporate-site の型だけを監視するので、`packages/ui` の型をエディタに反映するときは `pnpm --filter @kufu/ui dev` を実行する。
- MDX で読む class の名前は、型のチェックの対象に入らない。カタログの表示で確認する。

## 画面仕様書を直すとき

画面仕様書は `docs/screens/` にあり、1 画面を 1 つの Markdown で書く。書き方の規則は [docs/screens/rules.md](docs/screens/rules.md) に、画面の一覧と ID の規則は [docs/screens/index.md](docs/screens/index.md) に、進める順はスキル write-screen-spec にある。

画面の画像と `## 構成要素` の表は、ビルドしたサイトから生成する。画面の見た目か、`data-element`、`data-testid` などの目印を変えたときは、次を実行する。表の生成、撮影、画面の区画の生成、点検を順に行う。

```sh
pnpm screens
```

仕様書だけを直したときは、点検を実行する。生成した表と区画が最新か、仕様書と実装がずれていないかを調べる。

```sh
pnpm check:screens
```

CI の docs の job は `pnpm check:screens` を実行し、画像は撮り直さない。見た目だけの変更は CI で検出できないので、`pnpm screens` で撮り直してコミットする。  
撮影する画面と状態は、[e2e/screens/targets.mts](e2e/screens/targets.mts) にある。  
撮影は 4321 番のポートでサイトを配信する。このポートを使うサーバーが起動していると、そのサーバーを撮るので、先に止める。

`## 状態` を直して点検が失敗したときは、画面の区画を生成し直す。

```sh
node .claude/skills/write-screen-spec/scripts/generate-screen-snapshots.mts
```

画面仕様書を 3 ペインの HTML で読むときは、次を実行する。`.ai-out/screens-viewer/index.html` に出力する。

```sh
node .claude/skills/write-screen-spec/scripts/build-screen-spec.mts
```

`docs/screens/rules.md` と `docs/screens/_template/` は、スキル write-screen-spec からコピーしたファイルである。パッケージ screens を更新した後は、次のコマンドで差分を確認し、取り込む行を手動で反映する。

```sh
node .claude/skills/write-screen-spec/scripts/copy-screen-templates.mts --diff
```

## spec を書くとき

spec の節の構成と書き方は、スキル write-design-docs が持つ。このリポジトリだけの取り決めを次に書く。

### 名前

- ディレクトリ名は `docs/specs/<issue 番号>-<slug>/` にする。slug は英小文字、数字、ハイフンで書く。
- 最初に読む文書は `index.md` にする。
- issue の番号がない一時の下書きだけ、`docs/specs/draft-<yyyymmdd>-<slug>/` に置く。番号がついたら、正式な名前に改める。

### 必須の確認

新しい spec を作るときは、次を確認する。

- Design Doc の更新が要るか。
- ADR の起票が要るか。
- コーポレートサイトの performance に影響するか。
- UI を共通化するか。app と feature の中で閉じる UI は、`packages/ui` へ寄せない。複数の feature か app にまたがる再利用が明確なものだけを共通化する。
- React Compiler と互換か。
- E2E、Storybook、unit test が要るか。

### spec を閉じるとき

spec は issue の作業文書なので、issue を閉じるときに削除する。判断の根拠は [spec の後始末の ADR](docs/adr/specs-closeout-enforcement.md) にある。次の順に進める。

1. 残す設計（IA、データモデル、フロー、アーキテクチャの判断）が、Design Doc、context、ADR に反映済みかを確認する。
2. 反映していない分を反映する。選択肢を比べて決めた判断は ADR にする。
3. 削除する spec を指すリンクを、issue のリンクなどに置き換える。削除した spec を基準の文書として扱わない。
4. spec のディレクトリを削除し、`pnpm check:specs` で残りがないことを確認する。

手順 1 から 3 を終えるまで削除しない。issue を閉じると、手順 4 の削除の pull request を [`.github/workflows/spec-closeout.yml`](.github/workflows/spec-closeout.yml) が起票する。その pull request をマージするかどうかが削除の判断であり、手順 1 から 3 の確認は本文のチェックリストで行う。閉じる pull request に spec の削除を含めた場合は起票されない。

## コミットするとき

コミットと push の前に、lefthook が次を確認する。設定は `lefthook.yml` にある。

- 保護するブランチへの直接のコミットと push を止める。
- ステージしたファイルを `vp fmt` で整形し、`pnpm check` を実行し、Markdown に textlint を掛ける。
- commit-msg のフックで、commitlint がメッセージの形式を確認する。規則は `commitlint.config.mjs` にある。

- 変更の分け方とメッセージの書き方は、スキル write-commit に従う。

## ブランチとリリース

`develop` は開発（検証）環境に、`main` は本番環境に使う。  
`develop` へのマージは開発環境に、`main` へのマージは本番環境に反映する。  
環境ごとの URL と確認の内容は、[context/operations.md](context/operations.md#environments) にある。

作業用のブランチは次のとおり。

| ブランチ                   | 作業                           | 分岐元                     | pull request の宛先        |
| -------------------------- | ------------------------------ | -------------------------- | -------------------------- |
| `requirement/<要求の番号>` | 要求の子のタスクをまとめる     | `develop`                  | `develop`                  |
| `feature/<issue 番号>`     | 要求の子のタスク（検証を除く） | `requirement/<要求の番号>` | `requirement/<要求の番号>` |
| `feature/<issue 番号>`     | 要求の検証のタスク             | `develop`                  | `develop`                  |
| `feature/<issue 番号>`     | 親の要求を持たない作業         | `develop`                  | `develop`                  |
| `fix/<issue 番号>`         | 緊急でない不具合の修正         | `develop`                  | `develop`                  |
| `hotfix/<issue 番号>`      | 本番環境の緊急の修正           | `main`                     | `main`、次に `develop`     |

`main` と `develop` は保護するブランチとする。  
直接はコミットせず、pull request を通してマージする。  
ローカルの `lefthook.yml` は、`main` と `develop` への直接のコミットと push を止める。

GitHub の ruleset の設定は次のとおり。  
どちらにも規則を迂回できる人は設定していない。

- `main`: ruleset `protect-main` を設定している。pull request の経由、force push の禁止、ブランチの削除の禁止を求める。`.github/workflows/ci.yml` と `.github/workflows/docs.yml` の全ジョブの通過も必須で、必要な承認の数は 0。
- `develop`: ruleset `protect-develop` を設定している。pull request の経由、force push の禁止、ブランチの削除の禁止を求める。必要な承認の数は 0 で、CI の通過は必須にしていない。

次の図は、要求の作業と不具合の修正を `develop` に集めて `main` へ反映し、その後で緊急の修正を `main` と `develop` にマージする流れを描く。

```mermaid
gitGraph
    commit id: "init"
    branch develop
    checkout develop
    branch "requirement/1"
    checkout "requirement/1"
    branch "feature/2"
    checkout "feature/2"
    commit id: "2-1"
    checkout "requirement/1"
    merge "feature/2" id: "merge 2"
    checkout develop
    branch "fix/3"
    checkout "fix/3"
    commit id: "3-1"
    checkout develop
    merge "fix/3" id: "merge 3"
    checkout "requirement/1"
    merge develop id: "sync develop"
    checkout develop
    merge "requirement/1" id: "merge 1"
    checkout main
    merge develop id: "release"
    branch "hotfix/4"
    checkout "hotfix/4"
    commit id: "4-1"
    checkout main
    merge "hotfix/4" id: "hotfix 4"
    checkout develop
    merge "hotfix/4" id: "back 4"
```

### 要求の作業

要求の子のタスクは、`requirement/<要求の番号>` にまとめてから `develop` にマージする。  
途中の要求の変更が `develop` に入らないので、本番環境への反映にも含まれない。

1. `develop` から `requirement/<要求の番号>` を作る。
2. 検証を除く子のタスクごとに `feature/<issue 番号>` を切り、pull request で `requirement/<要求の番号>` にマージする。
3. 最初の子のタスクをマージしたら、`requirement/<要求の番号>` から `develop` への pull request を Draft で開く。
4. 実装と文書の子のタスクを全部マージしたら、`requirement/<要求の番号>` に最新の `develop` を取り込み、pull request を Ready にしてマージする。検証のタスクが残っていても、この手順に進む。
5. 開発環境で、要求の受け入れの条件を確認する。検証のタスクの pull request は `develop` に出す。

### 本番環境への反映

本番環境には、`develop` から `main` への pull request で反映する。

1. 本番環境に反映する変更を、開発環境で確認する。
2. `develop` から `main` への pull request を作る。本文には、反映する pull request の一覧を書き、テンプレートの `Closes #` の行は消す。
3. CI が通ったら、オーナーがマージする。
4. 本番環境で表示と導線を確認する。

この pull request の head は `develop` なので、`develop` を削除しないように次を守る。

- マージした後に、pull request の画面で `develop` を削除しない。
- `gh pr merge` に `--delete-branch` を付けない。
- リポジトリの設定の Automatically delete head branches は無効のままにする。

### 緊急の修正

1. 本番環境の不具合を起票し、`main` から `hotfix/<issue 番号>` を切る。
2. `hotfix/<issue 番号>` から、`main` と `develop` への pull request を 1 つずつ作る。
3. `main` への pull request をオーナーがマージし、本番環境で確認する。
4. 続けて `develop` への pull request をマージする。

手順 4 を忘れると、修正は本番環境だけに残り、`develop` で進めている作業は直る前のコードのままになる。  
`develop` とコンフリクトするときは、`main` への pull request をマージした後で解消する。  
マージの前に `hotfix/<issue 番号>` へ `develop` を取り込むと、反映していない変更が本番環境に入るためである。

### マージの方法とブランチの削除

長く残るブランチの間でコミットを共有するため、次の pull request では GitHub の **Create a merge commit** を選ぶ。  
ほかの方法を選ぶと、マージ先に新しいコミットが作られ、後で同じ箇所を取り込むときに衝突しやすい。

- `feature/<issue 番号>` から `requirement/<要求の番号>`
- `requirement/<要求の番号>` から `develop`
- `develop` から `main`
- `hotfix/<issue 番号>` から `main` と `develop`

作業用のブランチは、次の人がマージした後に削除する。  
`main` と `develop` は削除しない。

- `feature/<issue 番号>` と `fix/<issue 番号>`: pull request をマージした人
- `requirement/<要求の番号>`: `develop` への pull request をマージした人
- `hotfix/<issue 番号>`: `develop` への pull request をマージした人

## issue と pull request

- 作業は issue から始める。pull request は 1 つの issue に対応させる。
  - `develop` から `main` への pull request は、対応する issue を持たない。
- 題と本文の書き方は、スキル write-issue-pr に従う。
- デフォルトブランチは `develop` である。GitHub が `Closes #<番号>` で issue を閉じるのは、`develop` へのマージだけである。
  - `develop` への作業用のブランチの pull request には、`Closes #<番号>` を書く。
  - `requirement/<要求の番号>` と `main` への pull request には、`Refs #<番号>` を書く。
  - `requirement/<要求の番号>` にマージしたタスクの issue は、マージした人が閉じる。
  - `requirement/<要求の番号>` から `develop` への pull request には `Refs #<要求の番号>` を書き、要求は開発環境で受け入れの条件を確認してから閉じる。
  - 緊急の修正では、`develop` への pull request にだけ `Closes #<番号>` を書く。

### 承認を記録する場所

本番環境に反映する pull request は、次のとおりに承認を記録する。

| 承認                         | 場所                                                | 承認する人 | 記録                                           |
| ---------------------------- | --------------------------------------------------- | ---------- | ---------------------------------------------- |
| 本番環境への反映             | `develop` から `main` への pull request             | オーナー   | オーナーによるマージ。承認のコメントは書かない |
| 緊急の修正の本番環境への反映 | `hotfix/<issue 番号>` から `main` への pull request | オーナー   | オーナーによるマージ。承認のコメントは書かない |

ほかの承認の場所と、承認のコメントの形は、スキル write-issue-pr に従う。
