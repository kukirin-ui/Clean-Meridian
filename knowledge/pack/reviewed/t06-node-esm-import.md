# T06. Node: Cannot use import statement outside a module
- **Question:** How do I fix `SyntaxError: Cannot use import statement outside a module` in Node?
- **Also asked as:** Cannot use import statement outside a module; node SyntaxError import; import x from 'y' CommonJS
- **Answer:** Node treats a .js file as CommonJS by default, so an `import` statement fails with `SyntaxError: Cannot use import statement outside a module`. Add `"type": "module"` to package.json or rename the file to `.mjs` to make Node use ESM; if the project must stay CommonJS, change `import x from 'y'` to `const x = require('y')`.
- **Problem:** A .js file with `import` runs under Node as CommonJS, producing `SyntaxError: Cannot use import statement outside a module`.
- **Symptoms:** SyntaxError: Cannot use import statement outside a module
- **Steps:**
  1. In package.json add `"type": "module"`, or rename the file to `.mjs`.
  2. If the project must stay CommonJS, change `import x from 'y'` to `const x = require('y')`.
  3. Run again with `node file.js`.
- **Verify:** `node file.js` runs past the first import.
- **Why it works:** Node decides ESM vs CommonJS from the file extension and the nearest package.json "type".
- **How we know:** Not recorded in the card.
- **Sources:** Node.js docs, Modules: Packages ("type"); Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.3 Full-stack application engineering
