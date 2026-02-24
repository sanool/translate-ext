chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "translate") {
    handleTranslate(message.text).then(sendResponse);
    return true; // 保持消息通道，等待异步响应
  }
});

async function handleTranslate(text) {
  const { apiKey } = await chrome.storage.sync.get("apiKey");

  if (!apiKey) {
    return { error: "请先在扩展设置中填写 Kimi API Key" };
  }

  // 检测语言方向：中文 -> 英文，其他 -> 中文
  const isChinese = /[\u4e00-\u9fa5]/.test(text);
  const targetLang = isChinese ? "English" : "中文";

  try {
    const response = await fetch("https://api.kimi.com/coding/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "k2p5",
        max_tokens: 1000,
        system: `You are a translator. Translate the following text to ${targetLang}. Only return the translated text, nothing else.`,
        messages: [
          {
            role: "user",
            content: text,
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return { error: err.error?.message || `API 请求失败 (${response.status})` };
    }

    const data = await response.json();
    // Anthropic Messages API 响应格式
    const result = data.content?.[0]?.text?.trim();
    return { result: result || "翻译结果为空" };
  } catch (err) {
    return { error: `网络错误: ${err.message}` };
  }
}
