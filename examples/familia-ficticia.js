const { parseGenogramData, validateGenogramState } = require('../genogram-domain.js');

const diagram = parseGenogramData({
  nodes: [
    { id: 'persona-1', name: 'Persona A', type: 'female', x: 0, y: 0 },
    { id: 'persona-2', name: 'Persona B', type: 'unknown', x: 0, y: 120 }
  ],
  links: [
    { id: 'filiacion-1', source: 'persona-1', target: 'persona-2', type: 'child' }
  ],
  pan: { x: 0, y: 0 },
  zoom: 1
});

const issues = validateGenogramState(diagram);
if (issues.length > 0) {
  throw new Error(issues.join('\n'));
}

console.log(JSON.stringify(diagram, null, 2));
