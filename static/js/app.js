import { marked } from "https://cdn.jsdelivr.net/npm/marked/+esm";

const chat = document.querySelector('#chat');
const input = document.querySelector('#input');
const botaoEnviar = document.querySelector('#botao-enviar');
const botaoLimpar = document.querySelector('#botao-limpar-conversa');

botaoEnviar.addEventListener('click', enviarMensagem);
botaoLimpar.addEventListener('click', limparConversa)

input.addEventListener('keyup', function(event) {
    event.preventDefault();
    if (event.keyCode === 13) {
        botaoEnviar.click();
    }
});

document.addEventListener('DOMContentLoaded', vaiParaFinalDoChat);

async function enviarMensagem() {
    if(input.value == '' || input.value == null) return;

    const mensagem = input.value;
    input.value = '';

    try {
        const response = await fetch('http://localhost:3000/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 'mensagem': mensagem })
        });

        if (!response.ok) {
            throw new Error('Erro na resposta do servidor');
        }

        const data = await response.json();
        const respostaBot = data.response;

        const novaBolha = criaBolhaUsuario();
        novaBolha.innerHTML = mensagem;
        chat.appendChild(novaBolha);

        let novaBolhaBot = criaBolhaBot();
        chat.appendChild(novaBolhaBot);
        vaiParaFinalDoChat();
        novaBolhaBot.innerHTML = marked.parse(respostaBot);
        vaiParaFinalDoChat();
    } catch (error) {
        alert('Erro ao enviar mensagem:', error);
    }

}

function criaBolhaUsuario() {
    const bolha = document.createElement('p');
    bolha.classList = 'chat__bolha chat__bolha--usuario';
    return bolha;
}

function criaBolhaBot() {
    let bolha = document.createElement('p');
    bolha.classList = 'chat__bolha chat__bolha--bot';
    bolha.innerHTML = '<div class="loader"></div>'
    return bolha;
}

function vaiParaFinalDoChat() {
    chat.scrollTop = chat.scrollHeight;
}

async function limparConversa() {
    // limpa a interface
    chat.innerHTML = `
        <p class="chat__bolha chat__bolha--bot">
            Olá! Eu sou o Tripo, assistente virtual do Trip Viagens ~<br/><br/>
            Como posso te ajudar?
        </p>
    `;

    // limpa o backend
    await fetch('http://localhost:3000/limpar', {
        method: 'POST'
    });

    vaiParaFinalDoChat();
}