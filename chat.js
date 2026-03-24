import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { chat, functions } from "./inicializaChat.js";
import { incorporarDocumentos, leArquivos, incorporarPergunta } from "./embedding.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");

const arquivos = fs.readdirSync(publicDir)
  .filter(file => file.endsWith(".txt"))
  .map(file => path.join(publicDir, file));
const textos = await leArquivos(arquivos);
const nomesArquivos = arquivos.map(a => path.basename(a));
const documentos = await incorporarDocumentos(textos, nomesArquivos);

export async function executaChat(mensagem) {
  let docsText = await incorporarPergunta(mensagem, documentos);
  let prompt;
  if (!docsText || !docsText.text) {
    prompt = mensagem;
  } else {
    prompt = mensagem + ' Esse trecho pode ajudar a formular a resposta: ' + docsText.text;
  }
  const response = await chat.sendMessage(prompt);
  const content = response.response.candidates[0].content;
  const fc = content.parts[0].functionCall;
  const text = content.parts.map(p => p.text || "").join("");

  if (fc) {
    const { name, args } = fc;
    const fn = functions[name];

    if (!fn) {
      throw new Error(`Função desconhecida: ${name}`);
    }

    const retorno = fn(args);
    let fr;

    if (retorno.error) {
      fr = {
        functionResponse: {
          name,
          response: retorno
        }
      };
    } else {
      fr = {
        functionResponse: {
          name,
          response: {
            result: retorno
          }
        }
      };
    }

    const response2 = await chat.sendMessage([fr]);
    return response2.response.text();
  }

  return text;
}