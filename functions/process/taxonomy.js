const sdg = require('../../data/sdgs.json');
const overrides = require('../../data/project-topics.json');
const { topics, formats } = require('../../data/taxonomy.json');

const normalize = value => value.normalize('NFKC').toLowerCase().replaceAll('臺', '台');
function rules(group) {
  return Object.entries(group).map(([name, aliases]) => {
    const words = [name, ...aliases].map(word => {
      const literal = normalize(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return /^[a-z0-9]+$/.test(literal) ? '(?<![a-z0-9])' + literal + '(?![a-z0-9])' : literal;
    });
    return [name, new RegExp(words.join('|'))];
  });
}
const topicRules = rules(topics);
const formatRules = rules(formats);
function classify(project) {
  const original = project.tags.filter(tag => tag !== '待確認');
  const primary = normalize([project.name, ...original].join(' '));
  const keywords = normalize(project.keywords.join(' '));
  const match = rules => {
    const direct = rules.filter(([, pattern]) => pattern.test(primary));
    const hits = direct.length ? direct : rules.filter(([, pattern]) => pattern.test(keywords));
    return hits.map(([name]) => name);
  };
  const override = overrides[project.name];
  project.topics = override?.topics || match(topicRules);
  project.formats = override?.formats || match(formatRules);
  project.sdgReasons = sdg.projects[project.name] || {};
  project.sdgs = Object.keys(project.sdgReasons);
  project.sdgLabels = project.sdgs.map(id => sdg.targets[id] || sdg.goals.find(goal => goal.id === id).name);
  project.sourceTags = original;
  project.tags = [...new Set([...project.topics, ...project.formats, ...original])];
  if (!project.tags.length) project.tags.push('待確認');
  return project;
}
module.exports = { classify, topics, formats };
