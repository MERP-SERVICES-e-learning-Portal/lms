.PHONY: dev build up down logs typecheck test

dev:
	npm run dev

build:
	npm run build

typecheck:
	npm run typecheck

test:
	npm test

up:
	docker compose up -d --build lms

up-dev:
	docker compose --profile dev up --build lms-dev

down:
	docker compose down

logs:
	docker compose logs -f lms
