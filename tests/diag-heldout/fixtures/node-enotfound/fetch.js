const https = require('https');
https.get('https://huggingface.co/api/models?search=qwen', (res) => {
  console.log(res.statusCode);
}).on('error', (e) => { console.error(e); process.exit(1); });
