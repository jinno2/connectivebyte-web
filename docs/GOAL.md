# connectivebyte-web — 目標

## 正本への参照

- 長期計画: [GOAL_LONG_TERM.md](GOAL_LONG_TERM.md)
- 短期計画: [ORDER.md](../ORDER.md)
- 評価手順: [EVAL.md](../EVAL.md)
- 状態台帳: [docs/MILESTONES.md](MILESTONES.md)

## Active Goal

- **MS-003 同意を尊重した改善（確認対象と記録範囲の定義）** — Plan ID: `PLAN-CBW-MS-003`。依存する MS-001 の基本体験確認は 2026-12-29 に受入済み（[MS-001](MILESTONES.md#ms-001-基本体験の安定)）。MS-002 は 2026-12-29 に受入済み（[MS-002](MILESTONES.md#ms-002-内容と導線の整合)、[WP-CBW-002](MILESTONES.md#work-wp-cbw-002) は done）。
  - 成果: MS-003 の確認対象（同意前・同意後・拒否・撤回後の各状態で確認する保存・送信・表示）と記録範囲を [EVAL.md の MS-003 手順](../EVAL.md#ms-003-同意を尊重した改善) に基づいて特定し、実行Work として MILESTONES に定義する。
  - 完了条件: 確認対象と記録範囲を Work カード（WP-CBW-003）として [MILESTONES.md](MILESTONES.md) に定義し、`node --test test/events.test.js test/server.test.js test/app-behavior.test.js` 合格を受入条件に含むこと。

## Next Action

MS-003 の作業範囲を定義する: [EVAL.md の MS-003 手順](../EVAL.md#ms-003-同意を尊重した改善) と実装（`app.js`・`test/events.test.js`・`test/app-behavior.test.js`・`server.js`・`logic.js`）を照合し、同意・拒否・撤回の各状態のローカル再現手順と記録範囲を Work WP-CBW-003 として [MILESTONES.md](MILESTONES.md) に追加する。
