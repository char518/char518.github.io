const output = document.querySelector("#terminal-output");
const form = document.querySelector("#terminal-form");
const input = document.querySelector("#terminal-command");

const commands = {
  help: "可用命令：whoami · projects · stack · now · contact · clear",
  whoami: "Charlie Green\nJava 后端工程师，正在探索 AI 应用与独立开发。",
  projects: "LuxBase — 开源数据库工作台\npython-1day-for-java-devs — 8 小时 Python 速成课\ncharl — macOS 菜单栏工具箱\ncharlrpc — Java RPC 实践",
  stack: "Java · Spring · Python · LLM · RAG · Rust · SwiftUI",
  now: "把工程经验带进 AI 应用；做真正好用的工具；持续分享可复现的知识。",
  contact: "GitHub: https://github.com/char518",
};

function printLine(text, className = "") {
  const line = document.createElement("p");
  line.textContent = text;
  if (className) line.className = className;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function runCommand(rawCommand) {
  const command = rawCommand.trim().toLowerCase();
  if (!command) return;

  if (command === "clear") {
    output.replaceChildren();
    return;
  }

  printLine(`char518@dev ~ % ${command}`, "terminal-command");

  if (commands[command]) {
    printLine(commands[command], command === "contact" ? "" : "terminal-muted");
  } else {
    printLine(`zsh: command not found: ${command}\n输入 help 查看可用命令。`, "terminal-muted");
  }
}

if (output && form && input) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runCommand(input.value);
    input.value = "";
  });

  document.querySelectorAll("[data-command]").forEach((button) => {
    button.addEventListener("click", () => runCommand(button.dataset.command));
  });
}

const copyButton = document.querySelector("#copy-github");
const copyStatus = document.querySelector("#copy-status");

if (copyButton && copyStatus) {
  copyButton.addEventListener("click", async () => {
    const url = "https://github.com/char518";
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(url);
      copyButton.textContent = "已复制";
      copyStatus.textContent = url;
    } catch {
      copyStatus.textContent = `请手动复制：${url}`;
    }
  });
}

document.querySelector("#current-year").textContent = new Date().getFullYear();
