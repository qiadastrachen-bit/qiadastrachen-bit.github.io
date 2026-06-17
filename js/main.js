const TAG_COLORS = ["tag--0", "tag--1", "tag--2", "tag--3"];

function heroSVG() {
  return `
    <svg class="hero__svg" viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="180" cy="180" r="140" fill="#E8F6FC" opacity="0.6"/>
      <circle cx="260" cy="100" r="48" fill="#7EC8E3" opacity="0.55"/>
      <circle cx="90" cy="240" r="36" fill="#F8B4C8" opacity="0.5"/>
      <rect x="120" y="130" width="72" height="72" rx="16" fill="#A8E6CF" opacity="0.7" transform="rotate(-12 156 166)"/>
      <polygon points="200,60 230,110 170,110" fill="#C9B8F0" opacity="0.65"/>
      <path d="M60 180 Q120 140 180 180 T300 180" stroke="#7EC8E3" stroke-width="3" fill="none" opacity="0.5"/>
      <circle cx="180" cy="180" r="28" fill="#FFEAA7"/>
      <circle cx="180" cy="180" r="14" fill="#7EC8E3"/>
      <rect x="240" y="220" width="56" height="56" rx="28" fill="#F8B4C8" opacity="0.4"/>
      <rect x="64" y="88" width="40" height="40" rx="8" fill="#C9B8F0" opacity="0.45" transform="rotate(20 84 108)"/>
    </svg>
  `;
}

function contactSVG() {
  return `
    <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="56" height="56" rx="16" fill="#E8F6FC"/>
      <rect x="12" y="18" width="32" height="22" rx="4" fill="#7EC8E3" opacity="0.5"/>
      <path d="M12 20 L28 30 L44 20" stroke="#5EB8D9" stroke-width="2" fill="none"/>
      <circle cx="42" cy="14" r="6" fill="#F8B4C8"/>
    </svg>
  `;
}

function renderMedia(project) {
  const { cover, video } = project;
  const videoSrc = video?.src || "";
  const poster = video?.poster || cover || "";
  const fallbackUrl = video?.fallbackUrl || project.links?.docs || "";

  const posterHTML = poster
    ? `<img class="project-card__poster" src="${poster}" alt="${project.title} 封面" loading="lazy" data-cover-src="${poster}">`
    : "";

  const videoHTML = videoSrc
    ? `
      <video controls preload="metadata" poster="${poster}" playsinline data-video-src="${videoSrc}">
        <source src="${videoSrc}" type="video/mp4">
      </video>
    `
    : "";

  const fallbackHTML = fallbackUrl
    ? `<a class="project-card__video-fallback" data-video-fallback href="${fallbackUrl}" target="_blank" rel="noopener" hidden>在文档中观看演示</a>`
    : "";

  return `
    <div class="project-card__media">
      ${posterHTML}
      ${videoHTML}
      <div class="project-card__placeholder" data-placeholder ${poster ? "hidden" : ""}>
        <div class="project-card__placeholder-icon">📷</div>
        <span>封面准备中</span>
      </div>
      ${fallbackHTML}
      <span class="project-card__demo-badge" data-demo-badge hidden>Demo 录制中</span>
    </div>
  `;
}

function renderTags(tags) {
  return tags
    .map((tag, i) => `<span class="tag ${TAG_COLORS[i % TAG_COLORS.length]}">${tag}</span>`)
    .join("");
}

function renderLinks(links) {
  const items = [];

  if (links.github) {
    items.push(`<a href="${links.github}" class="btn btn--primary" target="_blank" rel="noopener">GitHub</a>`);
  }
  if (links.demo) {
    items.push(`<a href="${links.demo}" class="btn btn--secondary" target="_blank" rel="noopener">在线 Demo</a>`);
  }
  if (links.docs) {
    items.push(`<a href="${links.docs}" class="btn btn--ghost" target="_blank" rel="noopener">文档</a>`);
  } else {
    items.push(`<span class="btn btn--ghost btn--placeholder" title="文档待补充">文档</span>`);
  }

  return items.join("");
}

function renderHighlights(items) {
  return items.map((h) => `<li>${h}</li>`).join("");
}

function renderProject(project) {
  return `
    <article class="project-card" id="project-${project.id}">
      ${renderMedia(project)}
      <div class="project-card__body">
        <div class="project-card__header">
          <div>
            <h3 class="project-card__name">${project.title}</h3>
            <p class="project-card__sub">${project.subtitle}</p>
          </div>
          <span class="project-card__period">${project.period}</span>
        </div>
        <div class="project-card__tags">${renderTags(project.tags)}</div>
        <p class="project-card__pitch">${project.pitch}</p>
        <ul class="project-card__highlights">${renderHighlights(project.highlights)}</ul>
        <div class="project-card__links">${renderLinks(project.links)}</div>
      </div>
    </article>
  `;
}

function setupMediaFallbacks() {
  document.querySelectorAll(".project-card__media").forEach((mediaEl) => {
    const placeholder = mediaEl.querySelector("[data-placeholder]");
    const demoBadge = mediaEl.querySelector("[data-demo-badge]");
    const fallbackLink = mediaEl.querySelector("[data-video-fallback]");
    const img = mediaEl.querySelector("img[data-cover-src]");
    const video = mediaEl.querySelector("video[data-video-src]");

    function showPosterFallback() {
      if (video) video.classList.add("is-hidden");
      if (fallbackLink) fallbackLink.hidden = false;
      else if (demoBadge) demoBadge.hidden = false;
    }

    if (img) {
      img.addEventListener("error", () => {
        img.remove();
        if (placeholder) placeholder.hidden = false;
      });
    }

    if (video) {
      video.addEventListener("error", showPosterFallback);
      video.addEventListener("loadeddata", () => {
        if (demoBadge) demoBadge.hidden = true;
        if (fallbackLink) fallbackLink.hidden = true;
      });
      video.addEventListener("canplay", () => {
        if (fallbackLink) fallbackLink.hidden = true;
      });
    } else if (!video) {
      if (fallbackLink) fallbackLink.hidden = false;
      else if (demoBadge) demoBadge.hidden = false;
    }
  });
}

function renderSite(data) {
  const { site, projects } = data;

  document.title = `${site.name} · Portfolio`;
  document.getElementById("nav-logo").textContent = site.name;
  document.getElementById("hero-name").textContent = site.name;
  document.getElementById("hero-tagline").textContent = site.tagline;
  document.getElementById("hero-subtitle").textContent = site.subtitle;
  document.getElementById("hero-visual").innerHTML = heroSVG();

  const sorted = [...projects].sort((a, b) => a.order - b.order);
  document.getElementById("projects-grid").innerHTML = sorted.map(renderProject).join("");

  document.getElementById("skills-list").innerHTML = site.skills
    .map((skill) => `<span class="skill-pill">${skill}</span>`)
    .join("");

  document.getElementById("contact-icon").innerHTML = contactSVG();

  const { contact } = site;
  document.getElementById("contact-actions").innerHTML = `
    <a href="mailto:${contact.email}" class="btn btn--primary">${contact.email}</a>
    <a href="${contact.github}" class="btn btn--secondary" target="_blank" rel="noopener">GitHub</a>
    <a href="${contact.resume}" class="btn btn--ghost" target="_blank" rel="noopener">下载简历</a>
  `;
  document.getElementById("contact-availability").textContent = contact.availability;

  setupMediaFallbacks();
}

function setupNavScroll() {
  const nav = document.getElementById("nav");
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 20);
  });
}

async function init() {
  setupNavScroll();

  try {
    const res = await fetch("data/projects.json");
    if (!res.ok) throw new Error("fetch failed");
    const data = await res.json();
    renderSite(data);
  } catch {
    console.error("无法加载 data/projects.json，请通过本地服务器预览");
  }
}

init();
