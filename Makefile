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
# DEV_PORT is the port of the dev server that make dev of r-node starts.
DEV_SERVER = 1
DEV_PORT ?= 5176
PACKAGE ?= $(OWNER)/$(NAME)

HELP_LEAD ?= Podman is the only container engine, on a laptop and in CI. make dev serves the demo page on http://127.0.0.1:$(DEV_PORT).

# Node and npm run through $(NODE) of node.mk in the r-node skill, with
# NODE_VERSION and NODE_IMAGE of node.mk. It carries PODMAN_NET_ARGS and
# has its own host mode (TOOLS=host).

# The command variables of the contract. NODE_SETUP, NODE_DEPS, and
# VITEST_COVERAGE come from node.mk too.
SETUP_CMD = $(NODE_SETUP)
# build type-checks the package and builds the demo page into dist/.
BUILD_CMD = set -eu; \
	$(NODE_DEPS); \
	$(NODE) npm run build
TEST_CMD = set -eu; \
	$(NODE_DEPS); \
	mkdir -p build/test-results build/coverage; \
	$(NODE) npm test -- --coverage --reporter=default --reporter=json --outputFile.json=build/test-results/results.json
FORMAT_CMD = set -eu; $(NODE_DEPS); $(NODE) npm exec -- prettier --check .
FORMAT_FIX_CMD = set -eu; $(NODE_DEPS); $(NODE) npm exec -- prettier --write .
LINT_CMD = set -eu; $(NODE_DEPS); $(NODE) npm exec -- eslint . && $(NODE_TYPECHECK)
# There is no integration entry. make test runs every test.
INTEGRATION_CMD = true
COVERAGE_CMD = $(VITEST_COVERAGE)

RENDER_DOCS = 1

# After a push to the default branch passed, the CI job release-tag tags the
# version of this file, if it is higher than the newest v* tag.
TAG_VERSION_FILE = package.json

include .claude/skills/r-github-pipeline/sdlc.mk
include .claude/skills/r-node/node.mk

# Project targets.

.PHONY: clean

clean: ## Remove build/, dist/, and node_modules/
	rm -rf build dist node_modules
