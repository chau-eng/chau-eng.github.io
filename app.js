/**
 * APP LOGIC: KẾT NỐI GOOGLE SHEETS (PROJECT & CBS), HỖ TRỢ NHIỀU ẢNH (GALLERY), NHÚNG YOUTUBE
 */

(function () {
  "use strict";

  // State lưu trữ dữ liệu
  let currentProjects = [];
  let currentCbsModules = [];
  let activeCategory = "all";

  // State cho Modal xem ảnh (hỗ trợ nhiều ảnh dạng Gallery/Slider)
  let activeModalImages = [];
  let activeModalImageIndex = 0;

  // ==========================================
  // 1. TIỆN ÍCH XỬ LÝ LINK ẢNH & VIDEO YOUTUBE
  // ==========================================

  /**
   * Tự động lấy ID video YouTube từ mọi định dạng link
   */
  function extractYouTubeId(url) {
    if (!url) return null;
    const str = String(url).trim();
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const match = str.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  }

  /**
   * Tự động biến đổi link chia sẻ Google Drive thành link ảnh trực tiếp
   */
  function formatImageUrl(url) {
    if (!url) return "images/APT.png";
    const str = String(url).trim();
    if (!str) return "images/APT.png";

    // Hỗ trợ link chia sẻ Google Drive (file/d/..., open?id=..., uc?id=...)
    const driveRegex = /(?:drive\.google\.com\/(?:file\/d\/|(?:uc|open)\?.*id=))([a-zA-Z0-9_-]+)/;
    const match = str.match(driveRegex);
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}`;
    }

    return str;
  }

  /**
   * Tách chuỗi nhiều ảnh (phân tách bởi dấu phẩy, chấm phẩy hoặc xuống dòng)
   */
  function parseImageList(imageString) {
    if (!imageString) return ["images/APT.png"];
    const str = String(imageString).trim();
    if (!str) return ["images/APT.png"];

    const list = str
      .split(/[,;\n\r]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .map((item) => formatImageUrl(item));

    return list.length > 0 ? list : ["images/APT.png"];
  }

  // ==========================================
  // 2. KẾT NỐI VÀ LẤY DỮ LIỆU TỪ GOOGLE SHEET
  // ==========================================

  /**
   * Đọc dữ liệu từ Google Sheet qua Google Visualization API (Miễn phí, không cần API Key)
   */
  async function fetchSheetData(sheetId, sheetName) {
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}&t=${Date.now()}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Không thể kết nối tab ${sheetName}`);

    const text = await response.text();
    const jsonString = text.substring(text.indexOf("{"), text.lastIndexOf("}") + 1);
    const data = JSON.parse(jsonString);

    if (!data || !data.table) return [];

    let colNames = (data.table.cols || []).map((c) => (c && c.label ? String(c.label).trim() : ""));
    const rows = data.table.rows || [];

    // Kiểm tra xem labels trong cols có rỗng không
    const hasColLabels = colNames.some((name) => name.length > 0);
    let dataRows = rows;

    if (!hasColLabels && rows.length > 0) {
      // Hàng 0 chính là tiêu đề (Ten, TheLoai, DiaDiem, ChucNang...)
      colNames = (rows[0].c || []).map((cell) => {
        if (!cell) return "";
        return String(cell.v !== null && cell.v !== undefined ? cell.v : "").trim();
      });
      dataRows = rows.slice(1);
    }

    return dataRows
      .map((r) => {
        const item = {};
        if (!r || !r.c) return item;
        r.c.forEach((cell, idx) => {
          const key = colNames[idx] || `col_${idx}`;
          let val = "";
          if (cell) {
            // Lấy cell.f (formatted string) hoặc cell.v (raw value) và chuyển thành chuỗi an toàn
            if (cell.f !== undefined && cell.f !== null) {
              val = String(cell.f).trim();
            } else if (cell.v !== undefined && cell.v !== null) {
              val = String(cell.v).trim();
            }
          }
          item[key] = val;
        });
        return item;
      })
      .filter((item) => {
        return Object.values(item).some((val) => String(val).trim().length > 0);
      });
  }

  /**
   * Tải toàn bộ dữ liệu (từ Sheet hoặc Dữ liệu mặc định)
   */
  async function loadData() {
    const statusEl = document.getElementById("syncStatus");

    if (typeof GOOGLE_SHEET_ID === "string" && GOOGLE_SHEET_ID.trim().length > 10) {
      if (statusEl) statusEl.innerHTML = '<span class="status-live">● Đang kết nối Google Sheets...</span>';

      let projectLoaded = false;
      let cbsLoaded = false;

      // 1. Tải tab "Project"
      try {
        const projectRows = await fetchSheetData(GOOGLE_SHEET_ID, "Project");
        if (projectRows && projectRows.length > 0) {
          currentProjects = projectRows
            .filter((r) => String(r.HienThi || r.hienThi || "YES").trim().toUpperCase() !== "NO")
            .map((r) => ({
              ten: String(r.Ten || r.ten || "Công trình").trim(),
              theLoai: String(r.TheLoai || r.theLoai || "Khác").trim(),
              diaDiem: String(r.DiaDiem || r.diaDiem || "").trim(),
              dienTich: String(r.DienTich || r.dienTich || r.QuyMo || r.quyMo || "").trim(),
              vaiTro: String(r.VaiTro || r.vaiTro || "Kỹ sư kết cấu").trim(),
              images: parseImageList(r.HinhAnh || r.hinhAnh),
              moTa: String(r.MoTa || r.moTa || "").trim(),
              hienThi: String(r.HienThi || r.hienThi || "YES").trim()
            }));
          projectLoaded = true;
        }
      } catch (err) {
        console.warn("Lỗi tải Tab Project:", err);
      }

      if (!projectLoaded) {
        currentProjects = (typeof DEFAULT_PROJECTS !== "undefined" ? DEFAULT_PROJECTS : []).map((p) => ({
          ...p,
          images: parseImageList(p.hinhAnh)
        }));
      }

      // 2. Tải tab "CBS"
      try {
        const cbsRows = await fetchSheetData(GOOGLE_SHEET_ID, "CBS");
        if (cbsRows && cbsRows.length > 0) {
          currentCbsModules = cbsRows
            .filter((r) => String(r.ChucNang || r.chucNang || "").trim().length > 0)
            .map((r) => ({
              chucNang: String(r.ChucNang || r.chucNang || "Chức năng").trim(),
              moTa: String(r.MoTa || r.moTa || "").trim(),
              url: String(r.URL || r.url || "").trim()
            }));
          cbsLoaded = true;
        }
      } catch (err) {
        console.warn("Lỗi tải Tab CBS:", err);
      }

      if (!cbsLoaded) {
        currentCbsModules = typeof DEFAULT_CBS_MODULES !== "undefined" ? DEFAULT_CBS_MODULES : [];
      }

      if (statusEl) {
        statusEl.innerHTML = '<span class="status-live">● Đã đồng bộ trực tiếp từ Google Sheet</span>';
      }
    } else {
      currentProjects = (typeof DEFAULT_PROJECTS !== "undefined" ? DEFAULT_PROJECTS : []).map((p) => ({
        ...p,
        images: parseImageList(p.hinhAnh)
      }));
      currentCbsModules = typeof DEFAULT_CBS_MODULES !== "undefined" ? DEFAULT_CBS_MODULES : [];
      if (statusEl) {
        statusEl.innerHTML = '<span class="status-offline">Dữ liệu nội bộ (Chưa cấu hình ID Sheet)</span>';
      }
    }

    renderCbsModules();
    buildCategoryFilters();
    renderProjects();
  }

  // ==========================================
  // 3. HIỂN THỊ CÁC CHỨC NĂNG CON CỦA CBS (TAB CBS)
  // ==========================================

  function renderCbsModules() {
    const container = document.getElementById("cbsModulesGrid");
    if (!container) return;

    if (!currentCbsModules || currentCbsModules.length === 0) {
      container.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-icon">📺</div>
          <h4>Chưa có video chức năng nào</h4>
          <p class="muted">Các chức năng con và video demo YouTube sẽ tự động xuất hiện tại đây ngay khi bạn thêm dữ liệu vào Tab <strong>CBS</strong> trên Google Sheet.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = currentCbsModules
      .map((mod, index) => {
        const videoId = extractYouTubeId(mod.url);
        const modTitle = String(mod.chucNang || `Module ${index + 1}`);
        const modDesc = String(mod.moTa || "");

        const videoBlock = videoId
          ? `
          <div class="video-container">
            <iframe 
              src="https://www.youtube-nocookie.com/embed/${videoId}?rel=0" 
              title="${modTitle}" 
              frameborder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen>
            </iframe>
          </div>
        `
          : `
          <div class="video-placeholder">
            <img src="images/QHTools.png" alt="${modTitle}" class="module-thumb" />
            <div class="play-overlay"><span>▶ Video sắp ra mắt</span></div>
          </div>
        `;

        return `
        <article class="cbs-module-card">
          <div class="module-media">
            ${videoBlock}
          </div>
          <div class="module-body">
            <div class="module-tag">Module ${index + 1}</div>
            <h4 class="module-title">${modTitle}</h4>
            <p class="module-desc">${modDesc}</p>
          </div>
        </article>
      `;
      })
      .join("");
  }

  // ==========================================
  // 4. BỘ LỌC VÀ HIỂN THỊ DANH SÁCH DỰ ÁN (TAB PROJECT)
  // ==========================================

  function buildCategoryFilters() {
    const filterContainer = document.getElementById("categoryFilters");
    if (!filterContainer) return;

    if (!currentProjects || currentProjects.length === 0) {
      filterContainer.innerHTML = "";
      return;
    }

    const categories = ["all"];
    currentProjects.forEach((p) => {
      const cat = String(p.theLoai || "").trim();
      if (cat.length > 0 && !categories.includes(cat)) {
        categories.push(cat);
      }
    });

    filterContainer.innerHTML = categories
      .map((cat) => {
        const label = cat === "all" ? "Tất cả công trình" : cat;
        const activeClass = cat === activeCategory ? "active" : "";
        return `<button class="filter-btn ${activeClass}" data-category="${cat}">${label}</button>`;
      })
      .join("");

    filterContainer.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterContainer.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.getAttribute("data-category");
        renderProjects();
      });
    });
  }

  function renderProjects() {
    const container = document.getElementById("projectsGrid");
    if (!container) return;

    const filtered =
      activeCategory === "all"
        ? currentProjects
        : currentProjects.filter((p) => String(p.theLoai || "").trim() === activeCategory);

    if (!filtered || filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-icon">🏗️</div>
          <h4>Chưa có công trình nào</h4>
          <p class="muted">Các công trình và hình ảnh sẽ tự động xuất hiện tại đây ngay khi bạn thêm dữ liệu vào Tab <strong>Project</strong> trên Google Sheet.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered
      .map((project, index) => {
        const coverImage = project.images && project.images[0] ? project.images[0] : "images/APT.png";
        const imageCountBadge =
          project.images && project.images.length > 1
            ? `<span class="badge image-count-badge">📷 ${project.images.length} ảnh</span>`
            : "";
        const roleTag = project.vaiTro
          ? `<span class="project-role-tag">👤 ${project.vaiTro}</span>`
          : "";
        const locationTag = project.diaDiem
          ? `<span class="project-location">📍 ${project.diaDiem}</span>`
          : "";
        const areaTag = project.dienTich
          ? `<span class="project-area">📐 ${project.dienTich} m²</span>`
          : "";

        const snippetText = String(project.moTa || "");
        const projectSnippet = snippetText.length > 0
          ? (snippetText.length > 105 ? snippetText.substring(0, 105) + "..." : snippetText)
          : "";

        return `
        <article class="project-card" data-index="${index}">
          <div class="project-thumb-wrap">
            <img 
              src="${coverImage}" 
              alt="${project.ten}" 
              class="project-image" 
              loading="lazy"
              onerror="this.src='images/APT.png'"
            />
            <span class="badge category-tag">${project.theLoai || "Dự án"}</span>
            ${imageCountBadge}
          </div>
          <div class="project-body">
            <h3>${project.ten}</h3>
            ${locationTag}
            ${areaTag}
            ${roleTag}
            <p class="project-snippet">${projectSnippet}</p>
            <div class="project-footer">
              <button class="btn-link view-detail-btn" data-index="${index}">Xem chi tiết & ảnh →</button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");

    // Gán sự kiện click xem chi tiết
    container.querySelectorAll(".view-detail-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const idx = parseInt(btn.getAttribute("data-index"), 10);
        if (filtered[idx]) {
          openProjectModal(filtered[idx]);
        }
      });
    });
  }

  // ==========================================
  // 5. MODAL XEM CHI TIẾT & BỘ SƯU TẬP ẢNH (SLIDER / GALLERY)
  // ==========================================

  const modal = document.getElementById("projectModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrevBtn = document.getElementById("modalPrevBtn");
  const modalNextBtn = document.getElementById("modalNextBtn");
  const modalMainImg = document.getElementById("modalImage");
  const modalThumbStrip = document.getElementById("modalThumbStrip");

  function updateModalImage(index) {
    if (!activeModalImages || activeModalImages.length === 0) return;
    activeModalImageIndex = (index + activeModalImages.length) % activeModalImages.length;
    modalMainImg.src = activeModalImages[activeModalImageIndex];

    if (modalThumbStrip) {
      modalThumbStrip.querySelectorAll(".modal-thumb-item").forEach((thumb, i) => {
        if (i === activeModalImageIndex) {
          thumb.classList.add("active");
          thumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        } else {
          thumb.classList.remove("active");
        }
      });
    }

    const counterEl = document.getElementById("modalImageCounter");
    if (counterEl) {
      counterEl.textContent = `${activeModalImageIndex + 1} / ${activeModalImages.length}`;
    }
  }

  function openProjectModal(project) {
    if (!project || !modal) return;

    document.getElementById("modalTitle").textContent = String(project.ten || "");
    document.getElementById("modalCategory").textContent = String(project.theLoai || "Công trình");
    document.getElementById("modalLocation").textContent = String(project.diaDiem || "Chưa cập nhật");
    document.getElementById("modalArea").textContent = String(project.dienTich ? project.dienTich + " m²" : "Tiêu chuẩn");
    document.getElementById("modalRole").textContent = String(project.vaiTro || "Kỹ sư kết cấu");
    document.getElementById("modalDesc").textContent = String(project.moTa || "Chưa có mô tả chi tiết.");

    activeModalImages = project.images && project.images.length > 0 ? project.images : ["images/APT.png"];
    activeModalImageIndex = 0;

    const showControls = activeModalImages.length > 1;
    if (modalPrevBtn) modalPrevBtn.style.display = showControls ? "flex" : "none";
    if (modalNextBtn) modalNextBtn.style.display = showControls ? "flex" : "none";

    if (modalThumbStrip) {
      if (showControls) {
        modalThumbStrip.style.display = "flex";
        modalThumbStrip.innerHTML = activeModalImages
          .map(
            (url, i) => `
          <div class="modal-thumb-item ${i === 0 ? "active" : ""}" data-idx="${i}">
            <img src="${url}" alt="Thumbnail ${i + 1}" onerror="this.src='images/APT.png'" />
          </div>
        `
          )
          .join("");

        modalThumbStrip.querySelectorAll(".modal-thumb-item").forEach((thumb) => {
          thumb.addEventListener("click", () => {
            const idx = parseInt(thumb.getAttribute("data-idx"), 10);
            updateModalImage(idx);
          });
        });
      } else {
        modalThumbStrip.style.display = "none";
        modalThumbStrip.innerHTML = "";
      }
    }

    updateModalImage(0);

    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalPrevBtn) {
    modalPrevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      updateModalImage(activeModalImageIndex - 1);
    });
  }
  if (modalNextBtn) {
    modalNextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      updateModalImage(activeModalImageIndex + 1);
    });
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (modal && modal.classList.contains("active")) {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft" && activeModalImages.length > 1) {
        updateModalImage(activeModalImageIndex - 1);
      }
      if (e.key === "ArrowRight" && activeModalImages.length > 1) {
        updateModalImage(activeModalImageIndex + 1);
      }
    }
  });

  // ==========================================
  // 6. GIAO DIỆN SÁNG / TỐI (DARK MODE)
  // ==========================================

  const themeBtn = document.getElementById("themeBtn");
  const savedTheme = localStorage.getItem("cbs_portfolio_theme") || localStorage.getItem("qh_portfolio_theme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    if (themeBtn) themeBtn.textContent = "Giao Diện 🌙";
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      document.body.classList.toggle("dark");
      const isDark = document.body.classList.contains("dark");
      themeBtn.textContent = isDark ? "Giao Diện 🌙" : "Giao Diện ☀️";
      localStorage.setItem("cbs_portfolio_theme", isDark ? "dark" : "light");
    });
  }

  // ==========================================
  // 7. KHỞI TẠO KHI TẢI TRANG
  // ==========================================

  document.addEventListener("DOMContentLoaded", () => {
    const yearSpan = document.getElementById("year");
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();
    loadData();
  });
})();
