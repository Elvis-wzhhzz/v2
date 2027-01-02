package main

func main() {
	stop, err := start()
	if err != nil {
		panic(err)
	}
	defer stop()
	select {}
}
