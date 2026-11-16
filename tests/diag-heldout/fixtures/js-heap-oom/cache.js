const cache = [];
let i = 0;
while (true) {
  cache.push({ id: i++, text: 'token-' + i + '-'.repeat(64) });
}
