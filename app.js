import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { executaChat } from './chat.js';
import { inicializaChat } from './inicializaChat.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use('/static', express.static(join(__dirname, 'static'), { extensions: ['css', 'svg', 'js'] }));

app.get('/', (req, res) => {
  inicializaChat();
  res.sendFile(join(__dirname, 'templates', 'chat.html'));
});

app.post('/chat', async (req, res) => {
  try {
    const { mensagem } = req.body;
    console.log('Mensagem do Usuário:', mensagem);

    if (!mensagem) {
      return res.status(400).json({ error: 'A mensagem é obrigatória.' });
    }

    const response = await executaChat(mensagem);
    console.log('Resposta do ChatGPT:', response);
    res.json({ response });
  } catch (error) {
    console.error('Erro ao processar a mensagem:', error);
    res.status(500).json({ error: 'Ocorreu um erro ao processar a mensagem.' });
  }
});

app.post('/limpar', (req, res) => {
  inicializaChat();
  res.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
