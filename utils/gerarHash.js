import crypto from "crypto";

export function gerarHash(texto) {
  return crypto.createHash("sha256").update(texto).digest("hex");
}