const apiKeyInput = document.getElementById("apiKey");
const saveBtn = document.getElementById("save");
const msgEl = document.getElementById("msg");

// 加载已保存的 API Key
chrome.storage.sync.get("apiKey", ({ apiKey }) => {
  if (apiKey) {
    apiKeyInput.value = apiKey;
  }
});

saveBtn.addEventListener("click", () => {
  const apiKey = apiKeyInput.value.trim();
  if (!apiKey) {
    showMsg("请输入 API Key", false);
    return;
  }
  chrome.storage.sync.set({ apiKey }, () => {
    showMsg("保存成功!", true);
  });
});

function showMsg(text, success) {
  msgEl.textContent = text;
  msgEl.className = `msg ${success ? "ok" : "err"}`;
  setTimeout(() => {
    msgEl.textContent = "";
    msgEl.className = "msg";
  }, 2000);
}
