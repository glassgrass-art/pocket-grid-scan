# Pocket Grid Scan

Offline, example-based matching for Pokémon TCG Pocket collection screenshots.
Use your own reference images to turn a regular card grid into a reviewable JSON list.
No install, server, account, network API or bundled card database.

## Try it in a minute

1. Extract the archive and open **index.html** in desktop Chrome. The Chinese-language demo starts with six synthetic cards. Change a selection and export JSON.
2. Select **参考卡图** to load full-card references with unique filenames, e.g. A01.png and A02.png. Select **收藏截图** for a screenshot. Supported formats are PNG, JPEG and WebP, up to 20 MB per file.
3. Choose 3 or 5 columns and the number of complete rows (1–40). Click the top-left and bottom-right corners of the entire visible card grid, excluding headers and partial rows. Adjust gaps as percentages of the distance between adjacent card origins. Check the green outlines.
4. Click **识别卡片**. Review the three nearest candidates per slot. Choose **跳过** for missing or empty cards. Click **导出 JSON** to save one-based row-major slots. IDs come from filenames without extensions. Use anonymous filenames if sharing results.

```json
[{"slot":1,"id":"A01"},{"slot":2,"id":null},{"slot":3,"id":"A02"}]
```

## 中文使用说明

解压后用 Chrome 打开 index.html，先用六张虚构卡试跑。多选本地整卡参考图，再选收藏截图。文件名去掉扩展名就是导出的卡片编号，请勿用个人信息命名。选择三列或五列，填写完整行数。在截图上点选整块卡阵的左上角和右下角，调整行列间隙，让绿框贴合每张卡。点击识别，逐格核对后导出。编号从左上角开始，逐行排列，跳过的格子为 null。

同图不同版本、暗化未拥有卡、空格和遮挡都可能误判。仅支持规则网格，不能读取持有数量或自动判断是否拥有。图片只在页面内处理，刷新后需重新选择。项目不附带官方卡图、模型或账号连接。

## Reuse the scanner

Load grid.js as a classic browser script. Use ImageBitmap or canvas inputs at their native pixel sizes.

```js
const {boxes, describe, rank} = PocketGrid;
const catalog = references.map(({id, bitmap}) => ({id, pixels:describe(bitmap)}));
const area = {x:0, y:0, width:shot.width, height:shot.height};
const results = boxes(area, 3, 2).map(box => rank(describe(shot, box), catalog));
```

The matcher compares 12×16 RGB samples from the card interior using mean absolute channel difference. Lower is closer. Distances are not probabilities. A distance above 26, a lead below 5, or a single reference triggers manual review. These are provisional heuristics. Check every slot, especially duplicates, dimmed cards, overlays and missing references. No OCR, ownership detection or count extraction.

Run `node --test grid.test.js` with Node 22+. See [contributing](CONTRIBUTING.md) for browser checks and reporting guidelines.

MIT for the included software. Supply only images you have permission to use. Independent project, unaffiliated with Pokémon or its publishers.
