(() => {
  const DEFAULT_CODE = 'General-123';
  let messages = [];
  let events = null;
  let activeTopic = '';

  function buildUI() {
    if (document.querySelector('#diy-yt-msg-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'diy-yt-msg-btn';
    btn.textContent = 'Messages';
    Object.assign(btn.style, {
      marginRight: '8px',
      padding: '0 14px',
      height: '36px',
      borderRadius: '18px',
      border: '1px solid rgba(255,255,255,0.2)',
      background: '#272727',
      color: '#fff',
      font: '500 14px Roboto, Arial, sans-serif',
      cursor: 'pointer'
    });

    const panel = document.createElement('div');
    panel.id = 'diy-yt-msg-panel';
    Object.assign(panel.style, {
      position: 'fixed',
      top: '60px',
      right: '20px',
      width: '320px',
      padding: '12px',
      borderRadius: '12px',
      background: '#212121',
      color: '#fff',
      border: '1px solid rgba(255,255,255,0.15)',
      boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
      font: '13px Roboto, Arial, sans-serif',
      zIndex: '99999',
      display: 'none'
    });

    const joinRow = document.createElement('form');
    Object.assign(joinRow.style, {
      display: 'flex',
      gap: '6px',
      marginBottom: '8px'
    });

    const codeInput = document.createElement('input');
    codeInput.placeholder = 'Paste group code...';
    codeInput.value = localStorage.getItem('diyYtTopic') || DEFAULT_CODE;
    Object.assign(codeInput.style, {
      flex: '1',
      padding: '5px 8px',
      borderRadius: '6px',
      border: '1px solid #3f3f3f',
      background: '#121212',
      color: '#fff',
      fontSize: '12px'
    });

    const joinBtn = document.createElement('button');
    joinBtn.type = 'submit';
    joinBtn.textContent = 'Join';
    Object.assign(joinBtn.style, {
      padding: '5px 10px',
      borderRadius: '6px',
      border: 'none',
      background: '#272727',
      color: '#3ea6ff',
      fontWeight: '600',
      cursor: 'pointer'
    });
    joinRow.append(codeInput, joinBtn);

    const metaRow = document.createElement('div');
    Object.assign(metaRow.style, {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '6px',
      marginBottom: '8px'
    });

    const nameInput = document.createElement('input');
    nameInput.value = localStorage.getItem('diyYtNick') || 'You';
    nameInput.placeholder = 'Your display name...';
    Object.assign(nameInput.style, {
      flex: '1',
      padding: '5px 8px',
      borderRadius: '6px',
      border: '1px solid #3f3f3f',
      background: '#181818',
      color: '#3ea6ff',
      fontSize: '12px'
    });
    nameInput.addEventListener('change', () => {
      localStorage.setItem('diyYtNick', nameInput.value.trim() || 'You');
    });

    const status = document.createElement('span');
    status.textContent = 'Connecting...';
    Object.assign(status.style, {
      fontSize: '11px',
      color: '#aaa',
      whiteSpace: 'nowrap'
    });
    metaRow.append(nameInput, status);

    const log = document.createElement('div');
    Object.assign(log.style, {
      height: '165px',
      overflowY: 'auto',
      padding: '8px',
      marginBottom: '8px',
      borderRadius: '8px',
      background: '#121212',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    });

    const render = () => {
      log.textContent = '';
      messages.forEach(({ user, text }) => {
        const bubble = document.createElement('div');
        Object.assign(bubble.style, {
          padding: '6px 8px',
          borderRadius: '8px',
          background: '#272727'
        });
        const sender = document.createElement('div');
        sender.textContent = user;
        Object.assign(sender.style, {
          fontSize: '11px',
          fontWeight: '600',
          color: '#3ea6ff',
          marginBottom: '2px'
        });
        const body = document.createElement('div');
        body.textContent = text;
        bubble.append(sender, body);
        log.appendChild(bubble);
      });
      log.scrollTop = log.scrollHeight;
    };

    const connectToTopic = (rawCode) => {
      const clean = rawCode.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (!clean) return;
      if (events) events.close();

      activeTopic = clean;
      codeInput.value = clean;
      localStorage.setItem('diyYtTopic', clean);
      messages = [];
      render();

      const sseUrl = 'https://ntfy.sh' + '/' + encodeURIComponent(clean) + '/sse';
      status.textContent = 'Connecting...';
      status.style.color = '#aaa';

      events = new EventSource(sseUrl);
      events.addEventListener('open', () => {
        status.textContent = 'Live';
        status.style.color = '#4ade80';
      });
      events.addEventListener('message', (event) => {
        try {
          const envelope = JSON.parse(event.data);
          const msg = JSON.parse(envelope.message);
          if (!msg.text) return;
          messages.push({
            user: String(msg.user || 'Anon').slice(0, 24),
            text: String(msg.text).slice(0, 400)
          });
          render();
        } catch {
          return;
        }
      });
      events.addEventListener('error', () => {
        status.textContent = 'Reconnecting...';
        status.style.color = '#aaa';
      });
    };

    joinRow.addEventListener('submit', (e) => {
      e.preventDefault();
      connectToTopic(codeInput.value);
    });

    const form = document.createElement('form');
    form.style.display = 'flex';
    form.style.gap = '6px';

    const input = document.createElement('input');
    input.placeholder = 'Message the group...';
    Object.assign(input.style, {
      flex: '1',
      padding: '6px 8px',
      borderRadius: '6px',
      border: '1px solid #3f3f3f',
      background: '#121212',
      color: '#fff'
    });

    const send = document.createElement('button');
    send.type = 'submit';
    send.textContent = 'Send';
    Object.assign(send.style, {
      padding: '6px 10px',
      borderRadius: '6px',
      border: 'none',
      background: '#3ea6ff',
      color: '#0f0f0f',
      fontWeight: '600',
      cursor: 'pointer'
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text || !activeTopic) return;
      input.value = '';

      chrome.runtime.sendMessage(
        {
          type: 'NTFY_PUBLISH',
          topic: activeTopic,
          payload: {
            user: nameInput.value.trim() || 'You',
            text
          }
        },
        (res) => {
          if (chrome.runtime.lastError || !res?.ok) {
            status.textContent = `Send failed (${res?.status || 'err'})`;
            status.style.color = '#f87171';
          } else {
            status.textContent = 'Live';
            status.style.color = '#4ade80';
          }
        }
      );
    });

    form.append(input, send);
    panel.append(joinRow, metaRow, log, form);
    document.body.appendChild(panel);

    btn.addEventListener('click', () => {
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    });

    const mount = () => {
      const bar = document.querySelector('ytd-masthead #buttons');
      if (bar && !bar.contains(btn)) bar.prepend(btn);
    };
    mount();
    new MutationObserver(mount).observe(document.body, { childList: true, subtree: true });

    connectToTopic(codeInput.value);
  }

  buildUI();
})();
