const demonstrations = {
  entregas: {
    title: "Relatório de entregas",
    description: "Histórico por colaborador",
    columns: ["Colaborador", "Equipamento", "Quantidade"],
    rows: [
      ["Colaborador A", "Óculos de proteção", "1"],
      ["Colaborador B", "Protetor auditivo", "1"],
      ["Colaborador C", "Luva de proteção", "2"],
    ],
  },
  fichas: {
    title: "Fichas de EPI assinadas",
    description: "Documentos vinculados às entregas",
    columns: ["Colaborador", "Anexo", "Situação"],
    rows: [
      ["Colaborador A", "Ficha assinada.pdf", "Anexada"],
      ["Colaborador B", "Ficha assinada.jpg", "Anexada"],
      ["Colaborador C", "—", "Pendente"],
    ],
  },
  treinamentos: {
    title: "Treinamentos por turma",
    description: "Registro coletivo e acompanhamento individual",
    columns: ["Treinamento", "Turma", "Participantes"],
    rows: [
      ["NR-31", "Equipe agrícola", "12"],
      ["Integração de SST", "Novos colaboradores", "8"],
      ["Trabalho a quente", "Oficina", "6"],
    ],
  },
};

const tabs = Array.from(document.querySelectorAll("[data-demo]"));
const panel = document.querySelector("#painel");
const table = document.querySelector("#demo-table");

function activateTab(tab) {
  const demo = demonstrations[tab.dataset.demo];
  for (const candidate of tabs) {
    const selected = candidate === tab;
    candidate.setAttribute("aria-selected", String(selected));
    candidate.tabIndex = selected ? 0 : -1;
  }
  panel.setAttribute("aria-labelledby", tab.id);
  document.querySelector("#demo-title").textContent = demo.title;
  document.querySelector("#demo-desc").textContent = demo.description;
  const headings = table.tHead.rows[0];
  headings.replaceChildren(...demo.columns.map((column) => {
    const heading = document.createElement("th");
    heading.scope = "col";
    heading.textContent = column;
    return heading;
  }));
  const body = table.tBodies[0];
  body.replaceChildren();
  for (const values of demo.rows) {
    const row = body.insertRow();
    for (const value of values) {
      row.insertCell().textContent = value;
    }
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", (event) => {
    const indices = {
      ArrowUp: (index + tabs.length - 1) % tabs.length,
      ArrowDown: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!(event.key in indices)) return;
    event.preventDefault();
    const next = tabs[indices[event.key]];
    activateTab(next);
    next.focus();
  });
});
