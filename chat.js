import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 🔥 HISTÓRICO GLOBAL
let historico = [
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
];


export function resetarHistorico() {
  historico = [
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
];
}

export async function executaChat(mensagem) {
  const model = genAI.getGenerativeModel({
    model: "gemini-flash-latest",
  });

  historico.push({
    role: "user",
    parts: [{ text: mensagem }],
  });

  const chat = model.startChat({ history: historico });

  const result = await chat.sendMessage(mensagem);
  const resposta = result.response.text();

  historico.push({
    role: "model",
    parts: [{ text: resposta }],
  });

  return resposta;
}
