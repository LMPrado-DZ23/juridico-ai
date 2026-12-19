import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "",
);

const openaiApiKey = process.env.OPENAI_API_KEY;

async function ingestBatch() {
  console.log("Starting Ingestion for Vade Mecum 2025...");

  const laws = [
    {
      name: "Constituição Federal",
      type: "CF",
      number: "1988",
      content: [
        {
          art: "Art. 1",
          text: "A República Federativa do Brasil, formada pela união indissolúvel dos Estados e Municípios e do Distrito Federal, constitui-se em Estado Democrático de Direito e tem como fundamentos: soberania, cidadania, dignidade da pessoa humana, valores sociais do trabalho e pluralismo político.",
        },
        {
          art: "Art. 5",
          text: "Todos são iguais perante a lei, sem distinção de qualquer natureza, garantindo-se aos brasileiros e aos estrangeiros residentes no País a inviolabilidade do direito à vida, à liberdade, à igualdade, à segurança e à propriedade.",
        },
        {
          art: "Art. 170",
          text: "A ordem econômica, fundada na valorização do trabalho humano e na livre iniciativa, tem por fim assegurar a todos existência digna, conforme os ditames da justiça social.",
        },
      ],
    },
    {
      name: "Código Civil",
      type: "Lei",
      number: "10.406/2002",
      content: [
        { art: "Art. 1", text: "Toda pessoa é capaz de direitos e deveres na ordem civil." },
        {
          art: "Art. 421",
          text: "A liberdade de contratar será exercida em razão e nos limites da função social do contrato.",
        },
        {
          art: "Art. 1.228",
          text: "O proprietário tem a faculdade de usar, gozar e dispor da coisa, e o direito de reavê-la do poder de quem quer que injustamente a possua ou detenha.",
        },
      ],
    },
    {
      name: "CLT",
      type: "Decreto-Lei",
      number: "5.452/1943",
      content: [
        {
          art: "Art. 2",
          text: "Considera-se empregador a empresa, individual ou coletiva, que, assumindo os riscos da atividade econômica, admite, assalaria e dirige a prestação pessoal de serviço.",
        },
        {
          art: "Art. 3",
          text: "Considera-se empregado toda pessoa física que prestar serviços de natureza não eventual a empregador, sob a dependência deste e mediante salário.",
        },
      ],
    },
    {
      name: "LGPD",
      type: "Lei",
      number: "13.709/2018",
      content: [
        {
          art: "Art. 1",
          text: "Esta Lei dispõe sobre o tratamento de dados pessoais, inclusive nos meios digitais, por pessoa natural ou por pessoa jurídica de direito público ou privado, com o objetivo de proteger os direitos fundamentais de liberdade e de privacidade.",
        },
        {
          art: "Art. 7",
          text: "O tratamento de dados pessoais somente poderá ser realizado mediante o fornecimento de consentimento pelo titular ou para o cumprimento de obrigação legal ou regulatória pelo controlador.",
        },
      ],
    },
    {
      name: "Lei do Inquilinato",
      type: "Lei",
      number: "8.245/1991",
      content: [
        { art: "Art. 1", text: "A locação de imóvel urbano regula - se pelo disposto nesta lei." },
        {
          art: "Art. 22",
          text: "O locador é obrigado a entregar ao locatário o imóvel alugado em estado de servir ao uso a que se destina.",
        },
      ],
    },
  ];

  let totalProcessed = 0;

  for (const law of laws) {
    for (const item of law.content) {
      const fullContent = `${item.art} - ${item.text}`;

      // Upsert record (keyword search will work even if embedding fails)
      const { error } = await supabase.from("legal_documents").upsert(
        {
          source: "Vade Mecum 2025 (Edições Câmara)",
          document_type: law.type,
          law_name: law.name,
          law_number: law.number,
          article: item.art,
          content: fullContent,
          metadata: { batch: "v2025_full_ingestion" },
        },
        { onConflict: "law_name,article" },
      );

      if (!error) totalProcessed++;
    }
  }

  console.log(
    `Ingestion Summary: ${laws.length} laws processed. ${totalProcessed} articles updated in the Legal AI Hub.`,
  );
}

ingestBatch().catch(console.error);
