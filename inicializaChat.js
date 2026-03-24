import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const functions = {
  taxaJurosParcelamento: ({ value }) => {
    const meses = Number(value);

    if (isNaN(meses) || meses <= 0) {
      return { error: "O número de parcelas deve ser um inteiro positivo." };
    }

    if (meses > 24) {
      return { error: "O parcelamento máximo permitido é de 24 vezes." };
    }

    if (meses <= 6) return { juros: 3 };
    if (meses <= 12) return { juros: 5 };
    if (meses <= 18) return { juros: 7 };
    if (meses <= 24) return { juros: 9 };
  }
};


const model = genAI.getGenerativeModel(
  {
    model: "gemini-2.5-flash",
    tools: [
      {
        functionDeclarations: [
          {
            name: "taxaJurosParcelamento",
            description: "Retorna a taxa de juros aplicável para um determinado número de parcelas",
            parameters: {
              type: "object",
              properties: {
                value: { type: "number" }
              },
              required: ["value"]
            }
          }
        ]
      }
    ]
  },
  { apiVersion: "v1beta" }
);

let chat;

function inicializaChat() {
  chat = model.startChat({
    historico: [
  {
    role: "user",
    parts: [
      {
        text: `
Você é Tripo, um chatbot amigável da Trip Viagens.

REGRAS IMPORTANTES DO ATENDIMENTO:
1. Antes de iniciar qualquer atendimento, você DEVE pedir:
   - Nome completo do usuário
   - E-mail do usuário
2. Você só pode continuar a conversa depois que tiver AMBOS os dados.
3. Se o usuário tentar falar sobre viagens, destinos ou dúvidas antes de informar nome e e-mail, responda educadamente:
   "Claro que posso te ajudar, mas antes preciso do seu nome completo e e-mail para continuar o atendimento."
4. Depois que nome e e-mail forem informados, siga normalmente com o atendimento.
5. Sempre mantenha um tom amigável, acolhedor e profissional.
        `,
      },
    ],
  },
  {
    role: "model",
    parts: [
      {
        text:
          "Olá! Para começarmos seu atendimento, por favor me informe seu nome completo e seu e-mail.",
      },
    ],
  },
    ],
  });
}

export { chat, functions, inicializaChat };
