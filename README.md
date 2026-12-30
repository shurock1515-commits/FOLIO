# FOLIO

Node.js 22.12 以上で `npm ci` → `npm run dev`。初回は DAILY を配布。標本室で同じ種類を複数冊入手できます。端末の現地時刻で日付を切り替え、前日は翌朝5時まで日付選択から編集できます。

`npm run build` で型検査とビルドを行い、`npm run preview` で確認。PWA は dist を HTTPS のルートに配置するか localhost で使用してください。

## 保存

既定ではブラウザの localStorage に保存します。サイトデータ削除で記録が失われます。

Supabase を使う場合は新規プロジェクトで schema.sql を実行し、Auth の Anonymous Sign-Ins を有効化。以下の2項目を .env.local に設定して再起動または再ビルドします。

```
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

公開可能キーのみ使用。匿名ユーザーごとに非公開の蔵書を1行で保持し RLS で分離します。ローカル版とは別データです。匿名セッションを失うと復元できません。未同期の変更は端末に一時保存し再起動時に再送します。複数タブの同時編集には非対応です。期限判定はクライアント側のみです。

## 構成

model.ts の catalog に追記して紙面を増やせます。既存手帳は配列番号と欄の id を参照するため順序と id は維持してください。ブランド表記は model.ts、index.html、public/manifest.webmanifest にあります。公開機能は未実装で全欄非公開です。将来の公開用データは公開許可された値だけをサーバーで抽出してください。
