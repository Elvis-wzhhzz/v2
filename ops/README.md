# 双档共存 · 联调分支

先运行 inspect-links.sql，再用 inspect-storage.sql 按函数正文查找候选表和触发器。两者均为只读查询，名称匹配可能误报或漏掉动态 SQL。v22 不迁移宝石巧弈，旧服相关接口和数据保留。旧版仍在运行时不要执行 cutover-only 内的 SQL，该脚本在停写之后从旧主档和保底档生成领取副本。正式切换前另做五表完整备份，核对最终账号数和版本，特别留意之前使用相同格式号的 v2 测试存档。留存页的接口只返回本人主档与保底档，历史快照及管理员备份留给管理员恢复。

新版依赖独立的 v22_ 接口，原 RPC 中的 _v17 后缀在新版移除。只有 server_now 与 get_announcements 继续共用。新版后端尚未安装，禁止单独发布前端。不要部署任何旧方案中的删除旧档脚本。

tests/archive.cjs 使用 @electric-sql/pglite 0.3.14。tests/dual-save.cjs 使用 Playwright，在本地 4282 端口加载构建结果，远端请求均由模拟响应接管。
