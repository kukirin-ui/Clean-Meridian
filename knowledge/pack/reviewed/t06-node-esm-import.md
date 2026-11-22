# T06. Node: Cannot use import statement outside a module
- **Problem:** A .js file with `import` runs under Node as CommonJS.
- **Symptoms:** `SyntaxError: Cannot use import statement outside a module`.
- **Steps:**
  1. In package.json add `"type": "module"`, or rename the file to `.mjs`.
  2. If the project must stay CommonJS, change `import x from 'y'` to `const x = require('y')`.
  3. Run again with `node file.js`.
- **Why it works:** Node decides ESM vs CommonJS from the file extension and the nearest package.json "type".
- **Verify:** `node file.js` runs past the first import.
- **Sources:** Node.js docs, Modules: Packages ("type"); Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.3 Full-stack application engineering
