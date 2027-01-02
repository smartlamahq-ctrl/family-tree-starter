/*
FAMILY TREE by Smart Lama, https://smartlama.app. Free for private family use.
You may use it, also with an AI assistant, to make and change a page for your own family,
to load this code from our address, to put that page online for your family, and to send your
finished page to your relatives. You may pass on the prompt and the starter unchanged and free of charge, together with the link
https://tree.smartlama.app/build-your-own-tree. Without permission you may not sell them, publish a changed version, publish or
pass on their code apart from that, or use them to make a product or service for others. A page filled with your own family is not
a changed version: relatives may keep it and pass it on in the family. This credit and the line
"Made with the free family tree tool by Smart Lama" on the page stay. Terms: https://smartlama.app/terms
Fingerprint 9ea262053c24
*/
// A private site that holds one family tree and keeps what its owner changes in it. PAGE is the finished page, and the storage BUCKET keeps one file. It sends nothing anywhere else.
const STORE = `<script>window.TreeStore = { async load() { const r = await fetch('/tree-data', { cache: 'no-store' }); return r.status === 200 ? r.json() : null; }, async save(x) { const r = await fetch('/tree-data', { method: x ? 'PUT' : 'DELETE', headers: { 'x-tree': '1' }, body: x ? JSON.stringify(x) : undefined }); if (!r.ok) throw Error('Not saved: ' + r.status); } };</script>`;
const say = (status, body = null, type = 'text/plain') => new Response(body, { status, headers: { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer' } });
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname, who = request.headers.get('oai-authenticated-user-email') || '', box = env.BUCKET;
    if (path === '/' && request.method === 'GET') { if (box && who && !await box.head('owner')) await box.put('owner', who); return say(200, box ? PAGE.replace('</head>', () => STORE + '</head>') : PAGE, 'text/html'); } // the first person who opens the site is its owner
    if (path !== '/tree-data' || !box) return say(404, 'Not found');
    if (request.method === 'GET') { const x = await box.get('tree.json'); return x ? say(200, x.body, 'application/json') : say(204); }
    const owner = await box.get('owner'); if (request.headers.get('x-tree') !== '1' || owner && await owner.text() !== who) return say(403, 'Only the owner can change this tree');
    if (request.method === 'DELETE') { await box.delete('tree.json'); return say(204); }
    if (request.method !== 'PUT') return say(405, 'Not allowed');
    const text = await request.text(); if (text.length > 6e7) return say(413, 'Too large'); try { if (!JSON.parse(text).now['my-tree']) throw 0; } catch (e) { return say(400, 'Not a tree'); }
    const old = await box.get('tree.json'); if (old) await box.put('tree-before.json', old.body); await box.put('tree.json', text); return say(204); // the save before this one is kept too
  },
};
