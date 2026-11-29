# geekmagic-remote-renderer

Node.js WebSocket and React renderers for the GeekMagic remote-render firmware.
The React renderer requires React 19.2.x.

```sh
npm install geekmagic-remote-renderer react
npm install -D @types/react
```

React is a peer dependency. Install React and its types directly in your
project, including when using pnpm. For TypeScript JSX, use `.tsx` files and
set `jsx: "react-jsx"` in `tsconfig.json`.

```js
import { GeekMagicRenderer } from "geekmagic-remote-renderer/websocket";
import CreateRenderer, { Box, Text } from "geekmagic-remote-renderer/react";
```

See the [project README](https://github.com/arkangel-dev/geekmagic-remote-renderer#readme)
for an example and firmware installation instructions.
