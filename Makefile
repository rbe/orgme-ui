# Node library: the design package @rbe/orgme-ui.
# Make contract: project-setup. help is the default goal. This makefile
# sets the command variables of the contract and defines none of the
# contract targets again. The GitHub makefile is the installed sdlc.mk of
# github-pipeline. It is included before any target.
#
# The package ships as a Git tag. A consumer installs
# github:rbe/orgme-ui#vX.Y.Z. There is no image and no registry publish.
# Node runs in Podman. Podman is the only container engine.

NAME ?= orgme-ui
OWNER ?= rbe
DEV_PORT ?= 5176
PACKAGE ?= $(OWNER)/$(NAME)
NODE_VERSION ?= 24
NODE_IMAGE ?= docker.io/library/node:$(NODE_VERSION)-bookworm-slim

HELP_LEAD ?= Podman is the only container engine, on a laptop and in CI. make dev serves the demo page on http://127.0.0.1:$(DEV_PORT).

NODE_RUN = podman run --rm -e HOME=/tmp -e CI -e npm_config_cache=/tmp/npm-cache \
	-e npm_config_update_notifier=false -v "$(CURDIR)":/work:Z -w /work $(NODE_IMAGE)
# The jobs after setup unpack the dependencies that setup packed.
NODE_DEPS = if [ ! -d node_modules ]; then \
	  if [ -f build/deps/node_modules.tar ]; then tar -xf build/deps/node_modules.tar; \
	  else $(NODE_RUN) npm ci; fi; \
	fi

# The command variables of the contract. A # inside one is written \#.
SETUP_CMD = set -eu; \
	mkdir -p build/deps build/summaries; \
	if [ ! -d node_modules ]; then $(NODE_RUN) npm ci; fi; \
	$(NODE_RUN) sh -c 'npm audit --audit-level=high || echo "npm audit reported advisories; continuing"'; \
	tar -cf build/deps/node_modules.tar node_modules; \
	printf '\# setup\n\nNode %s. Dependencies packed.\n' "$(NODE_VERSION)" > build/summaries/setup.md
# build type-checks the package and builds the demo page into dist/.
BUILD_CMD = set -eu; \
	$(NODE_DEPS); \
	mkdir -p build/summaries; \
	$(NODE_RUN) npm run build; \
	printf '\# build\n\nType check and demo page in dist/.\n' > build/summaries/build.md
TEST_CMD = set -eu; \
	$(NODE_DEPS); \
	mkdir -p build/summaries build/test-results build/coverage; \
	$(NODE_RUN) npm test -- --coverage --reporter=default --reporter=json --outputFile.json=build/test-results/results.json; \
	printf '\# test\n\nnpm test with coverage.\n' > build/summaries/test.md
FORMAT_CMD = set -eu; $(NODE_DEPS); $(NODE_RUN) npm exec -- prettier --check .
FORMAT_FIX_CMD = set -eu; $(NODE_DEPS); $(NODE_RUN) npm exec -- prettier --write .
LINT_CMD = set -eu; $(NODE_DEPS); $(NODE_RUN) npm exec -- eslint .
# There is no integration entry. make test runs every test.
INTEGRATION_CMD = true
COVERAGE_CMD = set -eu; \
	$(NODE_DEPS); \
	$(NODE_RUN) npm test -- --coverage; \
	REPORT=build/coverage/lcov.info $(DIFF_COVER)
TEST_CHANGED_CMD = set -eu; \
	$(NODE_DEPS); \
	changed=$$(grep -E '\.(ts|tsx|mjs|js)$$' build/coverage/changed.txt | while read -r f; do if [ -f "$$f" ]; then printf '%s ' "$$f"; fi; done); \
	if [ -z "$$changed" ]; then printf '%s\n' "test-changed: no changed source file. make test runs the full suite."; \
	else printf 'test-changed: vitest related %s\n' "$$changed"; $(NODE_RUN) npm exec -- vitest related --run $$changed; fi

RENDER_DOCS = 1
SDLC_JOBS ?= setup build test docs

include .claude/skills/r-github-pipeline/sdlc.mk
include .claude/skills/r-node/node.mk

# Project targets.

.PHONY: dev clean

dev: ## Serve the demo page on http://127.0.0.1:DEV_PORT
	podman run --rm -it -p 127.0.0.1:$(DEV_PORT):$(DEV_PORT) -e HOME=/tmp -v "$(CURDIR)":/work:Z -w /work $(NODE_IMAGE) \
		npm run dev -- --host 0.0.0.0 --port $(DEV_PORT)

clean: ## Remove build/, dist/, and node_modules/
	rm -rf build dist node_modules
