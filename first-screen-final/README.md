# FOX · 第一屏测试完结版
版本：2026-12-22，FOX 确认第一屏完成。此分支仅供测试，不合并 main，不触发 GitHub Pages 发布。

## 本次确认内容
- 黑色首屏、FluidGlass：跟随指针折射，点击切换玻璃形状，保留原始 WebGL2 与兼容渲染。
- 透明顶部；Menu / Close 始终采用英文；白色弹出导航，左侧网页模糊。
- 首次进入默认中文，CN/EN 弹性切换；中英菜单内容同步，视觉行距一致、底部文字加粗。
- 无顶部进度条；原始末屏金属 FOX Logo 保留，并增加兼容渲染。
- 此文件夹是已确认版本的静态 HTML、CSS、JS 和首屏品牌资源，不是此前的 GooeyNav / auto-hide-navigation 实验。

## 本地预览
直接打开本目录的 index.html 即可检查首屏和菜单。作品图片和简历等大资源沿用原站，不重复上传至公开 Git 历史。
如需完整站点，在此目录运行：

```bash
python prepare_assets.py --archive /path/to/FOX-Menu-Typography-Full.zip
```

原画质 ZIP 是 FOX 对话内保存的测试完结版备份。脚本只补齐 assets/，不覆盖本文档的最新 HTML/CSS/JS；所有资产按 assets-manifest.json SHA-256 核对。也可不加 --archive 参数，从已验证的原站部署包和原站公开静态资源尝试恢复资产，下载不到时可使用完整备份。

完成后双击 index.html，或运行 `python -m http.server 8000` 并打开 http://127.0.0.1:8000/。
默认中文，Menu 打开导航；点右下角语言开关切换；Contact 可检查流动金属 Logo。

## 版本锁定
原始公开站点保存版本：v60（014cfa243a29589bd801115f1a6e50eafc8a9884）。
本版本只作本地测试，不改变主分支、原站和 Pages 部署。
