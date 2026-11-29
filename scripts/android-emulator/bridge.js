/**
 * MIZAN Android Emulator Bridge
 * Injected only inside the local Emulator Studio iframe (never in production builds).
 * Provides:
 *  1. Optional offline Sandbox Mock for Supabase Auth/Profiles/Prefs & AI Chat
 *  2. Live Android Logcat forwarding (errors, warnings, route changes) to parent Studio
 *  3. Visual touch ripple cursor for watching autonomous E2E taps live
 */
(function () {
  if (window.__MIZAN_EMULATOR_BRIDGE__) return;
  window.__MIZAN_EMULATOR_BRIDGE__ = true;

  const MOCK_KEY = '__mizan_emu_mock_enabled';
  const PROFILE_KEY = '__mizan_emu_profile';
  const PREFS_KEY = '__mizan_emu_prefs';
  const REGISTERED_KEY = '__mizan_emu_registered_emails';

  if (localStorage.getItem(MOCK_KEY) === null) {
    localStorage.setItem(MOCK_KEY, 'true');
  }

  function isMockEnabled() {
    return localStorage.getItem(MOCK_KEY) !== 'false';
  }

  function post(type, payload) {
    try {
      window.parent.postMessage({ source: 'mizan-emulator-bridge', type, payload, ts: Date.now() }, '*');
    } catch {}
  }

  function getProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      id: '00000000-0000-4000-8000-000000000001',
      email: 'muhammad@mizan.app',
      first_name: 'Muhammad',
      surname: 'Ibrahim',
      avatar_url: null,
      onboarding_completed: false,
      onboarding_completed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  function saveProfile(patch) {
    const next = { ...getProfile(), ...patch, updated_at: new Date().toISOString() };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    return next;
  }

  function getPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      user_id: '00000000-0000-4000-8000-000000000001',
      language_tag: 'en',
      locale: 'en-NG',
      madhhab_id: 'MALIKI',
      currency_code: 'NGN',
      updated_at: new Date().toISOString(),
    };
  }

  function savePrefs(patch) {
    const next = { ...getPrefs(), ...patch, updated_at: new Date().toISOString() };
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    return next;
  }

  function b64url(obj) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  function makeFakeJwt(profile) {
    const now = Math.floor(Date.now() / 1000);
    return (
      b64url({ alg: 'HS256', typ: 'JWT' }) +
      '.' +
      b64url({
        aud: 'authenticated',
        exp: now + 3600 * 12,
        sub: profile.id,
        email: profile.email,
        role: 'authenticated',
      }) +
      '.mizan_emu_sig'
    );
  }

  // Expose helper for Instant Demo Sign-In from Emulator Studio
  window.__MIZAN_EMU_DEMO_LOGIN__ = function () {
    const profile = saveProfile({
      email: 'muhammad@mizan.app',
      first_name: 'Muhammad',
      surname: 'Ibrahim',
      onboarding_completed: true,
      onboarding_completed_at: new Date().toISOString(),
    });
    const jwt = makeFakeJwt(profile);
    const session = {
      access_token: jwt,
      token_type: 'bearer',
      expires_in: 43200,
      expires_at: Math.floor(Date.now() / 1000) + 43200,
      refresh_token: 'mock-refresh-token',
      user: {
        id: profile.id,
        aud: 'authenticated',
        role: 'authenticated',
        email: profile.email,
        user_metadata: {
          first_name: profile.first_name,
          surname: profile.surname,
          full_name: `${profile.first_name} ${profile.surname}`,
        },
      },
    };
    localStorage.setItem('sb-hobtpgryrvfhmvcwjgyj-auth-token', JSON.stringify(session));
    post('log', { level: 'info', msg: 'Demo user session seeded (Muhammad Ibrahim)' });
  };

  window.__MIZAN_EMU_SHOW_TAP__ = function (x, y) {
    const dot = document.createElement('div');
    dot.style.cssText = [
      'position:fixed',
      `left:${x - 18}px`,
      `top:${y - 18}px`,
      'width:36px',
      'height:36px',
      'border-radius:50%',
      'border:3px solid #D4AF37',
      'background:rgba(212,175,55,0.28)',
      'pointer-events:none',
      'z-index:2147483647',
      'transform:scale(0.5)',
      'opacity:1',
      'transition:transform 380ms ease-out, opacity 380ms ease-out',
    ].join(';');
    document.body.appendChild(dot);
    requestAnimationFrame(() => {
      dot.style.transform = 'scale(1.65)';
      dot.style.opacity = '0';
    });
    setTimeout(() => dot.remove(), 420);
  };

  // Intercept fetch for Sandbox Mock Mode
  const origFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input && input.url ? input.url : '';
    const method = ((init && init.method) || (typeof input !== 'string' && input && input.method) || 'GET').toUpperCase();

    if (isMockEnabled() && url.includes('supabase.co')) {
      let bodyObj = {};
      try {
        if (init && typeof init.body === 'string') bodyObj = JSON.parse(init.body);
      } catch {}

      const jsonRes = (data, status = 200) =>
        new Response(JSON.stringify(data), {
          status,
          headers: { 'Content-Type': 'application/json' },
        });

      if (url.includes('/auth/v1/otp')) {
        const email = (bodyObj.email || '').trim().toLowerCase();
        let reg = [];
        try { reg = JSON.parse(localStorage.getItem(REGISTERED_KEY) || '[]'); } catch {}
        if (bodyObj.create_user === false && !reg.includes(email)) {
          post('log', { level: 'net', msg: `Supabase OTP check: ${email} is a new account` });
          return jsonRes({ error: 'otp_disabled', error_description: 'Signups not allowed for otp' }, 422);
        }
        if (bodyObj.data) {
          saveProfile({
            email: email || 'muhammad@mizan.app',
            first_name: bodyObj.data.first_name || 'Muhammad',
            surname: bodyObj.data.surname || 'Ibrahim',
            onboarding_completed: false,
          });
        }
        post('log', { level: 'net', msg: `Mock OTP sent to ${email} (enter any 6 digits, e.g. 123456)` });
        return jsonRes({}, 200);
      }

      if (url.includes('/auth/v1/verify')) {
        const profile = getProfile();
        const email = (bodyObj.email || profile.email || 'muhammad@mizan.app').trim().toLowerCase();
        const updated = saveProfile({ email });
        let reg = [];
        try { reg = JSON.parse(localStorage.getItem(REGISTERED_KEY) || '[]'); } catch {}
        if (!reg.includes(email)) {
          reg.push(email);
          localStorage.setItem(REGISTERED_KEY, JSON.stringify(reg));
        }
        const jwt = makeFakeJwt(updated);
        post('log', { level: 'net', msg: `Mock OTP verified for ${email}` });
        return jsonRes({
          access_token: jwt,
          token_type: 'bearer',
          expires_in: 43200,
          expires_at: Math.floor(Date.now() / 1000) + 43200,
          refresh_token: 'mock-refresh-token',
          user: {
            id: updated.id,
            aud: 'authenticated',
            role: 'authenticated',
            email: updated.email,
            user_metadata: {
              first_name: updated.first_name,
              surname: updated.surname,
              full_name: `${updated.first_name || ''} ${updated.surname || ''}`.trim(),
            },
          },
        });
      }

      if (url.includes('/auth/v1/user')) {
        const p = getProfile();
        return jsonRes({
          id: p.id,
          aud: 'authenticated',
          email: p.email,
          user_metadata: { first_name: p.first_name, surname: p.surname },
        });
      }

      if (url.includes('/auth/v1/logout')) {
        post('log', { level: 'net', msg: 'Signed out' });
        return jsonRes({}, 200);
      }

      if (url.includes('/rest/v1/profiles')) {
        if (method === 'POST' || method === 'PATCH') {
          const updated = saveProfile(bodyObj);
          return jsonRes(updated, 200);
        }
        return jsonRes(getProfile(), 200);
      }

      if (url.includes('/rest/v1/user_preferences')) {
        if (method === 'POST' || method === 'PATCH') {
          const updated = savePrefs(bodyObj);
          return jsonRes(updated, 200);
        }
        return jsonRes(getPrefs(), 200);
      }

      return jsonRes({}, 200);
    }

    if (isMockEnabled() && url.includes('/api/ai/chat')) {
      let bodyObj = {};
      try {
        if (init && typeof init.body === 'string') bodyObj = JSON.parse(init.body);
      } catch {}
      const q = (bodyObj.message || '').toLowerCase();
      let reply =
        'Assalamu alaikum! Under classical Islamic finance principles, MIZAN uses a deterministic rule engine for all Mirath and Zakat calculations while providing scholarly educational guidance here.';
      let ref = 'Surah An-Nisa 4:11-12 & Surah At-Tawbah 9:103';
      if (q.includes('nisab') || q.includes('gold')) {
        reply =
          'The Nisab threshold is 85 grams of gold or 595 grams of silver. When net zakatable wealth meets or exceeds Nisab and has been held for one lunar year (Hawl), 2.5% (1/40th) Zakat is obligatory.';
        ref = 'Sahih Bukhari 1454; Classical Fiqh Consensus';
      } else if (q.includes('daughter') || q.includes('wife') || q.includes('mirath') || q.includes('inheritance')) {
        reply =
          'When a deceased leaves a wife and 2 daughters (with no son): the wife receives 1/8 (due to children) and the 2 daughters share 2/3 under Quran 4:11-12. Any remainder follows Asabah or Radd rules according to your selected Madhhab.';
        ref = 'Quran 4:11-12 (Surah An-Nisa)';
      } else if (q.includes('zakat')) {
        reply =
          'Zakat applies at 2.5% on net cash, gold/silver, business inventory, and investments above Nisab after one lunar year; 10% (rain-fed) or 5% (irrigated) on agriculture; and Hadith-prescribed animal schedules for livestock.';
        ref = 'Surah At-Tawbah 9:103; Sahih Bukhari 1450';
      } else if (q.includes('madhhab')) {
        reply =
          'You can change your default Madhhab anytime from the Profile tab under Preferences → Madhhab Preference, or override it per calculation.';
        ref = 'MIZAN User Guide — Profile & Calculation Settings';
      }
      post('log', { level: 'net', msg: `AI Assistant responded to: "${bodyObj.message || ''}"` });
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            conversationId: 'emu_conv_1',
            message: reply,
            sources: [{ source: 'MIZAN Verified Knowledge', reference: ref }],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return origFetch(input, init);
  };

  // Intercept Axios (XMLHttpRequest) for AI Chat & Nisab Rates in Sandbox Mock Mode
  function buildMockAiReply(messageText) {
    const q = (messageText || '').toLowerCase();
    let reply =
      'Assalamu alaikum! Under classical Islamic finance principles, MIZAN uses a deterministic rule engine for all Mirath and Zakat calculations while providing scholarly educational guidance here.';
    let ref = 'Surah An-Nisa 4:11-12 & Surah At-Tawbah 9:103';
    if (q.includes('nisab') || q.includes('gold')) {
      reply =
        'The Nisab threshold is 85 grams of gold or 595 grams of silver. When net zakatable wealth meets or exceeds Nisab and has been held for one lunar year (Hawl), 2.5% (1/40th) Zakat is obligatory.';
      ref = 'Sahih Bukhari 1454; Classical Fiqh Consensus';
    } else if (q.includes('daughter') || q.includes('wife') || q.includes('mirath') || q.includes('inheritance')) {
      reply =
        'When a deceased leaves a wife and 2 daughters (with no son): the wife receives 1/8 (due to children) and the 2 daughters share 2/3 under Quran 4:11-12. Any remainder follows Asabah or Radd rules according to your selected Madhhab.';
      ref = 'Quran 4:11-12 (Surah An-Nisa)';
    } else if (q.includes('zakat')) {
      reply =
        'Zakat applies at 2.5% on net cash, gold/silver, business inventory, and investments above Nisab after one lunar year; 10% (rain-fed) or 5% (irrigated) on agriculture; and Hadith-prescribed animal schedules for livestock.';
      ref = 'Surah At-Tawbah 9:103; Sahih Bukhari 1450';
    } else if (q.includes('madhhab')) {
      reply =
        'You can change your default Madhhab anytime from the Profile tab under Preferences → Madhhab Preference, or override it per calculation.';
      ref = 'MIZAN User Guide — Profile & Calculation Settings';
    }
    return {
      success: true,
      data: {
        conversationId: 'emu_conv_1',
        message: reply,
        sources: [{ source: 'MIZAN Verified Knowledge', reference: ref }],
      },
    };
  }

  const OrigXHR = window.XMLHttpRequest;
  const origOpen = OrigXHR.prototype.open;
  const origSend = OrigXHR.prototype.send;
  OrigXHR.prototype.open = function (method, url) {
    this.__emuMethod = String(method || 'GET').toUpperCase();
    this.__emuUrl = String(url || '');
    return origOpen.apply(this, arguments);
  };
  OrigXHR.prototype.send = function (body) {
    const url = this.__emuUrl || '';
    if (isMockEnabled() && (url.includes('/api/ai/chat') || url.includes('/api/zakat/nisab-rates') || url.includes('/api/zakat/calculate') || url.includes('/api/inheritance/calculate'))) {
      let payload = { success: true, data: {} };
      if (url.includes('/api/ai/chat')) {
        let msg = '';
        try { msg = JSON.parse(body || '{}').message || ''; } catch {}
        payload = buildMockAiReply(msg);
        post('log', { level: 'net', msg: `AI Assistant responded to: "${msg}"` });
      } else if (url.includes('/api/zakat/nisab-rates')) {
        payload = {
          success: true,
          data: [
            { type: 'GOLD', value_in_grams: 85, price_per_gram_ngn: 135000, price_per_gram_usd: 85 },
            { type: 'SILVER', value_in_grams: 595, price_per_gram_ngn: 4300, price_per_gram_usd: 1.05 },
          ],
        };
        post('log', { level: 'net', msg: 'Mock Nisab rates served (Silver ₦2,558,500)' });
      }
      const responseText = JSON.stringify(payload);
      setTimeout(() => {
        Object.defineProperty(this, 'readyState', { configurable: true, value: 4 });
        Object.defineProperty(this, 'status', { configurable: true, value: 200 });
        Object.defineProperty(this, 'statusText', { configurable: true, value: 'OK' });
        Object.defineProperty(this, 'responseText', { configurable: true, value: responseText });
        Object.defineProperty(this, 'response', { configurable: true, value: responseText });
        if (typeof this.onreadystatechange === 'function') this.onreadystatechange();
        if (typeof this.onload === 'function') this.onload();
        this.dispatchEvent(new Event('load'));
        this.dispatchEvent(new Event('loadend'));
      }, 60);
      return;
    }
    return origSend.apply(this, arguments);
  };

  // Forward route changes
  const emitRoute = () => post('route', { url: window.location.pathname + window.location.search });
  const origPush = history.pushState.bind(history);
  const origReplace = history.replaceState.bind(history);
  history.pushState = function (...args) {
    const res = origPush(...args);
    emitRoute();
    return res;
  };
  history.replaceState = function (...args) {
    const res = origReplace(...args);
    emitRoute();
    return res;
  };
  window.addEventListener('popstate', emitRoute);

  // Forward console errors & warnings
  const origErr = console.error.bind(console);
  console.error = function (...args) {
    post('log', { level: 'error', msg: args.map((a) => (a && a.message) || String(a)).join(' ') });
    return origErr(...args);
  };
  const origWarn = console.warn.bind(console);
  console.warn = function (...args) {
    const text = args.map((a) => String(a)).join(' ');
    if (!text.includes('useNativeDriver')) {
      post('log', { level: 'warn', msg: text });
    }
    return origWarn(...args);
  };
  window.addEventListener('error', (e) => {
    post('log', { level: 'error', msg: `Uncaught: ${e.message}` });
  });
  window.addEventListener('unhandledrejection', (e) => {
    post('log', { level: 'error', msg: `Unhandled Rejection: ${(e.reason && e.reason.message) || String(e.reason)}` });
  });

  window.addEventListener('load', () => {
    emitRoute();
    post('ready', {});
  });
})();
