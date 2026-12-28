// Use the existing private feedback form without enabling reports or subscriptions.
(() => {
  'use strict';
  const runtime = window.__ktDiscussionRuntime;
  const context = runtime?.getFeedbackContext?.();
  const transport = runtime?.transport;
  const top = document.querySelector('footer.footer .kt-publication-footer-links > .kt-back-to-top');
  if (!top || !context || runtime.mode !== 'production' || typeof transport?.sendFeedback !== 'function'
      || document.getElementById('kt-feedback-title')) return;

  const en = context.locale === 'en';
  const words = en ? {
    privateFeedback: 'Private feedback',
    feedbackIntro: "Found something wrong, unclear, or difficult to use? Send me a private note — it won't appear in Discussion.",
    type: 'Type', message: 'Message', contact: 'Contact (optional)',
    contactHelp: 'Only used if I need to follow up on this feedback.',
    sendFeedback: 'Send feedback',
    cancel: 'Cancel', close: 'Close', sending: 'Sending…',
    feedbackSuccess: 'Thanks — your feedback was sent.',
    messageShort: 'Enter at least 3 characters.',
    messageLong: 'Message must be 2,000 characters or fewer.',
    contactLong: 'Contact must be 200 characters or fewer.',
    verifyWait: 'Complete verification before sending.',
    verifyLoad: 'Verification couldn’t load. Please try again.',
    verifyFailed: 'Verification failed. Please try again.',
    rateLimited: 'You’re sending feedback too quickly. Please wait and try again.',
    feedbackFailed: 'Couldn’t send your feedback. Your message is still here — please try again.',
    unknown: 'Delivery could not be confirmed. Your message is still here. Sending again may create a duplicate.',
    verifyRetry: 'Try verification again',
    categories: [
      ['wrong', 'Something is wrong'], ['unclear', "I don't understand this part"],
      ['help', 'I need help'], ['ui', 'Site / UI problem'],
      ['suggestion', 'Suggestion'], ['other', 'Other'],
    ],
  } : {
    privateFeedback: '私下反馈',
    feedbackIntro: '发现攻略有误、表述不清或网站使用上有问题，可以私下告诉我。反馈只发给维护者，不会显示在讨论区。',
    type: '类型', message: '内容', contact: '联系方式（可选）',
    contactHelp: '仅在需要进一步确认反馈时使用。',
    sendFeedback: '发送反馈',
    cancel: '取消', close: '关闭', sending: '正在发送…',
    feedbackSuccess: '谢谢，你的反馈已经发送。',
    messageShort: '请至少输入 3 个字符。',
    messageLong: '内容不能超过 2,000 个字符。',
    contactLong: '联系方式不能超过 200 个字符。',
    verifyWait: '请先完成验证，再发送。',
    verifyLoad: '验证组件无法加载，请重试。',
    verifyFailed: '验证失败，请重试。',
    rateLimited: '提交过于频繁，请稍后再试。',
    feedbackFailed: '反馈未能发送。内容仍然保留，请重试。',
    unknown: '暂时无法确认是否送达。内容已保留，再次发送可能造成重复。',
    verifyRetry: '重试验证',
    categories: [
      ['wrong', '内容可能有误'], ['unclear', '这部分我没看懂'],
      ['help', '我需要帮助'], ['ui', '网站 / 界面问题'],
      ['suggestion', '建议'], ['other', '其他'],
    ],
  };
  const make = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const points = value => Array.from(value).length;
  let sending = false, succeeded = false;
  let token = null, widgetId = null;
  let generation = 0;
  const trigger = make('button', 'kt-feedback-slot', words.privateFeedback);
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'dialog');
  const dialog = make('dialog', 'kt-feedback-dialog');
  dialog.setAttribute('aria-labelledby', 'kt-feedback-title');
  const title = make('h2', '', words.privateFeedback); title.id = 'kt-feedback-title';
  const close = make('button', 'kt-feedback-close', words.close); close.type = 'button';
  const header = make('div', 'kt-feedback-header'); header.append(title, close);
  const intro = make('p', 'kt-feedback-intro', words.feedbackIntro);
  const status = make('p', 'kt-feedback-status');
  status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  const form = make('form', 'kt-feedback-form'); form.noValidate = true;
  const typeRow = make('div', 'kt-feedback-field');
  const typeLabel = make('label', '', words.type); typeLabel.htmlFor = 'kt-feedback-type';
  const category = make('select', 'kt-feedback-input'); category.id = 'kt-feedback-type';
  for (const [value, label] of words.categories) {
    const option = make('option', '', label); option.value = value; category.append(option);
  }
  typeRow.append(typeLabel, category);
  const messageRow = make('div', 'kt-feedback-field');
  const messageLabel = make('label', '', words.message); messageLabel.htmlFor = 'kt-feedback-message';
  const message = make('textarea', 'kt-feedback-input');
  message.id = 'kt-feedback-message'; message.rows = 6;
  const messageError = make('p', 'kt-feedback-field-error'); messageError.id = 'kt-feedback-message-error';
  message.setAttribute('aria-describedby', messageError.id);
  messageRow.append(messageLabel, message, messageError);
  const contactRow = make('div', 'kt-feedback-field');
  const contactLabel = make('label', '', words.contact); contactLabel.htmlFor = 'kt-feedback-contact';
  const contact = make('input', 'kt-feedback-input');
  contact.id = 'kt-feedback-contact'; contact.type = 'text'; contact.autocomplete = 'off';
  const contactHelp = make('p', 'kt-feedback-help', words.contactHelp); contactHelp.id = 'kt-feedback-contact-help';
  const contactError = make('p', 'kt-feedback-field-error'); contactError.id = 'kt-feedback-contact-error';
  contact.setAttribute('aria-describedby', contactHelp.id + ' ' + contactError.id);
  contactRow.append(contactLabel, contact, contactHelp, contactError);
  const honeypot = make('input', 'kt-feedback-honeypot');
  honeypot.type = 'text'; honeypot.name = 'website'; honeypot.tabIndex = -1;
  honeypot.autocomplete = 'off'; honeypot.setAttribute('aria-hidden', 'true');
  const verifySlot = make('div', 'kt-feedback-turnstile');
  const verifyRetry = make('button', 'kt-feedback-action', words.verifyRetry);
  verifyRetry.type = 'button'; verifyRetry.hidden = true;
  const submit = make('button', 'kt-feedback-action kt-feedback-submit', words.sendFeedback);
  submit.type = 'submit'; submit.disabled = true;
  const cancel = make('button', 'kt-feedback-action', words.cancel); cancel.type = 'button';
  const actions = make('div', 'kt-feedback-actions'); actions.append(submit, cancel);
  form.append(typeRow, messageRow, contactRow, honeypot, verifySlot, verifyRetry, actions);
  dialog.append(header, intro, status, form);
  document.body.append(dialog);

  function fieldError(input, node, text) {
    node.textContent = text;
    if (text) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  function clearErrors() {
    fieldError(message, messageError, '');
    fieldError(contact, contactError, '');
  }
  function updateSubmit() { submit.disabled = sending || !token || !dialog.open || succeeded; }
  function clearWidget() {
    generation++;
    token = null;
    if (widgetId !== null && window.turnstile) {
      try { window.turnstile.remove(widgetId); } catch { /* Unusable widget. */ }
    }
    widgetId = null;
    verifySlot.replaceChildren();
    updateSubmit();
  }
  async function renderChallenge(text = words.verifyWait) {
    clearWidget();
    if (!dialog.open || succeeded) return;
    const current = generation;
    status.textContent = text;
    verifyRetry.hidden = true;
    try {
      const turnstile = await runtime.ensureTurnstile();
      if (current !== generation || !dialog.open) return;
      widgetId = turnstile.render(verifySlot, {
        sitekey: transport.turnstileSitekey,
        action: 'feedback_send',
        theme: 'auto', size: verifySlot.getBoundingClientRect().width < 300 ? 'compact' : 'flexible',
        'response-field': false,
        callback(value) {
          if (current !== generation || sending) return;
          token = value; updateSubmit(); verifyRetry.hidden = true;
          if (status.textContent === words.verifyWait || status.textContent === words.verifyLoad)
            status.textContent = '';
        },
        'error-callback'() {
          queueMicrotask(() => {
            if (current !== generation) return;
            clearWidget(); status.textContent = words.verifyLoad; verifyRetry.hidden = false;
          });
          return true;
        },
        'expired-callback'() {
          if (current === generation) renderChallenge();
        },
        'timeout-callback'() {
          if (current === generation) renderChallenge();
        },
      });
    } catch {
      if (current !== generation) return;
      clearWidget(); status.textContent = words.verifyLoad; verifyRetry.hidden = false;
    }
  }

  const place13=window.guideFeedback13?.({dialog,form,trigger,context,busy:()=>sending,
    open:info=>openDialog('feedback','',trigger,info)});
  const drafts13=new Map();
  let key13='feedback';
  function closeDialog() {
    if (!dialog.open || sending) return;
    clearWidget();
    if(!succeeded)drafts13.set(key13,{category:category.value,message:message.value,contact:contact.value});
    dialog.close();
    document.documentElement.classList.remove('kt-feedback-open');
    document.body.classList.remove('kt-feedback-open');
    trigger.focus({ preventScroll: true });
  }
  trigger.addEventListener('click',()=>openDialog());
  function openDialog(mode,commentId,opener,info){
    if(dialog.open||sending)return;
    key13=info?'paragraph:'+info.id:'feedback';
    const draft13=drafts13.get(key13);
    form.reset();category.value=draft13?.category??'wrong';
    message.value=draft13?.message??'';contact.value=draft13?.contact??'';
    place13?.begin(info);
    status.textContent='';
    if (dialog.open) return;
    succeeded = false;
    clearErrors();
    form.hidden = false;
    dialog.showModal();dialog.scrollTop=0;
    document.documentElement.classList.add('kt-feedback-open');
    document.body.classList.add('kt-feedback-open');
    category.focus({ preventScroll: true });
    renderChallenge();
  }
  function validate() {
    clearErrors();
    const body = message.value.trim();
    const replyTo = contact.value.trim();
    let valid = true;
    if (points(body) < 3) { fieldError(message, messageError, words.messageShort); valid = false; }
    else if (points(body) > 2000) { fieldError(message, messageError, words.messageLong); valid = false; }
    if (points(replyTo) > 200) { fieldError(contact, contactError, words.contactLong); valid = false; }
    if (!words.categories.some(([value]) => value === category.value)) valid = false;
    if (!valid) (message.hasAttribute('aria-invalid') ? message : contact).focus();
    return valid;
  }
  function failureText(error) {
    if (error?.code === 'RATE_LIMITED') return words.rateLimited;
    if (error?.code === 'VERIFICATION_FAILED') return words.verifyFailed;
    return error?.outcomeUnknown === false ? words.feedbackFailed : words.unknown;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || succeeded || !dialog.open || !validate()) return;
    if (!token) { status.textContent = words.verifyWait; return; }
    const ctx = runtime.getFeedbackContext();
    if (!ctx) { status.textContent = words.feedbackFailed; return; }
    const payload = {
      ...ctx, pageHash:place13?.hash()??'', category: category.value, message: message.value, contact: contact.value,
      turnstileToken: token, honeypot: honeypot.value,
    };
    sending = true;
    clearWidget();
    status.textContent = words.sending;
    const controls = [close, cancel, message, contact, category];
    controls.forEach(node => { node.disabled = true; });
    try {
      await transport.sendFeedback(payload);
      drafts13.delete(key13);place13?.clear();
      succeeded = true;
      form.reset();
      form.hidden = true;
      status.textContent = words.feedbackSuccess;
    } catch (error) {
      renderChallenge(failureText(error));
    } finally {
      sending = false;
      controls.forEach(node => { node.disabled = false; });
      if (succeeded) close.focus({ preventScroll: true });
      updateSubmit();
    }
  });
  close.addEventListener('click', closeDialog);
  cancel.addEventListener('click', closeDialog);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
  verifyRetry.addEventListener('click', () => renderChallenge());
  message.addEventListener('input', () => fieldError(message, messageError, ''));
  contact.addEventListener('input', () => fieldError(contact, contactError, ''));
  top.before(trigger);
})();
