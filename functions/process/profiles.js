const fs = require('node:fs');
const path = require('node:path');
const {participantDirectory} = require('../../web/src/participants.mjs');
const {createClient} = require('./helper');
const file = path.resolve(__dirname,'../../.cache/github-profiles.json');

async function fetchProfiles(people, query) {
  const logins = [...new Set(people.map(p => p.github?.toLowerCase()).filter(login => /^[a-z0-9-]+$/.test(login || '')))];
  const profiles = new Map();
  for (let start=0; start<logins.length; start+=40) {
    const batch = logins.slice(start,start+40);
    const fields = batch.map((login,i) => `u${i}:user(login:"${login}"){login bio avatarUrl(size:192)}`);
    let data;
    try {
      data = await query('query {' + fields.join(' ') + '}');
    } catch (err) {
      // GitHub returns partial data when an account has disappeared.
      data = err.data;
      if (!data) {
        console.warn('Profile batch unavailable, using default portraits');
        continue;
      }
    }
    for (const [i,login] of batch.entries()) {
      const user = data?.['u'+i];
      if (user?.login?.toLowerCase() !== login) continue;
      profiles.set(login,{bio:user.bio?.trim() || '',avatarUrl:user.avatarUrl});
    }
  }
  return Object.fromEntries(profiles);
}

async function refreshProfiles(dir, query) {
  const read = key => JSON.parse(fs.readFileSync(path.join(dir,key+'.json'))).data;
  const people = participantDirectory(read('projects'),read('repos'));
  const profiles = await fetchProfiles(people,query);
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,JSON.stringify(profiles));
  console.log('GitHub profiles',Object.keys(profiles).length,'bios',Object.values(profiles).filter(p=>p.bio).length);
}

function readProfiles() {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
}

if (require.main === module) {
  const dir = path.resolve(__dirname,'../../web/public/data');
  if (!process.env.GITHUB_TOKEN) throw new Error('Set GITHUB_TOKEN to refresh profiles');
  refreshProfiles(dir,createClient(process.env.GITHUB_TOKEN).graphql);
}
module.exports = {fetchProfiles,refreshProfiles,readProfiles};
