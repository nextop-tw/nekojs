# NekoJS

## 專案資訊
- **Remote URL**：https://github.com/aop533/nekojs.git
- **技術棧**：純 ES Module，無打包工具

## 目錄結構
```
src/
├── neko.js           # 主要單例 object
├── core/
│   ├── events.js     # EventsMixin
│   └── loader.js     # 動態載入 JS / CSS
├── modules/          # 資料 / 服務層（ajax...）
├── components/       # UI 元件層（form...）
└── elements/         # Custom Elements（Web Components）
    ├── neko.js       # <neko-el data-import="..."> 純 DOM
    └── neko-vue3.js  # <neko-vue3 data-import="..."> Vue 3 響應式
```

## API
```js
import neko from './src/neko.js'

neko.use('modules/ajax.js').then(...)
neko.use(['style.css', 'modules/ajax.js']).then(...)
neko.on('register', (name) => { ... })
neko.register('ajax', ajaxInstance)
```

---

## 開發進度

### 已完成
- `src/neko.js` — 主單例，支援 `use()`, `on()`, `register()`, `alias()`（含逗號字串、callback 風格、物件批次設定）
- `src/core/events.js` — EventsMixin，含 fired 狀態（晚訂閱也能收到已觸發事件）
- `src/core/loader.js` — 動態載入 JS / CSS
- `src/utils/ajax.js` — Ajax 工具（從 modules/ 移至 utils/）
- `src/utils/queue.js` — Queue 工具
- `src/modules/form.js` — Form 資料服務層
- `src/components/dialog.js` — Dialog UI 元件
- `src/components/form.js` — Form UI 元件（含 ajax 提交、事件）
- `src/vue3/index.js` — Vue 3 plugin 入口，註冊 `v-neko-form`
- `src/vue3/directives/form.js` — `v-neko-form` directive，將 Form 綁定到 DOM

- `src/elements/neko.js` — `<neko-el data-import="...">` 純 DOM Custom Element
- `src/elements/neko-vue3.js` — `<neko-vue3 data-import="...">` Vue 3 響應式 Custom Element

### 待完成
- `src/vue3/composables/` — 尚未建立，計畫新增 Vue 3 composable 封裝
