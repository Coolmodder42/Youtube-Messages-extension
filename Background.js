chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== 'NTFY_PUBLISH') return false;

  const cleanTopic = String(message.topic || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanTopic || !message.payload) {
    sendResponse({ ok: false, error: 'Invalid topic or payload' });
    return false;
  }

  const url = 'https://ntfy.sh' + '/' + encodeURIComponent(cleanTopic);

  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=UTF-8'
    },
    body: JSON.stringify(message.payload)
  })
    .then(async (res) => {
      const body = await res.text().catch(() => '');
      sendResponse({
        ok: res.ok,
        status: res.status,
        body: body.slice(0, 240)
      });
    })
    .catch((err) => {
      sendResponse({ ok: false, error: String(err) });
    });

  return true;
});
