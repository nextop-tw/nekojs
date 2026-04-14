/**
 * Form
 * 表單處理元件，支援 AJAX 送出、驗證、成功/失敗處理
 *
 * 事件流程：
 * 點送出 → confirm比對 → validate(欄位) → submit(可取消) → AJAX → done(可攔截) → success / fail
 *
 * @example
 * import Form from './src/components/form.js'
 *
 * const form = new Form('#my-form')
 * form.on('validate', (input) => { ... })
 * form.on('submit', async (data) => { return false }) // 取消
 * form.on('done', (res) => { ... })
 * form.on('success', (res) => { ... })
 * form.on('fail', (res) => { ... })
 */

import EventsMixin from '../core/events.js';
import Queue from '../utils/queue.js';
import ajax from '../utils/ajax.js';
import dialog from './dialog.js';

export default class Form extends EventsMixin() {
  #container = null;
  #form      = null;
  #mask      = null;
  #successEl = null;
  #failEl    = null;
  #successCheck = (res) => res?.status === '1' || res?.success === true;

  constructor(container) {
    super();
    this.#container = typeof container === 'string'
      ? document.querySelector(container)
      : container;

    this.#form = this.#container.tagName.toLowerCase() === 'form'
      ? this.#container
      : this.#container.querySelector('form');

    this.#initMask();
    this.#initMessages();
    this.#bindSubmit();
    this.#bindAutoChange();
  }

  /**
   * 自訂成功判斷
   * @param {Function} fn
   * @returns {this}
   */
  setSuccessCheck(fn) {
    this.#successCheck = fn;
    return this;
  }

  /** 程式觸發送出 */
  submit() {
    this.#form.dispatchEvent(new Event('submit'));
  }

  /** 重設表單 */
  reset() {
    this.#form.reset();
  }

  // ── 初始化 ──────────────────────────────────────────

  #initMask() {
    this.#mask = this.#container.querySelector('[data-mask]');
    if (!this.#mask) {
      if (!document.querySelector('#neko-spin')) {
        const style = document.createElement('style');
        style.id = 'neko-spin';
        style.textContent = '@keyframes neko-spin{to{transform:rotate(360deg)}}';
        document.head.appendChild(style);
      }
      this.#container.style.position = 'relative';
      const mask = document.createElement('div');
      mask.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;display:none;align-items:center;justify-content:center;background:rgba(255,255,255,0.75);z-index:10;';
      mask.innerHTML = '<div style="width:2rem;height:2rem;border:3px solid #ddd;border-top-color:#555;border-radius:50%;animation:neko-spin 0.8s linear infinite"></div>';
      this.#container.appendChild(mask);
      this.#mask = mask;
    }
  }

  #initMessages() {
    this.#successEl = this.#container.querySelector('[data-message="success"]');
    this.#failEl    = this.#container.querySelector('[data-message="fail"]');

    [this.#successEl, this.#failEl].forEach((el) => {
      if (!el) return;
      el.style.cursor = 'pointer';
      el.addEventListener('click', () => {
        el.style.display = 'none';
        this.#nextTo();
      });
    });
  }

  #bindSubmit() {
    if (!this.#form) return;
    this.#form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.#handleSubmit();
    });

    this.#container.querySelectorAll('[data-event="submit"],[type="submit"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        this.#form.dispatchEvent(new Event('submit'));
      });
    });
  }

  #bindAutoChange() {
    this.#container.querySelectorAll('[name][data-change="1"]').forEach((input) => {
      input.addEventListener('change', () => this.submit());
    });
  }

  // ── 送出流程 ─────────────────────────────────────────

  async #handleSubmit() {
    // 1. data-confirm 比對
    if (!this.#checkConfirm()) return;

    // 2. 欄位驗證
    const valid = await this.#validateAll();
    if (!valid) return;

    // 3. submit 事件（可取消）
    const formData = new FormData(this.#form);
    const ok = await this.emit('submit', formData);
    if (ok === false) return;

    // 4. 原生送出或 AJAX
    const isAjax = (this.#container.dataset.ajax ?? this.#form.dataset.ajax ?? '1') === '1';
    if (!isAjax) {
      this.#form.submit();
      return;
    }

    const action = this.#container.dataset.action || this.#form.action || location.href;
    const method = (this.#container.dataset.method || this.#form.method || 'post').toLowerCase();

    this.#showMask();
    try {
      const response = await ajax[method](action, formData);
      await this.#handleResponse(response);
    } catch (err) {
      this.#hideMask();
      await this.emit('fail', { error: err });
      await dialog.error(err.message || '發生錯誤');
    }
  }

  // ── 驗證 ─────────────────────────────────────────────

  async #validateAll() {
    const inputs = Array.from(this.#form.querySelectorAll('[name]'));
    const queue  = new Queue();

    inputs.forEach((input) => {
      queue.append(async () => {
        const ok = await this.emit('validate', input);
        if (ok === false) return false;
        if (!input.checkValidity()) {
          input.reportValidity();
          return false;
        }
        return true;
      });
    });

    try {
      await queue.run();
      return true;
    } catch {
      return false;
    }
  }

  #checkConfirm() {
    let valid = true;
    this.#container.querySelectorAll('[data-confirm]').forEach((input) => {
      if (!valid) return;
      const target = this.#container.querySelector(input.dataset.confirm)
        ?? this.#container.querySelector(`[name="${input.dataset.confirm}"]`);
      if (target && input.value !== target.value) {
        const message = input.dataset.error || input.dataset.message || '輸入不一致';
        input.setCustomValidity(message);
        input.reportValidity();
        valid = false;
      }
    });
    return valid;
  }

  // ── 回應處理 ─────────────────────────────────────────

  async #handleResponse(response) {
    this.#hideMask();

    const ok = await this.emit('done', response);
    if (ok === false) return;

    if (this.#successCheck(response)) {
      await this.#handleSuccess(response);
    } else {
      await this.#handleFail(response);
    }
  }

  async #handleSuccess(response) {
    if (this.#failEl) this.#failEl.style.display = 'none';

    await this.emit('success', response);
    this.#nextTo(response);

    if (this.#successEl) {
      this.#successEl.style.display = '';
      const timeout = parseInt(this.#successEl.dataset.timeout) || 0;
      if (timeout > 0) setTimeout(() => { this.#successEl.style.display = 'none'; }, timeout);
    } else {
      const message = this.#container.dataset.success || this.#form.dataset.success;
      if (message) await dialog.success(message);
    }
  }

  async #handleFail(response) {
    if (this.#successEl) this.#successEl.style.display = 'none';

    await this.emit('fail', response);

    if (this.#failEl) {
      const msgEl = this.#failEl.querySelector('[data-message]');
      if (msgEl) msgEl.innerHTML = response.message || '';
      this.#failEl.style.display = '';
    } else {
      await dialog.error(response.message || '發生錯誤');
    }
  }

  #nextTo(response = null) {
    const next = this.#container.dataset.next || this.#form.dataset.next;
    if (!next) return;
    if (next === 'reload') { location.reload(); return; }
    location.href = response
      ? next.replace(/\{(\w+)\}/g, (_, key) => response.result?.[key] ?? '')
      : next;
  }

  // ── Mask ─────────────────────────────────────────────

  #showMask() { this.#mask.style.display = 'flex'; }
  #hideMask()  { this.#mask.style.display = 'none'; }
}
