

function fechamentoPorDataTabela() {
  const vendas = getVendas();
  const resumo = {};

  // Agrupa por data e produto
  vendas.forEach(venda => {
    const data = venda.data.split(" ")[0]; // pega só a parte da data
    if (!resumo[data]) resumo[data] = {};

    venda.itens.forEach(item => {
      if (!resumo[data][item.produto]) {
        resumo[data][item.produto] = { quantidade: 0, valorTotal: 0 };
      }
      resumo[data][item.produto].quantidade += item.quantidade;
      resumo[data][item.produto].valorTotal += item.total;
    });
  });

  // Renderiza resultado em tabela
  const container = document.getElementById("tabelaFechamento");
  container.innerHTML = "";

  for (const data in resumo) {
    // Cabeçalho da data
    const titulo = document.createElement("h5");
    titulo.textContent = `Data: ${data}`;
    titulo.className="text-bold";

    container.appendChild(titulo);

    // Cria tabela
    const table = document.createElement("table");
    table.className = "table table-striped table-bordered";

    // Cabeçalho
    const thead = document.createElement("thead");
    thead.innerHTML = `
      <tr>
        <th>Produto</th>
        <th>Quantidade</th>
        <th>Valor Total</th>
      </tr>
    `;
    table.appendChild(thead);

    // Corpo
    const tbody = document.createElement("tbody");
    let totalDia = 0;

    for (const produto in resumo[data]) {
      const item = resumo[data][produto];
      totalDia += item.valorTotal;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${produto}</td>
        <td>${item.quantidade}</td>
        <td>R$ ${item.valorTotal.toFixed(2)}</td>
      `;
      tbody.appendChild(tr);
    }

    // Rodapé com total do dia
    const trTotal = document.createElement("tr");
    trTotal.className = "table-secondary fw-bold";
    trTotal.innerHTML = `
      <td colspan="2">Total do dia</td>
      <td>R$ ${totalDia.toFixed(2)}</td>
    `;
    tbody.appendChild(trTotal);

    table.appendChild(tbody);
    container.appendChild(table);
  }
}

function exportarFechamentoCSV() {
  const vendas = getVendas();
  const resumo = {};

  // Agrupa por data e produto
  vendas.forEach(venda => {
    const data = venda.data.split(" ")[0]; // pega só a parte da data
    if (!resumo[data]) resumo[data] = {};

    venda.itens.forEach(item => {
      if (!resumo[data][item.produto]) {
        resumo[data][item.produto] = { quantidade: 0, valorTotal: 0 };
      }
      resumo[data][item.produto].quantidade += item.quantidade;
      resumo[data][item.produto].valorTotal += item.total;
    });
  });

  // Monta conteúdo CSV
  let csv = "Data;Produto;Quantidade;Valor Total\n";
  for (const data in resumo) {
    for (const produto in resumo[data]) {
      const item = resumo[data][produto];
      csv += `${data};${produto};${item.quantidade};${item.valorTotal.toFixed(2)}\n`;
    }
  }

  // Cria arquivo e baixa
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "fechamento_vendas.csv";
  a.click();

  URL.revokeObjectURL(url);
}

function exportarVendasPorCompradorCSV() {
  const vendas = getVendas();

  // Ordena as vendas pelo número do comprador
  vendas.sort((a, b) => a.comprador - b.comprador);

  // Monta conteúdo CSV
  let csv = "Comprador;Data;Produto;Quantidade;Valor Unitário;Total Item;Total Venda\n";

  vendas.forEach(venda => {
    venda.itens.forEach(item => {
      csv += `${venda.comprador};${venda.data};${item.produto};${item.quantidade};${item.valor.toFixed(2)};${item.total.toFixed(2)};${venda.totalVenda.toFixed(2)}\n`;
    });
  });

  // Cria arquivo e baixa
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "vendas_por_comprador.csv";
  a.click();

  URL.revokeObjectURL(url);
}

function renderPendentes() {
  let vendas = getVendas();
  const pendentes = vendas.filter(v => v.pagamento === "pendente");

  const container = document.getElementById("listaPendentes");
  container.innerHTML = "";

  if (pendentes.length === 0) {
    container.innerHTML = "<p class='text-muted'>Nenhum pagamento pendente</p>";
    return;
  }

  // Agrupar por comprador
  const totaisPorComprador = {};
  pendentes.forEach(venda => {
    const idComprador = Number(venda.comprador);
    if (!totaisPorComprador[idComprador]) {
      totaisPorComprador[idComprador] = 0;
    }
    totaisPorComprador[idComprador] += venda.totalVenda;
  });

  const table = document.createElement("table");
  table.className = "table table-sm table-bordered table-striped mt-2";

  // Cabeçalho
  const thead = document.createElement("thead");
  thead.innerHTML = `
    <tr>
      <th>Comprador</th>
      <th>Total a pagar</th>
      <th>Ações</th>
    </tr>
  `;
  table.appendChild(thead);

  // Corpo
  const tbody = document.createElement("tbody");
  Object.keys(totaisPorComprador).forEach(comprador => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${comprador}</td>
      <td>R$ ${totaisPorComprador[comprador].toFixed(2)}</td>
      <td></td>
    `;

    // Clique na linha → exporta TXT
    tr.style.cursor = "pointer";
    tr.title = "Clique para exportar relatório em TXT";
    tr.onclick = (e) => {
      // Evita conflito se clicar no botão dentro da linha
      if (e.target.tagName.toLowerCase() !== "button") {
        salvarTxtComprador(comprador);
      }
    };

    // Botão para marcar como pago
    const btnPagar = document.createElement("button");
    btnPagar.className = "btn btn-success btn-sm";
    btnPagar.textContent = "Marcar como pago";
    btnPagar.onclick = () => {
      if (confirm(`Confirmar pagamento do comprador ${comprador}?`)) {
        vendas.forEach(v => {
          if (Number(v.comprador) === Number(comprador) && v.pagamento === "pendente") {
            v.pagamento = "imediato";
          }
        });
        saveVendas(vendas);
        renderPendentes();
        alert("Pagamento registrado com sucesso!");
      }
    };

    tr.querySelector("td:last-child").appendChild(btnPagar);
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  container.appendChild(table);
}



function salvarTxtComprador(compradorId) {
  const vendas = getVendas();
  const compradorNum = Number(compradorId);

  if (isNaN(compradorNum) || compradorNum <= 0) {
    alert("Informe um número de comprador válido.");
    return;
  }

  // Filtra apenas as pendências do comprador
  const pendentesComprador = vendas.filter(
    v => Number(v.comprador) === compradorNum && v.pagamento === "pendente"
  );

  if (pendentesComprador.length === 0) {
    alert("Nenhuma pendência encontrada para este comprador.");
    return;
  }

  let conteudo = `Pendências do comprador ${compradorNum}\n\n`;
  let totalGeral = 0;

  pendentesComprador.forEach(venda => {
    conteudo += `Data: ${venda.data}\n`;
    conteudo += `Itens:\n`;
    venda.itens.forEach(item => {
      conteudo += `- ${item.produto} | ${item.quantidade} x R$ ${item.valor.toFixed(2)} = R$ ${item.total.toFixed(2)}\n`;
    });
    conteudo += `Total da venda: R$ ${venda.totalVenda.toFixed(2)}\n\n`;
    totalGeral += venda.totalVenda;
  });

  conteudo += `TOTAL PENDENTE: R$ ${totalGeral.toFixed(2)}\n`;

  // Gera arquivo txt para download
  const blob = new Blob([conteudo], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `comprador_${compradorNum}_pendencias.txt`;
  link.click();
}