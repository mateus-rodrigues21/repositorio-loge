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

//selecionar o mes atual automaticamente

const dataAtual = new Date();
filtroMes.value =
  dataAtual.getFullYear() + "-" +
  String(dataAtual.getMonth() +
    1).padStart(2, "0");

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

  atualizarLimite(despesasMes);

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

  dataMovimentacoes.textContent = "🗓️" + (data ||
    "sem data");

  dataMovimentacoes.classList.add("data-movimentacao");

  const item =
    document.createElement("li");

  const texto =
    document.createElement("span");
  texto.textContent = nome;

  const textoCategoria =
    document.createElement("small");

  textoCategoria.textContent = "🏷️" +
    (movimentacao?.classificacao || "sem categoria");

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

  botaoEditar.innerHTML = `
<svg width="18" height="18" viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="2">
<path d="m16 3 5 5-13 13H3v-5Z"/>
<path d="m13 6 5 5"/>
</svg>`;
  botaoEditar.title = "Editar";
  botaoEditar.setAttribute("aria-label", "Editar");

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

  botaoExcluir.innerHTML = `
<svg width="18" height="18" viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="2">
<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>
</svg>`;
  botaoExcluir.title = "Excluir";
  botaoExcluir.setAttribute("aria-label", "Excluir");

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
const filtroTodos =
  document.getElementById("filtro-todos");

const filtroReceitas =
  document.getElementById("filtro-receitas");

const filtroDespesas =
  document.getElementById("filtro-despesas");

//filtrar movimentacoes
let paginaAtual = 1;
const itensPorPagina = 5;

function filtrarMovimentacoes(filtro, pagina = 1) {
  paginaAtual = pagina;

  const pesquisa = document.getElementById
    ("pesquisa-movimentacao")
    .value.toLowerCase().trim();

  listaMovimentacoes.innerHTML = "";

  let contador = 0;

  const inicio = (paginaAtual - 1) * itensPorPagina;
  const fim = inicio + itensPorPagina;

  filtrarPorMes().forEach(function (mov) {


    if ((filtro === "todos" ||
      mov.categoria === filtro) && mov.nome.
        toLowerCase().includes(pesquisa)) {

      contador++;

      if (contador > inicio && contador <= fim) {

        adicionarHistorico(
          mov.nome,
          mov.quantia,
          mov.categoria,
          mov.data,
          mov
        );
      }
    }
  });

  document.getElementById("contador-resultados")
    .textContent = contador === 0
      ? "Nenhuma movimentação encontradas"
      : contador === 1
        ? "1 movimentação encontrada"
        : contador + " movimentações encontradas";

  if (contador === 0) {
    listaMovimentacoes.innerHTML = `
        <li class="sem-resultados">
            <span>🔍</span>
            <h3>Nenhuma movimentação encontrada</h3>
            <p>Tente pesquisar por outro nome.</p>
        </li>
    `;
  }
  criarPaginacao(contador, filtro);

}


function criarPaginacao(total, filtro) {

  const paginacao = document.getElementById("paginacao");

  paginacao.innerHTML = "";

  const totalPaginas = Math.ceil(total / itensPorPagina);

  const primeiro = (paginaAtual - 1) * itensPorPagina + 1;

  const ultimo = Math.min(paginaAtual * itensPorPagina, total);

  document.getElementById("infoPaginacao").textContent =
    total === 0
      ? "Nenhuma movimentação"
      : `Mostrando ${primeiro}–${ultimo} de ${total} movimentações`;

  for (let i = 1; i <= totalPaginas; i++) {

    const botao = document.createElement("button");

    botao.textContent = i;

    if (i === paginaAtual) {
      botao.classList.add("ativo");
    }

    botao.addEventListener("click", function () {
      filtrarMovimentacoes(filtro, i);
    });

    paginacao.appendChild(botao);
  }
}

//ativar botoes de filtros
filtroTodos.addEventListener("click",
  function () {
    filtrarMovimentacoes("todos");
  });

filtroReceitas.addEventListener("click",
  function () {
    filtrarMovimentacoes("receita");
  });
filtroDespesas.addEventListener("click",
  function () {
    filtrarMovimentacoes("despesa");
  });

//pesquisa de movimentacões
document.getElementById("pesquisa-movimentacao")
  .addEventListener("input", function () {
    filtrarMovimentacoes("todos");
  });

//cria grafico financeiro
const graficoFinanceiro =
  document.getElementById("graficofinanceiro");

grafico = new
  Chart(graficoFinanceiro, {
    type: "bar",

    data: {
      labels: [
        "Jan", "Fev", "Mar", "Abr",
        "Mai", "Jun", "Jul", "Ago",
        "Set", "Out", "Nov", "Dez"
      ],

      datasets: [
        {
          label: "Receitas",
          data: Array(12).fill(0),
          backgroundColor: "#2563eb",
          borderRadius: 6,
          maxBarThickness: 25
        },
        {
          label: "Despesas",
          data: Array(12).fill(0),
          backgroundColor: "#f87171",
          borderRadius: 6,
          maxBarThickness: 25
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: "#475569"
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            color: "#e2e8f0"
          },
          ticks: {
            color: "#475569",
            stepSize: 1000,
            callback: function (value) {
              return "R$ " + value.toLocaleString("pt-BR");
            }
          }
        }
      },
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: "#334155",
            usePointStyle: true,
            pointStyle: "circle",
            padding: 20,
            font: {
              size: 12,
              weight: "bold"
            }
          }
        },

        datalabels: {
          display: false
        },

        tooltip: {
          backgroundColor: "#1e293b",
          titleColor: "#ffffff",
          bodyColor: "#ffffff",
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: function (context) {
              return context.dataset.label + ": " +
                context.parsed.y.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL"
                });
            }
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

  const receitasAno = Array(12).fill(0);
  const despesasAno = Array(12).fill(0);

  const anoAtual = filtroMes.value
    ? Number(filtroMes.value.split("-")[0])
    : new Date().getFullYear();

  movimentacoes.forEach(function (mov) {

    const [dia, mes, ano] = mov.data.split("/");

    if (Number(ano) !== anoAtual) return;

    const indice = Number(mes) - 1;

    if (mov.categoria === "receita") {
      receitasAno[indice] += Number(mov.quantia);
    } else {
      despesasAno[indice] += Number(mov.quantia);
    }

  });

  grafico.data.datasets[0].data = receitasAno;
  grafico.data.datasets[1].data = despesasAno;

  grafico.update();

  //relatorio financeiro mensal 

  let saldoMes = receitasMes - despesasMes;

  let economia = receitasMes > 0
    ? (saldoMes / receitasMes) * 100 : 0;

  console.log("Relatorio funcianando",
    receitasMes, despesasMes);

  document.getElementById("relatorioReceitas").textContent
    =
    receitasMes.toLocaleString("pt-br", {
      style: "currency",
      currency: "BRL"
    });

  document.getElementById("relatorioDespesas").
    textContent =
    despesasMes.toLocaleString("pt-br", {
      style: "currency",
      currency: "BRL"
    });

  document.getElementById("relatorioSaldo").
    textContent =
    saldoMes.toLocaleString("pt-br", {
      style: "currency",
      currency: "BRL"
    });

  document.getElementById("taxaEconomia").
    textContent =
    economia.toFixed(1) + "%";

}

//grafico de despesas por categoria 
const canvasCategoria =
  document.getElementById("graficoCategorias");


const graficoCategoria = new
  Chart(canvasCategoria, {
    type: "doughnut",

    plugins: [{
      id: "espacoLegenda",
      beforeInit(Chart) {
        const fitOriginal =
          Chart.legend.fit;

        Chart.legend.fit = function () {
          fitOriginal.call(this);
          this.width += 30;
        };
      }
    }],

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
      radius: "85%",
      layout: {
        padding: {
          left: 0,
          right: 0,
        }
      },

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
          position: "left",
          labels: {
            color: "#334155",
            usePointStyle: true,
            pointStyle: "circle",
            padding: 25,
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
    filtrarMovimentacoes("todos");

    atualizarResumo();

    atualizarGraficoCategorias();

    atualizarHistoricoRelatorio();
    atualizarPeriodoRelatorio();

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

//limite de gasto mensais

let limiteMensal = Number(
  localStorage.getItem("limiteMensal")
) || 0;

const campoLimite =
  document.getElementById("valor-limite");

campoLimite.value = limiteMensal || "";

document.getElementById("salvar-limite")
  .addEventListener("click", function () {
    const valor =
      Number(campoLimite.value);
    if (valor <= 0 || !
      Number.isFinite(valor)) {
      alert("Digite um limite valido!");
      return;
    }

    limiteMensal = valor;

    localStorage.setItem("limiteMensal", limiteMensal);
    alert("limite salvo com sucesso!");

  });

function atualizarLimite(despesas) {
  const limite = Number(
    localStorage.getItem("limiteMensal")
  ) || 0;

  const porcentagem = limite > 0 ? (despesas / limite) * 100
    : 0;

  document.getElementById("total-gasto").textContent
    = "total gasto: " +
    formatarDinheiro(despesas);

  document.getElementById("progresso-limite").style.width =
    Math.min(porcentagem, 100) + "%";

  document.getElementById("porcentagem-limite").textContent
    = porcentagem.toFixed(0) + "%  utilizado";

  const barraLimite =
    document.getElementById("progresso-limite"
    );
  if (porcentagem >= 100) {
    barraLimite.style.background = "#ef4444";
  } else if (porcentagem >= 80) {
    barraLimite.style.background = "#eab308";
  } else {
    barraLimite.style.background = "#22c55e";
  };

  const statusLimite =
    document.getElementById("status-limite");

  statusLimite.classList.remove("limite-ok",
    "limite-excedido"
  );

  const restante = limite - despesas;

  if (limite <= 0) {
    statusLimite.textContent = "Defina seu limite mensal.";

    statusLimite.style.color = "#38bdf8";

  } else if (restante < 0) {
    statusLimite.textContent =

      "limite ultrapassado em " +

      formatarDinheiro(Math.abs(restante));

    statusLimite.style.color = "#ef4444";

    statusLimite.classList.remove("limite-0k");

    statusLimite.classList.add("limite-exedido");

  } else {
    statusLimite.textContent =
      "Disponivel para gastar: " +
      formatarDinheiro(restante);

    statusLimite.style.color = "#22c55e";

    statusLimite.classList.remove("limite-exedido");

    statusLimite.classList.add("limite-ok");
  }
}

//atualização inicial do relatorio 

atualizarGrafico();

//botão pdf

const botaoExportar =
  document.getElementById("exportarRelatorio");

botaoExportar.addEventListener("click",
  function () {
    atualizarHistoricoRelatorio();

    atualizarPeriodoRelatorio();

    window.print();
  });

//periodo do relatorio financeiro 

function atualizarPeriodoRelatorio() {

  const mes =
    document.getElementById("filtro-mes").value;

  if (!mes) return;

  const data = new Date(mes +
    "-01T12:00:00");

  document.getElementById("periodoRelatorio").
    textContent =
    data.toLocaleDateString("pt-br",
      {
        month: "long",
        year: "numeric"
      });
}

document.getElementById("filtro-mes")
  .addEventListener("change",
    atualizarPeriodoRelatorio);

atualizarPeriodoRelatorio();

function atualizarHistoricoRelatorio() {
  const tabela =
    document.getElementById("historicoRelatorio");

  if (!tabela) return;

  tabela.innerHTML = "";
  const lista = filtrarPorMes();

  lista.forEach(function (mov) {
    const linha =
      document.createElement("tr");

    const campos = [
      mov.data,
      mov.nome,
      mov.categoria,
      formatarDinheiro(mov.quantia)
    ];

    campos.forEach(function (valor, indice) {
      const celula =
        document.createElement("td");
      celula.textContent = valor ?? "";

      if (indice === 2 || indice === 3) {
        if (mov.categoria === "receita") {
          celula.classList.add("receita");
        } else if (mov.categoria === "despesa") {
          celula.classList.add("despesa");

        }
      }

      linha.appendChild(celula);
    });
    tabela.appendChild(linha);
  });

}

atualizarHistoricoRelatorio();
atualizarPeriodoRelatorio();

filtroMes.dispatchEvent(new Event("change"));

//sistema de backup financeiro 

const expertarBachup =
  document.getElementById("exportarBackup");

const restauraBackup =
  document.getElementById("restaurarBackup");

const arquivoBackup =
  document.getElementById("arquivoBackup");

exportarBackup.addEventListener("click",
  function () {

    const dados =
      JSON.stringify(movimentacoes, null, 2);

    const arquivo = new Blob([dados], {
      type: "application/json"
    });

    const link =
      document.createElement("a");

    link.href = URL.createObjectURL(arquivo);

    link.download =
      "backup-financeiro.json";

    link.click();

    URL.revokeObjectURL(link.href);

  });

restaurarBackup.addEventListener("click",
  function () {
    arquivoBackup.click();

  });

arquivoBackup.addEventListener("change",
  function () {

    const arquivo =
      arquivoBackup.files[0];

    if (!arquivo) return;

    const leitor = new FileReader();

    leitor.onload = function () {
      try {

        const dados =
          JSON.parse(leitor.result);

        if (!Array.isArray(dados)) {
          alert("formato de backup inválido!");
          return

        }

        const confirmar = confirm(
          "Deseja substituir as movimentações atuais pelo backup?"
        );

        if (!confirmar) return;

        movimentacoes = dados;

        salvarDados();

        alert("Backup restaurado com sucesso!");

        location.reload();

      } catch (erro) {
        alert("Arquivo de backup inválido!");
      }

    };

    leitor.readAsText(arquivo);
  });

const btnClientes = document.getElementById("btn-clientes");
const btnDashboard = document.getElementById("btn-dashboard");

const paginaClientes = document.getElementById("pagina-clientes");
const paginaDashboard = document.getElementById("pagina-dashboard");

btnClientes.addEventListener("click", function () {
  paginaDashboard.hidden = true;
  paginaClientes.hidden = false;

  btnDashboard.classList.remove("ativo");
  btnClientes.classList.add("ativo");

  paginaFornecedores.hidden = true;

  btnFornecedores.classList.remove("ativo");

  paginaEstoque.hidden = true;
  btnEstoque.classList.remove("ativo");

  paginaVendas.hidden = true;
btnVendas.classList.remove("ativo");

});


btnDashboard.addEventListener("click", function () {
  paginaClientes.hidden = true;
  paginaDashboard.hidden = false;

  btnClientes.classList.remove("ativo");
  btnDashboard.classList.add("ativo");

  paginaFornecedores.hidden = true;

  btnFornecedores.classList.remove("ativo");

  paginaEstoque.hidden = true;
  btnEstoque.classList.remove("ativo");

  paginaVendas.hidden = true;
btnVendas.classList.remove("ativo");

});

// Cadastro de clientes

const formClientes = document.getElementById("form-clientes");

const nomeCliente = document.getElementById("nome-cliente");

const documentoCliente = document.getElementById("documento-cliente");

const telefoneCliente = document.getElementById("telefone-cliente");

const emailCliente = document.getElementById("email-cliente");

const enderecoCliente = document.getElementById("endereco-cliente");

const listaClientes = document.getElementById("lista-clientes");

const pesquisarCliente = document.getElementById("pesquisar-cliente");

let clientes = JSON.parse(
  localStorage.getItem("fintrackClientes")
) || [];

let clienteEditando = null

formClientes.addEventListener("submit", function (event) {

  event.preventDefault();

  const novoCliente = {
    id: Date.now(),
    nome: nomeCliente.value.trim(),
    documento: documentoCliente.value.trim(),
    telefone: telefoneCliente.value.trim(),
    email: emailCliente.value.trim(),
    endereco: enderecoCliente.value.trim()
  };

  if (!novoCliente.nome) {
    alert("Informe o nome do cliente!");
    return;
  }

  if (clienteEditando !== null) {

    const index = clientes.findIndex(function (item) {
      return item.id === clienteEditando;
    });

    if (index !== -1) {
      novoCliente.id = clienteEditando;
      clientes[index] = novoCliente;
    }

    clienteEditando = null;

  } else {

    clientes.push(novoCliente);

  }

  localStorage.setItem(
    "fintrackClientes",
    JSON.stringify(clientes)
  );

  document.getElementById("cadastrar-cliente")
    .textContent = "+ Cadastrar cliente";

  mostrarClientes();

  alert("Cliente salvo com sucesso!");

});

function mostrarClientes() {

  document.getElementById("total-clientes")
    .textContent = clientes.length;

  listaClientes.innerHTML = "";

  clientes.forEach(function (cliente) {

    const linha = document.createElement("tr");

    const dados = [
      cliente.nome,
      cliente.documento,
      cliente.telefone,
      cliente.email
    ];

    dados.forEach(function (dado) {
      const coluna = document.createElement("td");
      coluna.textContent = dado;
      linha.appendChild(coluna);
    });

    const colunaAcoes = document.createElement("td");

    const botoes = document.createElement("div");
    botoes.className = "acoes-clientes";

    const btnEditar = document.createElement("button");
    btnEditar.innerHTML = `
<svg width="16" height="16"
viewBox="0 0 24 24" fill="none"
stroke="currentColor" stroke-width="2"
stroke-linecap="round" stroke-linejoin="round">
<path d="M16 4a2.8 2.8 0 0 1 4 4L9 19l-5 1 1-5Z"/>
</svg>`;

    btnEditar.addEventListener("click", function () {

      clienteEditando = cliente.id;

      nomeCliente.value = cliente.nome;
      documentoCliente.value = cliente.documento;
      telefoneCliente.value = cliente.telefone;
      emailCliente.value = cliente.email;
      enderecoCliente.value = cliente.endereco;

      document.getElementById("cadastrar-cliente")
        .textContent = "Salvar alterações";

      formClientes.scrollIntoView({
        behavior: "smooth"
      });

    });

    btnEditar.title = "Editar cliente";

    btnEditar.setAttribute("aria-label", "Editar cliente");
    btnEditar.className = "editar-cliente";

    const btnExcluir = document.createElement("button");
    btnExcluir.innerHTML = `
<svg width="16" height="16"
viewBox="0 0 24 24" fill="none"
stroke="currentColor" stroke-width="2"
stroke-linecap="round" stroke-linejoin="round">
<path d="M3 6h18"/>
<path d="M8 6V3h8v3"/>
<path d="M5 6l1 15h12l1-15"/>
<path d="M10 10v7"/>
<path d="M14 10v7"/>
</svg>`;

    btnExcluir.title = "Excluir cliente";
    btnExcluir.setAttribute("aria-label", "Excluir cliente");
    btnExcluir.className = "excluir-cliente";

    btnExcluir.addEventListener("click", function () {

      const confirmar = confirm(
        "Deseja realmente excluir este cliente?"
      );

      if (confirmar) {

        clientes = clientes.filter(function (item) {
          return item.id !== cliente.id;
        });

        localStorage.setItem(
          "fintrackClientes",
          JSON.stringify(clientes)
        );

        mostrarClientes();
      }

    });

    botoes.appendChild(btnEditar);
    botoes.appendChild(btnExcluir);

    colunaAcoes.appendChild(botoes);
    linha.appendChild(colunaAcoes);

    listaClientes.appendChild(linha);

  });

}

mostrarClientes();

pesquisarCliente.addEventListener("input", function () {

  const pesquisa = pesquisarCliente.value.toLowerCase().trim();

  const linhas = listaClientes.querySelectorAll("tr");

  linhas.forEach(function (linha) {

    const texto = linha.textContent.toLowerCase();

    linha.hidden = !texto.includes(pesquisa);

  });

});

// Máscara de telefone

telefoneCliente.addEventListener("input", function () {

  let valor = this.value.replace(/\D/g, "");

  valor = valor.slice(0, 11);

  valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");

  valor = valor.replace(/(\d)(\d{4})$/, "$1-$2");

  this.value = valor;

});

// Máscara de CPF e CNPJ

documentoCliente.addEventListener("input", function () {

  let valor = this.value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 14);

  if (valor.length <= 11 && /^\d*$/.test(valor)) {

    valor = valor.replace(/^(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

  } else {

    valor = valor.replace(/^(.{2})(.)/, "$1.$2");
    valor = valor.replace(/^(.{6})(.)/, "$1.$2");
    valor = valor.replace(/^(.{10})(.)/, "$1/$2");
    valor = valor.replace(/^(.{15})(.)/, "$1-$2");

  }

  this.value = valor;

});

// Navegação de fornecedores

const btnFornecedores = document.getElementById("btn-fornecedores");

const paginaFornecedores = document.getElementById("pagina-fornecedores");

btnFornecedores.addEventListener("click", function () {

  paginaDashboard.hidden = true;
  paginaClientes.hidden = true;
  paginaFornecedores.hidden = false;

  btnDashboard.classList.remove("ativo");
  btnClientes.classList.remove("ativo");
  btnFornecedores.classList.add("ativo");

  paginaEstoque.hidden = true;
  btnEstoque.classList.remove("ativo");

  paginaVendas.hidden = true;
btnVendas.classList.remove("ativo");

});

// Navegação de estoque

const btnEstoque = document.getElementById("btn-estoque");

const paginaEstoque = document.getElementById("pagina-estoque");

btnEstoque.addEventListener("click", function () {

  paginaDashboard.hidden = true;
  paginaClientes.hidden = true;
  paginaFornecedores.hidden = true;
  paginaEstoque.hidden = false;

  btnDashboard.classList.remove("ativo");
  btnClientes.classList.remove("ativo");
  btnFornecedores.classList.remove("ativo");
  btnEstoque.classList.add("ativo");

  paginaVendas.hidden = true;
btnVendas.classList.remove("ativo");let 

});

// Navegação de vendas

const btnVendas = document.getElementById("btn-vendas");

const paginaVendas = document.getElementById("pagina-vendas");

btnVendas.addEventListener("click", function () {

    paginaDashboard.hidden = true;
    paginaClientes.hidden = true;
    paginaFornecedores.hidden = true;
    paginaEstoque.hidden = true;
    paginaVendas.hidden = false;

    btnDashboard.classList.remove("ativo");
    btnClientes.classList.remove("ativo");
    btnFornecedores.classList.remove("ativo");
    btnEstoque.classList.remove("ativo");
    btnVendas.classList.add("ativo");

});

// Cadastro de fornecedores

const formFornecedores = document.getElementById("form-fornecedores");

const nomeFornecedor = document.getElementById("nome-fornecedor");

const documentoFornecedor = document.getElementById("documento-fornecedor");

const telefoneFornecedor = document.getElementById("telefone-fornecedor");

const emailFornecedor = document.getElementById("email-fornecedor");

const responsavelFornecedor = document.getElementById("responsavel-fornecedor");

const produtoFornecedor = document.getElementById("produto-fornecedor");

const enderecoFornecedor = document.getElementById("endereco-fornecedor");

const listaFornecedores = document.getElementById("lista-fornecedores");

const pesquisarFornecedor = document.getElementById("pesquisar-fornecedor");

let fornecedores = JSON.parse(
  localStorage.getItem("fintrackFornecedores")
) || [];

let fornecedorEditando = null;

formFornecedores.addEventListener("submit", function (event) {

  event.preventDefault();

  const novoFornecedor = {
    id: Date.now(),
    nome: nomeFornecedor.value.trim(),
    documento: documentoFornecedor.value.trim(),
    telefone: telefoneFornecedor.value.trim(),
    email: emailFornecedor.value.trim(),
    responsavel: responsavelFornecedor.value.trim(),
    produto: produtoFornecedor.value.trim(),
    endereco: enderecoFornecedor.value.trim()
  };

  if (!novoFornecedor.nome) {
    alert("Informe o nome da empresa!");
    return;
  }

  if (fornecedorEditando !== null) {

    const index = fornecedores.findIndex(function (item) {
      return item.id === fornecedorEditando;
    });

    if (index !== -1) {
      novoFornecedor.id = fornecedorEditando;
      fornecedores[index] = novoFornecedor;
    }

    fornecedorEditando = null;

  } else {

    fornecedores.push(novoFornecedor);

  }

  localStorage.setItem(
    "fintrackFornecedores",
    JSON.stringify(fornecedores)
  );

  formFornecedores.reset();

  formFornecedores.querySelector('button[type="submit"]')
    .textContent = "+ Cadastrar fornecedor";

  mostrarFornecedores();

  alert("Fornecedor cadastrado com sucesso!");

});

function mostrarFornecedores() {

  document.getElementById("total-fornecedores")
    .textContent = fornecedores.length;

  listaFornecedores.innerHTML = "";

  const pesquisa = pesquisarFornecedor.value.toLowerCase().trim();

  const fornecedoresFiltrados = fornecedores.filter(function (fornecedor) {

    return fornecedor.nome.toLowerCase().includes(pesquisa) ||
      fornecedor.documento.includes(pesquisa) ||
      fornecedor.telefone.includes(pesquisa) ||
      fornecedor.produto.toLowerCase().includes(pesquisa);

  });

  fornecedoresFiltrados.forEach(function (fornecedor) {

    const linha = document.createElement("tr");

    const dados = [
      fornecedor.nome,
      fornecedor.documento,
      fornecedor.telefone,
      fornecedor.produto
    ];

    dados.forEach(function (dado) {

      const coluna = document.createElement("td");

      coluna.textContent = dado;

      linha.appendChild(coluna);

    });

    const colunaAcoes = document.createElement("td");

    const botoes = document.createElement("div");
    botoes.className = "acoes-clientes";

    const btnEditar = document.createElement("button");
    btnEditar.className = "editar-cliente";
    btnEditar.innerHTML = "&#9998;";
    btnEditar.title = "Editar fornecedor";

    btnEditar.addEventListener("click", function () {

      fornecedorEditando = fornecedor.id;

      nomeFornecedor.value = fornecedor.nome;
      documentoFornecedor.value = fornecedor.documento;
      telefoneFornecedor.value = fornecedor.telefone;
      emailFornecedor.value = fornecedor.email;
      responsavelFornecedor.value = fornecedor.responsavel;
      produtoFornecedor.value = fornecedor.produto;
      enderecoFornecedor.value = fornecedor.endereco;

      formFornecedores.querySelector('button[type="submit"]')
        .textContent = "Salvar alterações";

      formFornecedores.scrollIntoView({
        behavior: "smooth"
      });

    });

    const btnExcluir = document.createElement("button");
    btnExcluir.className = "excluir-cliente";
    btnExcluir.innerHTML = "&#128465;";
    btnExcluir.title = "Excluir fornecedor";

    btnExcluir.addEventListener("click", function () {

      if (confirm("Deseja excluir este fornecedor?")) {

        fornecedores = fornecedores.filter(function (item) {
          return item.id !== fornecedor.id;
        });

        localStorage.setItem(
          "fintrackFornecedores",
          JSON.stringify(fornecedores)
        );

        mostrarFornecedores();

      }

    });

    botoes.appendChild(btnEditar);
    botoes.appendChild(btnExcluir);

    colunaAcoes.appendChild(botoes);

    linha.appendChild(colunaAcoes);

    listaFornecedores.appendChild(linha);

  });

}

mostrarFornecedores();

pesquisarFornecedor.addEventListener("input", function () {
  mostrarFornecedores();
});

// Gráfico de movimentação de estoque

const graficoEstoque = new Chart(
  document.getElementById("grafico-estoque"),
  {
    type: "bar",

    data: {
      labels: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],

      datasets: [
        {
          label: "Entradas",
          data: [0, 0, 0, 0, 0, 0, 0],
          backgroundColor: "#1e3a8a",
          borderRadius: 5
        },
        {
          label: "Saídas",
          data: [0, 0, 0, 0, 0, 0, 0],
          backgroundColor: "#60a5fa",
          borderRadius: 5
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          position: "bottom",
          labels: {
            usePointStyle: true,
            color: "#334155",
            padding: 20
          }
        }
      },

      scales: {
        y: {
          beginAtZero: true,
          suggestedMax: 10,
          ticks: {
            precision: 0
          }
        },

        x: {
          grid: {
            display: false
          }
        }
      }
    }
  }
);

// Atualizar gráfico de estoque

function atualizarGraficoEstoque() {

  const entradas = [0, 0, 0, 0, 0, 0, 0];
  const saidas = [0, 0, 0, 0, 0, 0, 0];

  const inicioSemana = new Date();
  inicioSemana.setHours(0, 0, 0, 0);

  inicioSemana.setDate(
    inicioSemana.getDate() -
    (inicioSemana.getDay() + 6) % 7
  );

  const fimSemana = new Date(inicioSemana);
  fimSemana.setDate(fimSemana.getDate() + 7);

  movimentacoesEstoque.forEach(function (mov) {

    const data = new Date(mov.data);

    if (data >= inicioSemana && data < fimSemana) {

      const dia = (data.getDay() + 6) % 7;

      if (mov.tipo === "entrada") {
        entradas[dia] += mov.quantidade;
      }

      if (mov.tipo === "saida") {
        saidas[dia] += mov.quantidade;
      }

    }

  });

  graficoEstoque.data.datasets[0].data = entradas;
  graficoEstoque.data.datasets[1].data = saidas;

  graficoEstoque.update();

}

// Janela de cadastro de produtos

const btnNovoProduto = document.getElementById("btn-novo-produto");

const modalProduto = document.getElementById("modal-produto");

const cancelarProduto = document.getElementById("cancelar-produto");

// Abrir janela

btnNovoProduto.addEventListener("click", function () {
  produtoEditando = null;
  formProduto.reset();
  modalProduto.showModal();
});

// Fechar janela

cancelarProduto.addEventListener("click", function () {
  modalProduto.close();
});

// Cadastro de produtos

const formProduto = document.getElementById("form-produto");

let produtosEstoque = JSON.parse(
  localStorage.getItem("produtosEstoque")
) || [];

let produtoEditando = null;

let movimentacoesEstoque = JSON.parse(
  localStorage.getItem("movimentacoesEstoque")
) || [];

formProduto.addEventListener("submit", function (event) {

  event.preventDefault();

  const produto = {
    id: Date.now(),

    nome: document.getElementById("nome-produto").value.trim(),

    categoria: document.getElementById("categoria-produto").value.trim(),

    quantidade: Number(document.getElementById("quantidade-produto").value),

    minimo: Number(document.getElementById("minimo-produto").value),

    custo: Number(document.getElementById("custo-produto").value),

    venda: Number(document.getElementById("venda-produto").value)
  };

  if (produtoEditando !== null) {

    produto.id = produtoEditando;

    const index = produtosEstoque.findIndex(
      p => p.id === produtoEditando
    );

    if (index !== -1) {
      produtosEstoque[index] = produto;
    }

    produtoEditando = null;

  } else {

    produtosEstoque.push(produto);

  }

  localStorage.setItem(
    "produtosEstoque",
    JSON.stringify(produtosEstoque)
  );

  formProduto.reset();

  modalProduto.close();

  exibirProdutos();

  atualizarResumoEstoque();

});

// Exibir produtos cadastrados

const listaProdutos = document.getElementById("lista-produtos");

function exibirProdutos() {

  listaProdutos.innerHTML = "";

  const pesquisa = document.getElementById("pesquisar-produto").value.toLowerCase();

  const produtosFiltrados = produtosEstoque.filter(function (produto) {
    return produto.nome.toLowerCase().includes(pesquisa) ||
      produto.categoria.toLowerCase().includes(pesquisa);
  });

  if (produtosFiltrados.length === 0) {
    listaProdutos.innerHTML = `
            <tr>
                <td colspan="7">
                    Nenhum produto cadastrado
                </td>
            </tr>
        `;
    return;
  }

  produtosFiltrados.forEach(function (produto) {

    const linha = document.createElement("tr");

    const valores = [
      produto.nome,
      produto.categoria,
      produto.quantidade,
      "R$ " + produto.custo.toFixed(2),
      "R$ " + produto.venda.toFixed(2),

    ];

    valores.forEach(function (valor) {
      const coluna = document.createElement("td");
      coluna.textContent = valor;
      linha.appendChild(coluna);
    });

    const situacao = document.createElement("td");

    if (produto.quantidade <= 0) {
      situacao.textContent = "Sem estoque";
      situacao.className = "estoque-zerado";
    } else if (produto.quantidade <= produto.minimo ?? 5) {
      situacao.textContent = "Estoque baixo";
      situacao.className = "estoque-baixo";
    } else {
      situacao.textContent = "Estoque OK";
      situacao.className = "estoque-ok";
    }

    linha.appendChild(situacao);

    const acoes = document.createElement("td");

    acoes.innerHTML = `
    <div class="acoes-estoque">

        <button class="btn-entrada" title="Entrada">
            <i class="fa-solid fa-arrow-down"></i>
        </button>

        <button class="btn-saida" title="Saída">
            <i class="fa-solid fa-arrow-up"></i>
        </button>

        <button class="btn-editar-produto" title="Editar">
            <i class="fa-solid fa-pen"></i>
        </button>

        <button class="btn-excluir-produto" title="Excluir">
            <i class="fa-solid fa-trash"></i>
        </button>

    </div>
`;

    linha.appendChild(acoes);

    acoes.querySelector(".btn-entrada")
      .addEventListener("click", function () {

        const quantidade = Number(
          prompt("Quantidade de entrada:")
        );

        if (!Number.isInteger(quantidade) || quantidade <= 0) {
          return;
        }

        produto.quantidade += quantidade;



        movimentacoesEstoque.push({
          produtoId: produto.id,
          tipo: "entrada",
          quantidade: quantidade,
          data: new Date().toISOString()
        });

        localStorage.setItem(
          "movimentacoesEstoque",
          JSON.stringify(movimentacoesEstoque)
        );

        localStorage.setItem(
          "produtosEstoque",
          JSON.stringify(produtosEstoque)
        );

        exibirProdutos();
        atualizarResumoEstoque();

      });

    acoes.querySelector(".btn-editar-produto")
      .addEventListener("click", function () {

        produtoEditando = produto.id;

        document.getElementById("nome-produto").value = produto.nome;

        document.getElementById("categoria-produto").value = produto.categoria;

        document.getElementById("quantidade-produto").value = produto.quantidade;

        document.getElementById("custo-produto").value = produto.custo;

        document.getElementById("venda-produto").value = produto.venda;

        document.getElementById("minimo-produto").value = produto.minimo ?? 5;

        modalProduto.showModal();

      });

    acoes.querySelector(".btn-excluir-produto")
      .addEventListener("click", function () {

        if (!confirm("Deseja excluir este produto?")) {
          return;
        }

        produtosEstoque = produtosEstoque.filter(
          p => p.id !== produto.id
        );

        localStorage.setItem(
          "produtosEstoque",
          JSON.stringify(produtosEstoque)
        );

        exibirProdutos();
        atualizarResumoEstoque();

      });

    listaProdutos.appendChild(linha);

    linha.appendChild(acoes);

    acoes.querySelector(".btn-saida")
      .addEventListener("click", function () {

        const quantidade = Number(
          prompt("Quantidade de saída:")
        );

        if (!Number.isInteger(quantidade) || quantidade <= 0) {
          return;
        }

        if (quantidade > produto.quantidade) {
          alert("Estoque insuficiente!");
          return;
        }

        produto.quantidade -= quantidade;

        movimentacoesEstoque.push({
          produtoId: produto.id,
          tipo: "saida",
          quantidade: quantidade,
          data: new Date().toISOString()
        });

        localStorage.setItem(
          "movimentacoesEstoque",
          JSON.stringify(movimentacoesEstoque)
        );

        localStorage.setItem(
          "produtosEstoque",
          JSON.stringify(produtosEstoque)
        );

        exibirProdutos();
        atualizarResumoEstoque();

      });

  });
}

exibirProdutos();

// Atualizar resumo do estoque

function atualizarResumoEstoque() {

  let valorTotal = 0;

  let totalVenda = 0;
  let lucroEstimado = 0;
  let estoqueBaixo = 0;

  produtosEstoque.forEach(function (produto) {

    valorTotal += produto.quantidade * produto.custo;

    totalVenda += produto.quantidade * produto.venda;

lucroEstimado += produto.quantidade * 
    (produto.venda - produto.custo);

if (produto.quantidade <= (produto.minimo ?? 5)) {
    estoqueBaixo++;
}

const alertaEstoque = document.getElementById("alerta-estoque");

const listaAlerta = document.getElementById("lista-alerta-estoque");

listaAlerta.innerHTML = "";

const produtosBaixos = produtosEstoque.filter(function (produto) {
    return produto.quantidade <= (produto.minimo ?? 5);
});

alertaEstoque.hidden = produtosBaixos.length === 0;

produtosBaixos.forEach(function (produto) {

    const item = document.createElement("li");

    item.textContent = produto.nome +
        " | Disponível: " + produto.quantidade +
        " | Mínimo: " + (produto.minimo ?? 5);

    listaAlerta.appendChild(item);

});

document.getElementById("total-estoque-baixo").style.color =
    estoqueBaixo > 0 ? "#d97706" : "#16a34a";

document.getElementById("lucro-estoque").style.color =
    lucroEstimado < 0 ? "#dc2626" : "#16a34a";

  });

  document.getElementById("total-venda-estoque").textContent =
    totalVenda.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

document.getElementById("lucro-estoque").textContent =
    lucroEstimado.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

document.getElementById("total-estoque-baixo").textContent =
    estoqueBaixo;

  document.getElementById("valor-total-estoque").textContent =
    valorTotal.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

  document.getElementById("total-produtos").textContent =
    produtosEstoque.length;

  let totalEntradas = 0;
  let totalSaidas = 0;

  movimentacoesEstoque.forEach(function (mov) {

    if (mov.tipo === "entrada") {
      totalEntradas += mov.quantidade;
    }

    if (mov.tipo === "saida") {
      totalSaidas += mov.quantidade;
    }

  });


  document.getElementById("total-entradas").textContent = totalEntradas;

  document.getElementById("total-saidas").textContent = totalSaidas;


  atualizarGraficoEstoque();

  exibirHistoricoEstoque();
}

atualizarResumoEstoque();

const pesquisarProduto = document.getElementById("pesquisar-produto");

pesquisarProduto.addEventListener("input", function () {
  exibirProdutos();
});

// Histórico de movimentações do estoque

function exibirHistoricoEstoque() {

  const lista = document.getElementById(
    "lista-movimentacoes-estoque"
  );

  lista.innerHTML = "";

  const pesquisa = document.getElementById(
    "pesquisar-movimentacao-estoque"
  ).value.toLowerCase().trim();

  const filtro = document.getElementById(
    "filtro-movimentacao-estoque"
  ).value;

  [...movimentacoesEstoque].reverse().forEach(function (mov) {

    const produto = produtosEstoque.find(
      p => p.id === mov.produtoId
    );

    const nomeProduto = (produto?.nome || "Produto excluído").toLowerCase();

    if (!nomeProduto.includes(pesquisa)) {
      return;
    }

    if (filtro !== "todos" && filtro !== mov.tipo) {
      return;
    }

    const linha = document.createElement("tr");

    const entrada = mov.tipo === "entrada";

    linha.innerHTML = `
            <td></td>

            <td class="${entrada ? "entrada" : "saida"}">
                ${entrada ? "Entrada" : "Saída"}
            </td>

            <td class="${entrada ? "entrada" : "saida"}">
                ${entrada ? "+" : "-"}${Number(mov.quantidade)}
            </td>

            <td>
                ${new Date(mov.data).toLocaleString("pt-BR")}
            </td>
        `;

    linha.cells[0].textContent =
      produto ? produto.nome : "Produto excluído";

    lista.appendChild(linha);

  });

}

exibirHistoricoEstoque();

document.getElementById(
  "pesquisar-movimentacao-estoque"
).addEventListener("input", function () {
  exibirHistoricoEstoque();
});

document.getElementById(
  "filtro-movimentacao-estoque"
).addEventListener("change", function () {

  console.log("filtro selecionado:", this.value);
  exibirHistoricoEstoque();
});

const btnExportarEstoque = document.getElementById("btn-exportar-estoque");

btnExportarEstoque.addEventListener("click", function () {
  
  document.body.classList.add("imprimir-estoque");

window.print();

document.body.classList.remove("imprimir-estoque");

});

// Carregar clientes nas vendas

function carregarClientesVenda() {

    const selectCliente = document.getElementById("cliente-venda");

    selectCliente.innerHTML = '<option value="">Selecione o cliente</option>';

    clientes.forEach(function (cliente) {

        const option = document.createElement("option");

        option.value = cliente.id;
        option.textContent = cliente.nome;

        selectCliente.appendChild(option);

    });

}

btnVendas.addEventListener("click", carregarClientesVenda);

// Carregar produtos nas vendas

function carregarProdutosVenda() {

    const selectProduto = document.getElementById("produto-venda");

    selectProduto.innerHTML = '<option value="">Selecione o produto</option>';

    produtosEstoque.forEach(function (produto) {

        const option = document.createElement("option");

        option.value = produto.id;
        option.textContent = produto.nome;

        selectProduto.appendChild(option);

    });

}

btnVendas.addEventListener("click", carregarProdutosVenda);

// Preencher preço automático

const produtoVenda = document.getElementById("produto-venda");

const precoVenda = document.getElementById("preco-venda");

produtoVenda.addEventListener("change", function () {

    const produto = produtosEstoque.find(
        p => p.id === Number(produtoVenda.value)
    );

    if (produto) {
        precoVenda.value = produto.venda;
    } else {
        precoVenda.value = "";
    }

});

// Calcular total da venda

const quantidadeVenda = document.getElementById("quantidade-venda");

const totalVenda = document.getElementById("total-venda");

function calcularTotalVenda() {

    const quantidade = Number(quantidadeVenda.value);
    const preco = Number(precoVenda.value);

    const total = quantidade * preco;

    totalVenda.textContent = total.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

}

quantidadeVenda.addEventListener("input", calcularTotalVenda);

precoVenda.addEventListener("input", calcularTotalVenda);

produtoVenda.addEventListener("change", calcularTotalVenda);

btnVendas.addEventListener("click", function () {
    precoVenda.value = "";
    quantidadeVenda.value = 1;
    calcularTotalVenda();
});

// Registro de vendas

const formVendas = document.getElementById("form-vendas");

let vendas = JSON.parse(
    localStorage.getItem("fintrackVendas")
) || [];

formVendas.addEventListener("submit", function (event) {

    event.preventDefault();

    const cliente = clientes.find(
        c => c.id === Number(
            document.getElementById("cliente-venda").value
        )
    );

    const produto = produtosEstoque.find(
        p => p.id === Number(produtoVenda.value)
    );

    const quantidade = Number(quantidadeVenda.value);
    const preco = Number(precoVenda.value);

    if (!cliente || !produto) {
        alert("Selecione o cliente e o produto!");
        return;
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        alert("Informe uma quantidade válida!");
        return;
    }

    if (!Number.isFinite(preco) || preco <= 0) {
        alert("Informe um preço válido!");
        return;
    }

   const vendaAnterior = vendas.find(
    v => v.id === vendasEditando
);

let estoqueDisponivel = produto.quantidade;

if (vendaAnterior && vendaAnterior.produtoId === produto.id) {
    estoqueDisponivel += vendaAnterior.quantidade;
}

if (quantidade > estoqueDisponivel) {
    alert("Estoque insuficiente!");
    return;
}

    const novaVenda = {
        id: vendaAnterior ? vendaAnterior.id : Date.now(),
        clienteId: cliente.id,
        cliente: cliente.nome,
        produtoId: produto.id,
        produto: produto.nome,
        quantidade: quantidade,
        preco: preco,
        total: quantidade * preco,
        pagamento: document.getElementById("pagamento-venda").value,
        data: vendaAnterior ? vendaAnterior.data : new Date().toISOString()
    };

    

  if (vendaAnterior) {

    const produtoAnterior = produtosEstoque.find(
    p => p.id === vendaAnterior.produtoId
);

if (!produtoAnterior) {
    alert("Produto anterior não encontrado!");
    return;
}

produtoAnterior.quantidade += vendaAnterior.quantidade;

movimentacoesEstoque.push({
    produtoId: produtoAnterior.id,
    tipo: "entrada",
    quantidade: vendaAnterior.quantidade,
    data: new Date().toISOString()
});

    const index = vendas.indexOf(vendaAnterior);
    vendas[index] = novaVenda;
} else {
    vendas.push(novaVenda);
}

    produto.quantidade -= quantidade;

    movimentacoesEstoque.push({
        produtoId: produto.id,
        tipo: "saida",
        quantidade: quantidade,
        data: novaVenda.data
    });

    localStorage.setItem(
        "fintrackVendas",
        JSON.stringify(vendas)
    );

    localStorage.setItem(
        "produtosEstoque",
        JSON.stringify(produtosEstoque)
    );

    localStorage.setItem(
        "movimentacoesEstoque",
        JSON.stringify(movimentacoesEstoque)
    );

    exibirProdutos();
    atualizarResumoEstoque();
    atualizarGraficoEstoque();

    vendasEditando = null;

    formVendas.reset();
    calcularTotalVenda();


    exibirVendas();

    alert("Venda registrada com sucesso!");

});

// Exibir histórico de vendas

function exibirVendas() {

    const listaVendas = document.getElementById("lista-vendas");

    listaVendas.innerHTML = "";

    [...vendas].reverse().forEach(function (venda) {

        const linha = document.createElement("tr");

        const dados = [
            venda.cliente,
            venda.produto,
            venda.quantidade,
            venda.preco.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            }),
            venda.total.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            }),
            venda.pagamento,
            new Date(venda.data).toLocaleString("pt-BR"),
          
        ];

        dados.forEach(function (dado) {
            const coluna = document.createElement("td");
            coluna.textContent = dado;
            linha.appendChild(coluna);
        });

        const acoes = document.createElement("td");

acoes.innerHTML = `
    <button class="btn-editar" title="Editar">
        ✏️
    </button>
    <button class="btn-excluir" title="Excluir">
        🗑️
    </button>
`;

acoes.querySelector(".btn-editar")
    .addEventListener("click", function () {
        editarVenda(venda.id);
    });

acoes.querySelector(".btn-excluir")
    .addEventListener("click", function () {
        excluirVenda(venda.id);
    });

    

linha.appendChild(acoes);

        listaVendas.appendChild(linha);

    });

}

btnVendas.addEventListener("click", exibirVendas);

exibirVendas();

function excluirVenda(id) {

    const venda = vendas.find(v => v.id === id);

    if (!venda) return;

    const produto = produtosEstoque.find(
        p => p.id === venda.produtoId
    );

    if (!produto) {
        alert("Produto não encontrado no estoque!");
        return;
    }

    if (!confirm("Deseja realmente excluir esta venda?")) {
        return;
    }

    produto.quantidade += venda.quantidade;

movimentacoesEstoque.push({
    produtoId: produto.id,
    tipo: "entrada",
    quantidade: venda.quantidade,
    data: new Date().toISOString()
});

vendas.splice(vendas.indexOf(venda), 1);

localStorage.setItem(
    "fintrackVendas",
    JSON.stringify(vendas)
);

localStorage.setItem(
    "produtosEstoque",
    JSON.stringify(produtosEstoque)
);

localStorage.setItem(
    "movimentacoesEstoque",
    JSON.stringify(movimentacoesEstoque)
);

exibirVendas();
exibirProdutos();
atualizarResumoEstoque();
atualizarGraficoEstoque();

}
let vendasEditando = null;

function editarVenda(id) {

    const venda = vendas.find(v => v.id === id);

    if (!venda) return;

    vendasEditando = id;

    document.getElementById("cliente-venda").value = venda.clienteId;

produtoVenda.value = venda.produtoId;

quantidadeVenda.value = venda.quantidade;

precoVenda.value = venda.preco;

document.getElementById("pagamento-venda").value = venda.pagamento;

calcularTotalVenda();

document.getElementById("cliente-venda").value = venda.clienteId;

produtoVenda.value = venda.produtoId;

quantidadeVenda.value = venda.quantidade;

precoVenda.value = venda.preco;

document.getElementById("pagamento-venda").value = venda.pagamento;

calcularTotalVenda();

formVendas.scrollIntoView({
    behavior: "smooth"
});

}


