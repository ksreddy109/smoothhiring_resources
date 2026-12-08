// Node22 native proxy support for SDK-created HTTPS agents; no DNS/TLS override.
const https=require('node:https'),{syncBuiltinESMExports}=require('node:module');
const Base=https.Agent;https.Agent=class extends Base{constructor(options={}){super({...options,proxyEnv:process.env});}};
syncBuiltinESMExports();
