# 実行用マイルストーン

長期の目的と到達段階は[全体計画](GOAL_LONG_TERM.md)、短期の順序と Plan ID は[ORDER.md](../ORDER.md)が正本。本書は MS-001〜MS-004 の実行状態、Work ID、受入条件の台帳。受入手順と判定は[評価](../EVAL.md)を参照する。

## 計画ノード

| Plan ID | 計画ノード | Work ID |
| --- | --- | --- |
| PLAN-CBW-MS-001 | [MS-001 基本体験の安定](../ORDER.md#plan-cbw-ms-001) | WP-CBW-001 |
| PLAN-CBW-MS-002 | [MS-002 内容と導線の整合](../ORDER.md#plan-cbw-ms-002) | WP-CBW-002 |
| PLAN-CBW-MS-003 | [MS-003 同意を尊重した改善](../ORDER.md#plan-cbw-ms-003) | — |
| PLAN-CBW-MS-004 | [MS-004 継続的な品質改善](../ORDER.md#plan-cbw-ms-004) | — |

許可済み事業参照IDは指定されていないため、各段階は既存のリポ目的に接続し、事業IDや事業定義を推測しない。後続段階の具体的な実行Workは依存が満たされた時点で追加する。

## MS-001: 基本体験の安定

Plan ID: PLAN-CBW-MS-001

Outcome: 主要な選択から案内先までを、キーボードと狭い画面で確認でき、処理失敗を成功と誤認させない。
Acceptance: [評価の手順](../EVAL.md#ms-001-基本体験の安定)に沿い、狭い画面でキーボードによる関心選択から購読フォームまでの操作と、模擬した登録失敗時の表示を記録し、`node --test test/app-behavior.test.js test/server.test.js` が合格する。
Evidence: 2026-12-29 21:21 JST、対象commit `167059907739694cab53268ca900ff0e067bfeb1` をREADME手順で起動（`node server.js`、`127.0.0.1:4173`）。新規HeadlessChrome 160セッション（Playwright駆動）、375 CSS px（実測 innerWidth=375）。Tab×8で「B Bridge 継続的に情報とつながりたい」へ到達しEnter → 結果欄 `#route-result` へフォーカス移動、案内は「継続して受け取る／更新を受け取る → `#newsletter`」。Tab×1で「更新を受け取る」へ到達しEnter → URL hash `#newsletter` へ移動。以降Tab×1で `#email` へ到達しキーボード入力、Tab×2＋Spaceで同意チェック、Shift+Tabで「登録する」へ到達。ローカル `/api/subscribe` のみ遮断（遮断1件・他への影響なし）し、予約済み `.invalid` ドメインのダミーアドレスと明示同意で送信 → 「登録できませんでした。通信状況を確認して、もう一度お試しください。」を表示。成功文言は出ず `newsletter_registered` も未保存。`node --test test/app-behavior.test.js test/server.test.js` は終了コード0（48件合格）。判定: 合格（[評価手順](../EVAL.md#ms-001-基本体験の安定)）。
Status: accepted
Dependency: なし。

Plan Ref: PLAN-CBW-MS-001

### Work WP-CBW-001
Status: done
Task: 対象commitをローカルで起動し、375 CSS pxの新しいブラウザーセッションで [MS-001 の評価手順](../EVAL.md#ms-001-基本体験の安定)を一回実施する。Tab/Enterによる関心選択から購読フォームへの移動と、ローカル `/api/subscribe` の遮断時に出る失敗表示を確認し、指定された2つのNodeテストを実行する。製品コードは変更しない。
Acceptance: 対象commit・確認日・ブラウザー・実幅、キーボード操作と到達先、遮断したローカルリクエストと表示を個人情報なしで記録し、期待値に一致することと `node --test test/app-behavior.test.js test/server.test.js` の終了コード0を確認する。差異または環境不足は具体的な観測と解除条件を記録してwaitingとし、合格扱いにしない。
Result: 2026-12-29 実施・合格。観測記録は [MS-001 Evidence](#ms-001-基本体験の安定) 参照。

## MS-002: 内容と導線の整合

Plan ID: PLAN-CBW-MS-002

Outcome: 公開内容が読者に約束することと次の行動が一致し、内部リンクと提供範囲を誤解させない。
Acceptance: 公開対象の各ページと導線の確認記録を残し、`node --test test/site-files.test.js` が合格する。
Evidence: pending
Status: planned
Dependency: MS-001 の基本体験確認 — 2026-12-29 受入済み（作業範囲は Work WP-CBW-002 として定義済み）。

Plan Ref: PLAN-CBW-MS-002

### Work WP-CBW-002

Status: ready

Task: 公開対象を配信物（[deploy workflow](../.github/workflows/deploy_pages.yml) の `Prepare publish tree` が作る `_site/` = トップページ資産 + `content/`）を基準に、[MS-002 の評価手順](../EVAL.md#ms-002-内容と導線の整合)に沿い、次の各ページの案内文・着地先・提供範囲を一つずつ照合して記録する。製品コードは変更しない。

1. LP [index.html](../index.html): 関心選択から購読欄 `#newsletter` への導線、og/title の公開文字列、トップページとしての提供約束。
2. LP からの内部リンク（相対 `href` 5本）: `content/02-entry-read/`、`content/17-org-pdf/`、`content/18-blog/quetab-ai-game-builder/`、`content/18-blog/ozbrain-ja-knowledge/`、`content/18-blog/subscription-cap-flip-scan/`。各着地画面の案内文と実際の提供内容の一致。
3. [sitemap.xml](../sitemap.xml) 掲載の index許可ページ: LP・上記3記事・`content/20-patent-judgment-challenge/`。特許判定チャレンジは[採点ルーブリック](../content/20-patent-judgment-challenge/index.html#rubric)と[限界の明示](../content/20-patent-judgment-challenge/index.html#limits)を含めて約束と実際が一致すること。
4. noindex の承認資産配信ページ（`content/01-17系` の `metadata.json` を持つ配信ページ）: sitemap 非掲載と noindex 運用が一致していること。
5. 提供範囲: `content/17-org-pdf/` から配信する `organization-guide.pdf`（無料提供の案内と配信物の一致、[公開規約](../AGENTS.md)に照らした公開確認）。

Acceptance: 対象commit・確認方法・確認した各ページの案内文・着地先・約束と根拠を個人情報なしで記録し、`node --test test/site-files.test.js` が終了コード0で合格すること。リンク切れや説明の不一致は不合格として差分と再確認結果を記録し、提供範囲を裏付けられない項目は未確認として残す（[評価](../EVAL.md#ms-002-内容と導線の整合)の判定区分に従う）。

## MS-003: 同意を尊重した改善

Plan ID: PLAN-CBW-MS-003

Outcome: 購読・解除と匿名の利用状況を分け、同意なしの取得や属性推定をせずに結果を説明できる。
Acceptance: 同意・拒否・撤回の各状態を確認し、`node --test test/events.test.js test/server.test.js test/app-behavior.test.js` が合格する。実際の購読・解除・配信は所管の証拠で個別に判定する。
Evidence: pending
Status: planned
Dependency: MS-001 の基本体験確認 — 2026-12-29 受入済み（確認対象と記録範囲の特定待ち）。

## MS-004: 継続的な品質改善

Plan ID: PLAN-CBW-MS-004

Outcome: 一度に一つの改善仮説を、同じ操作条件の前後記録で評価し、次の判断に使える。
Acceptance: 変更前後の操作条件・観察結果・制約を記録し、関連する `node --test test/logic.test.js test/app-behavior.test.js` が合格する。読者成果や効率向上は独立した証拠なしに主張しない。
Evidence: pending
Status: planned
Dependency: MS-001〜MS-003 の受入証拠。
