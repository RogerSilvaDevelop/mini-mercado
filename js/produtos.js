const tabela = document.getElementById("tabela");

// Funções utilitárias


function renderLista() {
    tabela.innerHTML = "";
    const dados = getProdutos();
    if (dados.length === 0) {
        tabela.innerHTML = `<tr><td colspan="4">Nenhum produto cadastrado</td></tr>`;
    } else {
        dados.forEach((item, index) => {
            const tr = document.createElement("tr");

            // Produto
            const tdProduto = document.createElement("td");
            tdProduto.textContent = item.produto;
            tr.appendChild(tdProduto);

            // Valor formatado
            const tdValor = document.createElement("td");
            tdValor.textContent = Number(item.valor).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            });
            tr.appendChild(tdValor);

            const tdQtd = document.createElement("td");
            if (isNaN(item.qtd))
                tdQtd.textContent = 0;
            else
                tdQtd.textContent = Number(item.qtd);
            tr.appendChild(tdQtd);

            // Ações (Editar + Excluir)
            const tdAcoes = document.createElement("td");
            const divBtns = document.createElement("div");
            divBtns.className = "d-flex gap-2"; // flex + espaçamento automático

            // Botão editar
            const btnEditar = document.createElement("button");
            btnEditar.className = "btn btn-success btn-sm";
            btnEditar.textContent = "Editar";
            btnEditar.onclick = () => {
                const novoValor = prompt("Digite o novo valor (deixe vazio para não alterar):",item.valor);
                const novaQtd = prompt("Digite a nova quantidade (deixe vazio para não alterar):",item.qtd);

                // Atualiza apenas se foi informado
                if (novoValor !== null && novoValor.trim() !== "") {
                    dados[index].valor = Number(novoValor);
                }

                if (novaQtd !== null && novaQtd.trim() !== "") {
                    dados[index].qtd = Number(novaQtd);
                }

                // Salva e renderiza apenas uma vez
                saveProdutos(dados);
                renderLista();


            };

            // Botão excluir
            const btnExcluir = document.createElement("button");
            btnExcluir.className = "btn btn-danger btn-sm";
            btnExcluir.textContent = "Excluir";
            btnExcluir.onclick = () => {
                deleteProduto(index);
            };

            // Adiciona os botões ao container
            divBtns.appendChild(btnEditar);
            divBtns.appendChild(btnExcluir);

            // Adiciona o container à célula
            tdAcoes.appendChild(divBtns);
            tr.appendChild(tdAcoes);

            tabela.appendChild(tr);
        });
    }
}
function deleteProduto(index) {
    const dados = getProdutos();
    dados.splice(index, 1);
    saveProdutos(dados);
    renderLista();
}

// Inicializa lista
window.onload = renderLista;

// Cadastro
document.getElementById("cadform").addEventListener("submit", e => {
    e.preventDefault();
    const produto = document.getElementById("produto").value;
    const valor = document.getElementById("valor").value;
    const qtd = document.getElementById("qtd").value;

    if (!produto || !valor) return; // validação simples

    const dados = getProdutos();
    dados.push({ produto, valor, qtd });
    saveProdutos(dados);

    renderLista();
    e.target.reset();
});


