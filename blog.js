/* blog.js — Blog listing, category filter and single-post modal */
document.addEventListener("DOMContentLoaded", () => {
  const POSTS = [
    {
      id: "b1",
      category: "devotional",
      title: "Trusting God in Every Season",
      excerpt: "Life has its ups and downs, but God remains faithful through them all.",
      date: "2026-01-12",
      author: "Rev. Francis Gatundu",
      image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1000&q=80",
      content: `
        <p>Every season of life carries its own lessons. In the mountaintops we learn gratitude; in the valleys we learn dependence. Through it all, God's faithfulness never changes.</p>
        <p>Scripture reminds us in <strong>Isaiah 41:10</strong>: “Fear not, for I am with you; be not dismayed, for I am your God.” Whatever you are walking through today, you are not walking alone.</p>
        <p>Let us hold fast to the promises of God and encourage one another as we journey together in faith.</p>
      `
    },
    {
      id: "b2",
      category: "news",
      title: "New Youth Department Launch",
      excerpt: "We are excited to announce the launch of our revamped Youth Department.",
      date: "2026-01-05",
      author: "Church Office",
      image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
      content: `
        <p>We are delighted to announce the launch of our revamped Youth Department, designed to help young people grow in faith, discover purpose and build lasting friendships.</p>
        <p>Join us every Sunday after the main service for fellowship, games and biblical teaching tailored to the youth.</p>
        <p>For more information, speak to any of the youth leaders or contact the church office.</p>
      `
    },
    {
      id: "b3",
      category: "testimony",
      title: "A Testimony of God's Healing",
      excerpt: "One of our members shares how God carried them through a difficult time.",
      date: "2025-12-22",
      author: "A Church Member",
      image: "https://images.unsplash.com/photo-1473177104440-ffee2f376098?auto=format&fit=crop&w=1000&q=80",
      content: `
        <p>I want to testify to the goodness of God. Last year was a difficult season for my family, but through prayer and the support of this church family, we experienced God's healing and provision.</p>
        <p>I encourage anyone going through a tough time to hold on to faith and to reach out to the church for prayer support.</p>
        <p>God is still in the business of doing miracles today.</p>
      `
    },
    {
      id: "b4",
      category: "youth",
      title: "Youth Old School Highlights",
      excerpt: "Recap of our recent youth event filled with music, drama and creativity.",
      date: "2025-11-30",
      author: "Youth Department",
      image: "youths.jpg",
      content: `
        <p>Our recent Youth Old School event was a wonderful evening of music, drama, poetry and creative arts presented by our talented youth.</p>
        <p>We thank God for the gifts He has placed in our young people and for everyone who came out to support them.</p>
        <p>Stay tuned for our next youth event — you won't want to miss it!</p>
      `
    }
  ];

  const grid = document.getElementById("blog-grid");
  const noBlog = document.getElementById("no-blog");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const modal = document.getElementById("post-modal");

  let currentCategory = "all";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(dateStr) {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric"
    });
  }

  function categoryLabel(cat) {
    const map = {
      devotional: "Devotional",
      news: "Church News",
      testimony: "Testimony",
      youth: "Youth"
    };
    return map[cat] || cat;
  }

  function postCard(post) {
    return `
      <article class="blog-card" data-id="${escapeHtml(post.id)}" tabindex="0" role="button" aria-label="Read ${escapeHtml(post.title)}">
        <div class="blog-card-image">
          <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" loading="lazy">
          <span class="post-category">${escapeHtml(categoryLabel(post.category))}</span>
        </div>
        <div class="blog-card-body">
          <p class="post-meta">${escapeHtml(formatDate(post.date))} · ${escapeHtml(post.author)}</p>
          <h3>${escapeHtml(post.title)}</h3>
          <p class="blog-excerpt">${escapeHtml(post.excerpt)}</p>
          <span class="under-link">Read more <span>→</span></span>
        </div>
      </article>
    `;
  }

  function renderPosts() {
    if (!grid) return;

    const filtered = currentCategory === "all"
      ? POSTS
      : POSTS.filter(p => p.category === currentCategory);

    const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

    if (sorted.length === 0) {
      grid.innerHTML = "";
      if (noBlog) noBlog.hidden = false;
    } else {
      if (noBlog) noBlog.hidden = true;
      grid.innerHTML = sorted.map(postCard).join("");
    }
  }

  function openModal(post) {
    if (!modal) return;
    document.getElementById("post-modal-image").src = post.image;
    document.getElementById("post-modal-image").alt = post.title;
    document.getElementById("post-modal-category").textContent = categoryLabel(post.category);
    document.getElementById("post-modal-title").textContent = post.title;
    document.getElementById("post-modal-meta").textContent = `${formatDate(post.date)} · ${post.author}`;
    document.getElementById("post-modal-content").innerHTML = post.content;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  grid && grid.addEventListener("click", (e) => {
    const card = e.target.closest(".blog-card");
    if (!card) return;
    const post = POSTS.find(p => p.id === card.dataset.id);
    if (post) openModal(post);
  });

  grid && grid.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".blog-card");
    if (!card) return;
    e.preventDefault();
    const post = POSTS.find(p => p.id === card.dataset.id);
    if (post) openModal(post);
  });

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.getAttribute("data-category");
      renderPosts();
    });
  });

  modal && modal.addEventListener("click", (e) => {
    if (e.target.matches("[data-close-modal]")) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  renderPosts();
});