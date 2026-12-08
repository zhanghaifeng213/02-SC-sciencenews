# Science News 内页实现范围

更新日期为 2026-12-08。

## 内容规模

来源包括 `https://www.sciencenews.org/sitemap_index.xml` 和公开 WordPress REST API 的 `X-WP-Total` 响应头。

| 内容类型 | REST 集合 | 记录数 |
| --- | --- | ---: |
| 文章 | `/wp-json/wp/v2/posts` | 27,690 |
| 历史档案 | `/wp-json/wp/v2/archive` | 82,700 |
| 杂志期刊 | `/wp-json/wp/v2/magazine_issue` | 4,924 |
| 博客 | `/wp-json/wp/v2/blog` | 2,907 |
| 信息页 | `/wp-json/wp/v2/pages` | 96 |
| 主题栏目 | `/wp-json/wp/v2/topic` | 32 |
| Investors Lab | `/wp-json/wp/v2/investors_lab` | 103 |
| 合计 | 以上七个集合 | 118,452 |

当前站点地图索引包含 606 个分片、119,392 个唯一 URL。内容运行时按路径读取，公开集合保留在上游。
其中 119,361 个公开内容路径归入本地动态模板，31 个登录、订阅、续订和捐款等服务入口继续指向原站。

## 路由映射

| 原站路径 | 本地实现 |
| --- | --- |
| `/article/<slug>` | 文章详情模板 |
| `/archive/<slug>` | 历史档案详情模板 |
| `/blog/<category>/<slug>` | 博客详情模板 |
| `/investors-lab/<slug>` | Investors Lab 详情模板 |
| `/topic/<slug>` | 专题首页和分页列表 |
| `/topics/` | 专题索引 |
| `/author/<slug>` | 作者简介、文章列表和分页 |
| `/collections` | 编辑精选集合索引 |
| `/collections/<slug>` | 编辑精选文章与历史档案 |
| `/learning` | Science News Learning 入口 |
| `/learning/guide` | 教育指南索引 |
| `/learning/guide/<slug>` | 教育指南详情 |
| `/learning/guide/component` | 学习组件索引 |
| `/learning/guide/component/<slug>` | 学习组件详情 |
| `/learning/category/<slug>` | 学习资源分类 |
| `/learning/search?s=<query>` | 学习资源搜索 |
| `/century` | Century of Science 主题索引 |
| `/century/<theme>` | Century 主题正文与关联内容 |
| `/century/milestones` | Century 里程碑索引 |
| `/century/milestone/<slug>` | Century 里程碑详情 |
| `/century/connections` | Century 连接主题索引 |
| `/century/connection/<slug>` | Century 连接主题页面 |
| `/blog/<category>` | 博客分类列表 |
| `/article-type/<slug>` | 文章类型集合 |
| `/component-type/<slug>` | 学习组件类型集合 |
| `/newsletters` | Newsletter 信息页 |
| `/newsletters/<slug>` | Newsletter 归档页 |
| `/sn-magazine` | 期刊归档 |
| `/sn-magazine/<slug>` | 期刊封面、分组目录和 PDF 链接 |
| `/all-stories/` | 全部文章分页列表 |
| `/search?s=<query>` | 公开内容搜索结果 |
| WordPress 普通页面路径 | 任意层级信息页模板 |
| 公开自定义内容路径 | `sn_interactive`、`educators_guide`、`sponsored_content`、`milestone`、`sn-theme` 详情模板 |

## 内容处理

- REST 请求缓存一小时，单次请求超时为 15 秒。
- 正文使用 `sanitize-html` 和 `cheerio` 清理脚本、样式、表单、广告及转化占位。
- 图片、图注、标题、引用、列表和 citations 保留。
- 站内公开内容链接转换成本地路径。
- 期刊通过 `magazine-issue-settings` 组织封面故事、编辑寄语、专题、栏目和文章。
- 页面 slug 与请求 pathname 完整匹配，避免不同层级的同名页面碰撞。
- 未知路径返回真实 404。

## 服务边界

- 登录、订阅、赠阅、捐款、客服和支付继续使用 Science News 原站服务。
- 受访问限制的内容显示访问提示及原站入口。
- 第三方 iframe 转换为外部内容链接。
- 历史 PDF 使用直接链接。
- 动态内页依赖公开 REST API 和媒体 CDN。

## 验证

`scripts/verify-sciencenews-coverage.mjs` 读取完整站点地图，按路由模板分类全部 URL，并抽样请求每个模式。最近一次报告读取 606 个分片，未发现未映射路径或站点地图读取失败。70 个模板样例中 68 个返回 200，2 个作者旧地址返回预期 307 重定向，没有 404、500 或请求失败。

`scripts/verify-sciencenews-inner.mjs` 在 1440px 桌面和 390px 手机视口验证以下路径。

- 首页
- 文章
- 专题及第二页
- 期刊详情与期刊归档
- 全部文章
- 历史档案
- 博客
- Investors Lab
- 普通信息页
- 搜索结果
- 专题索引
- 作者索引、作者页、编辑精选
- Science News Learning 与学习分类
- Century of Science、里程碑与连接页面
- Newsletter 首页与归档
- 不存在的路径

生产预览 `http://127.0.0.1:3002` 的 64 项矩阵结果保存在 `docs/design-references/sciencenews/inner-pages/local-verification.json`。62 个有效页面返回 200，2 个未知路径返回预期 404，无横向溢出、页面运行时错误或实际请求失败。
