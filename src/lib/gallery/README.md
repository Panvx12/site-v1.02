# Gallery 資料夾使用說明

每新增一個作品，請在 `src/lib/gallery/` 底下建立一個獨立資料夾，例如：

```text
src/lib/gallery/
└── folder1/
    ├── artwork.webp   # 支援 png、jpg、jpeg、webp、gif、avif
    └── info.json      # 檔名可自訂，副檔名為 .json 即可
```

`info.json` 格式範例：

```json
{
  "Author": "鬆餅",
  "date": "2026.12.28",
  "description": "作品說明文字"
}
```

- 網站會在建置時自動掃描所有子資料夾並顯示於首頁的 **GALLERY** 區塊。
- 預設依 `date` 由新到舊排序（日期格式支援 `YYYY.MM.DD` 或 `YYYY-MM-DD`）。
- 欄位大小寫皆相容（`Author` / `author`、`date` / `Date`、`description` / `Description`）。
