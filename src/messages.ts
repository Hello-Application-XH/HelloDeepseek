interface Message {
  role: string;
  content: string | Array<{ type: string; text?: string }>;
}

export function messagesPrepare(messages: Message[]): string {
  const processed: Array<{ role: string; text: string }> = [];
  for (const m of messages) {
    const role = m.role || "";
    const content = m.content;
    let text: string;
    if (Array.isArray(content)) {
      const texts = content
        .filter((item) => item.type === "text")
        .map((item) => item.text || "");
      text = texts.join("\n");
    } else {
      text = String(content);
    }
    processed.push({ role, text });
  }
  if (processed.length === 0) {
    return "";
  }

  const merged = [processed[0]];
  for (const msg of processed.slice(1)) {
    if (msg.role === merged[merged.length - 1].role) {
      merged[merged.length - 1].text += "\n\n" + msg.text;
    } else {
      merged.push(msg);
    }
  }

  const parts: string[] = [];
  for (let idx = 0; idx < merged.length; idx++) {
    const block = merged[idx];
    const role = block.role;
    const text = block.text;
    if (role === "assistant") {
      parts.push(`<｜Assistant｜>${text}<｜end▁of▁sentence｜>`);
    } else if (role === "user" || role === "system") {
      if (idx > 0) {
        parts.push(`<｜User｜>${text}`);
      } else {
        parts.push(text);
      }
    } else {
      parts.push(text);
    }
  }
  return parts.join("");
}
