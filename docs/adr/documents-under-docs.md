# PRD、Design Doc、ADR、spec を `docs/` の下に集める

## Context

- 運営者が保守する buddy は、`docs/` の下に `PRD.md`、`design/`、`adr/` を置き、spec の置き場を `docs/specs` にしている。
  - 出典: [buddy の context/project.yml](https://github.com/Fukuemon/buddy/blob/c53390a6e64f4ef39d468dedd529425ae4aca0e5/context/project.yml#L5-L8)
- fukuemon.dev も、文書を `docs/` に移すことを要求の受け入れ条件にしている。
  - 出典: [fukuemon.dev の issue 33](https://github.com/Fukuemon/fukuemon.dev/issues/33)
- スキルとフックは、文書のディレクトリを `agent-harness.json` の `docs` から読む。
  - `scripts/check-specs-residue.sh` と `.github/workflows/spec-closeout.yml` も、`docs.spec` を読む。
- buddy のドキュメントサイトは、`docs/` を入力のディレクトリにしている。
  - 出典: [buddy の zensical.toml](https://github.com/Fukuemon/buddy/blob/c53390a6e64f4ef39d468dedd529425ae4aca0e5/zensical.toml#L5)
- spec は issue を閉じるときに削除する。
  - ADR: [spec の closeout を CI で強制する](specs-closeout-enforcement.md)
- スキル write-design-docs は、ADR の索引に `index.md`、テンプレートに `template.md` という名前を前提にする。

## Decision

PRD、Design Doc、ADR、spec は、`docs/` の下に置く。

- 置き場は、`docs/PRD.md`、`docs/design/`、`docs/adr/`、`docs/specs/` にする。
- `agent-harness.json` の `docs` を、`design: docs/design`、`adr: docs/adr`、`spec: docs/specs` にする。
  - 3 つのリポジトリで、スキルが同じ場所を読み書きするためである。
- ADR の索引は `docs/adr/index.md`、テンプレートは `docs/adr/template.md` にする。
- `docs/specs/` は、作業中の spec がある間だけ存在し、README を置かない。
  - spec の書き方は、スキル write-design-docs が持つ。
  - このリポジトリだけの取り決め（必須確認、命名の規約、closeout の手順）は、`CONTRIBUTING.md` に置く。
- `context/`、`AGENTS.md`、`CONTRIBUTING.md`、`README.md` は、ルートに置く。buddy も同じ場所に置く。
- app の Design Doc（`apps/corporate-site/DesignDoc.md`）は、コードの隣に置く。
- `e2e/` は、ルートに置く。
  - ADR: [E2E をルートの e2e/ に置いたまま、workspace の package にする](e2e-workspace-at-root.md)

## Considered Options

| 選択肢                                                              | 強み                                                                                                            | 弱み                                                                                                                  |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **採用:** PRD、Design Doc、ADR、spec を `docs/` に置く              | buddy と同じ場所になり、同じ手順とスキルで読み書きできる。ドキュメントサイトの入力を 1 つのディレクトリにできる | 記載なし                                                                                                              |
| ルートに置く                                                        | 記載なし                                                                                                        | 3 つのリポジトリで文書の場所が分かれる。ドキュメントサイトの入力が 4 か所になる                                       |
| PRD、Design Doc、ADR だけを `docs/` に置き、`specs/` はルートに置く | 記載なし                                                                                                        | buddy と spec の場所だけが違う。`docs.spec` を読むスクリプトは、値を変えれば動くので、分ける理由が小さい              |
| spec を Git で追跡しない場所（`.ai-out/`）に置く                    | closeout のチェックが要らなくなる                                                                               | レビューする人が pull request で spec を読めない。[spec の後始末の ADR](specs-closeout-enforcement.md) の判断を変える |

## Consequences

### Positive

- buddy と同じパスで、PRD、Design Doc、ADR を開ける。
- ドキュメントサイトを入れるときに、入力を `docs/` の 1 か所にできる。

### Negative

- ドキュメントサイトが `docs/specs/` を公開するかは、ドキュメントサイトの設計で決める。
