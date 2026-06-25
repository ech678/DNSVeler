<p align="center">
  <img src="./icon.png" alt="DNSVeler Logo" width="120" height="120" style="border-radius: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</p>

<h1 align="center">DNSVeler</h1>

<p align="center">
  <strong>一个现代、轻量、纯前端的 DNS-over-HTTPS (DoH) 延迟与抖动测试工具</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/Petite--Vue-4FC08D?style=flat&logo=vue.js&logoColor=white" alt="Petite-Vue" />
  <img src="https://img.shields.io/badge/MDUI-2.0.3-0061A4?style=flat" alt="MDUI" />
  <img src="https://img.shields.io/badge/Pure--Client--Side-Yes-success" alt="Pure Client Side" />
</p>

---

## 💡 简介

**DNSVeler** 是一款运行在浏览器中的加密 DNS (DNS-over-HTTPS) 测速与分析工具。它可以直接从您的本地网络环境向各大 DoH 服务商发起 DNS 查询，实时测量其**平均延迟（Latency）**与**网络抖动（Jitter）**，并检测节点可用性，帮助您轻松筛选出最适合您当前网络环境的加密 DNS 节点。

无需安装任何后端服务，解压即用，所有数据均保留在您的浏览器本地（LocalStorage），隐私安全有保障。

---

## ✨ 功能特性

- ⚡ **双指标测速**：不仅测试响应延迟，还计算多次查询的**抖动值（Jitter）**，客观反映网络连接的稳定程度。
- 📦 **内置丰富节点**：
  - **国内常见节点**：阿里云 (Aliyun)、腾讯云 (DNSPod)、360、Rubyfish、SDNS 等。
  - **国际主流节点**：Cloudflare、Google、Quad9、AdGuard、OpenDNS、CleanBrowsing、NextDNS、Control D 等。
  - **亚太/备用中转节点**：TWNIC（中国台湾）、IIJ（日本）、BlahDNS 等。
- 🔧 **节点高度自定义**：支持通过 GUI 表单或直接编辑 JSON 字符串来添加、删除、重置、导出和导入自定义 DoH 节点。
- 📖 **一键配置指南**：点击任意节点卡片，即可自动生成适配您当前操作系统（Windows、macOS、Linux、Android、iOS）和浏览器（Chrome、Firefox 等）的详细配置步骤和命令。
- 🎨 **现代设计与个性化**：
  - 基于 **MDUI 2.0.3** (Material Design 3) 规范构建，界面美观优雅。
  - 支持**自适应暗色模式 / 手动切换**。
  - 拥有**自定义主题色调色板**，随心定制界面色调。
  - 适配移动端，响应式布局。
- 🔒 **隐私第一**：纯前端静态网页，无任何数据上报或后台统计，安全可靠。

---

## 🛠️ 技术栈

- **Core**: HTML5 + Vanilla JavaScript (ES6 Modules)
- **UI Framework**: [MDUI 2](https://www.mdui.org/) (基于 Web Components 的 Material Design 3 框架)
- **State Management**: [petite-vue](https://github.com/vuejs/petite-vue) (Vue 的超轻量级子集，仅约 6KB，适合渐进式静态页面)
- **DNS Protocol**: Base64url encoded wire format (向 DOH 端点发送 `example.com` 的 A 记录查询)

---

## 🚀 快速开始

### 本地运行

由于本项目为纯前端静态应用，您只需克隆仓库，双击 `index.html` 即可在浏览器中运行。

```bash
# 克隆仓库
git clone https://github.com/ech678/DNSVeler.git

# 进入目录
cd DNSVeler

# 双击 index.html 运行，或者使用本地静态服务器打开（例如 Python）
python3 -m http.server 8000
```
然后访问 `http://localhost:8000` 即可。

### 在线体验

👉 **主站 (Cloudflare Pages)**：[https://dnsveler.pages.dev/](https://dnsveler.pages.dev/)
👉 **镜像站 (备用域名)**：[https://dnsveler.kmt.lol](https://dnsveler.kmt.lol)

---

## 🔍 工作原理

1. **DNS 协议请求**：本项目构造了一个针对 `example.com` 的标准 A 记录 DNS 查询 Payload (Wire Format)，并将其进行 Base64url 编码：
   `q80BAAABAAAAAAAAA3d3dwdleGFtcGxlA2NvbQAAAQAB`
2. **DoH 查询发起**：使用 `fetch` API，向选定的 DoH 接口发送 `POST` 请求（Content-Type: `application/dns-message`）。
3. **延迟与抖动计算**：
   - 默认对每个节点连续进行 **3 次** 请求测试。
   - 记录每次请求的耗时 $T_1, T_2, T_3$。
   - 平均延迟 = $(T_1 + T_2 + T_3) / 3$。
   - 抖动值（Jitter） = 每次请求延迟与平均延迟之差的绝对值的平均数（或相邻请求延迟差值的平均绝对偏差），用于评估网络的波动情况。
4. **同源策略 (CORS) 与网络可达性限制**：
   - 如果测速卡片显示“测试失败”，可能是由于跨境网络连接超时（超时时间设为 5000ms）。
   - 或者是因为该 DoH 服务商的 API 未设置 `CORS` 响应头，导致浏览器安全策略拦截了请求。

---

## 🔒 DNS 安全与隐私防范提示

在使用和选择 DNS 服务时，建议您注意以下安全与隐私问题：

1. **明文 DNS (UDP/TCP 53) 的安全隐患**：
   - 传统的 53 端口明文 DNS 查询在传输中完全没有加密。处于传输链路上的任何中间节点（如运营商、路由器）都能轻易记录您的域名访问记录，甚至实施 **DNS 劫持或污染**，诱导用户访问恶意网站。
2. **为什么推荐加密 DNS (DoH/DoT)**：
   - **DNS-over-HTTPS (DoH)** 和 **DNS-over-TLS (DoT)** 使用 TLS 安全通道封装 DNS 数据包。这能有效阻断中间人窃听与篡改，保障连接安全。
3. **如何规避加密 DNS 带来的二次隐私问题**：
   - **服务商信任问题**：虽然中间人无法窥探，但**您所连接的 DoH 节点服务商将完全获知您的所有域名请求记录**。请务必选择有严格隐私保护政策的知名服务商（例如 Aliyun, DNSPod, Cloudflare, Quad9, AdGuard 等），尽量避免使用未知来源的公共 DoH 节点。
   - **ECS (EDNS Client Subnet) 泄露**：部分 DNS 服务商在向权威 DNS 转发您的请求时，会附带您的大致 IP 网段，以便 CDN 服务做就近解析。如果您非常在意物理位置隐私，建议选用支持**无 ECS (No-ECS / No-Tracking)** 的节点。
   - **避免回退泄露**：在系统配置 DoH 时，除非必要，建议设置“不允许回退到普通 UDP 查询”，防止在 DoH 偶尔超时的情况下回退为明文查询，导致记录泄露。

---

## ⚙️ 节点配置说明 (JSON)

您可以在「节点管理」中通过编辑 JSON 来自定义节点列表。格式如下：

```json
[
  {
    "name": "自定义节点名称",
    "url": "https://example-doh.com/dns-query"
  }
]
```

---

## 🤝 贡献与反馈

欢迎提交 Issue 和 Pull Request 来完善本项目！
- 如果有常用且支持 CORS 的 DoH 节点未被收录，欢迎提交 PR 补充到 `app.js` 的 `defaultProvidersList` 中。
- 如果有其他操作系统的配置指南优化，也欢迎提供建议。

---

## 📄 开源协议

本项目基于 **MIT License** 开源。详情请参阅 [LICENSE](LICENSE) 文件。
