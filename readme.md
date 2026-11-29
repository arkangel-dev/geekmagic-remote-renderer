[![](https://img.shields.io/badge/NPM-1.0.1-green?logo=npm)](https://www.npmjs.com/package/geekmagic-remote-renderer) ![](https://img.shields.io/badge/React-19.2.18-green?logo=react)

![](./.readme-assets/banner-3.png)

This is a custom firmware for the GeekMagic Display (ESP12F model) that lets you render content remotely. Rendering instructions can be manually written out or it can be generated via a custom React renderer. This let you write a quick, component based UI for the display, (almost) as if you were writing for the browser, complete with Reacts state management and hooks. The content is layouted automatically with Metas [Yoga Layout](https://www.yogalayout.dev) engine. 

Instructions are sent over a websocket connection to the display and state changes are diffed so that parts of the screen are updated only if its layout or state change. So less flickering and faster updates. You can also hook up external inputs such as push buttons or capacitive touch sensors and use those within your components!

---

## Installation
You can upload the firmware to the ESP12F using two methods. You can either use a CH343 board or use the OTA method described in the [quick install guide.](./docs/quick-install.md)

## Usage
The JavaScript package is a Node.js ES module. For the React example, install
React alongside the package and dotenv:

```sh
npm install geekmagic-remote-renderer react dotenv
npm install -D @types/react
```

For the lower-level WebSocket API, import `GeekMagicRenderer` from
`geekmagic-remote-renderer/websocket`. The React renderer is available from
`geekmagic-remote-renderer/react` and requires React 19.2.x as a peer dependency.

React is a peer dependency; install it and `@types/react` directly in your
project, including when using pnpm. For TypeScript, use Node's module
resolution (for example, `module: "nodenext"`), enable Node types
(`types: ["node"]`), and set `jsx: "react-jsx"` in `tsconfig.json`. Put JSX in
`.tsx` files.

```tsx
import CreateRenderer, { Box, Text, TtfText } from "geekmagic-remote-renderer/react";
import { config } from "dotenv";
import { useEffect, useState } from "react";

function App() {
   const [seconds, setSeconds] = useState(0);
   useEffect(() => {
      const interval = setInterval(() => {
         setSeconds((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
   }, []);

   return (
      <Box tb="p-[20] flex items-center justify-center h-full gap-[5]">
         <TtfText
            fontPath={"example_assets/raw_fonts/MartianMono.ttf"}
            fontSize={20}
         >
            Hello World
         </TtfText>
         <Text>I've been up for {seconds} seconds now</Text>
      </Box>
   );
}

config();

const [_, render] = await CreateRenderer({
   host: process.env.DISPLAY_ADDRESS as string,
   port: 81,
});

render(<App />);
```
![](./.readme-assets/example-result.png)

## Websocket Protocol (GMRRP)
GMRRP stands for `Geekmagic Remote Render Protocol`. It's not the best design but it gets the job done. Each rendering instruction packet can store 65535 operations. Each operation can have 255 parameters and each parameter can have a max value size of 65535 bytes.

### Packet format
This is the first level of the packet. It just has a header, and operation count. Followed by a series of the Operation Structure
| Field      | Description |
|------------|-------------|
| GMP        | Magic header identifying the protocol |
| Count      | Number of operations (16-bit unsigned integer, little-endian) |
| Operations | Concatenated binary operation records. Can support 65535 operations |

```mermaid
block-beta
    columns 3
    A["GMP<br/>3 bytes"]:1
    B["Operation Count<br/>2 bytes"]:1
    C["... Operations ...<br/>See below"]:1
```

### Operation Structure
This is the operation structure. It has an opcode, parameter count and finally followed by a series of the parameter structure. See the declaration file to see a list of available operations
| Field           | Description |
|-----------------|-------------|
| Opcode          | Identifies the operation |
| Parameter Count | Number of parameters in the operation (8-bit unsigned integer, little-endian) |
| Parameters      | Operation parameters. Can support 255 parameters |

```mermaid
block-beta
    columns 3
    A["Opcode<br/>1 byte"]:1
    B["Parameter Count<br/>1 byte"]:1
    C["... Parameters ...<br/>See below"]:1
```


### Parameter Structure
This is the parameter structure. It has a parameter Id, value size and value bytes. If a parameter ID that is not required for a operation is sent, that parameter will just be ignored. See the declaration to see a list of available parameters
| Field           | Description |
|-----------------|-------------|
| Parameter Id    | Identifies the parameter |
| Value Size      | Size of the value in bytes (8-bit unsigned integer, little-endian) |
| Value Bytes      | Actual Value Bytes. Can support 65535 bytes |

```mermaid
block-beta
    columns 3
    A["Parameter Id<br/>1 byte"]:1
    B["Value Size<br/>2 bytes"]:1
    C["... Value Bytes ..."]:1
```
