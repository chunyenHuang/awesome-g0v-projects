const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {publication} = require('../functions/publication');

test('footer shows the Taipei schedule and links the actual build',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'g0v-footer-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  assert.match(fs.readFileSync('.github/workflows/publish.yml','utf8'),/cron: '0 19 \* \* \*'/);
  assert.doesNotMatch(publication(root,{})[0],/runs\/|Invalid Date/);
  fs.mkdirSync(path.join(root,'data'));
  fs.writeFileSync(path.join(root,'data/logs.json'),JSON.stringify({updatedAt:'2026-12-31T19:02:00Z'}));
  for (const [event,label] of [['push','程式碼推送'],['schedule','定時更新'],['workflow_dispatch','手動更新']]) {
    const [zh,en]=publication(root,{GITHUB_ACTIONS:'true',GITHUB_RUN_ID:'123',GITHUB_EVENT_NAME:event});
    assert.ok(zh.includes(label));
    assert.match(zh,/2027-01-01 03:02 UTC\+8/);
    assert.match(zh,/actions\/runs\/123"/);
    assert.match(en,/Daily at 03:00 Taipei time/);
  }
});
