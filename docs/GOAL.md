# connectivebyte-web — 目標

## 正本への参照

- 長期計画: [GOAL_LONG_TERM.md](GOAL_LONG_TERM.md)
- 短期計画: [ORDER.md](../ORDER.md)
- 評価手順: [EVAL.md](../EVAL.md)
- 状態台帳: [docs/MILESTONES.md](MILESTONES.md)

## Active Goal

- none。MS-001〜MS-004のローカル受入項目とWP-CBW-009は受入済み。MS-005の公開版同期・公開後確認は、2026-12-30の最新Deploy Pages試行でも現行mainが `github-pages` 環境のデプロイブランチポリシー（`master` のみ許可）に拒否されたためwaiting（runnerは稼働中）。詳細は[MS-005](MILESTONES.md#ms-005-最新受入版の公開確認)を参照。

## Next Action

待機Work [WP-CBW-010](MILESTONES.md#work-wp-cbw-010) の前提（`github-pages` 環境のデプロイブランチポリシーへ `main` を追加するリポジトリ設定変更）が解消したら、既存Deploy Pages workflowを現行mainに対して実行し、受入済みモバイルナビを公開版で確認する。公開サイトはHTTP 200を返すが2026-12-05の版のままで、2026-12-30の現行mainに対するdeploy試行もstep開始前に環境保護ルールで拒否された（詳細はMS-005 Dependency）。runnerは同じラベルのCIが2026-12-29T18:35Zにrunner `jinno-desktop` で成功しているため稼働中。公開版・リンク・375 CSS pxのキーボード操作を記録するまでMS-005を受入済みにしない。実際の登録・解除・配信や読者成果は所管の証拠が揃うまで未確認とする。

