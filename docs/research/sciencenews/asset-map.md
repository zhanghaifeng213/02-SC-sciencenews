# Science News 素材映射

## 本地素材

| 类型 | 目录 | 数量 | 用途 |
| --- | --- | ---: | --- |
| 新闻与区块图片 | `public/sites/sciencenews/images/` | 35 | 头条、趋势、专题、杂志、科学家和分类新闻 |
| 字体 | `public/sites/sciencenews/fonts/` | 5 | GT America、GT America Extended、Wulkan Text |
| 社交图标 | `public/sites/sciencenews/icons/` | 6 | X、Facebook、Instagram、TikTok、Reddit、Threads |
| 标志 | `public/sites/sciencenews/logo.svg` | 1 | 页头和页脚品牌标志 |

所有页面运行时素材均从本地 `public/sites/sciencenews/` 提供；页面不会依赖原站图片 CDN 才能完成渲染。

## 内容与素材来源

- `scripts/extract-sciencenews.mjs` 从保存的原站首页 HTML 中提取标题、作者、日期、链接、替代文本和标志。
- `scripts/download-sciencenews-assets.ps1` 下载实现所需的字体、新闻图片、背景和社交图标。
- `src/components/sites/sciencenews/content.json` 保存经过结构化的首页内容快照。

## 参考资料

- 原站桌面/移动端参考截图：`docs/design-references/sciencenews/home-*-*.png`，文件内容为 WebP，扩展名沿用 PNG 以保持引用兼容。
- 本地四视口截图：`docs/design-references/sciencenews/local-*-*.png`，文件内容为 WebP，扩展名沿用 PNG 以保持引用兼容。

## 截图压缩

- 截图使用质量 86 的 WebP 编码。
- 高度超过 WebP 16383 像素上限的截图会等比缩至 16380 像素。
- 验证和检查脚本生成截图后会自动调用 `scripts/compress-sciencenews-screenshots.mjs`。
- 原站样式快照：`docs/research/sciencenews/source-home.min.css`
- DOM 检查数据：`docs/design-references/sciencenews/*-inspection.json`

素材仅用于本地复刻与验证；其版权和商标权归原权利人所有。
