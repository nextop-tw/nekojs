/**
 * v-neko-form directive
 * 將 Form class 綁定到 DOM 元素
 *
 * @example
 * <div v-neko-form="(form) => {
 *   form.on('success', (res) => { ... })
 *   form.on('fail', (res) => { ... })
 * }">
 *   <form data-action="/api/save" data-ajax="1">
 *     ...
 *   </form>
 * </div>
 *
 * // 或不傳 callback，之後透過 el.__nekoForm 存取
 * <div v-neko-form>
 */

import Form from '../../components/form.js';

export default {
  mounted(el, binding) {
    const form = new Form(el);
    el.__nekoForm = form;
    if (typeof binding.value === 'function') {
      binding.value(form);
    }
  },
  unmounted(el) {
    delete el.__nekoForm;
  },
};
