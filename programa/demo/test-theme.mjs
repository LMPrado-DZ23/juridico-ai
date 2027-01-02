// Auxílio exclusivo dos testes Electron. Usa a opção visível em Perfil e segurança.
export async function navigateForTest(page, route) {
  await page.locator('[data-action="search"]').click();
  await page.locator('.modal [data-route='+JSON.stringify(route)+']').click();
}
export async function toggleThemeForTest(page, returnRoute) {
  await navigateForTest(page,"config/perfil");
  await page.locator('[data-action="theme"]').click();
  if(returnRoute) await navigateForTest(page,returnRoute);
}
export async function setThemeForTest(page, theme) {
  if(await page.locator("body").getAttribute("data-theme")!==theme)
    await toggleThemeForTest(page);
}
