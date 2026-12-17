const fs = require('fs');
const path = require('path');

const swPath = path.join(__dirname, '..', 'public', 'sw.js');
const version = Date.now().toString();

let content = fs.readFileSync(swPath, 'utf8');
content = content.replace(
  /const CACHE_NAME = '.*?';/,
  `const CACHE_NAME = 'vadacorp-${version}';`
);

fs.writeFileSync(swPath, content, 'utf8');
console.log(`[sw] CACHE_NAME actualizado a vadacorp-${version}`);
