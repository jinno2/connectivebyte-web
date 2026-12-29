# connectivebyte-web — 目標

## 正本への参照

- 長期計画: [GOAL_LONG_TERM.md](GOAL_LONG_TERM.md)
- 短期計画: [ORDER.md](../ORDER.md)
- 評価手順: [EVAL.md](../EVAL.md)
- 状態台帳: [docs/MILESTONES.md](MILESTONES.md)

## Active Goal

- none。MS-001〜MS-004のローカル受入項目とWP-CBW-009は受入済み。MS-005の公開版同期・公開後確認は、`github-pages` 環境のデプロイブランチポリシーが `master` のみを許可しており `main` からのデプロイが拒否されるためwaiting（runnerは稼働中）。

## Next Action

待機Work [WP-CBW-010](MILESTONES.md#work-wp-cbw-010) の前提（`github-pages` 環境のデプロイブランチポリシーへ `main` を追加するリポジトリ設定変更）が解消したら、既存Deploy Pages workflowを現行mainに対して実行し、受入済みモバイルナビを公開版で確認する。公開サイトはHTTP 200を返すが2026-12-05の版のままで、2026-12-29のdeploy試行はrunner開始前に環境保護ルールで拒否された（同じラベルのCIは同日18:35Zにrunner `jinno-desktop` で成功）。公開版・リンク・375 CSS pxのキーボード操作を記録するまでMS-005を受入済みにしない。実際の登録・解除・配信や読者成果は所管の証拠が揃うまで未確認とする。

