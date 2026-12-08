# Science News 首页复刻说明

## 范围

- 目标页面：`https://www.sciencenews.org/`
- 本地路由：`/`
- 参考采集日期：2026-12-07
- 只复刻首页；文章、栏目、登录、订阅、捐赠等页面继续链接到原站。
- 不使用 iframe 或整页截图充当页面，布局由 React 组件和 CSS 实现。

## 页面结构

1. 顶部广告留白、订阅横幅、工具导航和主题导航
2. 首页头条与六条次要新闻
3. Trending Stories 响应式轮播
4. Newsletter 表单
5. Spotlight on Health in 2026
6. Science News Magazine 与 Investors Lab
7. SN 10 — Scientists to Watch 2026
8. Follow Science News
9. 八个主题的 More Stories
10. 站点页脚

## 响应式和交互

- 桌面端显示双层导航，平板和移动端显示菜单、登录及搜索按钮。
- 展开菜单、搜索栏和主题下拉均支持键盘操作；按 `Escape` 可关闭浮层。
- Trending Stories 在桌面、平板和手机上分别显示 4、3、1 张卡片，并同步页码点。
- Newsletter 使用原生 email 校验；提交后前往原站 newsletter 页面，不在本地模拟真实订阅成功。
- `prefers-reduced-motion` 下关闭平滑滚动。

## 实现入口

- 页面入口：`src/app/page.tsx`
- 页面组合：`src/components/sites/sciencenews/ScienceNewsHome.tsx`
- 页头与导航：`src/components/sites/sciencenews/Header.tsx`
- 轮播：`src/components/sites/sciencenews/TrendingStories.tsx`
- 内容快照：`src/components/sites/sciencenews/content.json`
- 响应式样式：`src/components/sites/sciencenews/sciencenews.module.css`

## 已知边界

- 这是首页的静态内容快照，不包含原站 CMS、账户、支付、搜索结果或订阅后台。
- 广告位保留原站首屏留白，但不加载广告脚本。
- 原站会随时间更新内容和布局，本地内容不会自动同步。
- 目标是高保真响应式复刻，不声明逐像素完全一致。
