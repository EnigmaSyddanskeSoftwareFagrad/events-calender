async function readJsonFile(url) {
  try {
    const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}v=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const text = (await res.text()).trim();
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

function normalizePayload(raw) {
  if (!raw) return null;
  const events = Array.isArray(raw) ? raw : Array.isArray(raw.events) ? raw.events : [];
  const sorted = [...events].sort((a, b) => {
    const d = String(a?.date || '').localeCompare(String(b?.date || ''));
    return d !== 0 ? d : String(a?.startTime || '').localeCompare(String(b?.startTime || ''));
  });
  return { events: sorted };
}

export async function loadSiteData() {
  const [rawConfig, rawCurrent] = await Promise.all([
    readJsonFile('config.json'),
    readJsonFile('current.json'),
  ]);

  const config = {
    ...(rawConfig || {}),
    organization: rawConfig?.organization || {},
    socials: Array.isArray(rawConfig?.socials) ? rawConfig.socials : [],
  };

  return {
    config,
    current: normalizePayload(rawCurrent),
  };
}
