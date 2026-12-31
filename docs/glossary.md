# Glossary

Each row is one term that the user and the agents use for one thing. `r-record` writes each row. The communication contract says when an agent reads this file.

| Term | Meaning | Path |
| --- | --- | --- |
| colour variable | A CSS variable of the package that holds one colour, with one value for light and one for dark. | `src/styles/tokens.css` |
| consumer | A program that installs the package from a Git tag and builds its sources with Vite and React. | `tsconfig.consumer.json` |
| demo page | The page that shows the components of the package; `make dev` serves it. | `demo/` |
| mock | The HTML page that is the source of the look of the package. | `docs/mock/corpus-ui-mock.html` |
| nav group | The links of one subsystem in the sidebar, under one title. | `src/components/Sidebar.tsx` |
| shell | The component `Shell`: the page frame with the sidebar on the left, or a drawer at phone width. | `src/components/Shell.tsx` |
| theme choice | What the user selects in the theme switch: system, light, or dark. | `src/lib/theme.ts` |
