#!/usr/bin/env bash
# 標準入力の plan の JSON（terraform show -json）から、削除と置き換えの件数を出す。
# 引数が true でなく、削除か置き換えがあれば失敗する。JSON は値を平文で持つため出力しない。
set -euo pipefail

allow_destroy="${1:-false}"

counts="$(jq -er '
  if has("format_version") | not then error("not a plan JSON") else . end
  | [.resource_changes // [] | .[].change.actions] as $actions
  | [
      ($actions | map(select(. == ["delete"])) | length),
      ($actions | map(select(length == 2 and index("delete") != null)) | length)
    ]
  | @tsv
')"
read -r deleted replaced <<<"$counts"
echo "削除: $deleted 件、置き換え: $replaced 件"

if [ "$allow_destroy" != "true" ] && [ "$((deleted + replaced))" -gt 0 ]; then
  echo "::error::削除か置き換えがあります。plan を確認し、許可するときは allow_destroy を true にして起動してください。"
  exit 1
fi
