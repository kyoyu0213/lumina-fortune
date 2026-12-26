#!/usr/bin/env bash
# Vercel Ignored Build Step（lumina-fortune）
#
# 終了コードは通常と逆（Vercel の契約）:
#   exit 0 = このビルドをスキップ
#   exit 1 = ビルドを実行
#
# 判定:
#   1. 本番（VERCEL_ENV=production、またはブランチが main）
#      - 変更がサイト成果物に影響しないファイルだけならスキップ
#      - 差分が取れない・空・サイトファイルを含むときはビルド（安全側）
#   2. それ以外（プレビューなど）
#      - コミットメッセージのどこかに [preview] があるときだけビルド。
#        説明のつもりで書いても一致する。プレビューが不要なら、
#        メッセージにこの印を入れない。
#      - なければスキップ
#   3. VERCEL_ENV もブランチも空（変数未設定の素実行）はビルド
#      本番デプロイを誤って止めないため。
#
# ローカル確認:
#   VERCEL_ENV=preview VERCEL_GIT_COMMIT_REF=feature \
#     VERCEL_GIT_COMMIT_MESSAGE='fix' bash scripts/vercel-ignore.sh
#   VERCEL_ENV=production VERCEL_GIT_COMMIT_REF=main \
#     bash scripts/vercel-ignore.sh --files README.md
#   --files は Vercel からは渡さない。差分の代わりに使うドライラン専用。

set -u

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)" || exit 1
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)" || exit 1
cd "$REPO_ROOT" || exit 1

FROM_SHA="${VERCEL_GIT_PREVIOUS_SHA:-}"
TO_SHA="HEAD"
FILES_ARG=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --from)
      FROM_SHA="${2:-}"
      shift 2 || true
      ;;
    --to)
      TO_SHA="${2:-}"
      shift 2 || true
      ;;
    --files)
      FILES_ARG="${2:-}"
      shift 2 || true
      ;;
    *)
      echo "[vercel-ignore] decision=build reason=unknown-arg arg=$1" >&2
      exit 1
      ;;
  esac
done

finish() {
  local code="$1"
  local reason="$2"
  local files="${3:-}"
  if [[ "$code" -eq 0 ]]; then
    local decision="skip"
  else
    local decision="build"
  fi
  if [[ -n "$files" ]]; then
    echo "[vercel-ignore] decision=${decision} reason=${reason} env=${VERCEL_ENV:-unset} ref=${VERCEL_GIT_COMMIT_REF:-unset} files=${files}"
  else
    echo "[vercel-ignore] decision=${decision} reason=${reason} env=${VERCEL_ENV:-unset} ref=${VERCEL_GIT_COMMIT_REF:-unset}"
  fi
  exit "$code"
}

is_production() {
  [[ "${VERCEL_ENV:-}" == "production" ]] && return 0
  [[ "${VERCEL_GIT_COMMIT_REF:-}" == "main" ]] && return 0
  return 1
}

# 公開サイトの成果物に入らないパス。これだけの変更なら本番ビルドも不要。
# 未知のパスはサイト扱い（ビルドする）。scripts/ と vercel.json は含めない。
is_non_site_file() {
  case "$1" in
    README.md | \
      タスク.log | \
      .env.example | \
      report-monthly-daily-lines.ts | \
      tmp-page*.png)
      return 0
      ;;
    docs | docs/* | \
      .vscode | .vscode/* | \
      .claude | .claude/* | \
      .github | .github/* | \
      tests | tests/* | \
      supabase | supabase/* | \
      .tmp-pdf | .tmp-pdf/* | \
      .edge-profile | .edge-profile/*)
      return 0
      ;;
  esac
  return 1
}

summarize_files() {
  local n=$#
  local shown=0
  local out=""
  local f
  for f in "$@"; do
    if [[ "$shown" -ge 12 ]]; then
      out="${out},...(+$((n - shown)))"
      break
    fi
    if [[ -n "$out" ]]; then
      out="${out},"
    fi
    out="${out}${f}"
    shown=$((shown + 1))
  done
  printf '%s' "$out"
}

if ! is_production; then
  if [[ -z "${VERCEL_ENV:-}" && -z "${VERCEL_GIT_COMMIT_REF:-}" ]]; then
    finish 1 "env-unset-fail-open"
  fi
  if [[ "${VERCEL_GIT_COMMIT_MESSAGE:-}" == *"[preview]"* ]]; then
    finish 1 "preview-tag"
  fi
  finish 0 "preview-default"
fi

declare -a CHANGED=()

if [[ -n "$FILES_ARG" ]]; then
  # カンマまたは改行区切り。ドライラン専用。
  normalized="${FILES_ARG//,/$'\n'}"
  while IFS= read -r line; do
    [[ -n "$line" ]] || continue
    CHANGED+=("$line")
  done <<<"$normalized"
else
  if [[ -z "$FROM_SHA" ]]; then
    finish 1 "no-previous-sha"
  fi
  if ! git cat-file -e "${FROM_SHA}^{commit}" >/dev/null 2>&1; then
    git fetch --depth=50 origin "$FROM_SHA" >/dev/null 2>&1 || true
  fi
  if ! git cat-file -e "${FROM_SHA}^{commit}" >/dev/null 2>&1; then
    finish 1 "previous-sha-unavailable"
  fi
  if [[ "$TO_SHA" == "HEAD" ]]; then
    TO_SHA="$(git rev-parse HEAD 2>/dev/null)" || finish 1 "no-head"
  fi
  if ! git cat-file -e "${TO_SHA}^{commit}" >/dev/null 2>&1; then
    finish 1 "target-sha-unavailable"
  fi
  diff_out=""
  if ! diff_out="$(git diff --name-only "$FROM_SHA" "$TO_SHA" 2>/dev/null)"; then
    finish 1 "diff-failed"
  fi
  if [[ -n "$diff_out" ]]; then
    while IFS= read -r line; do
      [[ -n "$line" ]] || continue
      CHANGED+=("$line")
    done <<<"$diff_out"
  fi
fi

if [[ "${#CHANGED[@]}" -eq 0 ]]; then
  # 再デプロイや空差分では本番を止めない。
  finish 1 "empty-diff"
fi

non_site_only=1
for f in "${CHANGED[@]}"; do
  if ! is_non_site_file "$f"; then
    non_site_only=0
    break
  fi
done

summary="$(summarize_files "${CHANGED[@]}")"
if [[ "$non_site_only" -eq 1 ]]; then
  finish 0 "non-site-files-only" "$summary"
fi
finish 1 "site-files-changed" "$summary"
