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
└── components/       # UI 元件層（form...）
```

## API
```js
import neko from './src/neko.js'

neko.use('modules/ajax.js').then(...)
neko.use(['style.css', 'modules/ajax.js']).then(...)
neko.on('register', (name) => { ... })
neko.register('ajax', ajaxInstance)
```
