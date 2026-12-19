/* script.js — Navigation, back-to-top, YouTube Live fetch, automated events engine, PWA layer */
document.addEventListener("DOMContentLoaded", () => {

  /* ---------- PWA: register service worker ---------- */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  /* ---------- PWA: install prompt capture + Get App button ---------- */
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  const getAppBtn = document.getElementById("get-app-btn");
  if (getAppBtn) {
    getAppBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      if (deferredPrompt) {
        deferredPrompt.prompt();
        try {
          const result = await deferredPrompt.userChoice;
          if (result && result.outcome === "accepted") deferredPrompt = null;
        } catch (_) {}
      } else {
        // Fallback: not installable right now (e.g. already installed, or not Chrome)
        alert(
          "To install the app: open this site in Chrome, tap the browser menu, then choose \"Add to Home screen\" or \"Install app\"."
        );
      }
    });
  }

  /* ---------- PWA: detect standalone mode (for optional app-only UI) ---------- */
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  if (isStandalone) {
    document.documentElement.classList.add("is-app");
  }

  /* ---------- Mobile nav ---------- */
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-nav");
  const backToTop = document.querySelector(".back-to-top");
  const year = document.querySelector("#year");

  if (year) year.textContent = new Date().getFullYear();

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
      });
    });

    document.addEventListener("click", (event) => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Back to top ---------- */
  const updateBackToTop = () => {
    if (backToTop) backToTop.classList.toggle("visible", window.scrollY > 500);
  };
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();

  /* ---------- YOUTUBE LIVE & LATEST VIDEO ENGINE ---------- */
  const YOUTUBE_CHANNEL_ID = "UC5vQtWUPCdwbZ2IxVBfpgUg";
  const ytContainer = document.getElementById("yt-live-container");

  function loadYouTubeVideo() {
    if (!ytContainer) return;

    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(rssUrl)}`;

    fetch(proxyUrl)
      .then(response => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then(data => {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(data.contents, "text/xml");
        const entries = xmlDoc.getElementsByTagName("entry");

        if (entries.length > 0) {
          const latestVideoId = entries[0].getElementsByTagName("yt:videoId")[0].textContent;
          const embedUrl = `https://www.youtube.com/embed/${latestVideoId}?autoplay=1&mute=1&rel=0`;
          
          ytContainer.innerHTML = `
            <iframe 
              src="${embedUrl}" 
              title="Latest YouTube Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen>
            </iframe>
          `;
        } else {
          ytContainer.innerHTML = `<div class="yt-loading">No videos found. Please check our YouTube channel.</div>`;
        }
      })
      .catch(error => {
        console.error("Error fetching YouTube RSS:", error);
        ytContainer.innerHTML = `
          <iframe 
            src="https://www.youtube.com/embed/live?channel=${YOUTUBE_CHANNEL_ID}" 
            title="YouTube Live Stream"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen>
          </iframe>
        `;
      });
  }

  loadYouTubeVideo();

  /* ==========================================================
     EVENTS ENGINE — with Departments & Status Filters
     ========================================================== */

  const EVENTS = [
    // ---- UPCOMING EVENTS ----
    {
      id: "u1",
      department: "general",
      title: "Sunday Worship Service",
      description: "Join us for a powerful time of worship, the Word and fellowship.",
      date: "2026-12-06",
      time: "9:00 AM – 12:00 PM",
      location: "Main Sanctuary",
      image: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1000&q=80"
    },
    {
      id: "u2",
      department: "general",
      title: "Thanksgiving Service",
      description: "A special service of gratitude for God's faithfulness throughout the year.",
      date: "2026-12-13",
      time: "9:00 AM – 2:00 PM",
      location: "Main Sanctuary",
      image: "thanksgiving.jpg"
    },
    {
      id: "u3",
      department: "youths",
      title: "Youth Fellowship Hangout",
      description: "Games, worship, testimonies and a short message for the youth.",
      date: "2026-12-19",
      time: "2:00 PM – 5:00 PM",
      location: "Youth Hall",
      image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80"
    },
    {
      id: "u4",
      department: "general",
      title: "Christmas Eve Celebration",
      description: "Celebrate the birth of Christ with carols, scripture, and community.",
      date: "2026-12-25",
      time: "5:00 PM – 8:00 PM",
      location: "Main Sanctuary",
      image: "eve.jpg"
    },
    {
      id: "u5",
      department: "general",
      title: "End of Year Crossover",
      description: "Cross over into the new year with prayer, worship and thanksgiving.",
      date: "2026-12-31",
      time: "8:00 PM – 12:00 AM",
      location: "Main Sanctuary",
      image: "crossover.jpg"
    },

    // ---- RECENT EVENTS ----
    {
      id: "p1",
      department: "general",
      title: "Community Outreach",
      description: "Sharing God's love through food distribution and prayer.",
      date: "2025-10-26",
      time: "10:00 AM – 2:00 PM",
      location: "Thika Community",
      image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "p2",
      department: "general",
      title: "Baptism Service",
      description: "Celebrating new life in Christ with water baptism.",
      date: "2025-10-12",
      time: "11:00 AM – 1:00 PM",
      location: "Main Sanctuary",
      image: "https://images.unsplash.com/photo-1473177104440-ffee2f376098?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "p3",
      department: "youths",
      title: "Youth Old School",
      description: "An evening of music, drama, poetry and creative arts by our youth.",
      date: "2025-11-29",
      time: "10:00 AM – 2:00 PM",
      location: "T.R.C INT'L THIKA LANDLESS",
      image: "youths.jpg"
    },
    {
      id: "p4",
      department: "ladies",
      title: "Women's Ministry Retreat",
      description: "A day of refreshing, teaching and connecting for the women of the church.",
      date: "2025-08-15",
      time: "8:00 AM – 4:00 PM",
      location: "Retreat Centre",
      image: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "p5",
      department: "men",
      title: "Men's Prayer Breakfast",
      description: "A powerful time of prayer and fellowship for men.",
      date: "2025-07-20",
      time: "7:00 AM – 9:00 AM",
      location: "Fellowship Hall",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "p6",
      department: "sunday-school",
      title: "Sunday School Picnic",
      description: "A fun day out for the children with games and food.",
      date: "2025-06-10",
      time: "10:00 AM – 3:00 PM",
      location: "Local Park",
      image: "https://images.unsplash.com/photo-1548625361-ec8595ee4b09?auto=format&fit=crop&w=800&q=80"
    }
  ];

  // DOM Elements
  const upcomingContainer = document.getElementById("upcoming-events");
  const recentContainer   = document.getElementById("recent-events");
  const noUpcoming        = document.getElementById("no-upcoming");
  const noRecent          = document.getElementById("no-recent");
  
  const toggleBtns        = document.querySelectorAll(".toggle-btn");
  const filterBtns        = document.querySelectorAll(".filter-btn");
  const viewUpcoming      = document.getElementById("view-upcoming");
  const viewRecent        = document.getElementById("view-recent");

  // State
  let currentStatus = "upcoming";
  let currentDept = "all";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  function eventDate(ev) { return new Date(ev.date + "T00:00:00"); }
  
  function formatLongDate(ev) {
    return eventDate(ev).toLocaleDateString("en-GB", {
      weekday: "short", day: "numeric", month: "short", year: "numeric"
    });
  }

  function badgeParts(ev) {
    const d = eventDate(ev);
    return { day: d.getDate(), month: d.toLocaleDateString("en-GB", { month: "short" }) };
  }

  function daysUntil(ev) {
    const diff = eventDate(ev).getTime() - today.getTime();
    return Math.round(diff / (1000 * 60 * 60 * 24));
  }

  function statusLabel(ev) {
    const d = daysUntil(ev);
    if (d === 0) return "Today";
    if (d === 1) return "Tomorrow";
    if (d > 1)  return `In ${d} days`;
    return "";
  }

  function urgencyClass(ev) {
    const d = daysUntil(ev);
    if (d <= 3) return "urgent";
    if (d <= 10) return "soon";
    return "later";
  }

  function formatDeptName(dept) {
    const map = {
      "general": "General",
      "youths": "Youths",
      "sunday-school": "Sunday School",
      "teens": "Teens",
      "men": "Men Fellowship",
      "ladies": "Ladies Fellowship"
    };
    return map[dept] || dept;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function upcomingCard(ev) {
    const cls = urgencyClass(ev);
    const label = statusLabel(ev);
    const { day, month } = badgeParts(ev);
    return `
      <article class="event-card ${cls}">
        <img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" loading="lazy">
        <div class="event-badge">
          <span class="badge-day">${day}</span>
          <span class="badge-month">${escapeHtml(month)}</span>
        </div>
        ${label ? `<span class="event-ribbon">${escapeHtml(label)}</span>` : ""}
        <div class="event-caption">
          <span class="caption-date">${escapeHtml(formatLongDate(ev))} · ${escapeHtml(ev.time)}</span>
          <h3>${escapeHtml(ev.title)}</h3>
          <p class="caption-desc">${escapeHtml(ev.description)}</p>
          <span class="caption-dept">${escapeHtml(formatDeptName(ev.department))}</span>
        </div>
      </article>
    `;
  }

  function recentItem(ev) {
    return `
      <div class="recent-item">
        <img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" loading="lazy">
        <div class="event-caption">
          <span class="caption-date">${escapeHtml(formatLongDate(ev))}</span>
          <p class="recent-title">${escapeHtml(ev.title)}</p>
          <span class="caption-dept">${escapeHtml(formatDeptName(ev.department))}</span>
          <span class="caption-tag">✓ Completed</span>
        </div>
      </div>
    `;
  }

  function renderEvents() {
    if (!upcomingContainer || !recentContainer) return;

    const upcoming = [];
    const past     = [];

    EVENTS.forEach((ev) => {
      if (daysUntil(ev) >= 0) upcoming.push(ev);
      else past.push(ev);
    });

    upcoming.sort((a, b) => eventDate(a) - eventDate(b));
    past.sort((a, b) => eventDate(b) - eventDate(a));
    
    const filteredPast = currentDept === "all" ? past : past.filter(ev => ev.department === currentDept);
    const recentToShow = filteredPast.slice(0, 5);

    const filteredUpcoming = currentDept === "all" ? upcoming : upcoming.filter(ev => ev.department === currentDept);

    if (filteredUpcoming.length === 0) {
      upcomingContainer.innerHTML = "";
      if (noUpcoming) noUpcoming.hidden = false;
    } else {
      if (noUpcoming) noUpcoming.hidden = true;
      upcomingContainer.innerHTML = filteredUpcoming.map(upcomingCard).join("");
    }

    if (recentToShow.length === 0) {
      recentContainer.innerHTML = "";
      if (noRecent) noRecent.hidden = false;
    } else {
      if (noRecent) noRecent.hidden = true;
      recentContainer.innerHTML = recentToShow.map(recentItem).join("");
    }
  }

  // Event Listeners for Controls
  toggleBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      toggleBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      currentStatus = btn.getAttribute("data-status");
      
      if (currentStatus === "upcoming") {
        viewUpcoming.classList.add("active");
        viewRecent.classList.remove("active");
      } else {
        viewUpcoming.classList.remove("active");
        viewRecent.classList.add("active");
      }
    });
  });

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentDept = btn.getAttribute("data-dept");
      renderEvents();
    });
  });

  renderEvents();

  const now = new Date();
  const msUntilMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
  setTimeout(renderEvents, msUntilMidnight);
});
