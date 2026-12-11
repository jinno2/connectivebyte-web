# connectivebyte-web — 目標

## 正本への参照

- 長期計画: [ORDER.md](../ORDER.md)
- 評価手順: [EVAL.md](../EVAL.md)
- 状態台帳: [docs/MILESTONES.md](MILESTONES.md)

## Active Goal

- **MS-001 基本体験の安定** — 実行対象: [WP-CBW-001](MILESTONES.md#wp-cbw-001-375px-キーボード導線と登録失敗表示の確認)（Plan ID: `PLAN-CBW-MS-001`、Status: `ready`）。
  - 成果: 狭い画面で主要なキーボード導線と登録失敗時の案内が期待どおりであることを対象版で確認する。
  - 完了条件: WorkカードのAcceptanceを満たし、観測と指定テストの証拠を記録する。実際の登録・配信の成功は主張しない。

## Next Action

1. **WP-CBW-001** — [評価手順](../EVAL.md#ms-001-基本体験の安定)を対象commitで実施し、ブラウザー観測と `node --test test/app-behavior.test.js test/server.test.js` の結果をWorkカードに記録する。
