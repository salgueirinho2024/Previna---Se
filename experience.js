const element = (id) => document.getElementById(id);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function applyTheme(light) {
  document.documentElement.dataset.theme = light ? "light" : "dark";
  element("theme-toggle").setAttribute("aria-pressed", String(light));
  element("theme-toggle").setAttribute("aria-label", light ? "Ativar tema escuro" : "Ativar tema claro");
  element("theme-toggle").textContent = light ? "Tema escuro" : "Tema claro";
}

try { applyTheme(localStorage.getItem("previna-theme") === "light"); } catch { applyTheme(false); }
element("theme-toggle").addEventListener("click", () => {
  const light = document.documentElement.dataset.theme !== "light";
  applyTheme(light);
  try { localStorage.setItem("previna-theme", light ? "light" : "dark"); } catch {}
});

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.classList.remove("reveal-pending");
      for (const number of target.querySelectorAll("[data-count]")) {
        const start = performance.now();
        const total = Number(number.dataset.count);
        const tick = (time) => {
          const progress = Math.max(0, Math.min(1, (time - start) / 650));
          number.textContent = Math.round(total * progress);
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }
  }, { threshold: 0.14 });
  document.querySelectorAll(".reveal").forEach((item) => {
    item.classList.add("reveal-pending");
    observer.observe(item);
  });
}

if (!reducedMotion.matches && window.matchMedia("(pointer: fine)").matches) {
  for (const card of document.querySelectorAll(".glass")) {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      card.style.setProperty("--mx", x * 100 + "%");
      card.style.setProperty("--my", y * 100 + "%");
      card.style.setProperty("--rx", (0.5 - y) * 5 + "deg");
      card.style.setProperty("--ry", (x - 0.5) * 5 + "deg");
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    });
  }
  const terminal = element("terminal-output");
  if (terminal.getClientRects().length) {
    const text = "$ previna listar\nEPI · Lumar Fire · Gestão · Atestados";
    let cursor = 0;
    const type = () => {
      terminal.textContent = text.slice(0, ++cursor);
      if (cursor < text.length) setTimeout(type, 32);
    };
    type();
  }
}

const chartButtons = [...document.querySelectorAll("[data-chart]")];
const counts = new Map(chartButtons.map((button) => [button.dataset.chart, 0]));
let selectedEquipment = chartButtons[0].dataset.chart;
let deliveries = 0;

function renderChart() {
  const largest = Math.max(1, ...counts.values());
  for (const button of chartButtons) {
    const name = button.dataset.chart;
    button.querySelector("span").style.setProperty("--level", counts.get(name) / largest * 100 + "%");
    button.setAttribute("aria-pressed", String(name === selectedEquipment));
    button.setAttribute("aria-label", name + ": " + counts.get(name) + " entregas da simulação");
  }
  element("chart-label").textContent = selectedEquipment + ": " + counts.get(selectedEquipment);
  element("delivery-count").textContent = deliveries;
}
chartButtons.forEach((button) => button.addEventListener("click", () => {
  selectedEquipment = button.dataset.chart;
  renderChart();
}));
element("simulate-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(event.target);
  selectedEquipment = String(values.get("epi"));
  if (!counts.has(selectedEquipment)) return;
  deliveries += 1;
  counts.set(selectedEquipment, counts.get(selectedEquipment) + 1);
  element("receipt").textContent = "Ficha simulada " + String(deliveries).padStart(3, "0") + " · " +
    values.get("pessoa") + " · " + selectedEquipment + " · 1 unidade";
  renderChart();
});

const filterButtons = [...document.querySelectorAll("[data-filter]")];
for (const button of filterButtons) {
  button.addEventListener("click", () => {
    const selected = button.dataset.filter;
    filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    for (const project of document.querySelectorAll("[data-area]")) {
      project.hidden = selected !== "todos" && project.dataset.area !== selected;
      if (!project.hidden && !reducedMotion.matches && project.animate) {
        project.getAnimations().forEach((animation) => animation.cancel());
        project.animate([{ opacity: 0.35, transform: "translateY(6px)" }, { opacity: 1, transform: "translateY(0)" }], 220);
      }
    }
  });
}

element("compare-range").addEventListener("input", (event) => {
  document.querySelector(".comparison").style.setProperty("--split", event.target.value + "%");
});

const searchDialog = element("search-dialog");
const chatDialog = element("chat-dialog");
const searchItems = [
  ["Previna-se EPI", "https://epi.previna-se.site", "entregas fichas treinamento epi"],
  ["Lumar Fire", "https://lumarfire.previna-se.site", "incêndio extintor"],
  ["Previna-se Gestão", "https://gestao.previna-se.site/", "consultorias sst segurança trabalho"],
  ["Previna-se Atestados", "sistema-de-controle-de-atestados.html", "sma afastamento histórico médico"],
  ["Vídeo de apresentação", "#video-demonstracao", "telas vídeo epi lumar fire"],
  ["Simulador de EPI", "#simulador", "demo painel ficha dashboard"],
  ["Cenário antes e depois", "#estudo", "comparação caso"],
  ["Solicitar demonstração", "#pedido", "contato orçamento"],
];

function renderSearch() {
  const query = normalize(element("command-query").value.trim());
  const results = element("commands");
  results.replaceChildren();
  for (const [title, url, keywords] of searchItems) {
    if (!normalize(title + " " + keywords).includes(query)) continue;
    const link = document.createElement("a");
    link.href = url;
    link.textContent = title;
    link.addEventListener("click", () => searchDialog.close());
    results.append(link);
  }
  if (!results.childElementCount) results.textContent = "Nenhum resultado.";
}

function openSearch() {
  if (chatDialog.open) chatDialog.close();
  if (!searchDialog.open) searchDialog.showModal();
  element("command-query").focus();
}
renderSearch();
element("command-query").addEventListener("input", renderSearch);
element("command-query").addEventListener("keydown", (event) => {
  if (event.key === "Enter") element("commands").querySelector("a")?.click();
});
element("open-search").addEventListener("click", openSearch);
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openSearch();
  }
});
for (const control of document.querySelectorAll("[data-close]")) {
  control.addEventListener("click", () => element(control.dataset.close).close());
}

const lead = element("pedido");
const leadFields = [...lead.querySelectorAll("fieldset")];
const leadBack = element("lead-back");
const leadNext = element("lead-next");
let step = 0;
let finished = false;

function openLeadStep(index) {
  step = index;
  finished = false;
  leadFields.forEach((fieldset, fieldIndex) => {
    fieldset.hidden = fieldIndex !== index;
    fieldset.disabled = fieldset.hidden;
  });
  element("step-status").textContent = "Etapa " + (index + 1) + " de " + leadFields.length;
  leadBack.hidden = index === 0;
  leadNext.textContent = index === leadFields.length - 1 ? "Preparar pedido" : "Continuar";
  element("lead-result").hidden = true;
  leadFields[index].querySelector("select, input, textarea")?.focus({ preventScroll: true });
}

const whatsapp = String(window.previnaContact?.whatsapp ?? "").replace(/\D/g, "");
const hasWhatsapp = /^\d{10,15}$/.test(whatsapp);
const whatsappLink = (message) => "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(message);
if (hasWhatsapp) {
  const link = element("whatsapp-link");
  link.href = whatsappLink("Olá, gostaria de conhecer os sistemas da Previna-se.");
  link.hidden = false;
}
const contactEmail = String(window.previnaContact?.email ?? "").trim();
const hasEmail = /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(contactEmail);
const emailLink = (message) => "mailto:" + contactEmail + "?subject=" +
  encodeURIComponent("Demonstração Previna-se") + "&body=" + encodeURIComponent(message);
if (hasEmail) {
  const link = element("email-link");
  link.href = emailLink("Olá, gostaria de conhecer os sistemas da Previna-se.");
  link.hidden = false;
}
try {
  const booking = new URL(window.previnaContact?.bookingUrl);
  if (booking.protocol === "https:") {
    element("cal-link").href = booking.href;
    element("cal-link").hidden = false;
  }
} catch {}

leadBack.addEventListener("click", () => openLeadStep(step - 1));
lead.addEventListener("submit", (event) => {
  event.preventDefault();
  if (finished) {
    openLeadStep(0);
    return;
  }
  if (step < leadFields.length - 1) {
    openLeadStep(step + 1);
    return;
  }
  const value = (name) => lead.elements.namedItem(name).value.trim();
  const lines = ["Olá, gostaria de conhecer a Previna-se.", "Assunto: " + value("assunto"),
    "Necessidade: " + value("problema"), "Equipe: " + value("porte"), "Nome: " + value("nome")];
  if (value("email")) lines.push("E-mail: " + value("email"));
  element("lead-summary").value = lines.join("\n");
  element("copy-status").textContent = "";
  const send = element("send-lead");
  if (hasWhatsapp) {
    send.href = whatsappLink(element("lead-summary").value);
    send.textContent = "Enviar pelo WhatsApp";
  } else if (hasEmail) {
    send.href = emailLink(element("lead-summary").value);
    send.textContent = "Enviar por e-mail";
  }
  element("lead-result").hidden = false;
  leadFields[step].hidden = true;
  leadFields[step].disabled = true;
  leadBack.hidden = true;
  element("step-status").textContent = "Pedido preparado";
  leadNext.textContent = "Editar pedido";
  finished = true;
  element("lead-summary").focus();
});
element("copy-lead").addEventListener("click", async () => {
  const summary = element("lead-summary");
  try {
    await navigator.clipboard.writeText(summary.value);
    element("copy-status").textContent = "Resumo copiado.";
  } catch {
    summary.focus();
    summary.select();
    element("copy-status").textContent = "O resumo está selecionado para você copiar.";
  }
});

let chatProduct;
element("open-chat").addEventListener("click", () => chatDialog.showModal());
element("chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const question = normalize(String(new FormData(event.target).get("pergunta")));
  chatProduct = undefined;
  let answer = "Para detalhes comerciais, use o pedido de demonstração. Posso explicar o Previna-se EPI, o Lumar Fire, o Previna-se Gestão ou o Previna-se Atestados.";
  if (/lumar|fire|incendio|extintor/.test(question)) {
    chatProduct = "Lumar Fire";
    answer = "O Lumar Fire é o sistema de gestão de equipamentos de combate a incêndio.";
  } else if (/atestado|atestados|afastamento|afastamentos|\bsma\b/.test(question)) {
    chatProduct = "Previna-se Atestados";
    answer = "O Previna-se Atestados reúne registros de atestados, histórico por colaborador e relatórios de afastamentos.";
  } else if (/consultoria|consultorias|gestao/.test(question)) {
    chatProduct = "Previna-se Gestão";
    answer = "O Previna-se Gestão é voltado a consultorias em Segurança do Trabalho.";
  } else if (/\bepi\b|ficha|entrega|treinamento/.test(question)) {
    chatProduct = "Previna-se EPI";
    answer = "O Previna-se EPI reúne estoque, histórico de entregas, fichas assinadas e treinamentos por turma.";
  } else if (/sistemas|produtos|plataformas/.test(question)) {
    answer = "O portfólio inclui Previna-se EPI, Lumar Fire, Previna-se Gestão e Previna-se Atestados.";
  }
  element("chat-answer").textContent = answer;
});
element("chat-lead").addEventListener("click", () => {
  chatDialog.close();
  openLeadStep(0);
  if (chatProduct) lead.elements.namedItem("assunto").value = chatProduct;
  lead.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
});

if (new URLSearchParams(window.location.search).get("produto") === "atestados") {
  lead.elements.namedItem("assunto").value = "Previna-se Atestados";
}
