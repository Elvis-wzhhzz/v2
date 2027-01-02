package main

import (
	webview "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"

	"os"
	"path/filepath"
	"runtime"
	"unsafe"
)

func notice(msg string) {
	t, _ := windows.UTF16PtrFromString(msg)
	title, _ := windows.UTF16PtrFromString("矿工传说 · 内测版")
	windows.NewLazySystemDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(title)), 0x40)
}
func main() {
	runtime.LockOSThread()
	name, _ := windows.UTF16PtrFromString(`Local\MinerV22Preview`)
	lock, err := windows.CreateMutex(nil, false, name)
	if err != nil {
		notice("请检查游戏是否已经打开。")
		return
	}
	defer windows.CloseHandle(lock)
	base, err := os.UserCacheDir()
	if err != nil {
		notice("无法访问本机用户目录。")
		return
	}
	dir := filepath.Join(base, "MinerV22Preview")
	stop, err := start()
	if err != nil {
		notice("试玩窗口已运行或本机端口 47822 被占用。")
		return
	}
	defer stop()
	w := webview.NewWithOptions(webview.WebViewOptions{DataPath: filepath.Join(dir, "Profile"), AutoFocus: true, WindowOptions: webview.WindowOptions{Title: "矿工传说 · V2 内测版", Width: 1360, Height: 860, Center: true}})
	if w == nil {
		notice("请先安装 Microsoft Edge WebView2 Runtime。")
		return
	}
	defer w.Destroy()
	w.Navigate("http://127.0.0.1:47822/")
	w.Run()
}
