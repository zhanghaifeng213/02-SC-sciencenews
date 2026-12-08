# 项目上下文

## 技术栈

- Next.js 16.4.6、React 19.3.1、TypeScript 5、CSS Modules。
- Node.js 要求 24+，依赖由 `package-lock.json` 锁定。
- `sanitize-html` 和 `cheerio` 用于清理公开 WordPress 内容。

## 项目结构

- `src/components/sites/sciencenews/` 存放首页、内页组件、API 客户端、内容清理和链接转换逻辑。
- `src/app/[...slug]/` 提供动态内页、404 和错误状态。
- `public/sites/sciencenews/` 存放首页本地图片、字体、图标和品牌标志。
- `docs/design-references/sciencenews/` 存放原站和本地桌面、移动端截图及验证结果。
- `docs/research/sciencenews/` 存放页面范围、素材映射和实现边界。
- `scripts/verify-sciencenews-inner.mjs` 验证代表性内页、分页、404 和响应式渲染。
- `scripts/verify-sciencenews-coverage.mjs` 审阅完整站点地图并把 URL 归入动态路由模板或原站服务入口。

## 关键约定

- 首页使用本地静态内容与素材。
- 内页保留 Science News 原始 pathname，通过公开 WordPress REST API 按访问路径读取，缓存一小时。
- 站内公开内容链接指向本地路径。
- 登录、订阅、赠阅、捐款和客服继续使用原站服务。
- 第三方 iframe 和历史 PDF 转换为明确的外部链接。
- 受访问限制的内容显示提示和原站入口。
- 使用 `npm run check` 执行 lint、typecheck 和生产构建。

## 外部依赖

- 动态内页依赖 `www.sciencenews.org` 的公开 REST API 和媒体 CDN。
- 浏览器验证使用工作区提供的 Playwright Chromium。
