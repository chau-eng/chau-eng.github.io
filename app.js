/**
 * APP LOGIC: KẾT NỐI GOOGLE SHEETS (PROJECT & CBS), HỖ TRỢ NHIỀU ẢNH (GALLERY), NHÚNG YOUTUBE
 */

(function () {
  "use strict";

  // State lưu trữ dữ liệu
  let currentProjects = [];
  let currentCbsModules = [];
  let activeCategory = "all";
  let currentLang = localStorage.getItem("cbs_portfolio_lang") === "en" ? "en" : "vi";

  // State cho Modal xem ảnh (hỗ trợ nhiều ảnh dạng Gallery/Slider)
  let activeModalImages = [];
  let activeModalImageIndex = 0;

  // ==========================================
  // 0. ĐA NGÔN NGỮ (TIẾNG VIỆT / ENGLISH)
  // ==========================================

  const TRANSLATIONS = {
    vi: {
      pageTitle: "Huỳnh Lê Bá Châu | Kỹ Sư Kết Cấu & Portfolio",
      langBtnText: "🌐 English",
      langBtnTitle: "Switch to English",
      navAbout: "Giới thiệu",
      navTools: "Phần mềm CBS",
      navProjects: "Dự án công trình",
      navContact: "Liên hệ",
      heroGreeting: 'Xin chào, mình là <span class="accent">Bá Châu</span>',
      heroSubtitle: 'Kỹ sư Thiết kế Kết cấu chuyên nghiệp & Nhà phát triển công cụ tự động hóa tính toán xây dựng <strong>CBS</strong>.',
      profileWorkplace: '🏛️ <strong>Đơn vị công tác:</strong> Kỹ sư kết cấu tại TWT Viet Nam',
      profileEducation: '🎓 <strong>Học vấn:</strong> Trường Đại Học Kiến Trúc TP. Hồ Chí Minh',
      profileProgramming: '💻 <strong>Thế mạnh lập trình:</strong> Python',
      profileExpertise: '⚡ <strong>Chuyên môn:</strong> Nhà cao tầng, nhà xưởng kết cấu thép, Giải pháp tự động hóa thiết kế kết cấu.',
      btnExploreCbs: "Khám phá phần mềm CBS ↓",
      btnViewProjects: "Xem dự án công trình",
      btnZaloHero: "Chat Zalo: 0856957594",
      toolsTag: "Bộ Công Cụ Tự Động Hóa",
      toolsTitle: "Phần mềm CBS & Video Hướng Dẫn",
      toolsSub: "Giải pháp toàn diện tối ưu hóa quy trình thiết kế, trích xuất dữ liệu mô hình và tính toán cốt thép theo TCVN.",
      cbsSubTitle: "Video Hướng Dẫn Từng Chức Năng Con",
      cbsSubDesc: "Mỗi chức năng con đi kèm video demo chi tiết nhúng trực tiếp từ YouTube.",
      projectsTag: "Kinh Nghiệm Thực Tế",
      projectsTitle: "Dự án & Công trình đã thực hiện",
      projectsSub: "Các công trình thiết kế và kiểm định kết cấu thực tế đã thực hiện.",
      contactTag: "Kết Nối & Hợp Tác",
      contactTitle: "Thông tin liên hệ",
      contactSub: "Rất hân hạnh được kết nối, trao đổi chuyên môn về kết cấu hoặc hợp tác phát triển công cụ kỹ thuật.",
      contactZaloCta: "Nhắn tin Zalo ngay →",
      contactEmailCta: "Gửi thư điện tử →",
      contactLocationTitle: "Địa bàn làm việc",
      contactLocationVal: "TP. Hồ Chí Minh & Toàn quốc",
      contactLocationCta: "Thiết kế & Kiểm định",
      contactQrTitle: "QR Zalo",
      contactQrDesc: "Quét mã kết nối nhanh",
      contactQrCta: "Mở Zalo trực tiếp →",
      footerName: "Huỳnh Lê Bá Châu",
      footerBackTop: "Lên đầu trang ↑",
      modalLocationLabel: "📍 Địa điểm:",
      modalAreaLabel: "📏 Quy mô / Diện tích:",
      modalDescTitle: "Chi tiết công việc & giải pháp kết cấu:",
      modalZaloCta: "Trao đổi về dự án này qua Zalo →",
      modalCloseAria: "Đóng",
      modalPrevAria: "Ảnh trước",
      modalNextAria: "Ảnh kế tiếp",
      cbsEmptyTitle: "Chưa có video chức năng nào",
      cbsEmptyDesc: "Các video hướng dẫn chức năng sẽ sớm được cập nhật tại đây.",
      videoComingSoon: "▶ Video sắp ra mắt",
      allProjects: "Tất cả công trình",
      projectsEmptyTitle: "Chưa có công trình nào",
      projectsEmptyDesc: "Danh sách công trình và hình ảnh sẽ sớm được cập nhật tại đây.",
      photoUnit: "ảnh",
      viewDetailBtn: "Xem chi tiết & ảnh →",
      defaultProjectCategory: "Dự án",
      defaultProjectType: "Công trình",
      defaultRole: "Kỹ sư kết cấu",
      notUpdated: "Chưa cập nhật",
      standardArea: "Tiêu chuẩn",
      noDesc: "Chưa có mô tả chi tiết."
    },
    en: {
      pageTitle: "Huynh Le Ba Chau | Structural Engineer & Portfolio",
      langBtnText: "🌐 Tiếng Việt",
      langBtnTitle: "Chuyển sang Tiếng Việt",
      navAbout: "About",
      navTools: "CBS Software",
      navProjects: "Projects",
      navContact: "Contact",
      heroGreeting: 'Hello, I\'m <span class="accent">Ba Chau</span>',
      heroSubtitle: 'Professional Structural Design Engineer & Developer of <strong>CBS</strong> structural design automation tools.',
      profileWorkplace: '🏛️ <strong>Workplace:</strong> Structural Engineer at TWT Viet Nam',
      profileEducation: '🎓 <strong>Education:</strong> Ho Chi Minh City University of Architecture',
      profileProgramming: '💻 <strong>Programming:</strong> Python',
      profileExpertise: '⚡ <strong>Expertise:</strong> High-rise buildings, steel structure factories, and structural design automation solutions.',
      btnExploreCbs: "Explore CBS Software ↓",
      btnViewProjects: "View Projects",
      btnZaloHero: "Zalo Chat: 0856957594",
      toolsTag: "Automation Toolkit",
      toolsTitle: "CBS Software & Video Tutorials",
      toolsSub: "A comprehensive solution to optimize design workflows, extract structural model data, and automate reinforcement calculations.",
      cbsSubTitle: "Feature Tutorial Videos",
      cbsSubDesc: "Each feature comes with a detailed demo video embedded directly from YouTube.",
      projectsTag: "Practical Experience",
      projectsTitle: "Completed Projects",
      projectsSub: "Real-world structural design and assessment projects completed.",
      contactTag: "Connect & Collaborate",
      contactTitle: "Contact Information",
      contactSub: "Happy to connect, discuss structural engineering, or collaborate on engineering automation tools.",
      contactZaloCta: "Message on Zalo →",
      contactEmailCta: "Send an Email →",
      contactLocationTitle: "Work Location",
      contactLocationVal: "Ho Chi Minh City & Nationwide",
      contactLocationCta: "Design & Assessment",
      contactQrTitle: "Zalo QR",
      contactQrDesc: "Scan to connect quickly",
      contactQrCta: "Open Zalo directly →",
      footerName: "Huynh Le Ba Chau",
      footerBackTop: "Back to top ↑",
      modalLocationLabel: "📍 Location:",
      modalAreaLabel: "📏 Scale / Area:",
      modalDescTitle: "Scope of work & structural solutions:",
      modalZaloCta: "Discuss this project via Zalo →",
      modalCloseAria: "Close",
      modalPrevAria: "Previous image",
      modalNextAria: "Next image",
      cbsEmptyTitle: "No tutorial videos yet",
      cbsEmptyDesc: "Feature tutorial videos will be updated here soon.",
      videoComingSoon: "▶ Video coming soon",
      allProjects: "All Projects",
      projectsEmptyTitle: "No projects yet",
      projectsEmptyDesc: "Projects and photos will be updated here soon.",
      photoUnit: "photos",
      viewDetailBtn: "View details & photos →",
      defaultProjectCategory: "Project",
      defaultProjectType: "Project",
      defaultRole: "Structural Engineer",
      notUpdated: "Not updated",
      standardArea: "Standard",
      noDesc: "No detailed description available."
    }
  };

  const CATEGORY_EN_MAP = {
    "nhà ở": "Residential",
    "chung cư": "Apartment",
    "công cộng": "Public",
    "cải tạo": "Renovation",
    "khác": "Other",
    "nhà xưởng": "Industrial / Factory",
    "kiểm định": "Assessment",
    "biệt thự": "Villa",
    "văn phòng": "Office"
  };

  const ROLE_EN_MAP = {
    "kỹ sư kết cấu": "Structural Engineer",
    "chủ trì thiết kế kết cấu": "Lead Structural Engineer",
    "thiết kế kết cấu": "Structural Design",
    "kỹ sư thiết kế kết cấu": "Structural Design Engineer",
    "kỹ sư kiểm định": "Structural Assessment Engineer",
    "kiểm định": "Structural Assessment"
  };

  function t(key) {
    return (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || TRANSLATIONS.vi[key] || "";
  }

  function translateCategory(cat) {
    const raw = String(cat || "").trim();
    if (!raw) return t("defaultProjectCategory");
    if (currentLang === "en") {
      return CATEGORY_EN_MAP[raw.toLowerCase()] || raw;
    }
    return raw;
  }

  function translateRole(role) {
    const raw = String(role || "").trim();
    if (!raw) return t("defaultRole");
    if (currentLang === "en") {
      return ROLE_EN_MAP[raw.toLowerCase()] || raw;
    }
    return raw;
  }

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
              theLoai: String(r.TheLoai || r.theLoai || "").trim(),
              diaDiem: String(r.DiaDiem || r.diaDiem || "").trim(),
              dienTich: String(r.DienTich || r.dienTich || r.QuyMo || r.quyMo || "").trim(),
              vaiTro: String(r.VaiTro || r.vaiTro || "").trim(),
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
          <h4>${t("cbsEmptyTitle")}</h4>
          <p class="muted">${t("cbsEmptyDesc")}</p>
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
            <div class="play-overlay"><span>${t("videoComingSoon")}</span></div>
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
        const label = cat === "all" ? t("allProjects") : translateCategory(cat);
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
          <h4>${t("projectsEmptyTitle")}</h4>
          <p class="muted">${t("projectsEmptyDesc")}</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered
      .map((project, index) => {
        const coverImage = project.images && project.images[0] ? project.images[0] : "images/APT.png";
        const imageCountBadge =
          project.images && project.images.length > 1
            ? `<span class="badge image-count-badge">📷 ${project.images.length} ${t("photoUnit")}</span>`
            : "";
        const displayRole = translateRole(project.vaiTro);
        const roleTag = project.vaiTro
          ? `<span class="project-role-tag">👤 ${displayRole}</span>`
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
            <span class="badge category-tag">${project.theLoai ? translateCategory(project.theLoai) : t("defaultProjectCategory")}</span>
            ${imageCountBadge}
          </div>
          <div class="project-body">
            <h3>${project.ten}</h3>
            ${locationTag}
            ${areaTag}
            ${roleTag}
            <p class="project-snippet">${projectSnippet}</p>
            <div class="project-footer">
              <button class="btn-link view-detail-btn" data-index="${index}">${t("viewDetailBtn")}</button>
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
    document.getElementById("modalCategory").textContent = project.theLoai ? translateCategory(project.theLoai) : t("defaultProjectType");
    document.getElementById("modalLocation").textContent = String(project.diaDiem || t("notUpdated"));
    document.getElementById("modalArea").textContent = String(project.dienTich ? project.dienTich + " m²" : t("standardArea"));
    document.getElementById("modalRole").textContent = translateRole(project.vaiTro);
    document.getElementById("modalDesc").textContent = String(project.moTa || t("noDesc"));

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
  // 6. CHUYỂN ĐỔI NGÔN NGỮ (TIẾNG VIỆT / ENGLISH)
  // ==========================================

  const langBtn = document.getElementById("langBtn");

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "vi";
    localStorage.setItem("cbs_portfolio_lang", currentLang);
    document.documentElement.lang = currentLang;
    document.title = t("pageTitle");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (val) el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      const val = t(key);
      if (val) el.innerHTML = val;
    });

    if (langBtn) {
      langBtn.textContent = t("langBtnText");
      langBtn.setAttribute("title", t("langBtnTitle"));
    }

    if (modalCloseBtn) modalCloseBtn.setAttribute("aria-label", t("modalCloseAria"));
    if (modalPrevBtn) modalPrevBtn.setAttribute("aria-label", t("modalPrevAria"));
    if (modalNextBtn) modalNextBtn.setAttribute("aria-label", t("modalNextAria"));

    renderCbsModules();
    buildCategoryFilters();
    renderProjects();
  }

  if (langBtn) {
    langBtn.addEventListener("click", () => {
      applyLanguage(currentLang === "vi" ? "en" : "vi");
    });
  }

  // ==========================================
  // 7. KHỞI TẠO KHI TẢI TRANG
  // ==========================================

  document.addEventListener("DOMContentLoaded", () => {
    const yearSpan = document.getElementById("year");
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();
    applyLanguage(currentLang);
    loadData();
  });
})();
