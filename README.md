# orgme-ui

The design package of OrgMe and its subsystems. It holds the colour variables, the fonts Inter and JetBrains Mono, the styles of plain elements, and these React components:

| Component                                                 | What it shows                                                       |
| --------------------------------------------------------- | ------------------------------------------------------------------- |
| `Shell`                                                   | The page frame: the sidebar on the left, a drawer at phone width    |
| `Sidebar`                                                 | The navigation bar with one group per subsystem                     |
| `Card`, `PageHead`                                        | A panel with an optional heading, and the head of a page            |
| `KPI`, `KPIRow`                                           | Key numbers                                                         |
| `Badge`                                                   | A short state: neutral, accent, ok, warn, bad, outline-bad          |
| `Btn`                                                     | A button: primary, secondary, ghost                                 |
| `ChipGroup`                                               | Filter chips                                                        |
| `Tabs`                                                    | Tabs with the arrow-key pattern                                     |
| `ListDetail`, `ListRow`, `DetailPanel`, `DescriptionList` | A list with a detail panel beside it                                |
| `Modal`                                                   | An accessible dialog                                                |
| `EmptyState`, `ErrorState`                                | The empty state and the error state with a control that loads again |
| `ThemeSwitch`                                             | System, light, or dark                                              |

## Use

```sh
npm install github:rbe/orgme-ui#v0.1.0
```

```tsx
import "@rbe/orgme-ui/styles.css";
import { Shell, Sidebar, Card } from "@rbe/orgme-ui";
```

The package ships TypeScript and CSS sources. The app builds them with Vite and React 19.

## Develop

`make dev` serves the demo page on http://127.0.0.1:5176. `make gates` runs the six gates. `make help` lists every target.

## Licences

Inter and JetBrains Mono are under the SIL Open Font License 1.1. The licence texts are in `src/fonts/`.
