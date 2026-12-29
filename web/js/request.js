// Request engine: turns a saved entry into something sendable. No page access, so it also runs in node (see tests/).
// entry: the object stored in requests.json. vars: [{k, v}]. list: all saved entries (for folder auth). files: Map id -> File.
const BODY_CT = { form: 'application/x-www-form-urlencoded', json: 'application/json', xml: 'application/xml', text: 'text/plain', graphql: 'application/json', toon: 'text/toon' };
const BODY_MAX = 8 * 1024 * 1024 - 128 * 1024; // the server's request cap, minus room for headers

const b64 = s => {
    let bin = ''; new TextEncoder().encode(s || '').forEach(c => { bin += String.fromCharCode(c); });
    return btoa(bin);
};

function resolveVars(str, vars) {
    if (!str || !vars) return str || '';
    return str.replace(/\{\{(\w+)\}\}/g, (match, key) => {
        const v = vars.find(e => e.k === key);
        return v ? v.v : match;
    });
}

function reqOpts(entry) {
    const o = { timeout: 60, follow: true, verify: true, ...(entry.opts || {}) };
    o.timeout = Math.min(600, Math.max(1, Number(o.timeout) || 60));
    return o;
}

// Follows "Inherit from Parent" up the folder tree. Returns the entry or folder that holds the auth fields.
function effectiveAuth(entry, list) {
    if (entry.authType !== 'inherit') return entry;
    let path = entry.folder || 'Uncategorized';
    while (path) {
        const m = (list || []).find(e => e.isFolderMeta && e.path === path);
        if (m && m.authType && m.authType !== 'inherit' && m.authType !== 'none') return m;
        path = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
    }
    return { authType: 'none' };
}

function addQuery(url, query) {
    if (!query) return url;
    return url + (!url.includes('?') ? '?' : /[?&]$/.test(url) ? '' : '&') + query;
}

// Percent-encodes only what can't appear in a URL, leaving the host and what the user already encoded alone.
function cleanUrl(url) {
    const m = url.split('#')[0].match(/^([a-z][a-z0-9+.-]*:\/\/[^/?]*)?([\s\S]*)$/i);
    return (m[1] || '') + m[2].replace(/[^\x21-\x7e]+|["<>]/g, encodeURIComponent);
}

// Everything except the body: { method, url, ct, headers: ['Name: value'], opts }
function buildHead(entry, vars, list) {
    const r = s => resolveVars(s, vars);
    const headers = (entry.headersGridData || []).filter(h => h.k).map(h => [r(h.k), r(h.v)]);
    const sp = new URLSearchParams();
    (entry.paramsGridData || []).forEach(p => { if (p.k) sp.append(r(p.k), r(p.v)); });
    let url = addQuery(cleanUrl(r((entry.url || '').trim())), sp.toString());
    const a = effectiveAuth(entry, list), f = k => r((a[k] || '').trim());
    if (a.authType === 'bearer') headers.push(['Authorization', 'Bearer ' + f('authToken')]);
    else if (a.authType === 'basic') headers.push(['Authorization', 'Basic ' + b64(f('authUser') + ':' + f('authPass'))]);
    else if (a.authType === 'oauth2' && a.oauth && a.oauth.accessToken) headers.push(['Authorization', 'Bearer ' + a.oauth.accessToken]);
    else if (a.authType === 'apikey' && a.apiKey) {
        if ((a.apiLoc || 'header').toLowerCase() === 'header') headers.push([f('apiKey'), f('apiVal')]);
        else url = addQuery(url, encodeURIComponent(f('apiKey')) + '=' + encodeURIComponent(f('apiVal')));
    }
    const isCt = h => h[0].toLowerCase() === 'content-type';
    let ct = BODY_CT[entry.bodyType] ? BODY_CT[entry.bodyType] + '; charset=utf-8' : '';
    // A Content-Type typed by the user wins, except for multipart, where only the generated boundary works.
    const own = headers.filter(isCt), kept = entry.bodyType === 'multipart' ? headers.filter(h => !isCt(h)) : headers;
    if (own.length) ct = '';
    return { method: entry.method || 'GET', url, ct, headers: kept.map(h => h[0] + ': ' + h[1]), hasCt: own.length > 0, opts: reqOpts(entry) };
}

function textBody(entry, vars) {
    const r = s => resolveVars(s, vars);
    if (entry.bodyType === 'none' || !entry.bodyType) return '';
    if (entry.bodyType === 'form') {
        const sp = new URLSearchParams();
        (entry.formGridData || []).forEach(p => { if (p.k) sp.append(r(p.k), r(p.v)); });
        return sp.toString();
    }
    if (entry.bodyType === 'graphql') {
        const g = { query: r(entry.gqlQuery) };
        try { const v = (entry.gqlVars || '').trim(); if (v) g.variables = JSON.parse(r(v)); } catch (e) { }
        return JSON.stringify(g);
    }
    return r((entry.body || '').trim());
}

function needFile(ref, files) {
    const f = ref && files && files.get(ref.fid);
    if (!f) throw new Error(ref && ref.file ? 'Choose the file "' + ref.file + '" again: files are not kept after a reload.' : 'Choose a file to send first.');
    return f;
}

// Full request. body is a string or an ArrayBuffer.
async function buildRequest(entry, vars, list, files) {
    const req = buildHead(entry, vars, list);
    if (entry.bodyType === 'multipart') {
        const fd = new FormData();
        (entry.multipartGridData || []).forEach(p => {
            if (!p.k) return;
            const k = resolveVars(p.k, vars);
            if (p.file) fd.append(k, needFile(p, files), p.file); else fd.append(k, resolveVars(p.v, vars));
        });
        const enc = new Response(fd); // the platform writes the multipart body and picks the boundary
        req.ct = enc.headers.get('content-type');
        req.body = await enc.arrayBuffer();
    } else if (entry.bodyType === 'binary') {
        const f = needFile(entry.binFile, files);
        if (!req.hasCt) req.ct = f.type || 'application/octet-stream';
        req.body = await f.arrayBuffer();
    } else req.body = textBody(entry, vars);
    const size = typeof req.body === 'string' ? new TextEncoder().encode(req.body).length : req.body.byteLength;
    if (size > BODY_MAX) throw new Error('Body is too large: the limit is about 7.8 MB.');
    return req;
}

function toCurl(entry, vars, list) {
    const q = s => "'" + String(s).replace(/'/g, "'\\''") + "'";
    const req = buildHead(entry, vars, list);
    const parts = [req.method === 'HEAD' ? 'curl -I' : 'curl -X ' + req.method, q(req.url)];
    req.headers.forEach(h => parts.push('-H ' + q(h)));
    if (req.ct) parts.push('-H ' + q('Content-Type: ' + req.ct));
    if (entry.bodyType === 'multipart') (entry.multipartGridData || []).forEach(p => {
        if (!p.k) return;
        const k = resolveVars(p.k, vars);
        parts.push(p.file ? '-F ' + q(k + '=@' + p.file) : '--form-string ' + q(k + '=' + resolveVars(p.v, vars)));
    });
    else if (entry.bodyType === 'binary') { if (entry.binFile) parts.push('--data-binary ' + q('@' + entry.binFile.file)); }
    else { const b = textBody(entry, vars); if (b) parts.push('--data-raw ' + q(b)); }
    if (req.opts.follow) parts.push('-L');
    if (!req.opts.verify) parts.push('-k');
    return parts.join(' \\\n  ');
}

if (typeof module !== 'undefined') module.exports = { b64, resolveVars, reqOpts, effectiveAuth, cleanUrl, buildHead, buildRequest, toCurl, BODY_MAX };
