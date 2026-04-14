/**
 * Loading
 * 顯示 loading 畫面，支援全頁與容器兩種模式
 *
 * - 不帶參數 → 全頁遮罩
 * - 帶容器參數 → 容器遮罩
 * - 有 [data-loading] 元素 → 使用自訂 HTML
 * - 無 [data-loading] → 自動產生 spinner
 *
 * @example
 * // 全頁
 * import Loading from './src/utils/loading.js'
 * const loading = new Loading()
 * loading.show()
 * loading.hide()
 *
 * // 容器
 * const loading = new Loading('#my-form')
 * loading.show()
 * loading.hide()
 *
 * // 自訂 HTML（全頁）
 * <body>
 *   <div data-loading>
 *     <img src="loading.gif" />
 *   </div>
 * </body>
 *
 * // 自訂 HTML（容器）
 * <div id="my-form">
 *   <div data-loading>載入中...</div>
 * </div>
 */

let spinInjected = false;

function injectSpin() {
  if (spinInjected) return;
  const style = document.createElement('style');
  style.textContent = '@keyframes neko-spin{to{transform:rotate(360deg)}}';
  document.head.appendChild(style);
  spinInjected = true;
}

export default class Loading {
  #el       = null;
  #fullPage = false;

  /**
   * @param {HTMLElement|string} [container] 不帶參數為全頁模式
   */
  constructor(container) {
    this.#fullPage = container == null;

    const root = this.#fullPage
      ? document.body
      : (typeof container === 'string' ? document.querySelector(container) : container);

    // 有自訂 [data-loading] 就直接使用
    const existing = root.querySelector(':scope > [data-loading]');
    if (existing) {
      this.#el = existing;
      return;
    }

    injectSpin();

    const el = document.createElement('div');

    if (this.#fullPage) {
      el.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;display:none;align-items:center;justify-content:center;background:rgba(255,255,255,0.85);z-index:9999;';
    } else {
      root.style.position = 'relative';
      el.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;display:none;align-items:center;justify-content:center;background:rgba(255,255,255,0.75);z-index:10;';
    }

    el.innerHTML = '<div style="width:2rem;height:2rem;border:3px solid #ddd;border-top-color:#555;border-radius:50%;animation:neko-spin 0.8s linear infinite"></div>';

    root.appendChild(el);
    this.#el = el;
  }

  show() {
    this.#el.style.display = 'flex';
  }

  hide() {
    this.#el.style.display = 'none';
  }
}
