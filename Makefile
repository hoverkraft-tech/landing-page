.PHONY: help setup start lint lint-fix audit-fix build test test-coverage ci linter-fix

MAKEFLAGS += --silent
.DEFAULT_GOAL := help

help: ## Show help message
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make \033[36m\033[0m\n"} /^[$$()% a-zA-Z_-]+:.*?##/ { printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2 } /^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

PACKAGES := application $(dir $(wildcard .github/actions/*/package.json))
LINTER_IMAGE := landing-page-linter:local

setup: ## Install locked dependencies and the test browser
	set -e; for package in $(PACKAGES); do npm --prefix "$$package" ci; done
	npm --prefix application run setup:browser

start: ## Start application in dev mode
	npm --prefix application run start

lint: ## Run linters
	npm --prefix application run lint -- $(filter-out $@,$(MAKECMDGOALS))
	$(call run_linter,)

lint-fix: ## Run linters
	npm --prefix application run lint:fix
	$(MAKE) linter-fix

audit-fix: ## Run npm audit fix
	set -e; for package in $(PACKAGES); do npm --prefix "$$package" audit fix; done

build: ## Build the application
	npm --prefix application run build

test: ## Run tests without coverage instrumentation
	set -e; for package in $(PACKAGES); do npm --prefix "$$package" test; done

test-coverage: ## Run tests with coverage
	set -e; for package in $(PACKAGES); do npm --prefix "$$package" run test:coverage; done

ci: setup ## Run local validation without rewriting tracked files
	$(MAKE) lint
	$(MAKE) build
	$(MAKE) test

linter-fix: ## Execute linting and fix
	$(call run_linter, \
		-e FIX_YAML_PRETTIER=true \
		-e FIX_MARKDOWN_PRETTIER=true \
		-e FIX_MARKDOWN=true \
		-e FIX_NATURAL_LANGUAGE=true \
		-e FIX_SHELL_SHFMT=true \
		-e FIX_BIOME_LINT=true \
		-e FIX_BIOME_FORMAT=true \
	)

define run_linter
	set -e; \
	DEFAULT_WORKSPACE="$(CURDIR)"; \
	VOLUME="$$DEFAULT_WORKSPACE:$$DEFAULT_WORKSPACE"; \
	DEFAULT_BRANCH="$$(git -C "$$DEFAULT_WORKSPACE" rev-parse --abbrev-ref HEAD 2>/dev/null)"; \
	docker build --platform=linux/amd64 --build-arg UID=$(shell id -u) --build-arg GID=$(shell id -g) --tag $(LINTER_IMAGE) .; \
	docker run \
	--platform=linux/amd64 \
	-v $$VOLUME \
	--rm \
	-e DEFAULT_WORKSPACE="$$DEFAULT_WORKSPACE" \
	-e DEFAULT_BRANCH="$$DEFAULT_BRANCH" \
	-e USE_FIND_ALGORITHM=false \
	-e FILTER_REGEX_INCLUDE="$(filter-out $@,$(MAKECMDGOALS))" \
	$(1) \
	$(LINTER_IMAGE)
endef

define docker-compose
    COMPOSE_DOCKER_CLI_BUILD=1 DOCKER_BUILDKIT=1 docker-compose -f docker-compose.yml -f docker-compose.local.yml -f docker-compose.$(1).yml $(2)
endef

define open-in-browser
	@if command -v x-www-browser &> /dev/null ; then x-www-browser $(1); \
	elif command -v xdg-open &> /dev/null ; then xdg-open $(1); \
	elif command -v open &> /dev/null ; then open $(1); \
	elif command -v start &> /dev/null ; then	start $(1);	fi;
endef

#############################
# Argument fix workaround
#############################
%:
	@:
