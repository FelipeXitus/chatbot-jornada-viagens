import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import { promises as fsp } from "fs";
import path from "path";

import { gerarHash } from "./utils/gerarHash.js";

const cachePath = path.join(process.cwd(), "embedding-cache.json");

function carregarCache() {
  if (!fs.existsSync(cachePath)) {
    fs.writeFileSync(cachePath, JSON.stringify({}), "utf-8");
  }
  return JSON.parse(fs.readFileSync(cachePath, "utf-8"));
}

function salvarCache(cache) {
  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), "utf-8");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const embeddingModel = genAI.getGenerativeModel(
    { model: "gemini-embedding-2-preview" },
    { apiVersion: "v1beta" }
);

export async function embedRetrievalQuery(queryText) {
  const result = await embeddingModel.embedContent({
    content: { parts: [{ text: queryText }] }
  });
  return result.embedding.values;
}

export async function incorporarDocumentos(docTexts, nomesArquivos) {
  let cache = carregarCache();
  const resultados = [];

  const requests = [];

  for (let i = 0; i < docTexts.length; i++) {
    const texto = docTexts[i];
    const nome = nomesArquivos[i];
    const hash = gerarHash(texto);

    if (cache[nome] && cache[nome].hash === hash) {
      resultados.push({
        text: texto,
        values: cache[nome].values
      });
      continue;
    }

    requests.push({ index: i, texto, nome, hash });
  }

  if (requests.length > 0) {
    const batch = await embeddingModel.batchEmbedContents({
      requests: requests.map(r => ({
        content: { parts: [{ text: r.texto }] }
      }))
    });

    requests.forEach((req, idx) => {
      const embedding = batch.embeddings[idx].values;

      cache[req.nome] = {
        hash: req.hash,
        values: embedding
      };

      resultados.push({
        text: req.texto,
        values: embedding
      });
    });

    salvarCache(cache);
  }

  return resultados;
}

export async function leArquivos(arquivos) {
  try {
    const documentos = [];
    for (const filePath of arquivos) {
      const documento = await fsp.readFile(filePath, "utf-8");
      documentos.push(documento);
    }
    return documentos;
  } catch (error) {
    console.error("Erro ao ler os documentos", error);
    return [];
  }
}

function euclideanDistance(a, b) {
  let sum = 0;
  for (let n = 0; n < a.length; n++) {
    sum += Math.pow(a[n] - b[n], 2);
  }
  return Math.sqrt(sum);
}

export async function incorporarPergunta(queryText, docs) {
  const queryValues = await embedRetrievalQuery(queryText);

  let bestDoc = {};
  let minDistance = Infinity;

  for (const doc of docs) {
    const distance = euclideanDistance(doc.values, queryValues);
    if (distance < minDistance) {
      minDistance = distance;
      bestDoc = doc;
    }
  }

  return bestDoc;
}
