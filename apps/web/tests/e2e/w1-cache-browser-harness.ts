import { createBrowserHistory } from "@tanstack/react-router";
import { createQueryClient } from "../../src/services/query-client";
import { installHistorySessionValidation } from "../../src/services/history-session-cache";

const client = createQueryClient();
const history = createBrowserHistory();
let company = "A";
const output = document.querySelector("output")!;
client.setQueryData(["session"], { user: { id: "usuario-sintetico" } });
client.setQueryData(["profile", "usuario-sintetico"], { company_id: company });
function render() {
  if (!client.getQueryData(["processos"]))
    client.setQueryData(["processos"], "Processos da empresa " + company);
  output.textContent = String(client.getQueryData(["processos"]));
}
installHistorySessionValidation(
  history,
  async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    client.setQueryData(["profile", "usuario-sintetico"], { company_id: company });
  },
  () => {
    output.textContent = "Sessão inválida";
  },
);
history.subscribe(render);
document.querySelector<HTMLButtonElement>("#advance")!.onclick = () => history.push("?tela=2");
document.querySelector<HTMLButtonElement>("#switch")!.onclick = () => {
  company = "B";
};
render();
