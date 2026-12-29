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
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  window.loadFile(path.join(__dirname, "PREVIA_APP.html"));
  window.on("page-title-updated", event => event.preventDefault());
  return window;
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "DZ23 Jurídico.IA", submenu: [{ role: "about" }, { type: "separator" }, { role: "quit" }] },
    { label: "Arquivo", submenu: [{ label: "Sofia", click: () => {} }, { label: "Casos", click: () => {} }, { role: "close" }] },
    { label: "Ver", submenu: [{ role: "reload" }, { role: "resetZoom" }, { role: "zoomIn" }, { role: "zoomOut" }] },
    { role: "help", submenu: [{ label: "Demonstração local — sem conexão externa", enabled: false }] },
  ]));
  createWindow();
  app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
