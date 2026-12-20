.PHONY: dev build typecheck test up down logs dev-up up-dev dev-down dev-logs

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
	@echo "MERP Academy LMS (prod) running at http://localhost:5175"

down:
	docker compose down

logs:
	docker compose logs -f lms

dev-up:
	docker compose --profile dev up -d --build lms-dev
	@echo "MERP Academy LMS (dev) running at http://localhost:5175"

up-dev: dev-up

dev-down:
	docker compose --profile dev down

dev-logs:
	docker compose --profile dev logs -f lms-dev
