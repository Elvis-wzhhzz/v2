# 探脉长像素素材

角色以左上角为原点，原始画布为 88 × 124 像素。左右均以画面方向为准。整幅角色在合成后镜像，装备会和手一起翻转。

- `parts/` 存放裁掉透明边缘的 RGBA 部件。背发和刘海分别位于头部前后。手套和手持物共享对应的手部关节，手套最后绘制，覆盖握柄。
- `rig.json` 的 `joints` 是基准关节坐标，`poses` 记录每个姿势的关节偏移。部件左上角等于关节坐标加姿势偏移再减 `anchor`。锚点可以落在裁剪区域外。
- 部件按 `z` 从低到高绘制。`match` 内的条件需同时满足。衣服匹配体型和款式，鞋子匹配靴型，工具匹配手持物。披风可隐藏，肩巾保留。
- `dyes` 是可替换的 RGB 色阶。调色只作用于指定色阶，保留描边和金属高光。图标使用独立的 24 × 24 像素画布，不跟随角色染色。
- 配置随主存档的 `veinMaster.look` 一同序列化。旧版的肖像风格和光环字段仅用于存档兼容。未提供的字段由默认外观补齐。

例如，以下局部配置在存档读取时与默认外观合并。

```json
{
  "gender": "female",
  "hairStyle": "longbraid",
  "outfitStyle": "warden",
  "shoeStyle": "greaves",
  "cape": "long",
  "capeColor": "#388358",
  "toolStyle": "sword",
  "pose": "stand"
}
```

在仓库根目录用 Node.js 22.2 或更高版本运行 `node scripts/pixel-art.mjs` 重建素材，再运行 `node --test tests/pixel-rig.cjs` 检查关节、边界和体型适配。修改生成器中的绘制函数可以让调整在下次重建时保留。

原创建模与绘制。实现思路参考 [PixelDoll](https://github.com/Shilo/PixelDoll)、[LPC Spritesheet Generator](https://github.com/kjenney/lpc-spritesheet-generator) 和 [PixelForge](https://github.com/AdriC03/pixelforge)，没有引入这三个项目的角色素材或运行时依赖。

`scripts/item-art.mjs` 绘制 24 × 24 透明物品图标。杂物使用游戏内 ID，陈列品使用 `exhibit_<id>`，宝石与碎片分别使用 `gem_<color>` 和 `shard_<color>`。在 UI 渲染时由 `itemPixel` 读取，交易和存档中仍保留原始数据。
