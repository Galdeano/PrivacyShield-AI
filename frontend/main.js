const {
  app,
  BrowserWindow,
  ipcMain,
  Tray,
  Menu,
  globalShortcut,
  clipboard,
  Notification,
  nativeImage
} = require('electron');
const path = require('path');
const fs = require('fs');
const net = require('net');
const { spawn, execSync } = require('child_process');
const http = require('http');

let mainWindow = null;
let tray = null;
let pythonProcess = null;
let assignedPort = 8765;
let isQuitting = false;
let isProcessingShortcut = false;

// Shared session vault synced between main process (OS shortcuts) and React UI
let sharedEntities = [];

const DEFAULT_OS_SETTINGS = {
  anonymizeShortcut: 'CommandOrControl+Shift+E',
  deanonymizeShortcut: 'CommandOrControl+Shift+D',
  autoPaste: true,
  minimizeToTray: true,
  nlpLang: 'fr',
  activeCategories: ['identity', 'organization', 'address', 'contact', 'finance']
};

let osSettings = { ...DEFAULT_OS_SETTINGS };
let shortcutStatus = { anonRegistered: false, deanonRegistered: false };

function appendOsLog(line) {
  try {
    const logDir = app.getPath('userData');
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(path.join(logDir, 'backend_engine.log'), `[${new Date().toISOString()}] [OS] ${line}\n`);
  } catch (e) {}
}

function getSettingsPath() {
  return path.join(app.getPath('userData'), 'os_settings.json');
}

function loadOsSettings() {
  try {
    const p = getSettingsPath();
    if (fs.existsSync(p)) {
      const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
      osSettings = { ...DEFAULT_OS_SETTINGS, ...raw };
    }
  } catch (e) {}
}

function saveOsSettings(next) {
  osSettings = { ...osSettings, ...next };
  try {
    fs.writeFileSync(getSettingsPath(), JSON.stringify(osSettings, null, 2), 'utf8');
  } catch (e) {}
}

// Single-instance lock so Tray app never spawns duplicate windows/backends
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    showMainWindow();
  });
}

ipcMain.handle('get-api-port', () => assignedPort);
ipcMain.handle('get-os-settings', () => osSettings);
ipcMain.handle('get-shortcut-status', () => shortcutStatus);
ipcMain.handle('save-os-settings', (_event, nextSettings) => {
  saveOsSettings(nextSettings);
  registerGlobalShortcuts();
  rebuildTrayMenu();
  return osSettings;
});
ipcMain.handle('get-vault', () => sharedEntities);

ipcMain.on('sync-vault', (_event, entities) => {
  if (Array.isArray(entities)) {
    sharedEntities = entities;
  }
});

function tryKillStaleProcessOnPort(port) {
  if (process.platform !== 'win32') return;
  try {
    const out = execSync(`netstat -ano -p tcp | findstr :${port}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const lines = out.split('\r\n');
    for (const line of lines) {
      if (line.includes('LISTENING') || line.includes('CLOSE_WAIT')) {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && pid !== '0' && parseInt(pid) > 0 && parseInt(pid) !== process.pid) {
          try {
            execSync(`taskkill /F /PID ${pid} /T`, { stdio: 'ignore' });
            console.log(`Killed stale process on port ${port}: PID ${pid}`);
          } catch (e) {}
        }
      }
    }
  } catch (e) {}
}

function getFreePort(startPort = 8765) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(getFreePort(startPort + 1));
      } else {
        resolve(startPort);
      }
    });
    server.once('listening', () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
    server.listen(startPort, '127.0.0.1');
  });
}

async function startPythonBackend() {
  const isPackaged = app.isPackaged;
  
  // Try freeing default port from any zombie process left from an earlier run
  tryKillStaleProcessOnPort(8765);

  // Find guaranteed available port (8765 or next free: 8766, 8767...)
  assignedPort = await getFreePort(8765);
  console.log(`Assigned local engine port: ${assignedPort}`);

  // Notify frontend if window is already loaded
  if (mainWindow && mainWindow.webContents) {
    mainWindow.webContents.send('api-port-changed', assignedPort);
  }
  
  let pythonPath, serverScript, rootDir;

  if (isPackaged) {
    rootDir = process.resourcesPath;
    pythonPath = path.join(process.resourcesPath, 'python_embed', 'python.exe');
    serverScript = path.join(process.resourcesPath, 'engine', 'server.py');
  } else {
    rootDir = path.join(__dirname, '..');
    pythonPath = path.join(rootDir, 'python_embed', 'python.exe');
    serverScript = path.join(rootDir, 'engine', 'server.py');
  }

  // Ensure log directory exists in user profile (always writable)
  const logDir = app.getPath('userData');
  try {
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  } catch (e) {}

  const logFile = path.join(logDir, 'backend_engine.log');
  let logFd;
  try {
    logFd = fs.openSync(logFile, 'a');
    fs.appendFileSync(logFile, `\n--- [${new Date().toISOString()}] Launching Python Backend on Port ${assignedPort} ---\n`);
    fs.appendFileSync(logFile, `Python path: ${pythonPath}\nScript path: ${serverScript}\nWorking dir: ${rootDir}\n`);
  } catch (e) {
    console.error('Could not open log file:', e);
  }

  const stdioOption = logFd !== undefined ? ['ignore', logFd, logFd] : 'pipe';

  pythonProcess = spawn(pythonPath, [serverScript, '--port', assignedPort.toString()], {
    cwd: rootDir,
    stdio: stdioOption,
    windowsHide: true,
    env: {
      ...process.env,
      PYTHONPATH: rootDir,
      PYTHONUNBUFFERED: '1'
    }
  });

  if (stdioOption === 'pipe' && pythonProcess) {
    pythonProcess.stdout?.on('data', (d) => console.log('[Python STDOUT]', d.toString()));
    pythonProcess.stderr?.on('data', (d) => console.error('[Python STDERR]', d.toString()));
  }

  pythonProcess.on('error', (err) => {
    console.error('Failed to start Python backend:', err);
    try {
      if (logFile) fs.appendFileSync(logFile, `[ERROR] Failed to start Python backend: ${err.message}\n`);
    } catch (e) {}
  });

  pythonProcess.on('exit', (code, signal) => {
    console.log(`Python process exited with code ${code}, signal ${signal}`);
    try {
      if (logFile) fs.appendFileSync(logFile, `[INFO] Python process exited with code ${code}, signal ${signal}\n`);
    } catch (e) {}
  });
}

function getIconPath() {
  return path.join(__dirname, 'assets', 'icon.png');
}

function showMainWindow() {
  if (!mainWindow) {
    createWindow();
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function showToast(title, body) {
  try {
    if (Notification.isSupported()) {
      new Notification({ title, body, icon: getIconPath(), silent: true }).show();
    }
  } catch (e) {}
}

function httpJsonRequest(method, endpoint, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body !== null ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: assignedPort,
        path: endpoint,
        method,
        headers: payload
          ? {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payload)
            }
          : {}
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = data ? JSON.parse(data) : {};
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(parsed);
            } else {
              reject(new Error(parsed.detail || `HTTP ${res.statusCode}`));
            }
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function mergeEntitiesIntoVault(detectedList) {
  if (!Array.isArray(detectedList) || detectedList.length === 0) return 0;

  const existingByText = new Map(
    sharedEntities.map((e) => [e.text.trim().toLowerCase(), e])
  );
  const usedPlaceholders = new Set(sharedEntities.map((e) => e.placeholder));
  let addedCount = 0;

  for (const item of detectedList) {
    const cleanText = (item.text || '').trim();
    if (!cleanText) continue;
    const key = cleanText.toLowerCase();
    if (existingByText.has(key)) continue;

    // Derive base prefix from item.placeholder like "[PERSON_1]" -> "PERSON"
    const match = String(item.placeholder || '').match(/^\[([A-Z_]+)_\d+\]$/);
    const prefix = match ? match[1] : (item.entity_type || 'ENTITY').toUpperCase();
    let idx = 1;
    let candidate = `[${prefix}_${idx}]`;
    while (usedPlaceholders.has(candidate)) {
      idx++;
      candidate = `[${prefix}_${idx}]`;
    }
    usedPlaceholders.add(candidate);

    const newEnt = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      text: cleanText,
      entity_type: item.entity_type || prefix,
      placeholder: candidate,
      active: true
    };
    sharedEntities.push(newEnt);
    existingByText.set(key, newEnt);
    addedCount++;
  }

  if (addedCount > 0 && mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('vault-synced', sharedEntities);
  }
  return addedCount;
}

function getActiveVaultMappings() {
  const map = {};
  for (const e of sharedEntities) {
    if (e.active && e.text && e.text.trim()) {
      map[e.text.trim()] = e.placeholder.trim();
    }
  }
  return map;
}

async function handleGlobalAnonymize() {
  if (isProcessingShortcut) return;
  isProcessingShortcut = true;
  try {
    const health = await httpJsonRequest('GET', '/health').catch(() => null);
    if (!health || !health.ready) {
      showToast('PrivacyShield AI', 'Moteur IA local en cours d\'initialisation, réessayez dans quelques secondes.');
      return;
    }

    await httpJsonRequest('POST', '/os/copy', {}).catch(() => {});
    await sleep(160);

    const text = clipboard.readText();
    if (!text || !text.trim()) {
      showToast('PrivacyShield AI', 'Sélectionnez ou copiez du texte avant d\'anonymiser.');
      return;
    }

    const analyzed = await httpJsonRequest('POST', '/analyze', {
      text,
      language: osSettings.nlpLang || 'fr',
      categories: osSettings.activeCategories || ['identity', 'organization', 'address', 'contact', 'finance']
    });

    const detected = analyzed.entities || [];
    mergeEntitiesIntoVault(detected);

    const mappings = getActiveVaultMappings();
    if (Object.keys(mappings).length === 0) {
      showToast('PrivacyShield AI', 'Aucune entité sensible détectée dans la sélection.');
      return;
    }

    const anonRes = await httpJsonRequest('POST', '/anonymize', { text, mappings });
    const anonymizedText = anonRes.anonymized_text;
    if (!anonymizedText) return;

    clipboard.writeText(anonymizedText);

    if (osSettings.autoPaste) {
      await sleep(60);
      await httpJsonRequest('POST', '/os/paste', {}).catch(() => {});
      showToast('🔒 Anonymisé & Collé', `${detected.length} entité(s) protégée(s).`);
    } else {
      showToast('🔒 Anonymisé dans le presse-papiers', `${detected.length} entité(s) protégée(s).`);
    }
  } catch (err) {
    console.error('Global anonymize error:', err);
    showToast('PrivacyShield AI — Erreur', err.message || 'Erreur lors de l\'anonymisation.');
  } finally {
    isProcessingShortcut = false;
  }
}

async function handleGlobalDeanonymize() {
  if (isProcessingShortcut) return;
  isProcessingShortcut = true;
  try {
    const health = await httpJsonRequest('GET', '/health').catch(() => null);
    if (!health || !health.ready) {
      showToast('PrivacyShield AI', 'Moteur IA local en cours d\'initialisation...');
      return;
    }

    const mappings = getActiveVaultMappings();
    if (Object.keys(mappings).length === 0) {
      showToast('PrivacyShield AI', 'Coffre-fort vide : aucune entité active à restaurer.');
      return;
    }

    await httpJsonRequest('POST', '/os/copy', {}).catch(() => {});
    await sleep(160);

    const text = clipboard.readText();
    if (!text || !text.trim()) {
      showToast('PrivacyShield AI', 'Sélectionnez ou copiez la réponse IA avant de restaurer.');
      return;
    }

    const res = await httpJsonRequest('POST', '/deanonymize', { text, mappings });
    const restoredText = res.restored_text;
    const count = (res.restored_items || []).length;

    if (restoredText === undefined) return;
    clipboard.writeText(restoredText);

    if (osSettings.autoPaste) {
      await sleep(60);
      await httpJsonRequest('POST', '/os/paste', {}).catch(() => {});
      showToast('🔓 Restauré & Collé', `${count} valeur(s) d'origine rétablie(s).`);
    } else {
      showToast('🔓 Restauré dans le presse-papiers', `${count} valeur(s) d'origine rétablie(s).`);
    }
  } catch (err) {
    console.error('Global deanonymize error:', err);
    showToast('PrivacyShield AI — Erreur', err.message || 'Erreur lors de la restauration.');
  } finally {
    isProcessingShortcut = false;
  }
}

function rebuildTrayMenu() {
  if (!tray) return;
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Ouvrir PrivacyShield AI',
      click: () => showMainWindow()
    },
    { type: 'separator' },
    {
      label: `🔒 Anonymiser (${osSettings.anonymizeShortcut || 'Désactivé'})`,
      click: () => handleGlobalAnonymize()
    },
    {
      label: `🔓 Restaurer (${osSettings.deanonymizeShortcut || 'Désactivé'})`,
      click: () => handleGlobalDeanonymize()
    },
    { type: 'separator' },
    {
      label: '🗑️ Nouvelle session (Vider le coffre)',
      click: () => {
        sharedEntities = [];
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('vault-synced', []);
        }
        showToast('PrivacyShield AI', 'Coffre-fort vidé.');
      }
    },
    { type: 'separator' },
    {
      label: 'Quitter PrivacyShield AI',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setContextMenu(contextMenu);
}

function createTray() {
  if (tray) return;
  const icon = nativeImage.createFromPath(getIconPath());
  tray = new Tray(icon.resize({ width: 16, height: 16 }));
  tray.setToolTip('PrivacyShield AI — Anonymiseur Local');
  tray.on('click', () => showMainWindow());
  tray.on('double-click', () => showMainWindow());
  rebuildTrayMenu();
}

function registerGlobalShortcuts() {
  globalShortcut.unregisterAll();
  let anonOk = false;
  let deanonOk = false;

  if (osSettings.anonymizeShortcut) {
    try {
      anonOk = globalShortcut.register(osSettings.anonymizeShortcut, () => {
        appendOsLog(`Shortcut triggered: ${osSettings.anonymizeShortcut}`);
        handleGlobalAnonymize();
      });
      appendOsLog(`Register anonymize (${osSettings.anonymizeShortcut}): ${anonOk}`);
    } catch (e) {
      appendOsLog(`Failed to register anonymize shortcut (${osSettings.anonymizeShortcut}): ${e.message}`);
    }
  }
  if (osSettings.deanonymizeShortcut) {
    try {
      deanonOk = globalShortcut.register(osSettings.deanonymizeShortcut, () => {
        appendOsLog(`Shortcut triggered: ${osSettings.deanonymizeShortcut}`);
        handleGlobalDeanonymize();
      });
      appendOsLog(`Register deanonymize (${osSettings.deanonymizeShortcut}): ${deanonOk}`);
    } catch (e) {
      appendOsLog(`Failed to register deanonymize shortcut (${osSettings.deanonymizeShortcut}): ${e.message}`);
    }
  }

  shortcutStatus = { anonRegistered: anonOk, deanonRegistered: deanonOk };
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('shortcut-status-changed', shortcutStatus);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 850,
    minWidth: 950,
    minHeight: 650,
    title: 'PrivacyShield AI — Reversible Text Anonymizer',
    backgroundColor: '#020617',
    icon: getIconPath(),
    show: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting && osSettings.minimizeToTray) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.privacyshield.anonymizer');
  }
  loadOsSettings();
  createWindow();
  createTray();
  registerGlobalShortcuts();
  startPythonBackend();

  app.on('activate', () => {
    showMainWindow();
  });
});

function cleanup() {
  globalShortcut.unregisterAll();
  if (pythonProcess && pythonProcess.pid) {
    try {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', pythonProcess.pid.toString(), '/f', '/t']);
      } else {
        pythonProcess.kill('SIGKILL');
      }
    } catch (e) {}
  }
}

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('window-all-closed', () => {
  if (!osSettings.minimizeToTray || isQuitting) {
    cleanup();
    if (process.platform !== 'darwin') {
      app.quit();
    }
  }
});

app.on('will-quit', cleanup);
