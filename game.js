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
  textoInstrucao.textContent = "Digite o resultado antes que o bloco chegue!";

  prepararFase();
}

// Encerra a partida (vitória ou derrota)
function finalizarJogo(venceu) {
  jogoAtivo = false;
  clearInterval(intervaloTempo);

  areaResposta.classList.add("oculto");
  areaAcaoPrincipal.classList.remove("oculto");
  botaoIniciar.textContent = "Jogar Novamente";

  const tempoTotalSegundos = Math.floor((Date.now() - tempoInicioPartida) / 1000);

  if (venceu) {
    expressaoConta.textContent = "Parabéns! Você venceu!";
    textoInstrucao.textContent = `Você completou todas as fases em ${tempoTotalSegundos}s!`;
    mostrarFeedback(true, `Fim de jogo! Pontuação final: ${pontos} pontos.`);
  } else {
    expressaoConta.textContent = "Fim de Jogo!";
    textoInstrucao.textContent = "Suas vidas acabaram. Tente novamente!";
    mostrarFeedback(false, `Você chegou até a fase ${faseAtual} e fez ${pontos} pontos.`);
  }
}

// Função auxiliar para ajustar altura (caso esteja em um iframe/portal)
function enviarAlturaPortal() {
  if (window.parent !== window) {
    window.parent.postMessage({ altura: document.body.scrollHeight }, "*");
  }
}

// Adiciona um dígito à resposta do jogador
function digitarNumero(digito) {
  if (!jogoAtivo || bloqueadoParaAnimacao) return;
  if (entradaUsuario.length >= 4) return; // Limita a 4 dígitos

  entradaUsuario += digito;
  atualizarVisor();

  // Verifica automaticamente se a quantidade de dígitos bater com a resposta certa
  if (entradaUsuario.length === String(respostaCerta).length) {
    verificarResposta();
  }
}

// Apaga o último dígito
function apagarNumero() {
  if (!jogoAtivo || bloqueadoParaAnimacao) return;
  entradaUsuario = entradaUsuario.slice(0, -1);
  atualizarVisor();
}

// Eventos de clique na tela
botaoIniciar.addEventListener("click", iniciarJogo);
botaoApagar.addEventListener("click", apagarNumero);

if (botaoPular) {
  botaoPular.addEventListener("click", verificarResposta);
}

if (botaoTema) {
  botaoTema.addEventListener("click", () => {
    document.body.classList.toggle("tema-escuro");
  });
}

teclasNumericas.forEach((tecla) => {
  tecla.addEventListener("click", () => {
    digitarNumero(tecla.dataset.num);
  });
});

// Eventos do teclado físico
document.addEventListener("keydown", (evento) => {
  if (!jogoAtivo || bloqueadoParaAnimacao) return;

  if (evento.key >= "0" && evento.key <= "9") {
    digitarNumero(evento.key);
  } else if (evento.key === "Backspace") {
    apagarNumero();
  } else if (evento.key === "Enter") {
    verificarResposta();
  }
});