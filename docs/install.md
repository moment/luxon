# Install guide

## Install with a package manager

For Node.js or an app built with a tool like Vite or Webpack, install Luxon with your package manager. Choose one of these commands:

```sh
npm install luxon
yarn add luxon
pnpm add luxon
```

Then import the classes you need. There's no need to download a separate file.

```js
import { DateTime } from "luxon";
```

For CommonJS, use:

```js
const { DateTime } = require("luxon");
```

## Node

Luxon requires Node.js 12 or later. Official Node.js builds include full ICU data by default starting with Node.js 13. If your build has limited locale support, see [Node's instructions for providing ICU data](https://nodejs.org/api/intl.html#providing-icu-data-at-runtime).

## Basic browser setup

- [Download full](https://moment.github.io/luxon/global/luxon.js)
- [Download minified](https://moment.github.io/luxon/global/luxon.min.js)

You can also load the files from a [CDN](https://www.jsdelivr.com/package/npm/luxon).

Just include Luxon in a script tag. You can access its various classes through the `luxon` global.

```html
<script src="luxon.js"></script>
```

You may wish to alias the classes you use:

```js
var DateTime = luxon.DateTime;
```

## ES modules in the browser

- [Download full](https://moment.github.io/luxon/es6/luxon.mjs)
- [Download minified](https://moment.github.io/luxon/es6/luxon.min.mjs)

If you're serving a page without a bundler or import map, use a path to the module. For example, serve `luxon.mjs` alongside your HTML file and use:

```html
<script type="module">
  import { DateTime } from "./luxon.mjs";
  console.log(DateTime.now().toISO());
</script>
```

If you downloaded the minified version, use `"./luxon.min.mjs"` instead.

## AMD (System.js, RequireJS, etc)

- [Download full](https://moment.github.io/luxon/amd/luxon.js)
- [Download minified](https://moment.github.io/luxon/amd/luxon.min.js)

```js
requirejs(["luxon"], function(luxon) {
  //...
});
```

## Types

There are third-party typing files for Flow (via [flow-typed](https://github.com/flowtype/flow-typed)) and TypeScript (via [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped)).

For Flow, use:

```
flow-typed install luxon
```

For TypeScript, use:

```
npm install --save-dev @types/luxon
```

## React Native

Use the package manager and import examples at the top of this page. Luxon relies on the JavaScript runtime's `Intl` support, which can vary across devices and platforms. Test the locales and time zones your app uses on each target platform. If an API you need is missing, you may need a polyfill. See the [support matrix](matrix.md) for examples.
