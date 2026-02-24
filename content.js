(() => {
  let iconEl = null;
  let popupEl = null;
  let selectedText = "";

  // 创建翻译图标
  function createIcon(x, y) {
    removeIcon();
    iconEl = document.createElement("div");
    iconEl.id = "ext-translate-icon";
    iconEl.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z" fill="white"/>
    </svg>`;
    iconEl.style.left = `${x}px`;
    iconEl.style.top = `${y}px`;

    iconEl.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      handleTranslate(x, y);
    });

    document.body.appendChild(iconEl);
  }

  // 移除图标
  function removeIcon() {
    if (iconEl) {
      iconEl.remove();
      iconEl = null;
    }
  }

  // 创建翻译弹窗
  function createPopup(x, y, content, isLoading = false) {
    removePopup();
    popupEl = document.createElement("div");
    popupEl.id = "ext-translate-popup";

    const header = document.createElement("div");
    header.className = "ext-translate-header";
    header.innerHTML = `<span class="ext-translate-title">翻译结果</span><span class="ext-translate-close">&times;</span>`;
    header.querySelector(".ext-translate-close").addEventListener("click", (e) => {
      e.stopPropagation();
      removePopup();
    });

    const body = document.createElement("div");
    body.className = "ext-translate-body";
    if (isLoading) {
      body.innerHTML = `<div class="ext-translate-loading"><div class="ext-translate-spinner"></div>翻译中...</div>`;
    } else {
      body.textContent = content;
    }

    popupEl.appendChild(header);
    popupEl.appendChild(body);

    popupEl.style.left = `${x}px`;
    popupEl.style.top = `${y + 10}px`;

    document.body.appendChild(popupEl);

    // 确保弹窗不超出视口
    const rect = popupEl.getBoundingClientRect();
    if (rect.right > window.innerWidth) {
      popupEl.style.left = `${window.innerWidth - rect.width - 10}px`;
    }
    if (rect.bottom > window.innerHeight) {
      popupEl.style.top = `${y - rect.height - 10}px`;
    }
  }

  // 移除弹窗
  function removePopup() {
    if (popupEl) {
      popupEl.remove();
      popupEl = null;
    }
  }

  // 处理翻译
  async function handleTranslate(x, y) {
    removeIcon();
    createPopup(x, y, "", true);

    try {
      const response = await chrome.runtime.sendMessage({
        type: "translate",
        text: selectedText,
      });

      if (response.error) {
        createPopup(x, y, `错误: ${response.error}`);
      } else {
        createPopup(x, y, response.result);
      }
    } catch (err) {
      createPopup(x, y, `错误: ${err.message}`);
    }
  }

  // 监听鼠标抬起 - 检测选中文本
  document.addEventListener("mouseup", (e) => {
    // 忽略点击在翻译组件上的事件
    if (e.target.closest("#ext-translate-icon") || e.target.closest("#ext-translate-popup")) {
      return;
    }

    setTimeout(() => {
      const selection = window.getSelection();
      const text = selection.toString().trim();

      if (text.length > 0) {
        selectedText = text;
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const x = rect.right + window.scrollX + 5;
        const y = rect.top + window.scrollY - 5;
        createIcon(x, y);
      } else {
        removeIcon();
      }
    }, 10);
  });

  // 点击空白处关闭所有
  document.addEventListener("mousedown", (e) => {
    if (!e.target.closest("#ext-translate-icon") && !e.target.closest("#ext-translate-popup")) {
      removeIcon();
      removePopup();
    }
  });
})();
