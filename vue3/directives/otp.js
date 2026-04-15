/**
 * v-neko-otp directive
 * 將 OTP class 綁定到 DOM 元素，自動橋接 Vue ref
 *
 * @example
 * <div v-neko-otp="{ counting, seconds }"
 *      data-action="/api/otp/send"
 *      data-seconds="60">
 *   <input data-account type="email" />
 *   <button data-send :disabled="counting">
 *     發送 <span v-if="counting">({{ seconds }})</span>
 *   </button>
 *   <input name="code" placeholder="驗證碼" />
 * </div>
 *
 * // setup()
 * const counting = ref(false)
 * const seconds  = ref(0)
 *
 * // 或不傳 binding，之後透過 el.__nekoOTP 存取
 * <div v-neko-otp>
 */

import OTP from '../../components/otp.js';

export default {
  mounted(el, binding) {
    const otp = new OTP(el);
    el.__nekoOTP = otp;

    const { counting, seconds, onSent, onError, onTick, onReady } = binding.value ?? {};

    // 自動橋接 ref
    otp.on('tick', (sec) => {
      if (counting) counting.value = true;
      if (seconds)  seconds.value  = sec;
      if (typeof onTick === 'function') onTick(sec);
    });

    otp.on('ready', () => {
      if (counting) counting.value = false;
      if (seconds)  seconds.value  = 0;
      if (typeof onReady === 'function') onReady();
    });

    if (typeof onSent  === 'function') otp.on('sent',  onSent);
    if (typeof onError === 'function') otp.on('error', onError);
  },

  unmounted(el) {
    delete el.__nekoOTP;
  },
};
