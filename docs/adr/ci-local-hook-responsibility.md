# CI とローカルのフックの役割を、同じチェックを両方で動かすことを許す形で分ける

## Context

- ローカルの Git のフックは、`--no-verify` で迂回できる。
  フックだけにあるチェックと、どこでも自動で流れないチェックが無いように、CI との分担を決める必要がある。
- このリポジトリは public である。

## Decision

- **`typecheck`、`build`、`knip`、`depcruise`、`e2e` を CI に載せる。**
  pre-commit は `--no-verify` で迂回できるので、ローカルの `lefthook` と重なることを、**意図した二重化**として許す。
- **E2E を CI で動かす。**
  E2E がローカルで受けていた `127.0.0.1:4321` への bind の制約は、ローカルの sandbox に固有で、GitHub Actions の runner には当てはまらない。
- **VRT の撮影と判定は、CI の環境だけで行う。**
  ローカルと CI ではフォントの描画が違い、baseline を撮る環境を固定しないと恒常的な差分が出るため。
  - ADR: [VRT を story と route の 2 系統で導入する](visual-regression-testing-policy.md)
- **CI の実行時間の目標値は置かない。**
  ジョブを足した後に実行時間を測り、その値を見て `develop` での required status checks の要否を判断する。
- **required status checks は、`main` には設定し、`develop` には設定していない。**
  - `main` には ruleset `protect-main` を設定し、pull request の経由、force push の禁止、ブランチの削除の禁止を求める。`.github/workflows/ci.yml` と `.github/workflows/docs.yml` の全ジョブの通過も必須で、必要な承認の数は 0。
  - `develop` には ruleset `protect-develop` を設定し、pull request の経由、force push の禁止、ブランチの削除の禁止を求める（必要な承認の数は 0）。required status checks は設定しておらず、`develop` 宛ての pull request は CI が赤いまま merge できるので、merge の前にチェックの欄を見る運用で補う。
  - どちらの ruleset にも、規則を迂回できる人は設定していない。
  - `main` と `develop` への直接のコミットと push は、ローカルの `lefthook.yml` の `pre-commit` と `pre-push` が止める。`main` と `develop` への直接の push は ruleset も止める。
- 次の 2 つは、CI のジョブの構成の対象にしない。
  - `pnpm check:specs` は、`.github/workflows/spec-residue.yml` がすでに CI で実行している。
    この workflow は、意図して pull request のチェックから外している。
    別の pull request で spec を消す運用では、issue は閉じたが spec が残っている間に、関係のない pull request が失敗するため。
    この判断を保つ。
  - Storybook の build は、`.github/workflows/storybook-pages.yml` がすでに担っている。

## Considered Options

| 選択肢                                                                                                    | 強み                                                                           | 弱み                                                                                         |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| **採用:** `typecheck`、`build`、`knip`、`depcruise`、`e2e` を CI に載せ、ローカルのフックとの二重化を許す | `typecheck` と `build` も自動で確認できる。pre-commit を迂回しても CI で止まる | CI の実行時間が伸びる。同じチェックがローカルと CI で 2 回動く                               |
| CI を基準にし、pre-commit を軽くする                                                                      | commit が速くなり、ローカルの待ち時間が減る                                    | ローカルで知るのが CI の実行まで遅れる。チェックに失敗する状態で push する頻度が上がる       |
| `typecheck` と `build` だけを CI に足し、`knip` と `depcruise` は pre-commit に任せる                     | CI の実行時間を抑えられる                                                      | `--no-verify` で迂回されると、`knip` と `depcruise` のチェックが完全に抜ける                 |
| E2E を Cloudflare Pages の preview deployment に対して実行する                                            | 本番に近い環境で確認できる                                                     | preview の URL の取得と待機が要り、workflow の構成が複雑になる                               |
| `main` を含めて required status checks を設定しない（旧判断）                                             | どのブランチでも CI の完了を待たずに merge できる                              | 本番へ反映する `main` に CI が失敗した変更が入るおそれがあり、目視の確認だけに頼ることになる |

## Consequences

### Positive

- `typecheck` と `build` も自動で確認できる。
- pre-commit を迂回しても CI で止まるので、品質のチェックが実際に働く。
- テストを増やしても動かす場所が決まっているので、足すときに迷わない。

### Negative

- CI の実行時間が伸びる。
- 同じチェックが、ローカルと CI で 2 回動く。
- `develop` には required status checks がないので、`develop` 宛ての pull request は CI が赤いまま merge できる。
  merge の前にチェックの欄を見る運用に頼る。
