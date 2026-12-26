# 実行用マイルストーン

長期の目的と到達段階は[全体計画](GOAL_LONG_TERM.md)、短期の順序と Plan ID は[ORDER.md](../ORDER.md)が正本。本書は MS-001〜MS-004 の実行状態、Work ID、受入条件の台帳。受入手順と判定は[評価](../EVAL.md)を参照する。

## 計画ノード

| Plan ID | 計画ノード | Work ID |
| --- | --- | --- |
| PLAN-CBW-MS-001 | [MS-001 基本体験の安定](../ORDER.md#plan-cbw-ms-001) | WP-CBW-001 |
| PLAN-CBW-MS-002 | [MS-002 内容と導線の整合](../ORDER.md#plan-cbw-ms-002) | — |
| PLAN-CBW-MS-003 | [MS-003 同意を尊重した改善](../ORDER.md#plan-cbw-ms-003) | — |
| PLAN-CBW-MS-004 | [MS-004 継続的な品質改善](../ORDER.md#plan-cbw-ms-004) | — |

許可済み事業参照IDは指定されていないため、各段階は既存のリポ目的に接続し、事業IDや事業定義を推測しない。後続段階の具体的な実行Workは依存が満たされた時点で追加する。

## MS-001: 基本体験の安定

Plan ID: PLAN-CBW-MS-001

Outcome: 主要な選択から案内先までを、キーボードと狭い画面で確認でき、処理失敗を成功と誤認させない。
Acceptance: [評価の手順](../EVAL.md#ms-001-基本体験の安定)に沿い、狭い画面でキーボードによる関心選択から購読フォームまでの操作と、模擬した登録失敗時の表示を記録し、`node --test test/app-behavior.test.js test/server.test.js` が合格する。
Evidence: pending（対象版のブラウザーでの操作・失敗表示の記録）。
Status: in_progress
Dependency: なし。

Plan Ref: PLAN-CBW-MS-001

### Work WP-CBW-001
Status: ready
Task: 対象commitをローカルで起動し、375 CSS pxの新しいブラウザーセッションで [MS-001 の評価手順](../EVAL.md#ms-001-基本体験の安定)を一回実施する。Tab/Enterによる関心選択から購読フォームへの移動と、ローカル `/api/subscribe` の遮断時に出る失敗表示を確認し、指定された2つのNodeテストを実行する。製品コードは変更しない。
Acceptance: 対象commit・確認日・ブラウザー・実幅、キーボード操作と到達先、遮断したローカルリクエストと表示を個人情報なしで記録し、期待値に一致することと `node --test test/app-behavior.test.js test/server.test.js` の終了コード0を確認する。差異または環境不足は具体的な観測と解除条件を記録してwaitingとし、合格扱いにしない。

## MS-002: 内容と導線の整合

Plan ID: PLAN-CBW-MS-002

Outcome: 公開内容が読者に約束することと次の行動が一致し、内部リンクと提供範囲を誤解させない。
Acceptance: 公開対象の各ページと導線の確認記録を残し、`node --test test/site-files.test.js` が合格する。
Evidence: pending
Status: planned
Dependency: MS-001 の基本体験確認。

## MS-003: 同意を尊重した改善

Plan ID: PLAN-CBW-MS-003

Outcome: 購読・解除と匿名の利用状況を分け、同意なしの取得や属性推定をせずに結果を説明できる。
Acceptance: 同意・拒否・撤回の各状態を確認し、`node --test test/events.test.js test/server.test.js test/app-behavior.test.js` が合格する。実際の購読・解除・配信は所管の証拠で個別に判定する。
Evidence: pending
Status: planned
Dependency: MS-001 の基本体験確認。

## MS-004: 継続的な品質改善

Plan ID: PLAN-CBW-MS-004

Outcome: 一度に一つの改善仮説を、同じ操作条件の前後記録で評価し、次の判断に使える。
Acceptance: 変更前後の操作条件・観察結果・制約を記録し、関連する `node --test test/logic.test.js test/app-behavior.test.js` が合格する。読者成果や効率向上は独立した証拠なしに主張しない。
Evidence: pending
Status: planned
Dependency: MS-001〜MS-003 の受入証拠。
