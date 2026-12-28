'use strict';

function normalize(row) {
  const { type, payload } = row;
  if (type === 'event_msg' && payload?.type === 'user_message' && typeof payload.message === 'string') {
    return { type: 'user', uuid: row.timestamp, message: { content: payload.message } };
  }
  if (type !== 'response_item') return row;
  if (payload?.type === 'message' && payload.role === 'assistant') {
    const content = (payload.content || []).filter((item) => item.type === 'output_text')
      .map((item) => ({ type: 'text', text: item.text }));
    return { type: 'assistant', message: { content } };
  }
  if (payload?.type === 'function_call' && /^(exec_command|shell_command)$/.test(payload.name)) {
    try {
      const input = JSON.parse(payload.arguments);
      return { type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', id: payload.call_id, input }] } };
    } catch {}
  }
  return row;
}

module.exports = { normalize };
