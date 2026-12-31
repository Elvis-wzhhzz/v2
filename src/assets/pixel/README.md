# 探脉长像素素材

游戏只加载正面资源包。通用图层位于 `parts/front`，每张 PNG 是 112 × 160 像素，左上角为原点。侧面和背面素材留在源目录中，游戏界面和生产包不再使用。背具和背负武器仍在正面角色的身后绘制。

- `scripts/wardrobe.mjs` 定义选项分组、字段名、选项 ID 和中文名。第一项为缺省值。添加新部件时在这里登记选项，并在 `scripts/dolls.mjs` 中绘制可见方向，然后同步 `CharacterLook` 和默认存档。角色渲染器按登记的字段筛选图层。
- `scripts/surveyor-body.mjs` 分别绘制两套身体、四肢和随身衣甲。佩戴工具时由主手的 `grip` 切换袖子、护腕与手掌的整套图层，腕部位移沿护臂逐行过渡。调整手臂长度或掌宽时同步检查 `SurveyorPortrait.ts` 中的工具握点与副手盾牌位置。
- `scripts/surveyor-hair.mjs` 绘制各发型共用的发底与发际线、侧分发型和刘海。新增发型须检查鬓角与帽沿。
- 待机时按需合成呼吸和眨眼帧。浏览器启用减少动态效果时只绘制静止帧。配置和重铸点数都不受待机动作影响。
- `catalog.json` 列出每个选项的分类、体型、视角、色彩字段、图层路径和稀有度。默认全部开放，`unlock` 为空，预留解锁条件。体格、身高、姿势和额头通过现有图层的几何参数变化实现。
- `rig.json` 的 `joints` 记录绘制坐标，画布给左侧和顶部分别预留 12 和 7 像素。`anchor` 为加上预留空间的关节坐标，`poses` 为相对位移。主手和手持武器共享 `handR`，副手盾牌跟随 `handL`，背负状态跟随 `chest`。身高调整集中在腿部。
- 部件按 `z` 从低到高绘制。`match` 内的条件需同时满足。衣服同时匹配体型和款式，眼睛同时匹配眼型、大小与瞳孔。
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

## 正面预设

`ranger/` 内的独立透明图层共用 448 × 640 游戏画布，按 `src/vein/Ranger.ts` 的规则合成，独立于素材生成脚本。新存档使用 `RANGER_LOOK` 双剑游侠，原有存档保留选择。

- 双剑游侠使用从玩家提供的参考图拆出的九个图层。
- `SCOUT_LOOK` 绯羽斥候使用玩家选定的女款正面图，分为头部、马甲与披肩、披风下摆、腰甲与裤装、左右手、护膝和长靴。长剑、法杖、矿镐与圆盾有专用图层。手持武器在右手套下方，背负武器和背具在身体后面。披肩和披风下摆采用同一染色。眼睛、发色、肤色、皮甲和靴子可分别调色。
- 改变五官结构或发型会切换为通用头部。换掉配套服装部件会使用通用衣装。改变体格、身高或姿势会使用通用骨架。选择预设可重新载入整套造型。

## 握持与木盾

`src/vein/SurveyorGrip.ts` 中的 `gripFor` 记录 112 × 160 坐标系里的拳心、手指方向，以及 448 × 640 武器贴图中的握把坐标。预设持械时，先绘制前臂和掌底，再围绕握把绘制武器，最后在手柄前绘制手指。收起武器时切回放松手型。盾面按列投影，在画面左边补包铁侧缘，在内缘添加接触阴影。男款空手时沿用参考图里的背盾。

调整握点后，请检查剑尖、镐头和杖尾均在画布内，确认副手装备不会挡住护膝。用 `node tests/ui-smoke.cjs` 验证持剑、持盾、持杖、染色和还原。
