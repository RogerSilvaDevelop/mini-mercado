const listaProdutos = document.getElementById("listaProdutos");
const produtoInput = document.getElementById("produto");
const valorInput = document.getElementById("valor");
const quantidadeInput = document.getElementById("quantidade");
const totalInput = document.getElementById("total");

let carrinho = [];

// Renderiza lista de produtos
function renderProdutos() {
  const dados = getProdutos();
  const container = document.getElementById("listaProdutos");
  container.innerHTML = "";

  if (dados.length === 0) {
    container.innerHTML = "<p class='text-muted'>Nenhum produto cadastrado</p>";
  } else {
    // Cria tabela
    const table = document.createElement("table");
    table.className = "table table-striped table-hover";

    // Cabeçalho
    const thead = document.createElement("thead");
    thead.innerHTML = `
      <tr>
        <th >Produto</th>
        <th class='text-center'>Valor</th>
        <th class='text-center'>Quantidade</th>
      </tr>
    `;
    table.appendChild(thead);

    // Corpo
    const tbody = document.createElement("tbody");

    dados.forEach(item => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${item.produto}</td>
        <td class='text-center'>${Number(item.valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
      })}</td>
        <td class='text-center'>${item.qtd}</td>
      `;

      // Clique na linha para editar
      tr.onclick = () => {
        produtoInput.value = item.produto;
        valorInput.value = Number(item.valor).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL"
        });
        calcularTotal();
      };

      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    container.appendChild(table);
  }
}
// Calcula total
function calcularTotal() {
  const valor = produtoInput.value
    ? Number(valorInput.value.replace(/[^\d,.-]/g, "").replace(",", "."))
    : 0;
  const qtd = Number(quantidadeInput.value) || 0;
  const total = valor * qtd;
  totalInput.value = total.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

quantidadeInput.addEventListener("input", calcularTotal);

document.getElementById("vendaForm").addEventListener("submit", e => {
  e.preventDefault();
  carrinho.push({
    produto: produtoInput.value,
    valor: parseFloat(valorInput.value.replace(/[^\d,]/g, "").replace(",", ".")),
    quantidade: parseInt(quantidadeInput.value),
    total: parseFloat(valorInput.value.replace(/[^\d,]/g, "").replace(",", "."))
      * parseInt(quantidadeInput.value)
  });
  renderCarrinho();



});

function renderCarrinho() {
  // Limpa os campos
  produtoInput.value = "";
  valorInput.value = "";
  quantidadeInput.value = 1;
  totalInput.value = "";
  const lista = document.getElementById("lista-carrinho");
  lista.innerHTML = "";
  let totalVenda = 0;
  carrinho.forEach((item, index) => {
    totalVenda += item.total;
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.textContent = `${item.produto} - ${item.quantidade} x R$ ${item.valor.toFixed(2)} = R$ ${item.total.toFixed(2)}`;

    // Botão de remover
    const btn = document.createElement("button");
    btn.className = "btn btn-danger btn-sm";
    btn.textContent = "Remover";
    btn.onclick = () => {
      carrinho.splice(index, 1); // remove item pelo índice
      renderCarrinho();
    };

    li.appendChild(btn);
    lista.appendChild(li);
  });
  // Mostra o total acumulado
  const totalDiv = document.getElementById("totalVenda");
  totalDiv.textContent = `Total da venda: R$ ${totalVenda.toFixed(2)}`;

}

function finalizarVenda() {
  const comprador = document.getElementById("comprador").value.trim();
  const formaPagamento = document.getElementById("formaPagamento").value;



  if (comprador === "") {
    alert("Informe o número do comprador antes de finalizar a venda.");
    return;
  }

  if (isNaN(comprador) || Number(comprador) <= 0) {
    alert("O número do comprador deve ser um valor numérico válido.");
    return;
  }

  if (carrinho.length === 0) {
    alert("Adicione pelo menos um item ao carrinho antes de finalizar a venda.");
    return;
  }

  // Atualiza estoque
  let produtos = getProdutos();
  carrinho.forEach(itemCarrinho => {
    const produtoIndex = produtos.findIndex(p => p.produto === itemCarrinho.produto);
    if (produtoIndex !== -1) {
      // Subtrai a quantidade vendida
      produtos[produtoIndex].qtd -= itemCarrinho.quantidade;

      // Evita quantidade negativa
      if (produtos[produtoIndex].qtd < 0) {
        produtos[produtoIndex].qtd = 0;
      }
    }
  });

  // Salva estoque atualizado
  localStorage.setItem("produtos", JSON.stringify(produtos));

  // Registra venda
  const vendas = getVendas();
  vendas.push({
    comprador: Number(comprador),
    data: new Date().toLocaleString(),
    itens: carrinho,
    totalVenda: carrinho.reduce((acc, item) => acc + item.total, 0),
    pagamento: formaPagamento
  });
  saveVendas(vendas);

  carrinho = [];
  renderCarrinho();
  renderProdutos(); // atualiza a tabela de produtos na tela
  alert("Venda registrada com sucesso!");
}


function buscarVendasPorCompradorConsumo(compradorId) {
  const vendas = getVendas();
  const compradorNum = Number(compradorId);

  // Validação
  if (isNaN(compradorNum) || compradorNum <= 0) {
    alert("Informe um número de comprador válido.");
    return;
  }
  const vendasComprador = vendas.filter(v => Number(v.comprador) === compradorNum);

  
  // Elemento para mostrar resultado
  const lista = document.getElementById("listaVendas");
  lista.innerHTML = "";

  if (vendasComprador.length === 0) {
    lista.innerHTML = "<li class='list-group-item'>Nenhuma venda encontrada para este comprador.</li>";
    return;
  }

  let totalGeral = 0;

  vendasComprador.forEach(venda => {
    const li = document.createElement("li");
    li.className = "list-group-item";

    // Soma total da venda
    totalGeral += venda.totalVenda;

    // Mostra data e itens
    li.innerHTML = `
      <strong>Data:</strong> ${venda.data}<br>
      <strong>Itens:</strong><br>
      ${venda.itens.map(item => 
        `${item.produto} - ${item.quantidade} x R$ ${item.valor.toFixed(2)} = R$ ${item.total.toFixed(2)}`
      ).join("<br>")}
      <br><strong>Total da venda:</strong> R$ ${venda.totalVenda.toFixed(2)}
    `;
    lista.appendChild(li);
  });

  // Mostra total acumulado
  const totalDiv = document.getElementById("totalComprador");
  totalDiv.textContent = `Total acumulado do comprador ${compradorNum}: R$ ${totalGeral.toFixed(2)}`;
}

function buscarVendasPorComprador(compradorId) {
  buscarVendasPorCompradorConsumo(compradorId)
  const vendas = getVendas();
  const resultados = vendas.filter(v => v.comprador === Number(compradorId));

  const container = document.getElementById("resultadoComprador");
  container.innerHTML = "";

  if (resultados.length === 0) {
    container.innerHTML = "<p class='text-muted'>Nenhuma venda encontrada para este comprador</p>";
    return;
  }

  const table = document.createElement("table");
  table.className = "table table-bordered table-striped";

  const thead = document.createElement("thead");
  thead.innerHTML = `
    <tr>
      <th>Data</th>
      <th>Total</th>
      <th>Pagamento</th>
      <th>Ações</th>
    </tr>
  `;
  table.appendChild(thead);

  const tbody = document.createElement("tbody");

  resultados.forEach((venda, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${venda.data}</td>
      <td>R$ ${venda.totalVenda.toFixed(2)}</td>
      <td>${venda.pagamento}</td>
      <td></td>
    `;

    // Botão alterar pagamento
    const btnAlterar = document.createElement("button");
    btnAlterar.className = "btn btn-success btn-sm me-2";
    btnAlterar.textContent = "Alterar pagamento";
    btnAlterar.onclick = () => {
      const novoStatus = prompt("Digite a nova forma de pagamento (imediato ou pendente):", venda.pagamento);
      if (novoStatus && (novoStatus === "imediato" || novoStatus === "pendente")) {
        venda.pagamento = novoStatus;
        saveVendas(vendas);
        buscarVendasPorComprador(compradorId); // atualiza a tabela
        alert("Forma de pagamento atualizada com sucesso!");
      } else {
        alert("Forma de pagamento inválida.");
      }
    };

    // Botão excluir venda
    const btnExcluir = document.createElement("button");
    btnExcluir.className = "btn btn-danger btn-sm";
    btnExcluir.textContent = "Excluir";
    btnExcluir.onclick = () => {
      if (confirm("Tem certeza que deseja excluir esta venda?")) {
        const idx = vendas.findIndex(v => v === venda);
        if (idx !== -1) {
          vendas.splice(idx, 1);
          saveVendas(vendas);
          buscarVendasPorComprador(compradorId); // atualiza a tabela
          alert("Venda excluída com sucesso!");
        }
      }
    };

    tr.querySelector("td:last-child").appendChild(btnAlterar);
    tr.querySelector("td:last-child").appendChild(btnExcluir);

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  container.appendChild(table);
}


// Inicializa corretamente (sem parênteses!)
window.onload = renderProdutos;
