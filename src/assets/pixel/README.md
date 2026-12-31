# 探脉长像素素材

正面、侧面、背面各有独立的 RGBA 图层，分别存入 `parts/front`、`parts/side`、`parts/back`。每张 PNG 都是 112 × 160 像素，左上角为画布原点。每个方向首次查看时加载对应的资源包，按需解码并缓存，最近 12 套造型的合成结果可以复用。

- `scripts/wardrobe.mjs` 定义选项分组、字段名、选项 ID 和中文名。第一项为缺省值。添加新部件时在这里登记选项，并在 `scripts/dolls.mjs` 中绘制可见方向，然后同步 `CharacterLook` 和默认存档。角色渲染器按登记的字段筛选图层。
- `scripts/surveyor-body.mjs` 分别绘制两套身体、四肢和随身衣甲。佩戴工具时由主手的 `grip` 切换袖子、护腕与手掌的整套图层，腕部位移沿护臂逐行过渡。调整手臂长度或掌宽时同步检查 `SurveyorPortrait.ts` 中的工具握点与副手盾牌位置。
- `scripts/surveyor-hair.mjs` 绘制各发型共用的发底与发际线、侧分发型和刘海。新增发型须检查三个方向的鬓角与帽沿。
- 待机时按需合成呼吸和眨眼帧。浏览器启用减少动态效果时只绘制静止帧。配置和重铸点数都不受待机动作影响。
- `catalog.json` 列出每个选项的分类、体型、视角、色彩字段、图层路径和稀有度。默认全部开放，`unlock` 为空，预留解锁条件。体格、身高、姿势和额头通过现有图层的几何参数变化实现。正脸细节在背面隐藏。
- `rig.json` 的 `joints` 记录绘制坐标，画布给左侧和顶部分别预留 12 和 7 像素。`anchor` 为加上预留空间的关节坐标，`poses` 为相对位移。主手和手持武器共享 `handR`，副手盾牌跟随 `handL`，背负状态跟随 `chest`。身高调整集中在腿部。
- 部件按 `z` 从低到高绘制。`match` 内的条件需同时满足。衣服同时匹配体型和款式，眼睛同时匹配眼型、大小与瞳孔。背面披风和背具位于躯干外侧。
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

`scripts/item-art.mjs` 绘制 24 × 24 透明物品图标。奇点商品使用 `sing_<key>`，杂物使用游戏内 ID，陈列品使用 `exhibit_<id>`，宝石与碎片分别使用 `gem_<color>` 和 `shard_<color>`。在 UI 渲染时由 `itemPixel` 读取，交易和存档中仍保留原始数据。
