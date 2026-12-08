// Animação de entrada das seções
const observador = new IntersectionObserver(
  (entradas) => {
    for (const entrada of entradas) {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visivel");
        observador.unobserve(entrada.target);
      }
    }
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".revela").forEach((el) => observador.observe(el));

// Contagem dos números quando entram na tela
// Sobe de zero até o valor em 2s, desacelerando no fim — dá a sensação de
// ocorrências se acumulando, que é o ponto desses indicadores.
const DURACAO = 2000;
const semAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const numeros = document.querySelectorAll("[data-contar]");
const escrever = (el, n) =>
  (el.textContent =
    (el.dataset.antes || "") + n.toLocaleString("pt-BR") + (el.dataset.depois || ""));

// Sem animação, o HTML já traz o valor final — nada a fazer.
if (!semAnimacao && numeros.length) {
  // Zera antes da primeira pintura, senão o valor final pisca no hero.
  numeros.forEach((el) => escrever(el, 0));

  const contar = (el) => {
    const alvo = Number(el.dataset.contar);
    if (!Number.isFinite(alvo)) return;
    const inicio = performance.now();
    const passo = (agora) => {
      const t = Math.min((agora - inicio) / DURACAO, 1);
      escrever(el, Math.round(alvo * (1 - Math.pow(1 - t, 3)))); // desacelera no fim
      if (t < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };

  const contador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        contar(entrada.target);
        contador.unobserve(entrada.target);
      }
    },
    { threshold: 0.6 }
  );
  numeros.forEach((el) => contador.observe(el));
}

// Demos do app (VIB · Saúde dos motores e térmica · Análise integrada):
// quando cada telefone entra na tela, as peças aparecem em sequência e a
// análise do assistente surge por último — como o app carregando de verdade.
document.querySelectorAll(".vib-fone").forEach((fone) => {
  const pecas = fone.querySelectorAll(".vib-peca");
  const msg = fone.querySelector(".vib-msg");
  const mostra = (lento) => {
    pecas.forEach((c, i) => (lento ? setTimeout(() => c.classList.add("in"), 400 + i * 180) : c.classList.add("in")));
    if (msg) lento ? setTimeout(() => msg.classList.add("in"), 600 + pecas.length * 180) : msg.classList.add("in");
  };
  if (semAnimacao || !("IntersectionObserver" in window)) return mostra(false);
  const gatilho = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { mostra(true); gatilho.disconnect(); }
  }, { threshold: 0.3 });
  gatilho.observe(fone);
});

// Vídeos "SAFEBOAT Explicado": fora do português toca a versão em inglês;
// e só um vídeo toca por vez.
(() => {
  let idioma = "pt";
  try { idioma = localStorage.getItem("sb-lang") || "pt"; } catch (e) {}
  idioma = new URLSearchParams(location.search).get("lang") || idioma;   // ?lang= tem prioridade (como no i18n.js)
  const videos = Array.from(document.querySelectorAll(".vib-video video"));
  videos.forEach((v) => {
    if (idioma !== "pt" && v.dataset.en) {
      v.poster = v.dataset.capaEn || v.poster;
      v.src = v.dataset.en;
    }
    v.addEventListener("play", () => videos.forEach((o) => o !== v && o.pause()));
  });
})();

// Scrollspy: marca no menu o capítulo que está na tela
const espiaLinks = Array.from(document.querySelectorAll('#menu a[href^="#"]'));
if (espiaLinks.length) {
  const secoes = espiaLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const marcar = (id) =>
    espiaLinks.forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === "#" + id));
  const visiveis = new Map();
  const espia = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) visiveis.set(e.target.id, e.intersectionRatio);
        else visiveis.delete(e.target.id);
      }
      // a seção mais presente na janela (descontada a barra fixa) ganha a marca
      let melhor = null, maior = 0;
      for (const [id, r] of visiveis) if (r > maior) { maior = r; melhor = id; }
      if (melhor) marcar(melhor);
      else if (scrollY < 200) marcar("");   // topo: nenhum capítulo marcado
    },
    { rootMargin: "-96px 0px -40% 0px", threshold: [0.05, 0.2, 0.5, 0.8] }
  );
  secoes.forEach((s) => espia.observe(s));
}

// Menu móvel
const hamburguer = document.getElementById("hamburguer");
const menu = document.getElementById("menu");
hamburguer.addEventListener("click", () => {
  const aberto = menu.classList.toggle("aberto");
  hamburguer.setAttribute("aria-expanded", String(aberto));
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    menu.classList.remove("aberto");
    hamburguer.setAttribute("aria-expanded", "false");
  })
);
