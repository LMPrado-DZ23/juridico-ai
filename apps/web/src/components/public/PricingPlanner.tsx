import { useRef, useState } from "react";
import {
  formatCostPerCase,
  quotePricing,
  publicPricing,
  type ApprovedPricing,
} from "./pricing-estimate";

const profiles = [
  {
    id: "essencial",
    label: "Essencial",
    description: "Advogado autônomo, com um usuário.",
    singleUser: true,
  },
  {
    id: "escritorio",
    label: "Escritório",
    description: "Escritório de consumo e juizado, com mínimo de usuários a definir.",
    singleUser: false,
  },
  {
    id: "volume",
    label: "Volume",
    description: "Contencioso de massa, com pacote de usuários e usuários adicionais a definir.",
    singleUser: false,
  },
  {
    id: "corporativo",
    label: "Corporativo",
    description: "Departamento jurídico, com condições sob consulta.",
    singleUser: false,
  },
] as const;

export function PricingPlanner({ pricing = publicPricing }: { pricing?: ApprovedPricing }) {
  const profileSelect = useRef<HTMLSelectElement>(null);
  const [profileId, setProfileId] = useState<string>("escritorio");
  const [users, setUsers] = useState("1");
  const [cases, setCases] = useState("1");
  const profile = profiles.find((item) => item.id === profileId) ?? profiles[1];
  const count = profile.singleUser ? 1 : Number(users);
  const valid = Number.isSafeInteger(count) && count > 0;
  const validCases = Number.isSafeInteger(Number(cases)) && Number(cases) > 0;
  const estimate =
    valid && validCases ? quotePricing(pricing, profile.id, count, Number(cases)) : null;
  const changed = profileId !== "escritorio" || users !== "1" || cases !== "1";

  function resetPlan() {
    profileSelect.current?.focus();
    setProfileId("escritorio");
    setUsers("1");
    setCases("1");
  }

  return (
    <section aria-labelledby="planejar-plano" className="mt-10 border-t border-slate-300 pt-6">
      <h2 id="planejar-plano" className="text-xl font-semibold">
        Planejar uma consulta
      </h2>
      <p className="mt-3 leading-7 text-slate-600">
        Escolha o perfil do escritório e informe a quantidade de usuários para organizar sua
        consulta.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold">
          Perfil
          <select
            ref={profileSelect}
            value={profile.id}
            onChange={(event) => setProfileId(event.target.value)}
            className="min-h-11 rounded-md border border-slate-400 bg-white px-3 font-normal"
          >
            {profiles.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Usuários
          <input
            type="number"
            min="1"
            step="1"
            value={profile.singleUser ? "1" : users}
            disabled={profile.singleUser}
            onChange={(event) => setUsers(event.target.value)}
            aria-invalid={!valid}
            aria-describedby={!valid ? "usuarios-erro" : undefined}
            className="min-h-11 rounded-md border border-slate-400 bg-white px-3 font-normal"
          />
        </label>
      </div>
      {!valid && (
        <p id="usuarios-erro" role="alert" className="mt-2 text-sm text-red-800">
          Informe uma quantidade inteira maior que zero.
        </p>
      )}
      {pricing.status === "aprovado" && (
        <label className="mt-4 grid gap-2 text-sm font-semibold">
          Casos por mês
          <input
            type="number"
            min="1"
            step="1"
            value={cases}
            onChange={(event) => setCases(event.target.value)}
            aria-invalid={!validCases}
            aria-describedby={!validCases ? "casos-erro" : undefined}
            className="min-h-11 rounded-md border border-slate-400 bg-white px-3 font-normal"
          />
        </label>
      )}
      {pricing.status === "aprovado" && !validCases && (
        <p id="casos-erro" role="alert" className="mt-2 text-sm text-red-800">
          Informe uma quantidade inteira de casos maior que zero.
        </p>
      )}
      <button
        type="button"
        onClick={resetPlan}
        disabled={!changed}
        className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#10263a] underline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
      >
        Restaurar valores iniciais
      </button>
      <div className="mt-5 border-l-4 border-[#245cdb] bg-slate-50 p-4" aria-live="polite">
        <p className="font-semibold">{profile.label}</p>
        <p className="mt-1 text-sm text-slate-700">{profile.description}</p>
        {valid && (
          <p className="mt-2 text-sm text-slate-700">
            {count} {count === 1 ? "usuário informado" : "usuários informados"}
          </p>
        )}
        {pricing.status === "em_definicao" ? (
          <p className="mt-2 text-sm font-medium text-[#10263a]">
            Preços em definição. Nenhum valor foi aprovado para divulgação.
          </p>
        ) : estimate !== null ? (
          <div className="mt-2 space-y-1 text-sm text-[#10263a]">
            <p>Mensalidade estimada {formatCostPerCase(estimate.monthlyCents)}</p>
            <p className="font-medium">
              Estimativa de custo por caso {formatCostPerCase(estimate.centsPerCase)}
            </p>
            <p>{estimate.conditions}</p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-[#10263a]">
            Informe uma quantidade válida de casos e consulte a disponibilidade do perfil.
          </p>
        )}
      </div>
    </section>
  );
}
