const scenes = [
  {
    name: "Previna-se.",
    category: "Estúdio de tecnologia",
    description: "Criamos sistemas web e aplicativos para operações, gestão e trabalho em campo.",
    image: "hero.webp",
    action: ["Explorar projetos", "#indice-projetos"],
  },
  {
    name: "Previna-se EPI",
    category: "Gestão de segurança",
    description: "Controle de entregas, fichas assinadas, estoque e treinamentos por turma.",
    image: "hero.webp",
    action: ["Acessar Previna-se EPI", "https://epi.previna-se.site"],
    secondary: ["Ver demonstração", "#plataforma"],
  },
  {
    name: "Lumar Fire",
    category: "Gestão de extintores",
    description: "Gestão de equipamentos de combate a incêndio.",
    image: "extintores.webp",
    action: ["Acessar Lumar Fire", "https://lumarfire.previna-se.site"],
  },
  {
    name: "Previna-se Gestão",
    category: "Consultorias de SST",
    description: "Plataforma de gestão para consultorias em Segurança do Trabalho.",
    background: "radial-gradient(ellipse at 78% 48%, #3c746a, #183e39 38%, #0a1414 72%)",
    action: ["Acessar Previna-se Gestão", "https://gestao.previna-se.site/"],
  },
  {
    name: "Previna-se Atestados",
    category: "Gestão de afastamentos",
    description: "Registre atestados, acompanhe afastamentos e consulte históricos e relatórios por período.",
    background: "radial-gradient(ellipse at 76% 52%, #2b704d, #15372c 40%, #0b1411 76%)",
    action: ["Conhecer Previna-se Atestados", "sistema-de-controle-de-atestados.html"],
  },
];

const film = document.querySelector(".film");
const content = document.querySelector("#scene");
const layers = [...film.querySelectorAll(".shot")];
const navButtons = [...film.querySelectorAll("[data-scene]")];
const sceneAction = document.querySelector("#scene-action");
const secondaryAction = document.querySelector("#scene-secondary");
const previousScene = document.querySelector("#previous-scene");
const nextScene = document.querySelector("#next-scene");
let active = 0;
let front = 0;

function showScene(index) {
  const selected = (index + scenes.length) % scenes.length;
  if (active === selected) return;

  const slide = scenes[selected];
  const incoming = layers[1 - front];
  incoming.style.backgroundImage = slide.background ?? `url("${slide.image}")`;
  incoming.classList.add("visible");
  layers[front].classList.remove("visible");
  front = 1 - front;
  active = selected;

  content.classList.remove("entering");
  document.querySelector("#scene-category").textContent = slide.category;
  document.querySelector("#scene-title").textContent = slide.name;
  document.querySelector("#scene-description").textContent = slide.description;
  document.querySelector("#scene-position").textContent = selected
    ? `Projeto ${selected} de ${scenes.length - 1}`
    : "Apresentação";
  sceneAction.textContent = slide.action[0];
  sceneAction.href = slide.action[1];
  const [secondaryLabel, secondaryUrl] = slide.secondary ?? ["Fale com a gente", "#contato"];
  secondaryAction.textContent = secondaryLabel;
  secondaryAction.href = secondaryUrl;
  nextScene.textContent = selected === scenes.length - 1 ? "Voltar à apresentação" : "Próximo projeto";

  for (const button of navButtons) {
    if (Number(button.dataset.scene) === selected) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
  requestAnimationFrame(() => requestAnimationFrame(() => content.classList.add("entering")));
}

layers[0].classList.add("visible");
previousScene.addEventListener("click", () => showScene(active - 1));
nextScene.addEventListener("click", () => showScene(active + 1));
navButtons.forEach((button) => button.addEventListener("click", () => showScene(Number(button.dataset.scene))));
film.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showScene(active + (event.key === "ArrowRight" ? 1 : -1));
});
sceneAction.addEventListener("click", (event) => {
  if (active !== 0) return;
  event.preventDefault();
  showScene(1);
  navButtons[0].focus({ preventScroll: true });
});

if (!(navigator.connection?.saveData)) {
  window.addEventListener("load", () => {
    for (const path of new Set(scenes.slice(1).map((slide) => slide.image).filter(Boolean))) {
      const image = new Image();
      image.src = path;
    }
  }, { once: true });
}
