package main

import (
	"embed"
	"io/fs"
	"net"
	"net/http"
	"time"
)

//go:embed site
var files embed.FS

func start() (func(), error) {
	sub, _ := fs.Sub(files, "site")
	serve := http.FileServer(http.FS(sub))
	addr := "127.0.0.1:47822"
	listener, err := net.Listen("tcp4", addr)
	if err != nil {
		return nil, err
	}
	srv := &http.Server{ReadHeaderTimeout: 5 * time.Second, Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != addr || r.Method != "GET" && r.Method != "HEAD" {
			http.Error(w, "Forbidden", 403)
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "no-referrer")
		if r.URL.Path == "/" || r.URL.Path == "/normal.html" || r.URL.Path == "/lab.html" {
			w.Header().Set("Content-Security-Policy", "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none'")
		}
		serve.ServeHTTP(w, r)
	})}
	go srv.Serve(listener)
	return func() { srv.Close() }, nil
}
