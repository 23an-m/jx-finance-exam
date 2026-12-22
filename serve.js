/* 财经商贸模拟机考 · 局域网静态服务（让 iPhone / 安卓手机在同一 Wi-Fi 下访问）
   用法：node serve.js [端口]   默认 8080 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || process.argv[2] || 8080);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.bat': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent((req.url || '/').split('?')[0]); }
  catch (e) { res.writeHead(400); res.end('Bad Request'); return; }
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.normalize(path.join(ROOT, urlPath));
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('403 Forbidden'); return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('404 Not Found'); return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(data);
  });
});

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.log('端口 ' + PORT + ' 已被占用，请换一个端口重试：node serve.js 8090');
  } else {
    console.log('服务启动失败：' + err.message);
  }
  process.exitCode = 1;
});

server.listen(PORT, () => {
  const ips = [];
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(name => {
    (nets[name] || []).forEach(n => {
      if (n.family === 'IPv4' && !n.internal) ips.push(n.address);
    });
  });
  console.log('==================================================');
  console.log('  财经商贸模拟机考 · 局域网服务已启动（端口 ' + PORT + '）');
  console.log('--------------------------------------------------');
  console.log('  电脑本机打开：  http://localhost:' + PORT);
  if (ips.length) {
    ips.forEach(ip => console.log('  手机（同一 Wi-Fi）打开：  http://' + ip + ':' + PORT));
  } else {
    console.log('  未检测到局域网 IP：请确认电脑已连接 Wi-Fi 或网线。');
  }
  console.log('--------------------------------------------------');
  console.log('  · iPhone 用 Safari、安卓用系统浏览器输入上面的地址；');
  console.log('  · 若手机打不开：请在 Windows 防火墙弹窗中点击“允许访问”，');
  console.log('    或检查电脑与手机是否连在同一个 Wi-Fi（部分路由器开启了“AP 隔离”）。');
  console.log('  · 保持本窗口开启；关闭窗口即停止服务。');
  console.log('==================================================');
});
