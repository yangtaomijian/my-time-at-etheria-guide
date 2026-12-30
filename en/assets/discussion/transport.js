(() => {
  'use strict';
  if (location.origin !== 'https://etheria.carambi.com') return;
  const turnstileSitekey = document.querySelector('meta[name="etheria-discussion-sitekey"]')?.content ?? '';
  if (!/^0x[A-Za-z0-9]{18,60}$/.test(turnstileSitekey)) return;
  const endpoint = 'https://discussion.carambi.com/v1/discussion';
  const community = window.etheriaCommunity;
  const owner = community?.credentials(endpoint);
  async function read(path, input, keys) {
    const url = new URL(endpoint + path);
    for (const key of keys) if (input[key] != null && input[key] !== '') url.searchParams.set(key, input[key]);
    const controller = new AbortController();
    // One deadline covers both the headers and the streamed JSON body.
    const timer = setTimeout(() => controller.abort(), 8_000);
    try {
      const response = await fetch(url, { headers:{Accept:'application/json; format=spans-v1'}, mode: 'cors', credentials: 'omit', redirect: 'error',
        referrerPolicy: 'no-referrer', cache: 'no-store', signal: controller.signal });
      const body = await response.json();
      if (!response.ok || body?.ok !== true) throw Error('DISCUSSION_READ_FAILED');
      return body;
    } finally { clearTimeout(timer); }
  }
  const legacyReactionTypes = ['like', 'heart', 'smile', 'celebrate', 'thinking'];
  function reactionTypesFor(input) {
    if (community && input.reactionVersion === 3) return [...legacyReactionTypes, 'sad', 'surprised', 'thanks'];
    if (input.reactionVersion !== undefined && input.reactionVersion !== 1 && input.reactionVersion !== 2) throw Error('INVALID_REACTION_VERSION');
    return input.reactionVersion === 2 ? [...legacyReactionTypes, 'sad'] : legacyReactionTypes;
  }
  function reactionProtocol(input) {
    reactionTypesFor(input);
    return input.reactionVersion === undefined ? {} : { reactionVersion: input.reactionVersion };
  }
  const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  const exactKeys = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
  function validReaction(row, reactionTypes = legacyReactionTypes) {
    return exactKeys(row, ['commentId', 'counts', 'selected', 'canReact']) && uuid(row.commentId) &&
      exactKeys(row.counts, reactionTypes) && reactionTypes.every(type => Number.isSafeInteger(row.counts[type]) && row.counts[type] >= 0) &&
      Array.isArray(row.selected) && row.selected.length <= reactionTypes.length && new Set(row.selected).size === row.selected.length &&
      row.selected.every(type => reactionTypes.includes(type) && row.counts[type] > 0) && typeof row.canReact === 'boolean';
  }
  async function reactionRequest(path, payload) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    try {
      let response;
      try { response = await fetch(endpoint + path, { method: 'POST', mode: 'cors', credentials: 'omit',
        signal: controller.signal, redirect: 'error', referrerPolicy: 'no-referrer', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) }); }
      catch { const error = Error('REACTION_UNKNOWN'); error.outcomeUnknown = true; throw error; }
      let data;
      try { data = await response.json(); } catch { data = null; }
      if (response.status !== 200 || data?.ok !== true) {
        const error = Error('REACTION_FAILED'); error.status = response.status;
        error.code = typeof data?.code === 'string' ? data.code : null;
        error.outcomeUnknown = ![400, 401, 403, 404, 405, 409, 413, 415, 422, 423, 429].includes(response.status);
        throw error;
      }
      return data;
    } finally { clearTimeout(timer); }
  }
  window.__etheriaDiscussionTransport = Object.freeze({
    reactionVersion: community ? 3 : 2,
    ...(owner ? { control: owner.control, change: owner.change } : {}),
    turnstileSitekey,
    readDiscussion(input) {
      const keys = ['pageKey', 'locale', 'cursor', 'limit'];
      if (!community) return read('', input, keys);
      if ((input.target && (input.cursor || !uuid(input.target))) ||
          (input.afterReply && (!input.target || !uuid(input.afterReply)))) throw Error('INVALID_TARGET');
      return read('', {...input, paged:1, spoilerAware:1, section:'current'},
        [...keys, 'paged', 'spoilerAware', 'section', 'target', 'afterReply']);
    },
    readSummary(input) {
      return read('/summary', input, ['locale', 'cursor', 'limit', ...(community ? ['category','unresolved','q','author','kind','source','since','until','safe'] : [])]);
    },
    async readReactions(input) {
      if (!Array.isArray(input.commentIds) || input.commentIds.length < 1 || input.commentIds.length > 50 ||
          !input.commentIds.every(uuid) || new Set(input.commentIds).size !== input.commentIds.length ||
          (input.visitorId !== undefined && !/^[0-9a-f]{64}$/.test(input.visitorId))) throw Error('INVALID_REACTION_REQUEST');
      const payload = { ...reactionProtocol(input), pageKey: input.pageKey, locale: input.locale, commentIds: input.commentIds };
      if (input.visitorId !== undefined) payload.visitorId = input.visitorId;
      const data = await reactionRequest('/reactions/read', payload);
      if (!Array.isArray(data.reactions) || data.reactions.length !== input.commentIds.length ||
          !data.reactions.every(row => validReaction(row, reactionTypesFor(input)) && input.commentIds.includes(row.commentId)) ||
          new Set(data.reactions.map(row => row.commentId)).size !== data.reactions.length) throw Error('INVALID_REACTION_RESPONSE');
      return { ok: true, reactions: data.reactions };
    },
    async setReaction(input) {
      if (!uuid(input.commentId) || !reactionTypesFor(input).includes(input.type) || !['add', 'remove'].includes(input.intent) ||
          !/^[0-9a-f]{64}$/.test(input.visitorId)) throw Error('INVALID_REACTION_REQUEST');
      const payload = { ...reactionProtocol(input), pageKey: input.pageKey, locale: input.locale, commentId: input.commentId,
        type: input.type, visitorId: input.visitorId, intent: input.intent };
      const data = await reactionRequest('/reactions', payload);
      if (!validReaction(data.reaction, reactionTypesFor(input)) || data.reaction.commentId !== input.commentId) {
        const error = Error('INVALID_REACTION_RESPONSE'); error.outcomeUnknown = true; throw error;
      }
      return { ok: true, reaction: data.reaction };
    },
    async sendFeedback(input) {
      const payload = {
        schemaVersion: 1, category: input.category, message: input.message, contact: input.contact,
        guideVersion: input.guideVersion, locale: input.locale, pagePath: input.pagePath,
        pageHash: input.pageHash, viewportClass: input.viewportClass,
        turnstileToken: input.turnstileToken, honeypot: input.honeypot,
      };
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15_000);
      try {
        const response = await fetch('https://discussion.carambi.com/v1/feedback', {
          signal: controller.signal, method: 'POST', mode: 'cors', credentials: 'omit', redirect: 'error',
          referrerPolicy: 'no-referrer', headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await response.json().catch(() => null);
        if (response.status === 202 && data?.ok === true) return;
        const error = Error('FEEDBACK_SEND_FAILED');
        error.code = data?.code;
        error.outcomeUnknown = response.status === 202 || (response.status >= 500 && !data?.code);
        throw error;
      } finally { clearTimeout(timer); }
    },
    async postComment(input) {
      const payload = {
        schemaVersion: 1, pageKey: input.pageKey, locale: input.locale,
        guideVersion: input.guideVersion, displayName: input.displayName, body: input.body, ...(input.format ? {format:input.format} : {}),
        pageHash: input.pageHash, parentCommentId: input.parentCommentId,
        replyToCommentId: input.replyToCommentId,
        turnstileToken: input.turnstileToken, honeypot: input.honeypot,
      };
      if (owner) payload.community = owner.fields(input);
      if (payload.community && input.badge) payload.community.badge = input.badge;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15_000);
      try {
      let response;
      try { response = await fetch(endpoint + '/comments', {
        signal: controller.signal, method: 'POST', mode: 'cors', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
        headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
      }); } catch {
        const error = Error('DISCUSSION_POST_UNKNOWN'); error.outcomeUnknown = true; throw error;
      }
      let data = null;
      try { data = await response.json(); } catch { /* HTTP status remains authoritative. */ }
      if (response.status === 201) {
        owner?.remember(data, payload);
        return {
          ok: true, httpStatus: 201, commentId: uuid(data?.commentId) ? data.commentId : null,
        };
      }
      const error = Error('DISCUSSION_POST_FAILED');
      error.outcomeUnknown = ![400, 401, 403, 404, 405, 409, 413, 415, 422, 423, 429].includes(response.status);
      error.code = typeof data?.code === 'string' ? data.code : null;
      error.fieldErrors = data?.fieldErrors && typeof data.fieldErrors === 'object' ? data.fieldErrors : null;
      throw error;
      } finally { clearTimeout(timer); }
    },
  });
})();
