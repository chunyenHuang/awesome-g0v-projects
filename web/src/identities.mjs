import people from '../../data/people.json' with { type: 'json' };

export function indexPeople(entries) {
  const owners = new Map();
  const logins = new Map();
  for (const person of entries) {
    const login = person.github.toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(login) || logins.has(login) ||
        !person.evidence || !person.owners.length || (person.owners.length > 1 && !person.aliasEvidence)) {
      throw new Error('Invalid or duplicate GitHub identity ' + login);
    }
    logins.set(login,person);
    for (const name of person.owners) {
      if (!name || name.trim() !== name || ['unknown','g0v'].includes(name) || owners.has(name)) {
        throw new Error('Invalid or duplicate owner ' + name);
      }
      owners.set(name,person);
    }
  }
  return {owners,logins};
}

const {owners,logins} = indexPeople(people);
export function personFor(owner,github) {
  return owner ? owners.get(owner) : logins.get(github?.toLowerCase());
}

export function personUrl(owner,github) {
  const person = personFor(owner,github);
  const lead = person?.owners[0] || owner;
  // Hex keeps distinct bylines safe on case-insensitive filesystems.
  const key = lead ? 'name-' + Array.from(new TextEncoder().encode(lead), b => b.toString(16).padStart(2,'0')).join('') :
    'github-' + encodeURIComponent(github.toLowerCase());
  return '/people/' + key + '.html';
}
