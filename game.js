// Configurações principais do jogo
const TOTAL_FASES = 10;
const VIDAS_INICIAIS = 3;
const PONTOS_POR_ACERTO = 100;

// Estado atual da partida
let faseAtual = 1;
let vidas = VIDAS_INICIAIS;
let pontos = 0;
let respostaCerta = 0;
let textoExplicacao = "";
let entradaUsuario = "";
let jogoAtivo = false;
let bloqueadoParaAnimacao = false;
let tempoInicioPartida = 0;
let intervaloTempo = null;
let tempoRestante = 0;
let tempoMaximoFase = 8000;

// Elementos da tela
const textoFase = document.getElementById("texto-fase");
const textoVidas = document.getElementById("texto-vidas");
const textoPontos = document.getElementById("texto-pontos");
const botaoTema = document.getElementById("botao-tema");
const barraTempo = document.getElementById("barra-tempo");
const personagem = document.getElementById("personagem");
const obstaculo = document.getElementById("obstaculo");
const textoInstrucao = document.getElementById("texto-instrucao");
const expressaoConta = document.getElementById("expressao-conta");
const caixaFeedback = document.getElementById("caixa-feedback");
const textoFeedback = document.getElementById("texto-feedback");
const areaAcaoPrincipal = document.getElementById("area-acao-principal");
const botaoIniciar = document.getElementById("botao-iniciar");
const areaResposta = document.getElementById("area-resposta");
const valorDigitado = document.getElementById("valor-digitado");
const botaoApagar = document.getElementById("botao-apagar");
const botaoPular = document.getElementById("botao-pular");
const teclasNumericas = document.querySelectorAll(".tecla[data-num]");

// Função auxiliar para gerar número inteiro aleatório entre min e max
function sortearNumero(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Gera uma conta das 4 operações com dificuldade crescente
function gerarDesafio(fase) {
  const operacoes = ["+", "-", "×", "÷"];
  // Nas primeiras 4 fases, passamos por cada operação; depois misturamos todas
  const operacao = fase <= 4 ? operacoes[fase - 1] : operacoes[sortearNumero(0, 3)];

  let num1 = 0;
  let num2 = 0;
  let resultado = 0;
  let explicacao = "";

  if (operacao === "+") {
    const limite = 10 + fase * 4;
    num1 = sortearNumero(2, limite);
    num2 = sortearNumero(2, limite);
    resultado = num1 + num2;
    explicacao = `Somando ${num1} com ${num2}, chegamos a ${resultado}.`;
  } else if (operacao === "-") {
    const limite = 12 + fase * 4;
    num2 = sortearNumero(2, Math.floor(limite / 2));
    resultado = sortearNumero(1, limite);
    num1 = num2 + resultado; // Garante que o resultado nunca seja negativo
    explicacao = `Tirando ${num2} de ${num1}, sobram ${resultado}.`;
  } else if (operacao === "×") {
    const maxFator = fase <= 5 ? 6 : 10;
    num1 = sortearNumero(2, maxFator);
    num2 = sortearNumero(2, 9);
    resultado = num1 * num2;
    explicacao = `${num1} vezes ${num2} é igual a ${resultado}.`;
  } else {
    // Divisão exata: criamos a multiplicação inversa para não dar número quebrado
    const maxDivisor = fase <= 5 ? 6 : 9;
    num2 = sortearNumero(2, maxDivisor);
    resultado = sortearNumero(2, 9);
    num1 = num2 * resultado;
    explicacao = `${num1} dividido por ${num2} dá ${resultado}, pois ${num2} × ${resultado} = ${num1}.`;
  }

  return {
    texto: `${num1} ${operacao} ${num2} = ?`,
    resposta: resultado,
    explicacao: explicacao
  };
}

// Atualiza o placar no topo
function atualizarPlacar() {
  textoFase.textContent = `${faseAtual}/${TOTAL_FASES}`;
  textoVidas.textContent = vidas;
  textoPontos.textContent = pontos;
}

// Atualiza o número que o jogador está digitando
function atualizarVisor() {
  valorDigitado.textContent = entradaUsuario === "" ? "_" : entradaUsuario;
}

// Mostra mensagem explicando o acerto ou o erro
function mostrarFeedback(acertou, mensagem) {
  caixaFeedback.classList.remove("oculto", "acerto", "erro");
  caixaFeedback.classList.add(acertou ? "acerto" : "erro");
  textoFeedback.textContent = mensagem;
  enviarAlturaPortal();
}

// Inicia uma nova fase
function prepararFase() {
  bloqueadoParaAnimacao = false;
  entradaUsuario = "";
  atualizarVisor();
  atualizarPlacar();

  // Reseta posição do cubo e do bloco na pista
  personagem.classList.remove("pulando", "bateu");
  obstaculo.style.right = "25px";
  obstaculo.textContent = "?";

  // Gera a nova conta
  const desafio = gerarDesafio(faseAtual);
  respostaCerta = desafio.resposta;
  textoExplicacao = desafio.explicacao;
  expressaoConta.textContent = desafio.texto;

  // O tempo diminui um pouco a cada fase (de 9s na fase 1 até 4,5s na fase 10)
  tempoMaximoFase = Math.max(4500, 9500 - faseAtual * 500);
  tempoRestante = tempoMaximoFase;
  barraTempo.style.width = "100%";

  clearInterval(intervaloTempo);
  const passoMs = 50;

  intervaloTempo = setInterval(() => {
    if (!jogoAtivo || bloqueadoParaAnimacao) return;

    tempoRestante -= passoMs;
    const porcentagem = Math.max(0, (tempoRestante / tempoMaximoFase) * 100);
    barraTempo.style.width = `${porcentagem}%`;

    // Faz o bloco se aproximar do cubo conforme o tempo passa
    const progresso = 1 - tempoRestante / tempoMaximoFase;
    const posicaoBloco = 25 + progresso * 190;
    obstaculo.style.right = `${posicaoBloco}px`;

    // Se o tempo acabar, o cubo bate no bloco
    if (tempoRestante <= 0) {
      clearInterval(intervaloTempo);
      processarErro("O tempo acabou!");
    }
  }, passoMs);

  enviarAlturaPortal();
}

// Chamada quando o jogador confirma uma resposta
function verificarResposta() {
  if (!jogoAtivo || bloqueadoParaAnimacao || entradaUsuario === "") return;

  clearInterval(intervaloTempo);
  const valorNumero = Number(entradaUsuario);

  if (valorNumero === respostaCerta) {
    processarAcerto();
  } else {
    processarErro(`Você digitou ${valorNumero}.`);
  }
}

// Lógica de acerto: cubo pula o bloco
function processarAcerto() {
  bloqueadoParaAnimacao = true;
  pontos += PONTOS_POR_ACERTO;
  atualizarPlacar();

  personagem.classList.add("pulando");
  obstaculo.textContent = respostaCerta;
  mostrarFeedback(true, `Boa! Pulo perfeito! ${textoExplicacao}`);

  setTimeout(() => {
    if (faseAtual >= TOTAL_FASES) {
      finalizarJogo(true);
    } else {
      faseAtual += 1;
      caixaFeedback.classList.add("oculto");
      prepararFase();
    }
  }, 1600);
}

// Lógica de erro: cubo bate e perde 1 vida
function processarErro(motivo) {
  bloqueadoParaAnimacao = true;
  vidas -= 1;
  atualizarPlacar();

  personagem.classList.add("bateu");
  obstaculo.textContent = respostaCerta;
  mostrarFeedback(false, `Bateu! ${motivo} ${textoExplicacao}`);

  setTimeout(() => {
    if (vidas <= 0) {
      finalizarJogo(false);
    } else {
      caixaFeedback.classList.add("oculto");
      prepararFase();
    }
  }, 2100);
}

// Começa ou reinicia o jogo
function iniciarJogo() {
  faseAtual = 1;
  vidas = VIDAS_INICIAIS;
  pontos = 0;
  jogoAtivo = true;
  tempoInicioPartida = Date.now();

  caixaFeedback.classList.add("oculto");
  areaAcaoPrincipal.classList.add("oculto");
  areaResposta.classList.remove("oculto");
  textoInstrucao.textContent = "Digite o resultado e aperte Pular!";

  prepararFase();
}

// Encerra a partida (vitória ou derrota) e avisa o portal
function finalizarJogo(venceu) {
  jogoAtivo = false;
  clearInterval(intervaloTempo);

  areaResposta.classList.add("oculto");
  areaAcaoPrincipal.classList.remove("oculto");
  botaoIniciar.textContent = "Jogar Novamente";

  if (venceu) {
    expressaoConta.textContent = "Vitória!";
    textoInstrucao.textContent = "Você completou todas as 10 fases da pista!";
    mostrarFeedback(true, `Parabéns! Você fechou a corrida com ${pontos} pontos.`);
  } else {
    expressaoConta.textContent = "Fim de Jogo";
    textoInstrucao.textContent = "Suas 3 vidas acabaram. Tente de novo!";
    mostrarFeedback(false, `Você chegou até a fase ${faseAtual} e fez ${pontos} pontos.`);
  }

  const tempoTotalMs = Date.now() - tempoInicioPartida;
  const pontuacaoMaxima = TOTAL_FASES * PONTOS_POR_ACERTO;

  // Contrato com o portal: envia o resultado final
  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: pontos,
      maxScore: pontuacaoMaxima,
      timeMs: tempoTotalMs,
      detail: { jogo: "corrida-dos-numeros" }
    },
    "*"
  );

  enviarAlturaPortal();
}

// Adiciona um dígito ao visor (máximo 3 algarismos)
function digitarNumero(digito) {
  if (!jogoAtivo || bloqueadoParaAnimacao) return;
  if (entradaUsuario.length < 3) {
    entradaUsuario += digito;
    atualizarVisor();
  }
}

// Apaga o último dígito
function apagarDigito() {
  if (!jogoAtivo || bloqueadoParaAnimacao) return;
  entradaUsuario = entradaUsuario.slice(0, -1);
  atualizarVisor();
}

// Alterna entre tema claro e escuro
function alternarTema(forcarTema) {
  if (forcarTema === "dark") {
    document.body.classList.add("tema-escuro");
  } else if (forcarTema === "light") {
    document.body.classList.remove("tema-escuro");
  } else {
    document.body.classList.toggle("tema-escuro");
  }
}

// Eventos dos botões na tela
botaoIniciar.addEventListener("click", iniciarJogo);
botaoTema.addEventListener("click", () => alternarTema());
botaoApagar.addEventListener("click", apagarDigito);
botaoPular.addEventListener("click", verificarResposta);

teclasNumericas.forEach((tecla) => {
  tecla.addEventListener("click", () => {
    digitarNumero(tecla.dataset.num);
  });
});

// Permite jogar também usando o teclado físico do computador
document.addEventListener("keydown", (evento) => {
  if (!jogoAtivo || bloqueadoParaAnimacao) return;

  if (evento.key >= "0" && evento.key <= "9") {
    digitarNumero(evento.key);
  } else if (evento.key === "Backspace") {
    apagarDigito();
  } else if (evento.key === "Enter") {
    verificarResposta();
  }
});

// Comunicação obrigatória com o portal da escola
function enviarAlturaPortal() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme" && dados.theme) {
    alternarTema(dados.theme);
  } else if (dados.type === "vrgame:fullscreen") {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }
});

window.addEventListener("resize", enviarAlturaPortal);

window.addEventListener("load", () => {
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
  enviarAlturaPortal();
});