const root = document.documentElement; const $ = id => document.getElementById(id); const $$ = sel => document.querySelectorAll(sel);
// Escape every saved, imported or received value placed in an innerHTML template.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const D = { darkToggle: $('darkToggle'), corsToggle: $('corsToggle'), hatsToggle: $('hatsToggle'), hatsBg: $('hatsBg'), savedList: $('savedList'), historyList: $('historyList'), tabBar: $('tabBar'), tabCollections: $('tab-collections'), tabHistory: $('tab-history'), reqName: $('reqName'), reqFolder: $('reqFolder'), method: $('method'), url: $('url'), authType: $('authType'), authToken: $('authToken'), authUser: $('authUser'), authPass: $('authPass'), apiKey: $('apiKey'), apiVal: $('apiVal'), apiLoc: $('apiLoc'), bearerSect: $('auth-bearer-sect'), basicSect: $('auth-basic-sect'), apikeySect: $('auth-apikey-sect'), body: $('body'), formGrid: $('formGrid'), paramsGrid: $('paramsGrid'), headersGrid: $('headersGrid'), sendBtn: $('sendBtn'), saveBtn: $('saveBtn'), gearBtn: $('gearBtn'), settingsPanel: $('settings-panel'), curlBtn: $('curlBtn'), resp: $('resp'), badge: $('badge'), timing: $('timing'), respSize: $('respSize'), pathIndicator: $('pathIndicator'), ctxMenu: $('ctxMenu'), modalOverlay: $('modalOverlay'), modalTitle: $('modalTitle'), modalInput: $('modalInput'), modalOk: $('modalOk'), modalCancel: $('modalCancel'), folderModal: $('folderModal'), fmPath: $('fmPath'), fmName: $('fmName'), fmAuthType: $('fmAuthType'), fmAuthToken: $('fmAuthToken'), fmAuthUser: $('fmAuthUser'), fmAuthPass: $('fmAuthPass'), fmApiKey: $('fmApiKey'), fmApiVal: $('fmApiVal'), fmApiLoc: $('fmApiLoc'), fmBearerSect: $('fm-auth-bearer'), fmBasicSect: $('fm-auth-basic'), fmApikeySect: $('fm-auth-apikey'), badgeParams: $('badge-params'), badgeHeaders: $('badge-headers'), reqTabs: $('reqTabs'), graphqlPane: $('graphqlPane'), gqlQuery: $('gqlQuery'), gqlVars: $('gqlVars'), respHeadersPane: $('respHeadersPane'), respHeadersTable: $('respHeadersTable'), respTabs: $('respTabs'), respCopyBtn: $('respCopyBtn'), envSelect: $('envSelect'), envEditor: $('envEditor'), addEnvBtn: $('addEnvBtn'), tests: $('tests'), respTestsPane: $('respTestsPane'), testsBadge: $('testsBadge'), oauth2Sect: $('auth-oauth2-sect'), };
function applyTheme(dark) {
    root.setAttribute('data-theme', dark ? 'dark' : 'light'); if (D.darkToggle) D.darkToggle.checked = dark;
    localStorage.setItem('ph-theme', dark ? 'dark' : 'light');
} let hatsActive = true, lastTs = null;
function applyHats(on) {
    root.setAttribute('data-hats', on ? 'on' : 'off'); if (D.hatsToggle) D.hatsToggle.checked = on;
    localStorage.setItem('ph-hats', on ? 'on' : 'off'); hatsActive = on; lastTs = null; cachedHatOp = parseFloat(getComputedStyle(root).getPropertyValue('--hat-op')) || 0.4;
    if (!hatsActive) HATS.forEach(h => { h.el.style.opacity = 0; });
} const HATS = []; let cachedHatOp = 0.4;
class Hat {
    constructor() {
        this.el = document.createElement('img'); this.el.src = '/resources/hat.png';
        D.hatsBg.appendChild(this.el); this.reset();
    } reset(initial = false) {
        this.w = 28 + Math.random() * 55;
        this.x = Math.random() * (window.innerWidth - this.w); this.y = initial ? Math.random() * window.innerHeight : window.innerHeight + this.w;
        this.vx = (Math.random() < .5 ? -1 : 1) * (30 + Math.random() * 70); this.vy = -(45 + Math.random() * 75);
        this.rot = (Math.random() - .5) * 20; this.vr = (Math.random() - .5) * 25; this.el.style.width = this.w + 'px';
        this.el.style.opacity = initial ? cachedHatOp : 0;
    } update(dt) {
        this.x += this.vx * dt; this.y += this.vy * dt;
        this.rot += this.vr * dt; const fb = (window.innerHeight - this.y) / (window.innerHeight * 0.25);
        const ft = this.y / (window.innerHeight * 0.25); this.el.style.opacity = cachedHatOp * Math.max(0, Math.min(1, Math.min(fb, ft)));
        this.el.style.transform = `translate(${this.x}px,${this.y}px) rotate(${this.rot}deg)`;
        if (this.y < -this.w * 2) this.reset();
    }
} for (let i = 0; i < 12; i++) {
    const h = new Hat(); h.reset(true);
    HATS.push(h);
} function animLoop(ts) {
    if (hatsActive) {
        const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.1) : 0;
        lastTs = ts; HATS.forEach(h => h.update(dt));
    } requestAnimationFrame(animLoop);
} requestAnimationFrame(animLoop);
function makeResizable(resizerId, panelId) {
    const r = $(resizerId), p = $(panelId); let drag = false, sx, sw;
    r.addEventListener('mousedown', e => {
        drag = true; sx = e.clientX; sw = p.offsetWidth; r.classList.add('active');
        document.body.style.cssText = 'cursor:col-resize;user-select:none';
    }); document.addEventListener('mousemove', e => {
        if (drag) p.style.width = Math.max(140, sw + e.clientX - sx) + 'px';
    }); document.addEventListener('mouseup', () => {
        if (!drag) return; drag = false; r.classList.remove('active');
        document.body.style.cssText = '';
    });
} makeResizable('r1', 'panel-saved'); makeResizable('r2', 'panel-req');
const BODY_PLACEHOLDERS = { none: '', form: 'key=value&key2=value2', json: '{\n  "key": "value"\n}', xml: '<?xml version="1.0"?>\n<root>\n  <key>value</key>\n</root>', text: 'Plain text...', toon: 'context:\n  task: example\nitems[2]{id,name}:\n  1,Alpha\n  2,Beta' };
let multipartGridData = [{ k: '', v: '' }], binFile = null; let formGridData = [{ k: '', v: '' }]; let paramsGridData = [{ k: '', v: '' }]; let headersGridData = [{ k: '', v: '' }];
let bodyType = 'form'; function showAuthSections(val, bearer, basic, apikey, oauth2) {
    bearer.style.display = val === 'bearer' ? 'block' : 'none';
    basic.style.display = val === 'basic' ? 'block' : 'none'; apikey.style.display = val === 'apikey' ? 'block' : 'none';
    if (oauth2) oauth2.style.display = val === 'oauth2' ? 'block' : 'none';
} D.authType.addEventListener('change', e => showAuthSections(e.target.value, D.bearerSect, D.basicSect, D.apikeySect, D.oauth2Sect));
D.fmAuthType.addEventListener('change', e => showAuthSections(e.target.value, D.fmBearerSect, D.fmBasicSect, D.fmApikeySect));
D.reqTabs.addEventListener('click', e => {
    const tab = e.target.closest('.req-tab'); if (!tab) return;
    $$('.req-tab').forEach(t => t.classList.toggle('active', t === tab)); $$('.req-pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + tab.dataset.tab));
}); D.respTabs.addEventListener('click', e => {
    const tab = e.target.closest('.resp-tab');
    if (!tab) return; $$('.resp-tab').forEach(t => t.classList.toggle('active', t === tab));
    const rt = tab.dataset.rtab; D.resp.style.display = rt === 'body' ? '' : 'none';
    D.respHeadersPane.style.display = rt === 'headers' ? '' : 'none'; D.respTestsPane.style.display = rt === 'tests' ? '' : 'none';
    $('respTimingPane').style.display = rt === 'timing' ? '' : 'none'; $('respTools').classList.toggle('off', rt !== 'body');
}); const gridData = id => ({ formGrid: formGridData, multipartGrid: multipartGridData, paramsGrid: paramsGridData, headersGrid: headersGridData })[id];
function renderGrid(containerId, dataArray) {
    const container = $(containerId);
    if (!container) return; container.innerHTML = ''; dataArray.forEach((row, idx) => {
        const rowEl = document.createElement('div');
        rowEl.className = 'kv-row'; rowEl.innerHTML = `<input type="text" placeholder="Key" value="${esc(row.k)}" data-idx="${idx}" class="k-in"><input type="text" placeholder="Value" value="${esc(row.v)}" data-idx="${idx}" class="v-in"><div class="kv-del" data-idx="${idx}">&times;</div>`;
        if (containerId === 'multipartGrid') {
            const v = rowEl.querySelector('.v-in'), b = document.createElement('button'); b.type = 'button'; b.className = 'curl-btn'; b.textContent = 'File';
            b.title = row.file ? 'Choose another file' : 'Send a file in this field'; if (row.file) { v.value = 'File: ' + row.file; v.readOnly = true; }
            b.onclick = () => pickFile(ref => { Object.assign(row, ref, { v: '' }); renderGrid(containerId, dataArray); }); v.after(b);
        } container.appendChild(rowEl);
    }); const addBtn = document.createElement('button'); addBtn.className = 'kv-add';
    addBtn.textContent = '+ Add Field'; addBtn.onclick = () => {
        dataArray.push({ k: '', v: '' });
        renderGrid(containerId, dataArray); updateBadges();
    }; container.appendChild(addBtn);
} function updateBadges() {
    const pc = paramsGridData.filter(r => r.k).length; const hc = headersGridData.filter(r => r.k).length;
    D.badgeParams.style.display = pc ? 'inline' : 'none'; D.badgeParams.textContent = `(${pc})`;
    D.badgeHeaders.style.display = hc ? 'inline' : 'none'; D.badgeHeaders.textContent = `(${hc})`;
} function initGrids() {
    renderGrid('formGrid', formGridData); renderGrid('multipartGrid', multipartGridData); renderGrid('paramsGrid', paramsGridData);
    renderGrid('headersGrid', headersGridData); updateBadges();
} initGrids(); document.querySelector('.req-panes').addEventListener('input', e => {
    if (e.target.classList.contains('k-in') || e.target.classList.contains('v-in')) {
        const gridId = e.target.closest('.kv-grid').id;
        const data = gridData(gridId);
        if (e.target.classList.contains('k-in')) data[e.target.dataset.idx].k = e.target.value;
        if (e.target.classList.contains('v-in')) data[e.target.dataset.idx].v = e.target.value;
        updateBadges();
    }
}); document.querySelector('.req-panes').addEventListener('click', e => {
    const delBtn = e.target.closest('.kv-del');
    if (delBtn) {
        const gridId = delBtn.closest('.kv-grid').id; const data = gridData(gridId);
        data.splice(delBtn.dataset.idx, 1); renderGrid(gridId, data); updateBadges();
    }
}); $('bodyTypes').addEventListener('click', e => {
    const btn = e.target.closest('.bt');
    if (!btn) return; bodyType = btn.dataset.type; $$('.bt').forEach(b => b.classList.toggle('active', b === btn));
    setBodyUI(bodyType);
}); function openFolderMeta(path) {
    D.fmPath.value = path; D.fmName.textContent = path;
    const meta = savedList.find(e => e.isFolderMeta && e.path === path) || {}; D.fmAuthType.value = meta.authType || 'inherit';
    D.fmAuthToken.value = meta.authToken || ''; D.fmAuthUser.value = meta.authUser || ''; D.fmAuthPass.value = meta.authPass || '';
    D.fmApiKey.value = meta.apiKey || ''; D.fmApiVal.value = meta.apiVal || ''; D.fmApiLoc.value = (meta.apiLoc || 'header').toLowerCase();
    D.fmAuthType.dispatchEvent(new Event('change')); D.folderModal.style.display = 'flex';
} function saveFolderMeta() {
    const p = D.fmPath.value; let meta = savedList.find(e => e.isFolderMeta && e.path === p);
    if (!meta) {
        meta = { id: Math.random().toString(36).substr(2, 9), isFolderMeta: true, path: p };
        savedList.push(meta);
    } meta.authType = D.fmAuthType.value; meta.authToken = D.fmAuthToken.value.trim();
    meta.authUser = D.fmAuthUser.value.trim(); meta.authPass = D.fmAuthPass.value.trim();
    meta.apiKey = D.fmApiKey.value.trim(); meta.apiVal = D.fmApiVal.value.trim(); meta.apiLoc = D.fmApiLoc.value;
    fetch('/save', { method: 'POST', body: JSON.stringify(savedList) }).then(() => {
        D.folderModal.style.display = 'none';
        renderTabs(); renderSaved();
    });
} let savedList = [], collapsedFolders = new Set(); let globalLayout = {}, graphNodes = [], graphNeedsRebuild = true;
async function loadSaved() {
    try {
        const r = await fetch('/requests.json'); if (r.ok) {
            savedList = await r.json();
            if (!Array.isArray(savedList)) savedList = []; renderSaved();
        }
    } catch (e) {
        console.error("Failed to load requests", e);
    }
} async function storeSaved() {
    try {
        await fetch('/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(savedList) });
    } catch (e) { console.error("Failed to save requests", e); }
} function buildTree(list) {
    const root = { children: {}, items: [] };
    list.forEach(e => {
        if (e.isFolderMeta) return; const parts = (e.folder || 'Uncategorized').split('/').map(p => p.trim()).filter(Boolean);
        let node = root; parts.forEach(part => {
            if (!node.children[part]) node.children[part] = { children: {}, items: [] };
            node = node.children[part];
        }); node.items.push(e);
    }); return root;
} const FOLDER_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" style="opacity:.7;margin-right:4px"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;
const GEAR_SVG = `<svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
const FILE_SVG = `<svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" style="opacity:.6"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`;
function renderSaved() {
    graphNeedsRebuild = true; const el = D.savedList; if (!savedList.length) {
        el.innerHTML = '<span class="empty">No saved requests.</span>';
        return;
    } el.innerHTML = ''; savedList.forEach(item => {
        if (!item.id) item.id = Math.random().toString(36).substr(2, 9);
    }); function renderNode(node, container, depth, folderPath) {
        Object.keys(node.children).sort().forEach(name => {
            const group = document.createElement('div');
            group.className = 'folder-group'; group.style.paddingLeft = (depth * 10) + 'px'; const thisPath = folderPath ? (folderPath + '/' + name) : name;
            if (collapsedFolders.has(thisPath)) group.classList.add('collapsed'); const title = document.createElement('div');
            title.className = 'folder-title'; title.innerHTML = `<div style="display:flex;align-items:center;flex:1">${FOLDER_SVG}<span>${esc(name)}</span></div><div class="folder-gear" style="opacity:.5;padding:0 4px" title="Folder Auth">${GEAR_SVG}</div>`;
            title.querySelector('.folder-gear').onclick = ev => { ev.stopPropagation(); openFolderMeta(thisPath); };
            title.onclick = () => {
                group.classList.toggle('collapsed'); if (group.classList.contains('collapsed')) collapsedFolders.add(thisPath);
                else collapsedFolders.delete(thisPath);
            }; const items = document.createElement('div');
            items.className = 'folder-items'; group.appendChild(title); group.appendChild(items);
            container.appendChild(group); title.addEventListener('contextmenu', e => {
                e.preventDefault();
                e.stopPropagation(); showContextMenu(e, 'folder', thisPath);
            }); title.addEventListener('dragover', e => {
                e.preventDefault();
                title.classList.add('drag-over');
            }); title.addEventListener('dragleave', () => title.classList.remove('drag-over'));
            group.addEventListener('drop', ev => {
                ev.preventDefault(); title.classList.remove('drag-over');
                const id = ev.dataTransfer.getData('text/plain'); const idx = savedList.findIndex(x => x.id === id);
                if (idx >= 0) {
                    savedList[idx].folder = thisPath; storeSaved(); renderSaved(); tabs.forEach(t => {
                        if (t.data.id === id) t.data.folder = thisPath;
                    }); renderTabs();
                }
            }); renderNode(node.children[name], items, depth + 1, thisPath);
        }); node.items.forEach(e => {
            const row = document.createElement('div');
            row.className = 's-item'; row.dataset.reqId = e.id; const activeTab = tabs.find(t => t.id === activeTabId);
            if (activeTab && activeTab.data.id === e.id) row.classList.add('active'); row.draggable = true;
            row.addEventListener('dragstart', ev => ev.dataTransfer.setData('text/plain', e.id));
            row.innerHTML = `${FILE_SVG} <span class="s-method ${esc(e.method).toLowerCase()}">${esc(e.method)}</span><span class="s-name" title="${esc(e.url)}">${esc(e.name || e.url)}</span>`;
            row.addEventListener('contextmenu', ev => {
                ev.preventDefault(); showContextMenu(ev, 'request', e.id);
            }); row.addEventListener('click', () => createTab(e)); container.appendChild(row);
        });
    } const tree = buildTree(savedList); el.oncontextmenu = e => {
        if (e.target === el) {
            e.preventDefault();
            showContextMenu(e, 'root', null);
        }
    }; el.addEventListener('dragover', e => {
        if (e.target === el) {
            e.preventDefault();
            el.classList.add('drag-over');
        }
    }); el.addEventListener('dragleave', e => {
        if (e.target === el) el.classList.remove('drag-over');
    }); el.addEventListener('drop', e => {
        if (e.target === el) {
            e.preventDefault(); el.classList.remove('drag-over');
            const id = e.dataTransfer.getData('text/plain'); const item = savedList.find(x => x.id === id);
            if (item && item.folder !== 'Uncategorized') {
                item.folder = 'Uncategorized'; storeSaved();
                renderSaved();
            }
        }
    }); renderNode(tree, el, 0, '');
} loadSaved(); function doSave() {
    const entry = readEntry(Math.random().toString(36).substr(2, 9)); entry.name = entry.name.trim() || 'Untitled'; entry.folder = entry.folder.trim() || 'Uncategorized'; entry.url = entry.url.trim();
    const { url, method, folder } = entry; if (!url) return;
    const activeTab = tabs.find(t => t.id === activeTabId); let idx = -1; if (activeTab && activeTab.data.id) idx = savedList.findIndex(e => e.id === activeTab.data.id);
    if (idx === -1) idx = savedList.findIndex(e => e.method === method && e.url === url && e.folder === folder);
    if (idx >= 0) { entry.id = savedList[idx].id; savedList[idx] = entry; } else {
        savedList.push(entry);
    } if (activeTab) activeTab.data.id = entry.id; renderSaved(); storeSaved(); D.saveBtn.textContent = idx >= 0 ? 'Updated' : 'Saved';
    setTimeout(() => D.saveBtn.textContent = 'Save', 1800);
} let tabs = [], activeTabId = null;
function createTab(data = null) {
    const id = Math.random().toString(36).substr(2, 9); const tab = { id, name: data ? (data.name || 'New Request') : 'New Request', data: data ? JSON.parse(JSON.stringify(data)) : { id: null, name: '', folder: 'Uncategorized', method: 'GET', url: '', authType: 'none', authToken: '', authUser: '', authPass: '', apiKey: '', apiVal: '', apiLoc: 'header', bodyType: 'none', body: '', gqlQuery: '', gqlVars: '', tests: '', oauth: null, formGridData: [{ k: '', v: '' }], paramsGridData: [{ k: '', v: '' }], headersGridData: [{ k: '', v: '' }] }, respState: data && data.respState ? JSON.parse(JSON.stringify(data.respState)) : { text: '', isJson: false, badge: '', timing: '', color: '', size: 0, respHeaders: '' } };
    tabs.push(tab); switchTab(id); renderTabs();
} function switchTab(id) {
    if (activeTabId) saveCurrentTabState();
    activeTabId = id; const tab = tabs.find(t => t.id === id); if (tab) {
        loadTabState(tab.data);
        loadResponseState(tab.respState); highlightSidebarItem(tab.data.id);
    } renderTabs(); updateSendBtn();
} function closeTab(id, ev) {
    if (ev) ev.stopPropagation(); const idx = tabs.findIndex(t => t.id === id);
    if (idx === -1) return; if (tabs[idx].ctrl) tabs[idx].ctrl.abort(); tabs.splice(idx, 1); if (activeTabId === id) {
        if (tabs.length) switchTab(tabs[tabs.length - 1].id);
        else { activeTabId = null; createTab(); }
    } renderTabs();
} function readEntry(id) {
    return JSON.parse(JSON.stringify({ id, name: D.reqName.value, folder: D.reqFolder.value, method: D.method.value, url: D.url.value, authType: D.authType.value, authToken: D.authToken.value, authUser: D.authUser.value, authPass: D.authPass.value, apiKey: D.apiKey.value, apiVal: D.apiVal.value, apiLoc: D.apiLoc.value, bodyType, body: D.body.value, gqlQuery: D.gqlQuery.value, gqlVars: D.gqlVars.value, tests: D.tests.value, oauth: readOauth(), opts: { timeout: Number($('optTimeout').value) || 60, follow: $('optFollow').checked, verify: $('optVerify').checked }, binFile, formGridData, multipartGridData, paramsGridData, headersGridData }));
} function saveCurrentTabState() {
    const tab = tabs.find(t => t.id === activeTabId);
    if (!tab) return; tab.data = readEntry(tab.data.id);
    tab.name = tab.data.name || 'Untitled';
} function setBodyUI(type) {
    bodyType = type; D.formGrid.style.display = 'none';
    D.body.style.display = 'none'; D.graphqlPane.style.display = 'none'; $('multipartGrid').style.display = type === 'multipart' ? '' : 'none'; $('binaryPane').style.display = type === 'binary' ? '' : 'none'; if (type === 'form') {
        D.formGrid.style.display = '';
    } else if (type === 'graphql') { D.graphqlPane.style.display = ''; } else if (!/^(none|multipart|binary)$/.test(type)) {
        D.body.style.display = '';
        D.body.placeholder = BODY_PLACEHOLDERS[type] || '';
    }
} function loadTabState(d) {
    D.reqName.value = d.name || '';
    D.reqFolder.value = d.folder || 'Uncategorized'; setMethod(d.method || 'GET'); D.url.value = d.url || '';
    D.authType.value = d.authType || 'none'; D.authToken.value = d.authToken || ''; D.authUser.value = d.authUser || '';
    D.authPass.value = d.authPass || ''; D.apiKey.value = d.apiKey || ''; D.apiVal.value = d.apiVal || '';
    D.apiLoc.value = (d.apiLoc || 'header').toLowerCase(); writeOauth(d.oauth); D.authType.dispatchEvent(new Event('change'));
    D.tests.value = d.tests || ''; D.body.value = d.body || ''; D.gqlQuery.value = d.gqlQuery || ''; D.gqlVars.value = d.gqlVars || '';
    $$('.bt').forEach(b => b.classList.toggle('active', b.dataset.type === (d.bodyType || 'none')));
    const o = reqOpts(d); $('optTimeout').value = o.timeout; $('optFollow').checked = o.follow; $('optVerify').checked = o.verify;
    binFile = d.binFile || null; showBinFile(); multipartGridData = d.multipartGridData ? JSON.parse(JSON.stringify(d.multipartGridData)) : [{ k: '', v: '' }];
    setBodyUI(d.bodyType || 'none'); formGridData = d.formGridData ? JSON.parse(JSON.stringify(d.formGridData)) : [{ k: '', v: '' }];
    paramsGridData = d.paramsGridData ? JSON.parse(JSON.stringify(d.paramsGridData)) : [{ k: '', v: '' }];
    headersGridData = d.headersGridData ? JSON.parse(JSON.stringify(d.headersGridData)) : [{ k: '', v: '' }];
    initGrids(); updatePathIndicator(d.folder); colorMethodSelect();
} function showBinFile() {
    $('binName').textContent = !binFile ? 'No file chosen' : binFile.file + (files.has(binFile.fid) ? '' : ' (choose it again to send)');
} $('binPick').onclick = () => pickFile(ref => { binFile = ref; showBinFile(); });
function setMethod(m) {
    if (![...D.method.options].some(o => o.value === m)) D.method.insertBefore(new Option(m, m), D.method.lastElementChild);
    D.method.value = m; lastMethod = m;
} let lastMethod = 'GET'; function renderTabs() {
    D.tabBar.innerHTML = '';
    tabs.forEach(t => {
        const tel = document.createElement('div'); tel.className = 'tab' + (t.id === activeTabId ? ' active' : '');
        tel.onclick = () => switchTab(t.id); tel.addEventListener('auxclick', e => {
            if (e.button === 1) {
                e.preventDefault();
                closeTab(t.id, e);
            }
        }); tel.innerHTML = `<span class="s-method ${esc(t.data && t.data.method).toLowerCase()}">${esc(t.data && t.data.method)}</span><span class="tab-name">${esc(t.name)}</span><span class="tab-close" onclick="closeTab('${t.id}', event)">×</span>`;
        D.tabBar.appendChild(tel);
    }); const add = document.createElement('div'); add.className = 'tab-add';
    add.textContent = '+'; add.onclick = () => createTab(); D.tabBar.appendChild(add);
} function highlightSidebarItem(reqId) {
    $$('.s-item').forEach(el => {
        el.classList.toggle('active', el.dataset.reqId === reqId);
    });
} function updatePathIndicator(path) {
    if (!D.pathIndicator) return; const parts = (path || 'Uncategorized').split('/');
    D.pathIndicator.innerHTML = '<div class="path-crumb">' + parts.map(p => `<span>${esc(p)}</span>`).join(' <span>&rsaquo;</span> ') + '</div>';
} function resolveEnvVars(str) { return resolveVars(str, currentEnv && currentEnv.vars); } function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'; return (bytes / 1048576).toFixed(2) + ' MB';
} const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function proxyFetch(method, url, ct, headers, body, opts, signal) {
    const o = opts || reqOpts({});
    const ph = { 'X-Proxy-URL': b64(url), 'X-Proxy-Method': method, 'X-Proxy-CT': b64(ct), 'X-Proxy-Opts': `timeout=${o.timeout * 1000};follow=${+o.follow};verify=${+o.verify}` };
    if (headers.length) ph['X-Proxy-Headers'] = b64(headers.join('\n'));
    return fetch('/proxy', { method: 'POST', headers: ph, body, signal });
} const OA = { grant: 'oaGrant', authUrl: 'oaAuthUrl', tokenUrl: 'oaTokenUrl', clientId: 'oaClientId', clientSecret: 'oaClientSecret', scope: 'oaScope', user: 'oaUser', pass: 'oaPass', accessToken: 'oaToken', refreshToken: 'oaRefresh', expiresAt: 'oaExpires' };
function readOauth() {
    const o = {}; for (const k in OA) o[k] = $(OA[k]).value.trim(); return o;
} function writeOauth(o) {
    o = o || {}; for (const k in OA) $(OA[k]).value = o[k] || (k === 'grant' ? 'client_credentials' : ''); oauthGrantUI();
} function oauthGrantUI() {
    const g = $('oaGrant').value; $('oaAuthUrl').style.display = g === 'authorization_code' ? '' : 'none';
    $('oaPwRow').style.display = g === 'password' ? '' : 'none';
    $('oaStatus').textContent = g === 'authorization_code' ? 'Redirect URI: ' + location.origin + '/oauth/callback' : '';
} const oauthClear = () => { $('oaRefresh').value = ''; $('oaExpires').value = ''; };
$('oaGrant').addEventListener('change', () => { $('oaToken').value = ''; oauthClear(); oauthGrantUI(); });
$('oaToken').addEventListener('input', e => { if (!e.target.value) oauthClear(); });
async function oauthToken(o, params) {
    const r = s => resolveEnvVars(s || ''); if (!o.tokenUrl) throw new Error('OAuth: Token URL is empty');
    const p = new URLSearchParams(params); if (o.scope && params.grant_type !== 'refresh_token' && params.grant_type !== 'authorization_code') p.set('scope', r(o.scope));
    const hdrs = ['Accept: application/json'];
    if (o.clientSecret) hdrs.push('Authorization: Basic ' + b64(encodeURIComponent(r(o.clientId)) + ':' + encodeURIComponent(r(o.clientSecret))));
    else p.set('client_id', r(o.clientId));
    const res = await proxyFetch('POST', r(o.tokenUrl), 'application/x-www-form-urlencoded', hdrs, p.toString());
    const text = await res.text(); let j; try { j = JSON.parse(text); } catch (e) { j = Object.fromEntries(new URLSearchParams(text)); }
    if (!j || !j.access_token) throw new Error('OAuth: ' + ((j && (j.error_description || j.error)) || 'token endpoint returned ' + (res.headers.get('X-Proxy-Status') || 'no response')));
    return { ...o, accessToken: j.access_token, refreshToken: j.refresh_token || o.refreshToken, expiresAt: j.expires_in ? String(Date.now() + j.expires_in * 1000) : '' };
} async function oauthAuthCode(o) {
    const r = s => resolveEnvVars(s || ''); if (!o.authUrl) throw new Error('OAuth: Auth URL is empty');
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(32))), state = b64url(crypto.getRandomValues(new Uint8Array(16)));
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    const redirect = location.origin + '/oauth/callback'; const u = new URL(r(o.authUrl));
    if (!/^https?:$/.test(u.protocol)) throw new Error('OAuth: Auth URL must be http or https');
    Object.entries({ response_type: 'code', client_id: r(o.clientId), redirect_uri: redirect, state, code_challenge: challenge, code_challenge_method: 'S256' }).forEach(([k, v]) => u.searchParams.set(k, v));
    if (o.scope) u.searchParams.set('scope', r(o.scope));
    const win = window.open(u.toString(), 'ph-oauth', 'width=520,height=680'); if (!win) throw new Error('OAuth: popup blocked');
    const msg = await new Promise((resolve, reject) => {
        let done = false; const onMsg = e => {
            if (e.origin !== location.origin || !e.data || !e.data.oauth) return; done = true; finish(); resolve(e.data);
        }; const finish = () => { clearInterval(timer); window.removeEventListener('message', onMsg); };
        // The callback posts then closes itself, so give a queued message a moment before treating "closed" as cancel.
        const timer = setInterval(() => {
            if (win.closed) { clearInterval(timer); setTimeout(() => { if (!done) { finish(); reject(new Error('OAuth: sign-in window closed')); } }, 500); }
        }, 500); window.addEventListener('message', onMsg);
    });
    if (msg.error) throw new Error('OAuth: ' + msg.error); if (msg.state !== state) throw new Error('OAuth: state mismatch');
    return oauthToken(o, { grant_type: 'authorization_code', code: msg.code, redirect_uri: redirect, code_verifier: verifier });
} async function oauthEnsure(o, force) {
    const fresh = o.accessToken && !(o.expiresAt && Date.now() > Number(o.expiresAt) - 30000);
    if (fresh && !force) return o;
    if (o.refreshToken && !force) {
        try { return await oauthToken(o, { grant_type: 'refresh_token', refresh_token: o.refreshToken }); } catch (e) { }
    } if (o.grant === 'authorization_code') {
        if (!force) throw new Error('OAuth: no valid token, click Get Token to sign in'); return oauthAuthCode(o);
    } return oauthToken(o, o.grant === 'password' ? { grant_type: 'password', username: resolveEnvVars(o.user), password: resolveEnvVars(o.pass) } : { grant_type: 'client_credentials' });
} function oauthStored(o) {
    writeOauth(o); saveCurrentTabState(); const ex = Number(o.expiresAt);
    $('oaStatus').textContent = 'Token acquired' + (ex ? ', expires ' + new Date(ex).toLocaleTimeString() : '') + (o.refreshToken ? ', refresh token stored' : '');
} $('oaGetBtn').onclick = async () => {
    $('oaStatus').textContent = 'Requesting token...';
    try { oauthStored(await oauthEnsure(readOauth(), true)); } catch (e) { $('oaStatus').textContent = e.message; }
};
// Files chosen for upload live only in memory: rows and entries keep a name and an id into this map.
const files = new Map();
function pickFile(done) {
    const i = document.createElement('input'); i.type = 'file';
    i.onchange = () => {
        const f = i.files[0]; if (!f) return;
        const fid = Math.random().toString(36).slice(2, 11); files.set(fid, f); done({ file: f.name, fid });
    }; i.click();
}
// Sends any entry, open in a tab or not, and returns a response state for loadResponseState().
async function sendEntry(entry, { vars, signal, onOauth } = {}) {
    if (entry.authType === 'oauth2') {
        const before = entry.oauth || {}, o = await oauthEnsure(before, false);
        if (o.accessToken !== before.accessToken && onOauth) onOauth(o);
        entry = { ...entry, oauth: o }; if (signal) signal.throwIfAborted();
    }
    const req = await buildRequest(entry, vars, savedList, files), t0 = Date.now(); let r, status, respHeaders, phases = null, truncated = false;
    if (D.corsToggle.checked) {
        r = await proxyFetch(req.method, req.url, req.ct, req.headers, req.body, req.opts, signal);
        if (r.status !== 200) throw new Error('Porphyrion server: ' + r.status + ' ' + (await r.text()));
        status = parseInt(r.headers.get('X-Proxy-Status') || '0', 10); truncated = r.headers.get('X-Resp-Truncated') === '1';
        try { respHeaders = atob(r.headers.get('X-Resp-Headers') || ''); } catch (e) { respHeaders = ''; }
        phases = Object.fromEntries((r.headers.get('X-Resp-Timing') || '').split(';').filter(Boolean).map(p => { const [k, v] = p.split('='); return [k, Number(v)]; }));
    } else {
        const headers = req.headers.map(h => { const i = h.indexOf(':'); return [h.slice(0, i).trim(), h.slice(i + 1).trim()]; });
        if (req.ct) headers.push(['Content-Type', req.ct]);
        const limit = AbortSignal.timeout(req.opts.timeout * 1000);
        r = await fetch(req.url, { method: req.method, headers, redirect: req.opts.follow ? 'follow' : 'manual', signal: signal ? AbortSignal.any([signal, limit]) : limit, body: /^(GET|HEAD)$/.test(req.method) ? undefined : req.body || undefined });
        status = r.status; respHeaders = [...r.headers].map(([k, v]) => k + ': ' + v).join('\r\n');
    }
    const bytes = await r.arrayBuffer(), ms = Date.now() - t0;
    const ctype = assertHeader(respHeaders, 'content-type') || '', mime = ctype.split(';')[0].trim().toLowerCase();
    let dec; try { dec = new TextDecoder((ctype.match(/charset="?([^";\s]+)/i) || [])[1] || 'utf-8'); } catch (e) { dec = new TextDecoder(); }
    const binary = !/^text\/|json|xml|javascript/.test(mime) && new Uint8Array(bytes, 0, Math.min(4096, bytes.byteLength)).includes(0);
    const text = binary ? '' : dec.decode(bytes), t = text.trimStart();
    return { status, badge: status || 'Error', text, isJson: t[0] === '{' || t[0] === '[', binary, mime, blob: new Blob([bytes], { type: mime }), url: req.url, timing: ms + 'ms', ms, size: bytes.byteLength, truncated, respHeaders, phases };
}
function updateSendBtn() {
    const tab = tabs.find(t => t.id === activeTabId), busy = !!(tab && tab.ctrl);
    D.sendBtn.textContent = busy ? 'Cancel' : 'Send'; D.sendBtn.classList.toggle('busy', busy);
}
async function doSend() {
    const tab = tabs.find(t => t.id === activeTabId); if (!tab || tab.ctrl) return;
    saveCurrentTabState(); if (!tab.data.url.trim()) return;
    const entry = JSON.parse(JSON.stringify(tab.data)), vars = currentEnv ? JSON.parse(JSON.stringify(currentEnv.vars)) : [];
    tab.ctrl = new AbortController(); updateSendBtn(); const t0 = Date.now(); let s, ok = false;
    try {
        s = await sendEntry(entry, { vars, signal: tab.ctrl.signal, onOauth: o => { if (tab.id === activeTabId) oauthStored(o); else tab.data.oauth = o; } });
        s.tests = runAsserts(resolveVars(entry.tests, vars), { status: s.status, ms: s.ms, size: s.size, headers: s.respHeaders, body: s.text }); ok = true;
    } catch (e) {
        const cancelled = tab.ctrl.signal.aborted;
        const text = cancelled ? 'Request cancelled.' : e.name === 'TimeoutError' ? 'Timed out.' : (e instanceof TypeError ? 'Network Error: ' : '') + e.message;
        s = { text, isJson: false, badge: cancelled ? 'Cancelled' : 'Failed', timing: (Date.now() - t0) + 'ms', size: 0, respHeaders: '' };
    }
    // The user may have switched tabs meanwhile: the response belongs to the tab that sent it.
    tab.ctrl = null; tab.respState = s; updateSendBtn(); if (tab.id === activeTabId) loadResponseState(s);
    if (ok) addToHistory({ method: entry.method, url: entry.url.trim(), name: entry.url.trim(), data: { method: entry.method, url: entry.url.trim(), body: entry.body, bodyType: entry.bodyType, formGridData: entry.formGridData, authType: entry.authType, authToken: entry.authToken } });
}
let respView = 'pretty', shownResp = null, blobUrl = '';
function loadResponseState(s) {
    shownResp = s && s.badge ? s : null; $('respTools').style.display = shownResp ? '' : 'none'; D.respSize.classList.toggle('cut', !!(s && s.truncated));
    if (!shownResp) {
        D.resp.innerHTML = 'Prepare to call your API...';
        D.resp.className = 'dim'; D.badge.textContent = ''; D.badge.className = '';
        D.timing.textContent = ''; D.respSize.textContent = ''; D.respHeadersTable.innerHTML = '';
        renderTests(null); renderTiming(null); return;
    } renderTests(s.tests); renderTiming(s.phases); D.badge.textContent = s.badge; const _code = parseInt(s.badge, 10); D.badge.className = !_code ? 'err' : (_code >= 500 ? 'err' : (_code >= 400 ? 'warn' : 'ok'));
    D.timing.textContent = s.timing; D.respSize.textContent = formatSize(s.size || 0) + (s.truncated ? ' (cut off at the 32 MB limit)' : '');
    renderRespHeaders(s.respHeaders || ''); renderResponse();
}
const canPreview = s => /^image\//.test(s.mime || '') || s.mime === 'text/html';
function renderResponse() {
    const s = shownResp; if (!s) return; if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = ''; }
    D.resp.innerHTML = ''; D.resp.className = '';
    // Images open in preview unless they are text (SVG); preview is only offered when it can show something.
    const view = canPreview(s) ? (s.binary ? 'preview' : respView) : (respView === 'preview' ? 'pretty' : respView);
    $$('#respViews .bt').forEach(b => { b.classList.toggle('active', b.dataset.view === view); b.style.display = b.dataset.view === 'preview' ? (canPreview(s) ? '' : 'none') : (s.binary ? 'none' : ''); });
    if (view === 'preview' && s.mime === 'text/html') {
        const f = document.createElement('iframe'); f.className = 'resp-frame'; f.title = 'HTML preview'; f.setAttribute('sandbox', ''); f.srcdoc = s.text; D.resp.appendChild(f);
    } else if (view === 'preview') {
        const i = document.createElement('img'); i.className = 'resp-img'; i.alt = 'Response image'; i.src = blobUrl = URL.createObjectURL(s.blob); D.resp.appendChild(i);
    } else if (s.binary) D.resp.textContent = 'Binary response (' + (s.mime || 'unknown type') + '). Use Save to download it.';
    else if (view === 'pretty' && s.isJson) {
        try { renderJsonNode(JSON.parse(s.text), D.resp, true); } catch (e) { D.resp.textContent = s.text; }
    } else D.resp.textContent = s.text;
    findInResp(0);
}
$('respViews').addEventListener('click', e => { const b = e.target.closest('.bt'); if (b) { respView = b.dataset.view; renderResponse(); } });
// Search highlights with the CSS Custom Highlight API, so the rendered response is never modified.
let findHits = [], findAt = 0;
function findInResp(step) {
    const q = $('respFind').value.toLowerCase(), H = window.CSS && CSS.highlights; if (!H) return;
    H.delete('ph-find'); H.delete('ph-find-cur');
    if (!step) {
        findHits = []; findAt = 0; const w = document.createTreeWalker(D.resp, NodeFilter.SHOW_TEXT);
        while (q && findHits.length < 5000 && w.nextNode()) {
            const t = w.currentNode.data.toLowerCase(); if (t.length !== w.currentNode.data.length) continue;
            for (let i = t.indexOf(q); i >= 0 && findHits.length < 5000; i = t.indexOf(q, i + q.length)) {
                const r = document.createRange(); r.setStart(w.currentNode, i); r.setEnd(w.currentNode, i + q.length); findHits.push(r);
            }
        }
    } else if (findHits.length) findAt = (findAt + step + findHits.length) % findHits.length;
    $('respFindCount').textContent = q ? (findHits.length ? (findAt + 1) + '/' + findHits.length + (findHits.length === 5000 ? '+' : '') : 'none') : '';
    if (!findHits.length) return; const cur = findHits[findAt]; H.set('ph-find', new Highlight(...findHits)); const hc = new Highlight(cur); hc.priority = 1; H.set('ph-find-cur', hc);
    for (let n = cur.startContainer.parentElement; n && n !== D.resp; n = n.parentElement) n.classList.remove('collapsed');
    // The element that scrolls depends on the layout, so centre the match in every scrollable ancestor.
    for (let n = D.resp; n && n !== document.body; n = n.parentElement) if (n.scrollHeight > n.clientHeight) n.scrollTop += cur.getBoundingClientRect().top - n.getBoundingClientRect().top - n.clientHeight / 2;
}
$('respFind').addEventListener('input', () => findInResp(0));
$('respFind').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); findInResp(e.shiftKey ? -1 : 1); } });
$('respSaveBtn').onclick = () => {
    const s = shownResp; if (!s) return; const cd = (assertHeader(s.respHeaders, 'content-disposition') || '').match(/filename="?([^";]+)/i);
    let name = cd ? cd[1] : (s.url || '').split('?')[0].replace(/\/+$/, '').split('/').pop() || 'response';
    if (!/\.\w{1,5}$/.test(name) || !cd && /^https?:\/\/[^/]+$/.test((s.url || '').split('?')[0])) name += '.' + (s.isJson ? 'json' : ({ 'image/jpeg': 'jpg', 'image/svg+xml': 'svg', 'text/plain': 'txt' })[s.mime] || ((s.mime || '').split('/')[1] || (s.binary ? 'bin' : 'txt')).replace(/\W.*/, ''));
    const u = URL.createObjectURL(s.blob || new Blob([s.text])), a = document.createElement('a'); a.href = u; a.download = name.replace(/[\\/:*?"<>|]/g, '_'); a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
};
function renderTiming(p) {
    const box = $('respTimingPane'); box.innerHTML = ''; if (!p || !p.total) { box.innerHTML = '<span class="empty">No timing. It is measured for requests sent through the proxy.</span>'; return; }
    // The server reports when each phase ended; show how long each one took.
    const ready = Math.max(p.dns, p.connect, p.tls), rows = [['DNS lookup', p.dns], ['Connect', Math.max(0, p.connect - p.dns)], ['TLS handshake', p.tls ? p.tls - p.connect : 0], ['Waiting (first byte)', p.ttfb ? Math.max(0, p.ttfb - ready) : p.total - ready], ['Download', p.ttfb ? p.total - p.ttfb : 0], ['Total', p.total]];
    rows.forEach(([n, us]) => {
        const row = document.createElement('div'); row.className = 'tm-row'; row.innerHTML = '<span></span><span class="tm-bar"><i></i></span><b></b>';
        row.children[0].textContent = n; row.querySelector('i').style.width = Math.max(0, us / p.total * 100) + '%'; row.children[2].textContent = (us / 1000).toFixed(1) + ' ms'; box.appendChild(row);
    });
    if (p.redirects) { const d = document.createElement('div'); d.className = 'lbl-sm mt-sm'; d.textContent = 'Includes ' + p.redirects + ' redirect(s).'; box.appendChild(d); }
}
function renderTests(list) {
    D.respTestsPane.innerHTML = ''; D.testsBadge.textContent = ''; D.testsBadge.className = '';
    if (!list || !list.length) { D.respTestsPane.innerHTML = '<span class="empty">No tests. Add assertions in the Tests tab.</span>'; return; }
    const ok = list.filter(t => t.pass).length; D.testsBadge.textContent = ok + '/' + list.length; D.testsBadge.className = ok === list.length ? 'ok' : 'bad';
    list.forEach(t => {
        const row = document.createElement('div'); row.className = 't-row ' + (t.pass ? 't-pass' : 't-fail');
        row.innerHTML = '<span class="t-ico"></span><span></span><span class="t-msg"></span>';
        row.children[0].textContent = t.pass ? '✓' : '✗'; row.children[1].textContent = t.line; row.children[2].textContent = t.msg;
        D.respTestsPane.appendChild(row);
    });
} function renderRespHeaders(hdrs) {
    D.respHeadersTable.innerHTML = '';
    if (!hdrs) return; hdrs.split('\r\n').forEach(line => {
        if (!line.trim()) return; const colon = line.indexOf(':');
        if (colon === -1) {
            const tr = document.createElement('tr'); tr.innerHTML = `<td colspan="2" style="font-weight:700;color:var(--yel)">${esc(line)}</td>`;
            D.respHeadersTable.appendChild(tr);
        } else {
            const tr = document.createElement('tr'); tr.innerHTML = `<td>${esc(line.substring(0, colon).trim())}</td><td>${esc(line.substring(colon + 1).trim())}</td>`;
            D.respHeadersTable.appendChild(tr);
        }
    });
} function renderJsonNode(node, container, isRoot = false) {
    if (node === null) {
        const s = document.createElement('span');
        s.className = 'hl-null'; s.textContent = 'null'; container.appendChild(s);
    } else if (typeof node === 'boolean') {
        const s = document.createElement('span');
        s.className = 'hl-bool'; s.textContent = node.toString(); container.appendChild(s);
    } else if (typeof node === 'number') {
        const s = document.createElement('span');
        s.className = 'hl-num'; s.textContent = node.toString(); container.appendChild(s);
    } else if (typeof node === 'string') {
        const s = document.createElement('span');
        s.className = 'hl-string'; s.textContent = '"' + node + '"'; container.appendChild(s);
    } else if (Array.isArray(node)) {
        if (!node.length) {
            container.appendChild(document.createTextNode('[]'));
            return;
        } const toggle = document.createElement('span'); toggle.className = 'json-toggle';
        toggle.onclick = e => e.target.parentElement.classList.toggle('collapsed'); container.appendChild(toggle);
        container.appendChild(document.createTextNode('[')); const block = document.createElement('div');
        block.className = 'json-node'; node.forEach((child, i) => {
            const row = document.createElement('div');
            renderJsonNode(child, row); if (i < node.length - 1) row.appendChild(document.createTextNode(','));
            block.appendChild(row);
        }); container.appendChild(block); container.appendChild(document.createTextNode(']'));
    } else if (typeof node === 'object') {
        const keys = Object.keys(node); if (!keys.length) {
            container.appendChild(document.createTextNode('{}'));
            return;
        } if (!isRoot) {
            const toggle = document.createElement('span'); toggle.className = 'json-toggle';
            toggle.onclick = e => e.target.parentElement.classList.toggle('collapsed'); container.appendChild(toggle);
        } container.appendChild(document.createTextNode('{')); const block = document.createElement('div');
        block.className = 'json-node'; keys.forEach((k, i) => {
            const row = document.createElement('div');
            const kspan = document.createElement('span'); kspan.className = 'hl-key'; kspan.textContent = '"' + k + '"';
            row.appendChild(kspan); row.appendChild(document.createTextNode(': ')); renderJsonNode(node[k], row);
            if (i < keys.length - 1) row.appendChild(document.createTextNode(',')); block.appendChild(row);
        }); container.appendChild(block); container.appendChild(document.createTextNode('}'));
    }
} function curlTokens(s) {
    s = s.replace(/\\\r?\n/g, ' '); const out = []; let i = 0; while (i < s.length) {
        while (i < s.length && /\s/.test(s[i])) i++;
        if (i >= s.length) break; let buf = '', c = s[i]; if (c === "'" || c === '"') {
            i++; while (i < s.length && s[i] !== c) {
                if (s[i] === '\\' && c === '"' && i + 1 < s.length) {
                    buf += s[i + 1];
                    i += 2;
                } else buf += s[i++];
            } i++;
        } else {
            while (i < s.length && !/\s/.test(s[i])) {
                if (s[i] === "'" || s[i] === '"') {
                    const q = s[i++];
                    while (i < s.length && s[i] !== q) {
                        if (s[i] === '\\' && q === '"' && i + 1 < s.length) {
                            buf += s[i + 1]; i += 2;
                        } else buf += s[i++];
                    } i++;
                } else buf += s[i++];
            }
        } out.push(buf);
    } return out;
} function parseCurl(text) {
    const t = curlTokens(String(text).trim());
    let i = (t[0] && t[0].toLowerCase() === 'curl') ? 1 : 0; const r = { method: '', url: '', headers: [], body: '', user: null, get: false, form: [], bin: null, opts: {} };
    const skip = { '-o': 1, '--output': 1, '-m': 1, '--max-time': 1, '--connect-timeout': 1 }; for (;
        i < t.length; i++) {
            const a = t[i]; if (a === '-X' || a === '--request') r.method = (t[++i] || '').toUpperCase();
            else if (a === '-H' || a === '--header') r.headers.push(t[++i] || ''); else if (a === '-d' || a === '--data' || a === '--data-raw' || a === '--data-ascii' || (a === '--data-binary' && (t[i + 1] || '')[0] !== '@') || a === '--data-urlencode') r.body += (r.body ? '&' : '') + (t[++i] || '');
            else if (a === '-u' || a === '--user') r.user = t[++i] || ''; else if (a === '-b' || a === '--cookie') r.headers.push('Cookie: ' + (t[++i] || ''));
            else if (a === '-A' || a === '--user-agent') r.headers.push('User-Agent: ' + (t[++i] || ''));
            else if (a === '-e' || a === '--referer') r.headers.push('Referer: ' + (t[++i] || '')); else if (a === '--url') r.url = t[++i] || '';
            else if (a === '-G' || a === '--get') r.get = true; else if (a === '-I' || a === '--head') r.method = r.method || 'HEAD'; else if (a === '-k' || a === '--insecure') r.opts.verify = false;
            else if (a === '-F' || a === '--form' || a === '--form-string') {
                const p = t[++i] || '', eq = p.indexOf('='), k = p.slice(0, eq), v = p.slice(eq + 1);
                if (eq > 0) r.form.push(a !== '--form-string' && v[0] === '@' ? { k, v: '', file: v.slice(1).split(';')[0].split(/[\\/]/).pop() } : { k, v });
            } else if (a === '--data-binary') r.bin = { file: (t[++i] || '').slice(1).split(/[\\/]/).pop() }; else if (skip[a]) i++; else if (a[0] === '-') { }
            else if (!r.url) r.url = a;
    } if (!r.method) r.method = ((r.body || r.form.length || r.bin) && !r.get) ? 'POST' : 'GET'; if (r.get && r.body) {
        r.url += (r.url.includes('?') ? '&' : '?') + r.body;
        r.body = '';
    } let ct = '', authType = 'none', authToken = '', authUser = '', authPass = ''; const headersGridData = [];
    r.headers.forEach(h => {
        const ci = h.indexOf(':'); if (ci < 0) return; const k = h.slice(0, ci).trim(), v = h.slice(ci + 1).trim(), kl = k.toLowerCase();
        if (kl === 'content-type') { ct = v; return; } if (kl === 'authorization') {
            if (/^bearer\s+/i.test(v)) {
                authType = 'bearer';
                authToken = v.replace(/^bearer\s+/i, ''); return;
            } if (/^basic\s+/i.test(v)) {
                try {
                    const d = atob(v.replace(/^basic\s+/i, ''));
                    const ui = d.indexOf(':'); authType = 'basic'; authUser = ui >= 0 ? d.slice(0, ui) : d; authPass = ui >= 0 ? d.slice(ui + 1) : '';
                    return;
                } catch (e) { }
            }
        } headersGridData.push({ k, v });
    }); if (r.user) {
        authType = 'basic'; const ui = r.user.indexOf(':');
        authUser = ui >= 0 ? r.user.slice(0, ui) : r.user; authPass = ui >= 0 ? r.user.slice(ui + 1) : '';
    } let bodyType = 'none', body = '', formGridData = [{ k: '', v: '' }];
    if (r.body) {
        const low = ct.toLowerCase(); if (low.includes('application/json')) {
            bodyType = 'json';
            body = r.body;
        } else if (low.includes('xml')) { bodyType = 'xml'; body = r.body; } else if (low.includes('x-www-form-urlencoded') || (!ct && /^[^=&\s]+=[^&]*(&[^=&\s]+=[^&]*)*$/.test(r.body))) {
            bodyType = 'form';
            formGridData = r.body.split('&').map(p => {
                const eq = p.indexOf('='); const dk = x => {
                    try {
                        return decodeURIComponent(x.replace(/\+/g, ' '));
                    } catch (e) { return x; }
                }; return eq < 0 ? { k: dk(p), v: '' } : { k: dk(p.slice(0, eq)), v: dk(p.slice(eq + 1)) };
            }); if (!formGridData.length) formGridData = [{ k: '', v: '' }];
        } else {
            const tr = r.body.trim();
            bodyType = ct ? 'text' : (tr.startsWith('{') || tr.startsWith('[') ? 'json' : 'text'); body = r.body;
        }
    } if (r.form.length) { bodyType = 'multipart'; ct = ''; } else if (r.bin) { bodyType = 'binary'; if (ct) headersGridData.push({ k: 'Content-Type', v: ct }); }
    if (ct && bodyType === 'none') headersGridData.push({ k: 'Content-Type', v: ct }); if (!headersGridData.length) headersGridData.push({ k: '', v: '' });
    let name = 'Imported'; try {
        const u = new URL(r.url.replace(/\{\{[^}]*\}\}/g, 'x')); name = (u.pathname.split('/').filter(Boolean).pop()) || u.hostname;
    } catch (e) {
        const seg = r.url.split(/[\/?]/).filter(Boolean); name = seg.length ? seg[seg.length - 1] : 'Imported';
    } return { name, folder: 'Uncategorized', method: r.method || 'GET', url: r.url, authType, authToken, authUser, authPass, apiKey: '', apiVal: '', apiLoc: 'header', bodyType, body, gqlQuery: '', gqlVars: '', formGridData, multipartGridData: r.form.length ? r.form : [{ k: '', v: '' }], binFile: r.bin, opts: r.opts, paramsGridData: [{ k: '', v: '' }], headersGridData };
} function importCurl(text) {
    if (!text || !/curl\b/i.test(text)) return false; try {
        createTab(parseCurl(text));
        return true;
    } catch (e) { console.error('cURL import failed', e); return false; }
} function generateCurl() {
    saveCurrentTabState(); const tab = tabs.find(t => t.id === activeTabId);
    return tab && tab.data.url.trim() ? toCurl(tab.data, currentEnv && currentEnv.vars, savedList) : '';
} const ctxMenu = D.ctxMenu; let ctxTarget = null, ctxType = null;
function showContextMenu(e, type, targetId) {
    e.stopPropagation(); ctxType = type; ctxTarget = targetId;
    ctxMenu.innerHTML = ''; if (type === 'folder') ctxMenu.innerHTML = `<div class="ctx-item" onclick="ctxDo('newReq')">New Request</div><div class="ctx-item" onclick="ctxDo('newFolder')">New Folder</div><div class="ctx-sep"></div><div class="ctx-item" onclick="ctxDo('renameFolder')">Rename Path</div><div class="ctx-item danger" onclick="ctxDo('deleteFolder')">Delete Folder</div>`;
    else if (type === 'request') ctxMenu.innerHTML = `<div class="ctx-item" onclick="ctxDo('dupReq')">Duplicate</div><div class="ctx-sep"></div><div class="ctx-item danger" onclick="ctxDo('delReq')">Delete</div>`;
    else if (type === 'root') ctxMenu.innerHTML = `<div class="ctx-item" onclick="ctxDo('newReqRoot')">New Request</div><div class="ctx-item" onclick="ctxDo('newFolderRoot')">New Folder</div>`;
    ctxMenu.style.display = 'flex'; let x = e.clientX, y = e.clientY; if (x + ctxMenu.offsetWidth > window.innerWidth) x = window.innerWidth - ctxMenu.offsetWidth - 5;
    if (y + ctxMenu.offsetHeight > window.innerHeight) y = window.innerHeight - ctxMenu.offsetHeight - 5;
    ctxMenu.style.left = x + 'px'; ctxMenu.style.top = y + 'px';
} document.addEventListener('click', () => {
    ctxMenu.style.display = 'none';
}); ctxMenu.addEventListener('click', e => e.stopPropagation()); function showModal(title, type, defValue = '') {
    return new Promise(resolve => {
        const overlay = D.modalOverlay;
        D.modalTitle.textContent = title; if (type === 'prompt') {
            D.modalInput.style.display = 'block';
            D.modalInput.value = defValue; D.modalOk.className = 'modal-btn primary'; setTimeout(() => D.modalInput.focus(), 50);
        } else { D.modalInput.style.display = 'none'; D.modalOk.className = 'modal-btn danger'; }
        const done = val => {
            overlay.classList.remove('active'); D.modalOk.onclick = null; D.modalCancel.onclick = null;
            D.modalInput.onkeydown = null; resolve(val);
        }; D.modalOk.onclick = () => done(type === 'prompt' ? D.modalInput.value : true);
        D.modalCancel.onclick = () => done(null); D.modalInput.onkeydown = e => {
            if (e.key === 'Enter') D.modalOk.click();
            if (e.key === 'Escape') D.modalCancel.click();
        }; overlay.classList.add('active');
    });
}
async function ctxDo(action) {
    ctxMenu.style.display = 'none'; if (action === 'newReq' || action === 'newReqRoot') {
        createTab({ folder: action === 'newReq' ? ctxTarget : 'Uncategorized' });
    } else if (action === 'newFolder' || action === 'newFolderRoot') {
        const n = await showModal('Folder Name:', 'prompt', 'New Folder');
        if (n) {
            const r = { id: Math.random().toString(36).substr(2, 9), name: 'New Request', folder: action === 'newFolder' ? ctxTarget + '/' + n : n, method: 'GET', url: '' };
            savedList.push(r); storeSaved(); renderSaved(); createTab(r);
        }
    } else if (action === 'renameFolder') {
        const n = await showModal('New Path:', 'prompt', ctxTarget);
        if (n && n !== ctxTarget) {
            savedList.forEach(item => {
                if (item.folder === ctxTarget || item.folder.startsWith(ctxTarget + '/')) item.folder = item.folder.replace(ctxTarget, n);
            }); storeSaved(); renderSaved();
        }
    } else if (action === 'deleteFolder') {
        if (await showModal('Delete this folder?', 'confirm')) {
            savedList = savedList.filter(item => !(item.folder === ctxTarget || item.folder.startsWith(ctxTarget + '/')));
            storeSaved(); renderSaved();
        }
    } else if (action === 'dupReq') {
        const it = savedList.find(x => x.id === ctxTarget);
        if (it) {
            const copy = JSON.parse(JSON.stringify(it)); copy.id = Math.random().toString(36).substr(2, 9);
            copy.name += ' (Copy)'; savedList.push(copy); storeSaved(); renderSaved(); createTab(copy);
        }
    } else if (action === 'delReq') {
        if (await showModal('Delete request?', 'confirm')) {
            savedList = savedList.filter(x => x.id !== ctxTarget);
            storeSaved(); renderSaved(); tabs = tabs.filter(t => t.data.id !== ctxTarget); if (!tabs.length) createTab();
            else renderTabs();
        }
    }
} let historyList = []; try {
    historyList = JSON.parse(localStorage.getItem('ph-history') || '[]');
} catch (e) { } function addToHistory(e) {
    historyList.unshift(e); if (historyList.length > 50) historyList.pop();
    localStorage.setItem('ph-history', JSON.stringify(historyList)); if (D.historyList.style.display !== 'none') renderHistory();
} function renderHistory() {
    D.historyList.innerHTML = ''; if (!historyList.length) {
        D.historyList.innerHTML = '<span class="empty">No history.</span>';
        return;
    } historyList.forEach(e => {
        const row = document.createElement('div'); row.className = 's-item';
        row.innerHTML = `<span class="s-method ${esc(e.method).toLowerCase()}">${esc(e.method)}</span><span class="s-name" title="${esc(e.url)}">${esc(e.url)}</span>`;
        row.onclick = () => createTab(e); D.historyList.appendChild(row);
    });
} function switchSidebar(showSaved) {
    D.tabCollections.classList.toggle('active', showSaved);
    D.tabHistory.classList.toggle('active', !showSaved); D.savedList.style.display = showSaved ? '' : 'none';
    D.historyList.style.display = showSaved ? 'none' : ''; if (!showSaved) renderHistory();
} D.tabCollections.onclick = () => switchSidebar(true);
D.tabCollections.addEventListener('contextmenu', e => {
    e.preventDefault(); e.stopPropagation();
    switchSidebar(true); showContextMenu(e, 'root', null);
}); D.tabHistory.onclick = () => switchSidebar(false);
let environments = []; let currentEnv = null; function loadEnvs() {
    try {
        environments = JSON.parse(localStorage.getItem('ph-envs') || '[]');
    } catch (e) { environments = []; } renderEnvSelect(); renderEnvEditor(); const lastEnv = localStorage.getItem('ph-active-env');
    if (lastEnv) {
        currentEnv = environments.find(e => e.name === lastEnv) || null; D.envSelect.value = lastEnv;
    }
} function saveEnvs() {
    localStorage.setItem('ph-envs', JSON.stringify(environments));
    renderEnvSelect();
} function renderEnvSelect() {
    const val = D.envSelect.value; D.envSelect.innerHTML = '<option value="">No Environment</option>';
    environments.forEach(env => {
        const o = document.createElement('option'); o.value = env.name;
        o.textContent = env.name; D.envSelect.appendChild(o);
    }); D.envSelect.value = val;
} function renderEnvEditor() {
    D.envEditor.innerHTML = '';
    environments.forEach((env, ei) => {
        const block = document.createElement('div'); block.style.cssText = 'margin-bottom:.5rem;';
        const header = document.createElement('div'); header.style.cssText = 'display:flex;align-items:center;gap:4px;margin-bottom:4px;';
        header.innerHTML = `<input class="kv-input" style="flex:1;font-weight:700;font-size:.72rem" value="${esc(env.name)}" data-ei="${ei}" data-field="name"><div class="kv-del" data-ei="${ei}" style="width:22px;height:22px;font-size:.65rem">&times;</div>`;
        block.appendChild(header); env.vars.forEach((v, vi) => {
            const row = document.createElement('div');
            row.className = 'env-row'; row.innerHTML = `<input placeholder="key" value="${esc(v.k)}" data-ei="${ei}" data-vi="${vi}" data-field="k"><input placeholder="value" value="${esc(v.v)}" data-ei="${ei}" data-vi="${vi}" data-field="v"><div class="kv-del" data-ei="${ei}" data-vi="${vi}" data-field="del-var">&times;</div>`;
            block.appendChild(row);
        }); const addVar = document.createElement('button'); addVar.className = 'kv-add';
        addVar.style.cssText = 'font-size:.6rem;padding:.2rem;'; addVar.textContent = '+ Var';
        addVar.dataset.ei = ei; addVar.onclick = () => {
            env.vars.push({ k: '', v: '' }); saveEnvs(); renderEnvEditor();
        }; block.appendChild(addVar); D.envEditor.appendChild(block);
    });
} D.envEditor.addEventListener('input', e => {
    const t = e.target;
    if (!t.dataset.ei) return; const ei = parseInt(t.dataset.ei); const env = environments[ei];
    if (!env) return; if (t.dataset.field === 'name') env.name = t.value; else if (t.dataset.vi !== undefined) {
        const vi = parseInt(t.dataset.vi);
        if (t.dataset.field === 'k') env.vars[vi].k = t.value; else if (t.dataset.field === 'v') env.vars[vi].v = t.value;
    } saveEnvs();
}); D.envEditor.addEventListener('click', e => {
    const del = e.target.closest('.kv-del');
    if (!del || !del.dataset.ei) return; const ei = parseInt(del.dataset.ei); if (del.dataset.field === 'del-var') {
        environments[ei].vars.splice(parseInt(del.dataset.vi), 1);
    } else { environments.splice(ei, 1); } saveEnvs(); renderEnvEditor();
}); D.addEnvBtn.onclick = () => {
    environments.push({ name: 'New Env', vars: [{ k: '', v: '' }] });
    saveEnvs(); renderEnvEditor();
}; D.envSelect.onchange = e => {
    currentEnv = environments.find(env => env.name === e.target.value) || null;
    localStorage.setItem('ph-active-env', e.target.value);
}; function colorMethodSelect() {
    const map = { GET: '--m-get', POST: '--m-post', PUT: '--m-put', DELETE: '--m-del', PATCH: '--m-patch' };
    D.method.style.color = getComputedStyle(root).getPropertyValue(map[D.method.value] || '--acc').trim();
} const init = () => {
    try {
        applyTheme(false); cachedHatOp = parseFloat(getComputedStyle(root).getPropertyValue('--hat-op')) || 0.4;
        applyHats(localStorage.getItem('ph-hats') === 'on');
    } catch (e) {
        console.warn("Init error:", e);
        applyTheme(false); applyHats(false);
    } loadEnvs(); createTab();
}; D.gearBtn.onclick = e => {
    e.stopPropagation();
    D.settingsPanel.classList.toggle('open');
}; document.addEventListener('click', e => {
    if (D.settingsPanel.classList.contains('open') && !D.settingsPanel.contains(e.target) && !D.gearBtn.contains(e.target)) D.settingsPanel.classList.remove('open');
}); window.addEventListener('resize', () => {
    HATS.forEach(h => {
        if (h.x > window.innerWidth) h.x = Math.random() * (window.innerWidth - h.w);
    });
}); D.hatsToggle.onchange = e => applyHats(e.target.checked); D.sendBtn.onclick = () => { const t = tabs.find(x => x.id === activeTabId); if (t && t.ctrl) t.ctrl.abort(); else doSend(); };
D.saveBtn.onclick = doSave; D.curlBtn.onclick = () => {
    const cmd = generateCurl(); if (cmd) {
        navigator.clipboard.writeText(cmd).then(() => {
            D.curlBtn.textContent = 'Copied!';
            setTimeout(() => D.curlBtn.textContent = 'cURL', 1500);
        });
    }
}; D.respCopyBtn.onclick = () => {
    const txt = shownResp && shownResp.text;
    if (!txt) return; navigator.clipboard.writeText(txt).then(() => {
        D.respCopyBtn.textContent = 'Copied!';
        setTimeout(() => D.respCopyBtn.textContent = 'Copy', 1400);
    });
}; D.url.addEventListener('paste', e => {
    const txt = ((e.clipboardData || window.clipboardData) || { getData: () => '' }).getData('text') || '';
    if (/^\s*curl\b/i.test(txt)) { e.preventDefault(); importCurl(txt); }
}); $('importBtn').onclick = () => {
    $('importModal').classList.add('active');
    $('importText').value = ''; $('importText').style.borderColor = ''; setTimeout(() => $('importText').focus(), 50);
}; $('importCancel').onclick = () => $('importModal').classList.remove('active'); $('importOk').onclick = () => {
    if (importCurl($('importText').value)) {
        $('importModal').classList.remove('active');
    } else { $('importText').style.borderColor = 'var(--red)'; }
}; window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        doSend();
    } if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); doSave(); } if ((e.ctrlKey || e.metaKey) && e.key === 't') {
        e.preventDefault();
        createTab();
    }
}); D.method.addEventListener('change', async () => {
    if (D.method.value !== 'custom') { lastMethod = D.method.value; colorMethodSelect(); return; }
    const prev = lastMethod; D.method.value = prev; const m = ((await showModal('Custom method:', 'prompt')) || '').trim().toUpperCase();
    setMethod(/^[A-Z0-9!#$%&'*+.^_`|~-]{1,15}$/.test(m) && m !== 'CUSTOM' ? m : prev); colorMethodSelect();
}); init();