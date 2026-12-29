import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

function makeConfig(supabaseConfigured = false) {
  return {
    port: 0,
    nodeEnv: 'test',
    isProduction: false,
    allowedOrigins: ['http://localhost:5173'],
    jsonLimit: '1mb',
    sarvam: { sttModel: 'saaras:v4', ttsModel: 'bulbul:v4-flash', ttsSpeaker: 'shubh_enhi_ads' },
    gemini: { model: 'gemini-3.5-flash-lite' },
    supabase: {
      configured: supabaseConfigured,
      url: supabaseConfigured ? 'https://mock-proj.supabase.co' : '',
    },
    limits: {
      maxAudioBytes: 5 * 1024 * 1024,
      maxDurationSeconds: 30,
      maxTtsChars: 500,
      rateLimitPerMinute: 30,
      requestTimeoutMs: 10000,
    },
    providerKeysPresent: {
      sarvam: false,
      gemini: false,
      supabase: supabaseConfigured,
    },
  };
}

function startApp(cfg) {
  const app = createApp(cfg);
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

test('Auth routes return honest 503 when Supabase is unconfigured', async () => {
  const { server, baseUrl } = await startApp(makeConfig(false));
  try {
    for (const path of ['/api/auth/signup', '/api/auth/login', '/api/auth/forgot-password', '/api/auth/convert-guest']) {
      const res = await fetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(res.status, 503, `Expected 503 on ${path}`);
      assert.equal((await res.json()).code, 'SUPABASE_NOT_CONFIGURED');
    }
  } finally {
    server.close();
  }
});

test('Signup, login, and forgot-password validate inputs cleanly', async () => {
  process.env.SUPABASE_ANON_KEY = 'mock_anon_key_for_unit_test_only';
  const { server, baseUrl } = await startApp(makeConfig(true));
  try {
    const badName = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'a@b.com', password: 'password1' }),
    });
    assert.equal(badName.status, 400);
    assert.equal((await badName.json()).code, 'MISSING_NAME');

    const badEmail = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Asha', email: 'not-an-email', password: 'password1' }),
    });
    assert.equal(badEmail.status, 400);
    assert.equal((await badEmail.json()).code, 'INVALID_EMAIL');

    const weakPw = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Asha', email: 'asha@example.com', password: '123' }),
    });
    assert.equal(weakPw.status, 400);
    assert.equal((await weakPw.json()).code, 'WEAK_PASSWORD');

    const missingTok = await fetch(`${baseUrl}/api/auth/convert-guest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Asha', email: 'asha@example.com', password: 'password1' }),
    });
    assert.equal(missingTok.status, 401);
  } finally {
    delete process.env.SUPABASE_ANON_KEY;
    server.close();
  }
});

test('Guest-to-permanent conversion preserves exact guest user ID and protects against duplicate email', async () => {
  const originalFetch = global.fetch;
  const guestId = 'guest-uuid-1234-5678';
  let scenario = 'success';

  global.fetch = async (url, opts) => {
    const u = String(url);
    if (u.endsWith('/auth/v1/user') && (!opts?.method || opts.method === 'GET')) {
      return new Response(
        JSON.stringify({ id: guestId, is_anonymous: scenario !== 'already_perm' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (u.endsWith('/auth/v1/user') && opts?.method === 'PUT') {
      if (scenario === 'email_exists') {
        return new Response(
          JSON.stringify({ msg: 'A user with this email address has already been registered' }),
          { status: 422, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          id: guestId,
          new_email: 'asha@example.com',
          is_anonymous: false,
          user_metadata: { full_name: 'Asha' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return originalFetch(url, opts);
  };

  process.env.SUPABASE_ANON_KEY = 'mock_anon_key_for_unit_test_only';
  const { server, baseUrl } = await startApp(makeConfig(true));
  try {
    // 1. Successful identity link preserves exact guest user ID
    const okRes = await originalFetch(`${baseUrl}/api/auth/convert-guest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer guest_jwt_abc',
      },
      body: JSON.stringify({ name: 'Asha', email: 'asha@example.com', password: 'password123' }),
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.preservedUserId, guestId);
    assert.equal(okJson.user.id, guestId);
    assert.equal(okJson.emailVerificationRequired, true);

    // 2. Existing email returns 409 with honest recovery message
    scenario = 'email_exists';
    const dupRes = await originalFetch(`${baseUrl}/api/auth/convert-guest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer guest_jwt_abc',
      },
      body: JSON.stringify({ name: 'Asha', email: 'taken@example.com', password: 'password123' }),
    });
    assert.equal(dupRes.status, 409);
    const dupJson = await dupRes.json();
    assert.equal(dupJson.code, 'EMAIL_ALREADY_EXISTS');
    assert.ok(dupJson.message.toLowerCase().includes('untouched'));

    // 3. Already-permanent session returns 409
    scenario = 'already_perm';
    const permRes = await originalFetch(`${baseUrl}/api/auth/convert-guest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer perm_jwt_abc',
      },
      body: JSON.stringify({ name: 'Asha', email: 'asha2@example.com', password: 'password123' }),
    });
    assert.equal(permRes.status, 409);
    assert.equal((await permRes.json()).code, 'ALREADY_PERMANENT');
  } finally {
    global.fetch = originalFetch;
    delete process.env.SUPABASE_ANON_KEY;
    server.close();
  }
});

test('Login maps invalid credentials cleanly without leaking provider internals', async () => {
  const originalFetch = global.fetch;
  global.fetch = async (url, opts) => {
    if (String(url).includes('/auth/v1/token?grant_type=password')) {
      return new Response(
        JSON.stringify({ error_description: 'Invalid login credentials' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return originalFetch(url, opts);
  };

  process.env.SUPABASE_ANON_KEY = 'mock_anon_key_for_unit_test_only';
  const { server, baseUrl } = await startApp(makeConfig(true));
  try {
    const res = await originalFetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'wrong@example.com', password: 'wrongpassword' }),
    });
    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.code, 'INVALID_CREDENTIALS');
  } finally {
    global.fetch = originalFetch;
    delete process.env.SUPABASE_ANON_KEY;
    server.close();
  }
});
