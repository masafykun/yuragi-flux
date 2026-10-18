# ✦ ゆらぎ / FLUX

触って遊べるジェネラティブ・パーティクルのアートサイト。3つのモードをマウス／タッチで操作できる。
Vite + Vanilla JS + Canvas で実装（依存は `simplex-noise` のみ、JSは約3KB gzip）。

🔗 **デモ: https://masafykun.github.io/yuragi-flux/**

![constellation](docs/constellation.png)
![morph](docs/morph.png)

## モード

- **Flow** — シンプレックスノイズの流れ場に沿って数千の粒子が有機的に漂う
- **Constellation** — 粒子が近づくと線でつながり、カーソルに引力／反発で反応
- **Morph** — 粒子が文字（ゆらぎ / FLUX / ∞ …）を形づくり、クリックでほどける

## 操作

- マウス／タッチを **動かす・ドラッグ・クリック**
- 画面下のUIで **モード切替・配色変更・文字変更**
- キーボード: `1`/`2`/`3` でモード、`Space` で配色

## 技術

- Vite / Vanilla JS / Canvas 2D / simplex-noise
- devicePixelRatio 対応、requestAnimationFrame ループ、レスポンシブ、ポインタ＆タッチ対応
- 描画エンジンは [`src/field.js`](src/field.js)（3モード・ポインタ反応・パレット・文字モーフを1クラスに集約）

## 開発

```bash
git clone https://github.com/masafykun/yuragi-flux.git
cd <repo>
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ に静的出力
```

## ライセンス

MIT
