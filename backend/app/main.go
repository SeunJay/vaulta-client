package main

import (
	"backend.app/config"
	"backend.app/src/app"
)

func main() {
	// Configuration
	cfg := config.GetConfig()
	app.Run(cfg)
}
