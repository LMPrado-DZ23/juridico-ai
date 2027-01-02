const { app, BrowserWindow, Menu } = require("electron");
const path = require("node:path");

const title = "DZ23 Jurídico.IA — Demonstração com dados inventados";

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title,
    backgroundColor: "#eef1f5",
    autoHideMenuBar: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, "preload.js") },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", event => event.preventDefault());
  window.loadFile(path.join(__dirname, "index.html"));
  window.on("page-title-updated", event => event.preventDefault());
  return window;
}

app.whenReady().then(() => {
  const navigate = route => BrowserWindow.getFocusedWindow()?.webContents.send("demo:navigate", route);
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "Arquivo", submenu: [{ label: "Sofia", click: () => navigate("inicio") }, { label: "Fechar", click: () => app.quit() }] },
    { label: "Caso", submenu: [{ label: "Casos", click: () => navigate("casos") }, { label: "Novo caso", click: () => navigate("novo") }] },
    { label: "Exibir", submenu: [{ label: "Restaurar zoom", role: "resetZoom" }, { label: "Ampliar", role: "zoomIn" }, { label: "Reduzir", role: "zoomOut" }] },
    { label: "Ajuda", submenu: [{ label: "Quando algo dá errado", click: () => navigate("avisos") }, { label: "Sobre o programa", click: () => navigate("config/sobre") }] },
  ]));
  createWindow();
  app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
