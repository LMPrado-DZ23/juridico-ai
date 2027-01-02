const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("demoWindow", {
  onNavigate(callback) {
    ipcRenderer.on("demo:navigate", (_event, route) => {
      if (["inicio", "casos", "novo", "avisos", "config/sobre"].includes(route)) callback(route);
    });
  },
});
