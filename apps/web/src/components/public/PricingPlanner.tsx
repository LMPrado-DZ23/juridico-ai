import { useState } from "react";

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

export function PricingPlanner() {
  const [profileId, setProfileId] = useState<string>("escritorio");
  const [users, setUsers] = useState("1");
  const profile = profiles.find((item) => item.id === profileId) ?? profiles[1];
  const count = profile.singleUser ? 1 : Number(users);
  const valid = Number.isSafeInteger(count) && count > 0;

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
      <div className="mt-5 border-l-4 border-[#245cdb] bg-slate-50 p-4" aria-live="polite">
        <p className="font-semibold">{profile.label}</p>
        <p className="mt-1 text-sm text-slate-700">{profile.description}</p>
        {valid && (
          <p className="mt-2 text-sm text-slate-700">
            {count} {count === 1 ? "usuário informado" : "usuários informados"}
          </p>
        )}
        <p className="mt-2 text-sm font-medium text-[#10263a]">
          Preços em definição. Nenhum valor foi aprovado para divulgação.
        </p>
      </div>
    </section>
  );
}
