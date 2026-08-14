.PHONY: deploy
deploy: build
	firebase deploy

.PHONY: build
build:
	hugo --gc

.PHONY: serve
serve:
	hugo serve

