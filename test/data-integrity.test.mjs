import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BookmarksStore } from '../src/daemon/bookmarks-store.mjs';
import { pushToGdriveSync, pullFromGdriveSync } from '../src/daemon/gdrive-sync.mjs';
import { searchHistoryTranscripts } from '../src/daemon/history-search.mjs';

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-audit-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return { configDir: dir, pluginDir: dir, syncDir: path.join(dir,'sync'), excludeSecrets: true };
}

test('preserve malformed, mixed and future bookmarks on upsert', t => {
  const filePath = path.join(setup(t).configDir,'book.json');
  for (const raw of ['{', '{}', '{"bookmarks":[null]}', '{"schemaVersion":2,"bookmarks":[]}']) {
    fs.writeFileSync(filePath,raw);
    assert.throws(() => new BookmarksStore({filePath}).upsert({conversationId:'conv-alpha',role:'assistant',stepIndex:1,excerpt:'hello'}));
    assert.equal(fs.readFileSync(filePath,'utf8'),raw);
  }
});

test('redaction never falls back to raw malformed JSON', t => {
  const opts = setup(t);
  fs.writeFileSync(path.join(opts.pluginDir,'config.json'),'{"apiKey":"dummy",');
  assert.throws(() => pushToGdriveSync(opts));
  assert.equal(fs.existsSync(path.join(opts.syncDir,'config.json')),false);
});

test('restore only listed files and validate the whole snapshot first', t => {
  const opts = setup(t);
  const file = path.join(opts.pluginDir,'config.json');
  fs.writeFileSync(file,'{}');
  pushToGdriveSync(opts);
  fs.unlinkSync(file);
  pushToGdriveSync(opts);
  fs.writeFileSync(file,'{"theme":"new"}');
  assert.deepEqual(pullFromGdriveSync(opts).restored,[]);
  fs.writeFileSync(path.join(opts.pluginDir,'custom.css'),'a{}');
  pushToGdriveSync(opts);
  fs.writeFileSync(file,'{}');
  fs.unlinkSync(path.join(opts.syncDir,'customCss.css'));
  assert.throws(() => pullFromGdriveSync(opts));
  assert.equal(fs.readFileSync(file,'utf8'),'{}');
});

test('identical ids and timestamps in different history roots remain independent', t => {
  const root = setup(t).configDir;
  for (const text of ['alpha','bravo']) {
    const appDataDir = path.join(root,text);
    const dir = path.join(appDataDir,'brain','conv','.system_generated','logs');
    fs.mkdirSync(dir,{recursive:true});
    const file = path.join(dir,'transcript.jsonl');
    fs.writeFileSync(file,JSON.stringify({text}));
    fs.utimesSync(file,1234567890,1234567890);
    assert.equal(searchHistoryTranscripts({appDataDir,query:text}).results.length,1);
  }
});

test('a late malformed JSON file does not partially replace a snapshot', t => {
  const opts = setup(t);
  const config = path.join(opts.pluginDir, 'config.json');
  fs.writeFileSync(config, '{}');
  pushToGdriveSync(opts);
  fs.writeFileSync(config, '{"theme":"new"}');
  fs.writeFileSync(path.join(opts.pluginDir, 'project-partitions.json'), '{');
  assert.throws(() => pushToGdriveSync(opts));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(opts.syncDir, 'config.json'))), {});
});

test('default Drive export redacts nested values and restore retains matching local secrets', t => {
  const opts = setup(t);
  delete opts.excludeSecrets;
  const config = path.join(opts.pluginDir, 'config.json');
  fs.writeFileSync(config, JSON.stringify({theme:'blue', api_key:'dummy', providerConfig:{authorization:'dummy'}, list:[{accessToken:'dummy'}]}));
  assert.equal(pushToGdriveSync(opts).excludeSecrets, true);
  assert.ok(!fs.readFileSync(path.join(opts.syncDir,'config.json'),'utf8').includes('dummy'));
  fs.writeFileSync(config, JSON.stringify({theme:'grey', api_key:'local', providerConfig:{authorization:'local'}}));
  pullFromGdriveSync(opts);
  assert.deepEqual(JSON.parse(fs.readFileSync(config)), {theme:'blue',api_key:'local',providerConfig:{authorization:'local'},list:[{}]});
});
