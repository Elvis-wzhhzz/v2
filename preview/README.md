# V2 Windows 内测包

在项目根目录先执行 Vite 构建，然后进入 preview 运行 python3 build.py。需要 Go 1.24.5 或更高版本，以及 Node.js、sharp、Python 3。构建器只处理 dist 的一次性副本，不改正式网页或仓库里的美术资源。Go 交叉编译生成 MinerV2-Playtest-win64.zip，二进制文件不入库。

两份本地试玩进度分别使用独立的 localStorage 键，页面不加载 Supabase SDK，网络策略限制外部连接。物资只在物资档首次创建时发放。云端页面直接使用 Vite 构建结果，补充未登录时的返回入口。内测允许名单脚本只给指定邮箱对应的已确认账号开通，不修改全服开关。

在 Linux 下可以用 CGO_ENABLED=0 go build -o /tmp/miner-preview . 编译同一份嵌入式网站，用本地测试进程启动后执行 node test.cjs。设置 CHROMIUM_PATH 指向本机 Chromium，CAPTURE 可选，指定截图文件名前缀。测试拦截所有外部请求，不验证正式账号登录。另在项目根目录执行 node tests/gateway.cjs 模拟脚本授权和调用各接口。
