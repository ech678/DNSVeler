import { createApp } from 'https://unpkg.com/petite-vue?module';

// Base64url encoded wire format DNS query for example.com A record
const dnsQueryPayload = 'q80BAAABAAAAAAAAA3d3dwdleGFtcGxlA2NvbQAAAQAB';

const defaultProvidersList = [
  // 国内常见 DoH
  { name: '阿里云 (Aliyun)', url: 'https://dns.alidns.com/dns-query' },
  { name: '腾讯云 (DNSPod)', url: 'https://doh.pub/dns-query' },
  { name: '腾讯云 (DNSPod 1.12)', url: 'https://1.12.12.12/dns-query' },
  { name: '腾讯云 (DNSPod 120.53)', url: 'https://120.53.53.53/dns-query' },
  { name: '腾讯云 (DNSPod SM2)', url: 'https://sm2.doh.pub/dns-query' },
  { name: '360', url: 'https://doh.360.cn/dns-query' },
  { name: 'Rubyfish (中国)', url: 'https://rubyfish.cn/dns-query' },
  { name: 'Rubyfish 备用', url: 'https://dns.rubyfish.cn/dns-query' },
  { name: 'SDNS (中国)', url: 'https://doh.sdns.cn/dns-query' },
  { name: 'PassCloud I', url: 'https://i.passcloud.xyz/dns-query' },
  { name: 'PassCloud A', url: 'https://a.passcloud.xyz/dns-query' },
  { name: 'APAD', url: 'https://doh.apad.pro/dns-query' },

  // 国际主流 DoH
  { name: 'Cloudflare', url: 'https://cloudflare-dns.com/dns-query' },
  { name: 'Google', url: 'https://dns.google/dns-query' },
  { name: 'Quad9', url: 'https://dns.quad9.net/dns-query' },
  { name: 'Quad9 Unsecured', url: 'https://dns10.quad9.net/dns-query' },
  { name: 'Quad9 ECS', url: 'https://dns11.quad9.net/dns-query' },

  { name: 'AdGuard', url: 'https://dns.adguard-dns.com/dns-query' },
  { name: 'AdGuard Default', url: 'https://dns.adguard.com/dns-query' },
  { name: 'AdGuard Family', url: 'https://dns-family.adguard.com/dns-query' },
  { name: 'AdGuard Unfiltered', url: 'https://dns-unfiltered.adguard.com/dns-query' },

  { name: 'OpenDNS (Cisco)', url: 'https://doh.opendns.com/dns-query' },
  { name: 'OpenDNS FamilyShield', url: 'https://doh.familyshield.opendns.com/dns-query' },

  { name: 'CleanBrowsing Security', url: 'https://doh.cleanbrowsing.org/doh/security-filter/' },
  { name: 'CleanBrowsing Adult', url: 'https://doh.cleanbrowsing.org/doh/adult-filter/' },
  { name: 'CleanBrowsing Family', url: 'https://doh.cleanbrowsing.org/doh/family-filter/' },

  { name: 'NextDNS (Public)', url: 'https://dns.nextdns.io' },
  { name: 'Control D', url: 'https://freedns.controld.com/p0' },

  { name: 'Mullvad', url: 'https://dns.mullvad.net/dns-query' },
  { name: 'Mullvad Adblock', url: 'https://adblock.dns.mullvad.net/dns-query' },
  { name: 'Mullvad Family', url: 'https://family.dns.mullvad.net/dns-query' },

  { name: 'AhaDNS', url: 'https://doh.ahadns.net/dns-query' },
  { name: 'AhaDNS NL', url: 'https://doh.nl.ahadns.net/dns-query' },
  { name: 'AhaDNS US', url: 'https://doh.la.ahadns.net/dns-query' },

  { name: 'DNS.SB', url: 'https://doh.dns.sb/dns-query' },
  { name: 'PowerDNS', url: 'https://doh.powerdns.org' },

  // 亚太 / 其他地区 DoH 节点 (常作为备用镜像/代理)
  { name: 'TWNIC (中国台湾)', url: 'https://dns.twnic.tw/dns-query' },
  { name: 'IIJ (日本)', url: 'https://public.dns.iij.jp/dns-query' },
  { name: 'BlahDNS (日本)', url: 'https://doh-jp.blahdns.com/dns-query' },
  { name: 'BlahDNS (新加坡)', url: 'https://doh-sg.blahdns.com/dns-query' },
  { name: 'GeekDNS', url: 'https://geekdns.net/dns-query' },

  // 社区 / 非官方 DoH
  { name: 'BebasDNS', url: 'https://dns.bebasid.com/unfiltered' },
  { name: 'DeCloudUs', url: 'https://dns.decloudus.com/dns-query' },
  { name: 'Applied Privacy', url: 'https://doh.applied-privacy.net/query' },
  { name: 'Canadian Shield', url: 'https://private.canadianshield.cira.ca/dns-query' },
  { name: 'SWITCH DNS', url: 'https://dns.switch.ch/dns-query' },
  { name: 'DNSWarden', url: 'https://dns.dnswarden.com/uncensored' },
  { name: 'OSZX DNS', url: 'https://dns.oszx.co/dns-query' },

  // DoH 中转 / 代理
  { name: 'v.recipes', url: 'https://v.recipes/dns-query' },
  { name: 'v.recipes CN', url: 'https://v.recipes/dns-cn' }
];

const getInitProviders = () => {
  const saved = localStorage.getItem('dnsv_providers');
  if (saved) {
    try {
      return JSON.parse(saved).map(p => ({
        ...p,
        latency: null, jitter: null, error: false, errorMsg: '', testing: false,
        hostname: p.hostname || new URL(p.url).hostname
      }));
    } catch (e) { }
  }
  return defaultProvidersList.map(p => ({
    ...p,
    hostname: new URL(p.url).hostname,
    latency: null, jitter: null, error: false, errorMsg: '', testing: false
  }));
};

const TEST_COUNT = 3; // 每个节点测试次数
const TIMEOUT_MS = 5000;

createApp({
  providers: getInitProviders(),
  isTesting: false,
  progress: 0,
  isDark: false,
  dialogOpen: false,
  settingsOpen: false,
  settingsMode: 'gui', // 'gui' or 'json'
  jsonProvidersStr: '',
  selectedProvider: null,
  newProvider: { name: '', url: '' },
  osName: '未知系统',
  isMobile: false,
  currentDnsIp: '获取中...',
  tabsOrder: [],
  currentTab: 'browser',
  showAnnouncement: localStorage.getItem('dnsv_hide_announcement') !== 'true',

  openSettingsDialog() {
    this.jsonProvidersStr = JSON.stringify(this.providers, null, 2);
    this.settingsOpen = true;
  },

  saveJsonSettings() {
    try {
      const parsed = JSON.parse(this.jsonProvidersStr);
      if (Array.isArray(parsed)) {
        this.providers = parsed.map(p => ({
          ...p,
          hostname: p.hostname || new URL(p.url).hostname,
          latency: null, jitter: null, error: false, errorMsg: '', testing: false
        }));
        this.saveSettings();
      } else {
        throw new Error();
      }
    } catch (e) {
      mdui.snackbar({ message: 'JSON 格式有误，请检查！', placement: 'top' });
    }
  },

  removeProvider(index) {
    this.providers.splice(index, 1);
  },

  addProvider() {
    if (!this.newProvider.name || !this.newProvider.url) {
      mdui.snackbar({ message: '请填写名称和 URL', placement: 'top' });
      return;
    }
    try {
      const hostname = new URL(this.newProvider.url).hostname;
      this.providers.unshift({
        name: this.newProvider.name,
        url: this.newProvider.url,
        hostname: hostname,
        latency: null,
        jitter: null,
        error: false,
        errorMsg: '',
        testing: false
      });
      this.newProvider.name = '';
      this.newProvider.url = '';
      mdui.snackbar({ message: '节点已添加', placement: 'top' });
    } catch (e) {
      mdui.snackbar({ message: 'URL 格式错误，请确保包含 https://', placement: 'top' });
    }
  },

  saveSettings() {
    localStorage.setItem('dnsv_providers', JSON.stringify(this.providers));
    this.settingsOpen = false;
    mdui.snackbar({ message: '配置已保存', placement: 'top' });
  },

  resetProviders() {
    this.providers = defaultProvidersList.map(p => ({
      ...p,
      hostname: new URL(p.url).hostname,
      latency: null, jitter: null, error: false, errorMsg: '', testing: false
    }));
    localStorage.removeItem('dnsv_providers');
    this.jsonProvidersStr = JSON.stringify(this.providers, null, 2);
    mdui.snackbar({ message: '已恢复默认节点', placement: 'top' });
  },

  dismissAnnouncement() {
    this.showAnnouncement = false;
    localStorage.setItem('dnsv_hide_announcement', 'true');
  },

  toggleAnnouncement() {
    this.showAnnouncement = !this.showAnnouncement;
    if (this.showAnnouncement) {
      localStorage.removeItem('dnsv_hide_announcement');
    } else {
      localStorage.setItem('dnsv_hide_announcement', 'true');
    }
  },

  exportProviders() {
    const cleanProviders = this.providers.map(p => ({
      name: p.name,
      url: p.url
    }));
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(cleanProviders, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "dnsv_providers.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    mdui.snackbar({ message: '配置导出成功', placement: 'top' });
  },

  importProviders(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (Array.isArray(parsed)) {
          this.providers = parsed.map(p => ({
            name: p.name || '未命名节点',
            url: p.url || '',
            hostname: p.hostname || new URL(p.url).hostname,
            latency: null,
            jitter: null,
            error: false,
            errorMsg: '',
            testing: false
          }));
          this.jsonProvidersStr = JSON.stringify(this.providers, null, 2);
          localStorage.setItem('dnsv_providers', JSON.stringify(this.providers));
          mdui.snackbar({ message: '配置导入成功！', placement: 'top' });
        } else {
          throw new Error();
        }
      } catch (err) {
        mdui.snackbar({ message: '导入失败，请检查文件格式！', placement: 'top' });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  },

  openDialog(provider) {
    this.selectedProvider = provider;
    this.currentTab = this.tabsOrder[0].value; // 自动选中排序第一的标签页
    this.dialogOpen = true;
  },

  copyCode(elementId) {
    const text = document.getElementById(elementId).innerText.trim();
    navigator.clipboard.writeText(text).then(() => {
      mdui.snackbar({ message: '命令已复制！', placement: 'top' });
    }).catch(() => {
      mdui.snackbar({ message: '复制失败，请手动复制', placement: 'top' });
    });
  },

  changeColor(event) {
    const color = event.target.value;
    mdui.setColorScheme(color);
    localStorage.setItem('dnsv_color', color);
  },

  toggleTheme() {
    this.isDark = !this.isDark;
    mdui.setTheme(this.isDark ? 'dark' : 'light');
    localStorage.setItem('dnsv_theme', this.isDark ? 'dark' : 'light');
  },

  getIcon(provider) {
    if (provider.testing) return 'hourglass_empty';
    if (provider.error) return 'error_outline';
    if (provider.latency !== null) return 'dns';
    return 'dns';
  },

  getCardVariant(provider) {
    if (provider.error) return 'filled'; // 失败的用灰色填充满，有灰暗/失效的自然感
    if (provider.testing) return 'outlined';
    if (provider.latency !== null) {
      if (provider.latency < 50) return 'elevated'; // 最快的卡片有浮雕阴影，最突出
      if (provider.latency < 200) return 'outlined'; // 速度一般的保持普通线框
      return 'filled'; // 慢速节点用底色填充，降低视觉层级
    }
    return 'outlined';
  },

  mounted() {
    // 恢复主题色
    const savedColor = localStorage.getItem('dnsv_color');
    if (savedColor) {
      mdui.setColorScheme(savedColor);
    }

    // 恢复暗色模式
    const savedTheme = localStorage.getItem('dnsv_theme');
    if (savedTheme) {
      this.isDark = savedTheme === 'dark';
    } else {
      this.isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    mdui.setTheme(this.isDark ? 'dark' : 'light');

    // 监听系统主题变化（如果没有保存过偏好）
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('dnsv_theme')) {
        this.isDark = e.matches;
        mdui.setTheme(this.isDark ? 'dark' : 'light');
      }
    });

    // 探测系统与设备类型，设置相应的选项卡排序
    const ua = navigator.userAgent;
    if (/android/i.test(ua)) {
      this.osName = 'Android';
      this.isMobile = true;
    } else if (/ipad|iphone|ipod/i.test(ua)) {
      this.osName = 'iOS';
      this.isMobile = true;
    } else if (/macintosh|mac os x/i.test(ua)) {
      this.osName = 'macOS';
      this.isMobile = false;
    } else if (/windows/i.test(ua)) {
      this.osName = 'Windows';
      this.isMobile = false;
    } else if (/linux/i.test(ua)) {
      this.osName = 'Linux';
      this.isMobile = false;
    }

    const allTabs = [
      { value: 'browser', label: '浏览器' },
      { value: 'android', label: 'Android' },
      { value: 'ios', label: 'iOS' },
      { value: 'windows', label: 'Windows' },
      { value: 'macos', label: 'macOS' },
      { value: 'linux', label: 'Linux' }
    ];

    if (this.isMobile) {
      // 移动端优先显示 Android / iOS，再显示浏览器等
      this.tabsOrder = allTabs.filter(t => ['android', 'ios'].includes(t.value)).concat(
        allTabs.filter(t => !['android', 'ios'].includes(t.value))
      );
    } else {
      // 桌面端优先显示 Windows / macOS / Linux，再显示浏览器等
      this.tabsOrder = allTabs.filter(t => ['windows', 'macos', 'linux'].includes(t.value)).concat(
        allTabs.filter(t => !['windows', 'macos', 'linux'].includes(t.value))
      );
    }

    // 获取当前 DNS IP
    fetch('https://edns.ip-api.com/json')
      .then(res => res.json())
      .then(data => {
        if (data && data.dns && data.dns.ip) {
          this.currentDnsIp = data.dns.ip + (data.dns.geo ? ` (${data.dns.geo})` : '');
        } else {
          this.currentDnsIp = '未知';
        }
      })
      .catch(() => {
        this.currentDnsIp = '获取失败';
      });
  },

  async startTest() {
    if (this.isTesting) return;
    this.isTesting = true;
    this.progress = 0;

    // 初始化所有节点状态
    this.providers.forEach(p => {
      p.latency = null;
      p.jitter = null;
      p.error = false;
      p.errorMsg = '';
      p.testing = false;
    });

    const totalTests = this.providers.length;
    let completedTests = 0;

    // 独立并发执行测速
    const promises = this.providers.map(async (provider) => {
      provider.testing = true;
      let latencies = [];
      let lastErrorMsg = '';

      for (let i = 0; i < TEST_COUNT; i++) {
        try {
          const start = performance.now();
          // 发送 DNS wire format GET 请求，使用 no-cors 规避跨域错误
          // 附带随机参数防止缓存
          const url = new URL(provider.url);
          url.searchParams.set('dns', dnsQueryPayload);
          url.searchParams.set('t', Date.now() + Math.random());

          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

          await fetch(url.toString(), {
            method: 'GET',
            mode: 'no-cors',
            cache: 'no-store',
            signal: controller.signal
          });

          clearTimeout(timeoutId);
          const end = performance.now();
          latencies.push(end - start);

          // 给一点微小的间隔，防止并发测速相互挤压导致抖动过大
          await new Promise(r => setTimeout(r, 100));
        } catch (err) {
          // fetch 失败或超时
          if (err.name === 'AbortError') {
            lastErrorMsg = '超时';
          } else {
            lastErrorMsg = '连接失败/跨域';
          }
          break;
        }
      }

      provider.testing = false;

      if (latencies.length === TEST_COUNT) {
        // 计算平均延迟
        const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
        provider.latency = avgLatency;

        // 计算抖动：连续两次延迟之差的绝对值的平均值
        let jitterSum = 0;
        for (let i = 1; i < latencies.length; i++) {
          jitterSum += Math.abs(latencies[i] - latencies[i - 1]);
        }
        provider.jitter = TEST_COUNT > 1 ? jitterSum / (TEST_COUNT - 1) : 0;
      } else {
        provider.error = true;
        provider.errorMsg = lastErrorMsg || '测试失败';
      }

      completedTests++;
      this.progress = (completedTests / totalTests) * 100;
    });

    await Promise.all(promises);
    this.isTesting = false;

    // 测试完成后统一进行排序，保持测试期间 DOM 稳定，避免 petite-vue 重排冲突
    this.providers.sort((a, b) => {
      if (a.latency !== null && b.latency !== null) {
        return a.latency - b.latency;
      }
      if (a.latency !== null) return -1;
      if (b.latency !== null) return 1;
      if (a.error && !b.error) return 1;
      if (!a.error && b.error) return -1;
      return 0;
    });

    // 强制触发数组重新赋值以确保响应式依赖更新
    this.providers = [...this.providers];
  }
}).mount();
