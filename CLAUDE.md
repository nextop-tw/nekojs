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
import neko from './neko.js'

neko.use('modules/ajax.js').then(...)
neko.use(['style.css', 'modules/ajax.js']).then(...)
neko.on('register', (name) => { ... })
neko.register('ajax', ajaxInstance)
```

---

## 開發進度

### 已完成
- `neko.js` — 主單例，支援 `use()`, `on()`, `register()`, `alias()`（含逗號字串、callback 風格、物件批次設定）
- `core/events.js` — EventsMixin，含 fired 狀態（晚訂閱也能收到已觸發事件）
- `core/loader.js` — 動態載入 JS / CSS
- `utils/ajax.js` — Ajax 工具
- `utils/queue.js` — Queue 工具
- `utils/mask.js` — 容器遮罩工具
- `utils/loading.js` — 全頁／容器 loading，支援具名自訂 HTML
- `utils/transition.js` — 頁面轉場（fade / loading screen），自動攔截連結
- `components/dialog.js` — Dialog UI 元件（SweetAlert2 / iziToast）
- `components/form.js` — Form UI 元件（含 ajax 提交、事件、data-notify、data-next）
- `elements/neko.js` — `<neko-el data-import="...">` 純 DOM Custom Element
- `elements/neko-vue3.js` — `<neko-vue3 data-import="...">` Vue 3 響應式 Custom Element
- `components/table.js` — Table 資料表元件（server/client 模式、分頁、排序、搜尋）
- `utils/url.js` — NekoURL（繼承 URL，setParams / go）
- `utils/browser.js` — 瀏覽器 / 裝置偵測（isMobile / isIOS / device / name）
- `prototypes/string.js` — String.format / toJSON / toNumber / ucfirst
- `prototypes/array.js` — Array.shuffle
- `prototypes/number.js` — Number.between
- `prototypes/element.js` — Element.fill / toFormData / toObject
- `prototypes/formdata.js` — FormData.fromObject / toObject / isFormData

- `components/rows.js` — Rows 動態新增 / 刪除列（template 渲染、欄位自動命名、計數）
- `components/otp.js` — OTP 驗證碼發送（Timer 倒數、data-send / data-timer、sent / ready 事件）
- `components/tabs.js` — Tabs 頁籤切換（is-active class、show(name)、change 事件）
- `components/modal.js` — Modal 對話視窗（純 DOM、data-modal 觸發、ESC / backdrop 關閉）
- `components/tree.js` — Tree 樹狀 UI（3 template、Drop 整合、current / breadcrumb）
- `components/sortable.js` — Sortable 拖曳排序（SortableJS CDN、事件攔截、AJAX 回寫）
- `components/uploader.js` — Uploader 檔案上傳（點擊 / 拖曳、圖片預覽、即時 AJAX、preload）
- `components/drop.js` — Drop 拖放目標區（setFinder、node.over、drop + payload）
- `components/toggle.js` — Toggle 開關元件（Bootstrap / Switchery adapter、data-action AJAX、change payload）
- `utils/tree-nodes.js` — TreeNodes 樹狀資料結構（flat ↔ tree 轉換、ancestors / descendants）
- `utils/frame.js` — Frame 同源 iframe 自動撐高（ResizeObserver）
- `utils/timer.js` — Timer 倒數計時（tick / stop / pause / resume，format 格式化）
