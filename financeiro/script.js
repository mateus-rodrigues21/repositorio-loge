/*controle finaceiro */
Chart.register(ChartDataLabels);


let grafico;

//selecionar os elementos do html
const formulario =
  document.getElementById("form-financeiro")
  ;

const descricao =
  document.getElementById("descricao");
const valor =
  document.getElementById("valor");
const tipo =
  document.getElementById("tipo");
const categoria =
  document.getElementById("categoria");

const filtroMes =
  document.getElementById("filtro-mes");

//selecionar os cartões
const totalReceitas =
  document.getElementById("total-receitas");
const totalDespesas =
  document.getElementById("total-despesas");
const saldoDisponivel =
  document.getElementById("saldo-disponivel");

//valores inicias
let receitas = 0;
let despesas = 0;
let movimentacaoEditando = null

let movimentacoes = [];

//formatar valores em reias 
function formatarDinheiro(numero) {
  return numero.toLocaleString("pt-BR",
    {


      style: "currency",
      currency: "BRL"

    });
}

//atualizar os cartões

function atualizarResumo() {
  let receitasMes = 0;
  let despesasMes = 0;

  filtrarPorMes().forEach(function (mov) {
    if (mov.categoria === "receita") {
      receitasMes += mov.quantia;
    } else {
      despesasMes += mov.quantia;
    }

  });

  totalReceitas.textContent =
    formatarDinheiro(receitasMes);

  totalDespesas.textContent =
    formatarDinheiro(despesasMes);

  saldoDisponivel.textContent =
    formatarDinheiro(receitasMes - despesasMes);

  atualizarMeta(receitasMes -
    despesasMes);

  if (grafico) {
    atualizarGrafico();
  }
}

//qunado clicar em adicionar
formulario.addEventListener("submit",
  function (evento) {

    evento.preventDefault();

    const valorDigitado =
      Number(valor.value);

    if (!Number.isFinite(valorDigitado) ||
      valorDigitado <= 0) {
      alert("Digite um valor válido!");
      return

    }

    //salva ediçã0 da movimentação

    if (movimentacaoEditando !== null) {

      movimentacaoEditando.nome =
        descricao.value;

      movimentacaoEditando.quantia =
        valorDigitado;

      movimentacaoEditando.categoria =
        tipo.value;

      movimentacaoEditando.classificacao =
        categoria.value;

      salvarDados();

      movimentacaoEditando = null;

      location.reload();

      return;
    }

    if (tipo.value === "receita") {
      receitas += valorDigitado;
    } else {
      despesas += valorDigitado;
    }

    //guadar movimentacoes
    const data = new
      Date().toLocaleDateString("pt-br");

    const movimentacao = {
      nome: descricao.value,
      quantia: valorDigitado,
      categoria: tipo.value,
      classificacao: categoria.value,
      data: data
    };

    movimentacoes.push(movimentacao);

    salvarDados();

    atualizarResumo();

    atualizarGraficoCategorias();

    adicionarHistorico(
      descricao.value,
      valorDigitado,
      tipo.value,
      data,
      movimentacao
    );

    formulario.reset();
  });

//mostrar valor inicias
atualizarResumo();

const listaMovimentacoes =
  document.getElementById("lista-movimentacoes");

//adicionar movimentsção ao histórico
function adicionarHistorico(nome, quantia, categoria, data, movimentacao) {

  const dataMovimentacoes =
    document.createElement("small");

  dataMovimentacoes.textContent = data ||
    "sem data";

  dataMovimentacoes.classList.add("data-movimentacao");

  const item =
    document.createElement("li");

  const texto =
    document.createElement("span");
  texto.textContent = nome;

  const textoCategoria =
    document.createElement("small");

  textoCategoria.textContent =
    movimentacao?.classificacao || "sem categoria";

  textoCategoria.classList.add("categoria-movimentacao");

  const dinheiro =
    document.createElement("span");
  dinheiro.classList.add(categoria);

  dinheiro.textContent =
    (categoria === "receita" ? "+ " : "-")

    + formatarDinheiro(quantia);

  //criar botão de excluir

  const botaoEditar =
    document.createElement("button");

  botaoEditar.textContent = "Editar";

  botaoEditar.classList.add("btn-editar");

  botaoEditar.addEventListener("click",
    function () {

      movimentacaoEditando = movimentacao;

      descricao.value = nome;
      valor.value = quantia;
      tipo.value = categoria;

      document.getElementById("categoria").value =
        movimentacao.classificacao;

      formulario.scrollIntoView({
        behavior: "smooth"
      });
    });


  //criar botão de excluir

  const botaoExcluir =
    document.createElement("button");

  botaoExcluir.textContent = "Excluir"

  botaoExcluir.classList.add("btn-excluir");

  botaoExcluir.addEventListener("click",
    function () {

      const indice =
        movimentacoes.indexOf(movimentacao);

      if (indice === -1) {
        return;
      }

      movimentacoes.splice(indice, 1);



      if (categoria === "receita") {
        receitas -= quantia;
      }
      else {
        despesas -= quantia;
      }
      item.remove();

      salvarDados();

      atualizarResumo();
    });

  item.appendChild(texto);
  texto.appendChild(dataMovimentacoes);
  texto.appendChild(textoCategoria);
  item.appendChild(dinheiro);

  const botoes =
    document.createElement("div");

  botoes.classList.add("botoes-acoes");

  botoes.appendChild(botaoEditar);
  botoes.appendChild(botaoExcluir);

  item.appendChild(botoes);

  listaMovimentacoes.appendChild(item);

}
//salvar movimentacoes
function salvarDados() {
  localStorage.setItem(
    "movimentacoes",
    JSON.stringify(movimentacoes)
  );
}

//carregar movimentacoes
function carregarDados() {

  const dados =
    localStorage.getItem("movimentacoes");

  if (dados) {
    movimentacoes = JSON.parse(dados);
    movimentacoes.forEach(function
      (mov) {

      if (mov.categoria === "receita") {
        receitas += mov.quantia;
      } else {
        despesas += mov.quantia;
      }

      adicionarHistorico(
        mov.nome,
        mov.quantia,
        mov.categoria,
        mov.data,
        mov
      );

    });

    atualizarResumo();

  }
}
carregarDados();

//botoes de filtros
const filtroTodas =
  document.getElementById("filtro-todas");

const filtroReceitas =
  document.getElementById("filtro-receitas");

const filtroDespesas =
  document.getElementById("filtro-despesas");

//filtrar movimentacoes
function filtrarMovimentacoes(filtro) {

  listaMovimentacoes.innerHTML = "";

  filtrarPorMes().forEach(function (mov) {


    if (filtro === "todas" ||
      mov.categoria === filtro) {

      adicionarHistorico(
        mov.nome,
        mov.quantia,
        mov.categoria,
        mov.data,
        mov
      );
    }
  });

}

//ativar botoes de filtros
filtroTodas.addEventListener("click",
  function () {
    filtrarMovimentacoes("todas");
  });

filtroReceitas.addEventListener("click",
  function () {
    filtrarMovimentacoes("receita");
  });
filtroDespesas.addEventListener("click",
  function () {
    filtrarMovimentacoes("despesa");
  });

//cria grafico financeiro
const graficoFinanceiro =
  document.getElementById("graficofinanceiro");

grafico = new
  Chart(graficoFinanceiro, {
    type: "doughnut",

    data: {
      labels: ["receitas", "despesas"],

      datasets: [{
        data: [receitas, despesas],

        backgroundColor: [
          "#22c55e",
          "#ef4444"
        ],

        borderWidth: 0

      }]

    },

    options: {
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: "#ffffff",
            usePointStyle: true,
            pointStyle: "circle",
            padding: 20,
            font: {
              size: 16,
              weight: "bold"
            }
          }
        },
        datalabels: {
          color: "#ffffff",
          font: {
            size: 16,
            weigth: "bold"
          },

          formatter: function (value,
            context) {

            const total =
              context.dataset.data.reduce(
                (a, b) => a + b, 0);

            if (total === 0 || value === 0) return "";

            return ((value / total) * 100).toFixed(0) + "%";
          }
        }
      }
    }

  });

function atualizarGrafico() {
  let receitasMes = 0;
  let despesasMes = 0;

  filtrarPorMes().forEach(function (mov) {
    if (mov.categoria === "receita") {
      receitasMes += mov.quantia;
    } else {
      despesasMes += mov.quantia;

    }

  });

  grafico.data.datasets[0].data = [
    receitasMes,
    despesasMes
  ];

  grafico.update();

}


//grafico de despesas por categoria 
const canvasCategoria =
  document.getElementById("graficoCategorias");


const graficoCategoria = new
  Chart(canvasCategoria, {
    type: "doughnut",

    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: [
          "#38bdf8",
          "#ef4444",
          "#22c55e",
          "#f59e0b",
          "#a855f7",
          "#ec4899",
          "#14b8a6",
          "#64748b"
        ],
        borderWidth: 0
      }]

    },
    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {

        datalabels: {
          color: "#ffffff",
          font: {
            size: 14,
            weight: "bold"
          },
          formatter: function (value, context) {
            const total =
              context.dataset.data.reduce(
                (a, b) => a + b, 0
              );

            if (total === 0 || value === 0)
              return "";

            return ((value / total) *
              100).toFixed(0) + "%";

          }
        },
        legend: {
          position: "bottom",
          labels: {
            color: "#ffffff",
            usePointStyle: true,
            pointStyle: "circle",
            padding: 20,
            font: {
              size: 16,
              weight: "bold"

            }
          }
        }
      }

    }

  });

function atualizarGraficoCategorias() {
  const categorias = {};

  filtrarPorMes().forEach(function (mov) {
    if (mov.categoria === "despesa") {
      const nome = mov.classificacao
        || "sem categoria";

      categorias[nome] =
        (categorias[nome] || 0) +
        mov.quantia;
    }

  });
  graficoCategoria.data.labels =
    Object.keys(categorias);

  graficoCategoria.data.datasets[0].data =
    Object.values(categorias);
  graficoCategoria.update();

}

atualizarGraficoCategorias();

//filtrar movimentação por mes
function filtrarPorMes() {

  const mesSelecionado =
    filtroMes.value;

  return movimentacoes.filter(function
    (item) {
    if (!mesSelecionado) {
      return true;

    }

    const [dia, mes, ano] = item.data.split("/");

    return `${ano}-${mes}` ===
      mesSelecionado;
  });
}

//ativar filtro mensal 
filtroMes.addEventListener("change",
  function () {
    filtrarMovimentacoes("todas");

    atualizarResumo();

    atualizarGraficoCategorias();

  });

//meta financeira mensal 

const valorMeta =
  document.getElementById("valor-meta");

const salvarMeta =
  document.getElementById("salvar-meta");

const valorEconomizado =
  document.getElementById("valor-economizado");

const progressoMeta =
  document.getElementById("progresso-meta");

const porcentagemMeta =
  document.getElementById("porcentagem-meta");

const statusMeta =
  document.getElementById("status-meta");

//salvar meta financeira 

salvarMeta.addEventListener("click",
  function () {
    const meta = Number(valorMeta.value);

    if (!Number.isFinite(meta) || meta <=
      0) {
      alert("Digite uma meta valida!");
      return;
    }

    localStorage.setItem("metaFinanceira",
      meta);

      atualizarResumo();

    alert("meta salva com sucesso!");
  });

//recuperar meta financeira salva

const metaSalva =
  localStorage.getItem("metaFinanceira");

if (metaSalva) {
  valorMeta.value = metaSalva;

}

//atualizar progresso de mata 

function atualizarMeta(saldo) {
  const meta = Number(

    localStorage.getItem("metaFinanceira")
  );

  if (meta <= 0) return;

  const economizado = Math.max(0,
    saldo);

  const porcentagem = Math.min(
    (economizado / meta) * 100, 100
  );

  document.getElementById("valor-economizado").
    textContent =
    formatarDinheiro(economizado);

  document.getElementById("progresso-meta").
    style.width =
    porcentagem + "%";

  document.getElementById("porcentagem-meta"

   ).textContent = 
   porcentagem.toFixed(0) + "% concluido";

   const restante = Math.max(0, meta - economizado);

   if (economizado >= meta) {
    document.getElementById("status-meta").textContent = 
    "parabéns! voce atingiu sua meta!";

    document.getElementById("status-meta").style.color = "#22c55e";
   } else {

    document.getElementById("status-meta").textContent = "faltam " + 
    formatarDinheiro(restante) + 
    " para atingir sua meta.";

    document.getElementById("status-meta").style.color = "#38bdf8";
   }

}

