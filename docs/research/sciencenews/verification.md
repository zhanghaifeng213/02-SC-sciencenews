# Science News 首页验证记录

验证日期：2026-12-07

## 构建检查

```powershell
npm run check
```

结果：通过。该命令依次完成 ESLint、TypeScript 类型检查和 Next.js 生产构建；`/` 已生成静态页面。

## 浏览器验证

在生产构建 `http://127.0.0.1:3002` 上运行：

```powershell
$env:NODE_PATH='C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$env:CHROME_PATH='C:\Users\Administrator\AppData\Local\ms-playwright\chromium-1228\chrome-win64\chrome.exe'
$env:PREVIEW_URL='http://127.0.0.1:3002'
node scripts\verify-sciencenews.mjs
```

| 视口 | 尺寸 | 图片 | 横向溢出 | 轮播 | 菜单 | 搜索 | Email 校验 | 运行时错误 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop | 1440×1000 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 0 |
| Mobile | 390×844 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 0 |
| Wide | 1920×1080 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 0 |
| Tablet | 820×1180 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 0 |

自动化还确认四个视口均无 HTTP 400+ 素材响应。详细区块几何数据和机器可读结果见 `verification.json`。

## 人工复核

- 已查看桌面和移动端首屏、整页、展开菜单及搜索状态截图。
- 已与 1440px 桌面参考和 390px 移动参考对照结构、字体、颜色、图片裁切及主要纵向节奏。
- 未执行真实邮件订阅、登录、捐赠或支付操作；这些能力属于原站后台，不在本地首页范围内。
