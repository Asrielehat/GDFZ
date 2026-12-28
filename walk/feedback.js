// Feedback is private to the admin, but it still passes the same filter as chat.
// Cleaning runs on both sides: the client for a quick message, the server so a
// modified page cannot store raw HTML, control characters or blocked phrases.
import {blocked} from './words.js';

export const MAX_FEEDBACK_SUBJECT = 40;
export const MAX_FEEDBACK_CONTENT = 1000;

function strip(str){
  return String(str ?? '').normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/g, '');
}

export function cleanFeedbackSubject(str){
  return strip(str).replace(/\s+/g, ' ').trim();
}

export function cleanFeedbackContent(str){
  return strip(str)
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Returns {subject, content} when valid, otherwise {error} with a message that
// can be shown directly in the feedback dialog.
export function feedbackFrom(data){
  const subject = cleanFeedbackSubject(data?.subject);
  const content = cleanFeedbackContent(data?.content);
  if(!subject) return {error:'请填写主题'};
  if(Array.from(subject).length > MAX_FEEDBACK_SUBJECT) return {error:`主题不能超过 ${MAX_FEEDBACK_SUBJECT} 字`};
  if(!content) return {error:'请填写内容'};
  if(Array.from(content).length > MAX_FEEDBACK_CONTENT) return {error:`内容不能超过 ${MAX_FEEDBACK_CONTENT} 字`};
  if(blocked(subject) || blocked(content)) return {error:'包含不合适的内容，请修改后再提交'};
  return {subject, content};
}

export function feedbackIdOk(id){
  return typeof id === 'string' && /^[0-9a-f]{12}$/.test(id) ? id : '';
}
