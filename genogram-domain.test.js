const assert = require('node:assert/strict');
const domain = require('./genogram-domain.js');

const runTest = (name, testFn) => {
  try {
    testFn();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    console.error(error.stack || error.message);
    process.exitCode = 1;
  }
};

runTest('parseGenogramData normaliza datos y filtra referencias invalidas', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'n1', type: 'male', x: 100, y: 100, name: '', age: 40 },
      { id: 'n2', type: 'female', x: 160, y: 100, name: 'Persona A' },
      { id: 'n3', type: 'dragon', x: 0, y: 0 }
    ],
    links: [
      { id: 'l1', source: 'n1', target: 'n2', type: 'partner', relationType: 'unknown' },
      { id: 'l2', source: 'n1', target: 'n3', type: 'child', relationType: 'biological' }
    ],
    households: [
      { id: 'h1', members: ['n1', 'n2', 'ghost'] },
      { id: 'h2', members: ['ghost'] }
    ],
    pan: { x: 10, y: 20 },
    zoom: 2
  });

  assert.equal(parsed.nodes.length, 2);
  assert.equal(parsed.nodes[0].name, 'Hombre');
  assert.equal(parsed.links.length, 1);
  assert.equal(parsed.links[0].relationType, 'married');
  assert.equal(parsed.households.length, 1);
  assert.deepEqual(parsed.households[0].members, ['n1', 'n2']);
  assert.deepEqual(parsed.pan, { x: 10, y: 20 });
  assert.equal(parsed.zoom, 2);
});

runTest('parseGenogramData migra abortion legado a inducedAbortion', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'n1', type: 'abortion', x: 20, y: 30 }
    ],
    links: [],
    households: []
  });

  assert.equal(parsed.nodes[0].type, 'inducedAbortion');
  assert.equal(parsed.nodes[0].name, 'A. Provocado');
});

runTest('parseGenogramData conserva clinicalNote y normaliza valores invalidos', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'n1', type: 'female', x: 0, y: 0, name: 'Persona A', clinicalNote: 'Nota ficticia de prueba' },
      { id: 'n2', type: 'male', x: 80, y: 0, name: 'Persona B', clinicalNote: 42 }
    ],
    links: [],
    households: []
  });

  assert.equal(parsed.nodes[0].clinicalNote, 'Nota ficticia de prueba');
  assert.equal(parsed.nodes[1].clinicalNote, '');
});

runTest('parseGenogramData conserva marcadores clinicos y de identidad del manual', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      {
        id: 'n1',
        type: 'female',
        x: 0,
        y: 0,
        identityMarker: 'lgbt',
        clinicalMarker: 'substance_abuse'
      },
      {
        id: 'n2',
        type: 'male',
        x: 100,
        y: 0,
        identityMarker: 'invalid',
        clinicalMarker: 'unknown'
      }
    ],
    links: [],
    households: []
  });

  assert.equal(parsed.nodes[0].identityMarker, 'lgbt');
  assert.equal(parsed.nodes[0].clinicalMarker, 'substance_abuse');
  assert.equal(parsed.nodes[1].identityMarker, '');
  assert.equal(parsed.nodes[1].clinicalMarker, '');
});

runTest('parseGenogramData migra el marcador LGBTQ heredado sin inferir una identidad especifica', () => {
  const parsed = domain.parseGenogramData({
    nodes: [{ id: 'n1', type: 'person', x: 0, y: 0, identityMarker: 'lgbt' }],
    links: [],
    households: []
  });

  assert.equal(parsed.nodes[0].identityMarker, 'lgbt');
  assert.deepEqual(parsed.nodes[0].identityProfile.sexualOrientations, ['lgbtq_unspecified']);
  assert.deepEqual(parsed.nodes[0].identityProfile.display, {
    showOnCanvas: true,
    includeInExport: true
  });
});

runTest('parseGenogramData conserva identidad estructurada y elimina valores invalidos', () => {
  const parsed = domain.parseGenogramData({
    nodes: [{
      id: 'n1',
      type: 'person',
      x: 0,
      y: 0,
      identityProfile: {
        genderIdentities: ['nonbinary', 'invalid', 'nonbinary'],
        genderModality: 'trans',
        sexualOrientations: ['bisexual', 'queer', 'invalid'],
        romanticOrientations: ['aromantic'],
        intersexStatus: 'intersex',
        customGender: ' Demigénero ',
        informationSource: 'self_reported',
        display: { showOnCanvas: true, includeInExport: false }
      }
    }],
    links: [],
    households: []
  });

  assert.deepEqual(parsed.nodes[0].identityProfile.genderIdentities, ['nonbinary']);
  assert.equal(parsed.nodes[0].identityProfile.genderModality, 'trans');
  assert.deepEqual(parsed.nodes[0].identityProfile.sexualOrientations, ['bisexual', 'queer']);
  assert.deepEqual(parsed.nodes[0].identityProfile.romanticOrientations, ['aromantic']);
  assert.equal(parsed.nodes[0].identityProfile.intersexStatus, 'intersex');
  assert.equal(parsed.nodes[0].identityProfile.customGender, 'Demigénero');
  assert.equal(parsed.nodes[0].identityProfile.informationSource, 'self_reported');
  assert.deepEqual(parsed.nodes[0].identityProfile.display, { showOnCanvas: true, includeInExport: false });
  assert.equal(domain.getIdentityProfileShortLabel(parsed.nodes[0]), 'NB · Trans · Bi · +4');
});

runTest('la identidad nueva es privada por defecto y la leyenda respeta su visibilidad', () => {
  const visibleNode = domain.createNodeRecord('person', 0, 0);
  const privateNode = domain.createNodeRecord('person', 100, 0);
  visibleNode.identityProfile = domain.normalizeIdentityProfile({
    sexualOrientations: ['pansexual'],
    display: { showOnCanvas: true, includeInExport: false }
  });
  privateNode.identityProfile = domain.normalizeIdentityProfile({
    sexualOrientations: ['asexual'],
    display: { showOnCanvas: false, includeInExport: true }
  });

  assert.deepEqual(domain.createNodeRecord('person', 0, 0).identityProfile.display, {
    showOnCanvas: false,
    includeInExport: false
  });
  assert.deepEqual(domain.getIdentityLegendItems([visibleNode, privateNode], 'showOnCanvas'), [
    { code: 'Pan', label: 'Orientación sexual: pansexual' }
  ]);
  assert.deepEqual(domain.getIdentityLegendItems([visibleNode, privateNode], 'includeInExport'), [
    { code: 'Ace', label: 'Orientación sexual: asexual' }
  ]);
});

runTest('parseGenogramData conserva relaciones child foster y step como validas', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'p1', type: 'male', x: 0, y: 0 },
      { id: 'c1', type: 'female', x: 0, y: 100 },
      { id: 'c2', type: 'female', x: 100, y: 100 }
    ],
    links: [
      { id: 'l1', source: 'p1', target: 'c1', type: 'child', relationType: 'foster' },
      { id: 'l2', source: 'p1', target: 'c2', type: 'child', relationType: 'step' }
    ],
    households: []
  });

  assert.equal(parsed.links.length, 2);
  assert.equal(parsed.links[0].relationType, 'foster');
  assert.equal(parsed.links[1].relationType, 'step');
});

runTest('parseGenogramData conserva reunificacion tras divorcio como relacion de pareja', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'p1', type: 'male', x: 0, y: 0 },
      { id: 'p2', type: 'female', x: 100, y: 0 }
    ],
    links: [
      { id: 'l1', source: 'p1', target: 'p2', type: 'partner', relationType: 'reunified_after_divorce', eventYear: 'd 2018, reunif 2021' }
    ],
    households: []
  });

  assert.equal(parsed.links[0].relationType, 'reunified_after_divorce');
  assert.equal(parsed.links[0].eventYear, 'd 2018, reunif 2021');
});

runTest('parseGenogramData conserva solo el ajuste vigente de la barra de hermanos', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'p1', type: 'male', x: 0, y: 0 },
      { id: 'p2', type: 'female', x: 100, y: 0 },
      { id: 'c1', type: 'female', x: 50, y: 100 }
    ],
    links: [
      {
        id: 'l1',
        source: 'p1',
        target: 'c1',
        type: 'child',
        relationType: 'biological',
        layoutAdjustments: { joinYOffset: 10, siblingYOffset: -6, centerOffsetX: 14 }
      },
      { id: 'l2', source: 'p2', target: 'c1', type: 'child', relationType: 'biological' }
    ],
    households: []
  });

  assert.deepEqual(parsed.links[0].layoutAdjustments, { siblingYOffset: -6 });
  assert.equal(parsed.links[1].layoutAdjustments, null);
});

runTest('parseGenogramData conserva ajustes de curvatura para emotional cuando son validos', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'n1', type: 'male', x: 0, y: 0 },
      { id: 'n2', type: 'female', x: 100, y: 0 }
    ],
    links: [
      {
        id: 'e1',
        source: 'n1',
        target: 'n2',
        type: 'emotional',
        relationType: 'close',
        layoutAdjustments: { curveOffset: 22, curveBias: -10 }
      }
    ],
    households: []
  });

  assert.deepEqual(parsed.links[0].layoutAdjustments, { curveOffset: 22, curveBias: -10 });
});

runTest('parseGenogramData conserva las nuevas relaciones emocionales del manual', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'n1', type: 'male', x: 0, y: 0 },
      { id: 'n2', type: 'female', x: 100, y: 0 },
      { id: 'n3', type: 'female', x: 200, y: 0 }
    ],
    links: [
      { id: 'l1', source: 'n1', target: 'n2', type: 'emotional', relationType: 'aggressive' },
      { id: 'l2', source: 'n2', target: 'n3', type: 'emotional', relationType: 'distant_aggressive' },
      { id: 'l3', source: 'n3', target: 'n1', type: 'emotional', relationType: 'fused_conflict' },
      { id: 'l4', source: 'n1', target: 'n3', type: 'emotional', relationType: 'focused' },
      { id: 'l5', source: 'n2', target: 'n1', type: 'emotional', relationType: 'conflict_direct' },
      { id: 'l6', source: 'n3', target: 'n2', type: 'emotional', relationType: 'abuse' }
    ],
    households: []
  });

  assert.equal(parsed.links.length, 6);
  assert.equal(parsed.links[0].relationType, 'aggressive');
  assert.equal(parsed.links[1].relationType, 'distant_aggressive');
  assert.equal(parsed.links[2].relationType, 'fused_conflict');
  assert.equal(parsed.links[3].relationType, 'focused');
  assert.equal(parsed.links[4].relationType, 'conflict_direct');
  assert.equal(parsed.links[5].relationType, 'abuse');
});

runTest('parseGenogramData migra relaciones emocionales heredadas al estandar del manual', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'n1', type: 'male', x: 0, y: 0 },
      { id: 'n2', type: 'female', x: 100, y: 0 }
    ],
    links: [
      { id: 'l1', source: 'n1', target: 'n2', type: 'emotional', relationType: 'violence' },
      { id: 'l2', source: 'n2', target: 'n1', type: 'emotional', relationType: 'fused_violence' },
      { id: 'l3', source: 'n1', target: 'n2', type: 'emotional', relationType: 'focused_on' },
      { id: 'l4', source: 'n2', target: 'n1', type: 'emotional', relationType: 'ambivalent' },
      { id: 'l5', source: 'n1', target: 'n2', type: 'emotional', relationType: 'physical_abuse' },
      { id: 'l6', source: 'n2', target: 'n1', type: 'emotional', relationType: 'sexual_abuse' }
    ],
    households: []
  });

  assert.equal(parsed.links[0].relationType, 'aggressive');
  assert.equal(parsed.links[1].relationType, 'fused_aggressive');
  assert.equal(parsed.links[2].relationType, 'focused');
  assert.equal(parsed.links[3].relationType, 'conflict');
  assert.equal(parsed.links[4].relationType, 'abuse');
  assert.equal(parsed.links[5].relationType, 'abuse');
});

runTest('parseGenogramData incorpora externalSystems y ecomapLinks sin romper compatibilidad', () => {
  const parsed = domain.parseGenogramData({
    diagramMode: 'ecomap',
    nodes: [
      { id: 'n1', type: 'female', x: 0, y: 0 }
    ],
    links: [],
    households: [],
    externalSystems: [
      { id: 's1', x: 200, y: 50, category: 'work', label: 'Trabajo' }
    ],
    ecomapLinks: [
      { id: 'el1', externalSystemId: 's1', strength: 'strong', direction: 'to_family', note: 'Apoyo económico' }
    ]
  });

  assert.equal(parsed.diagramMode, 'ecomap');
  assert.equal(parsed.externalSystems.length, 1);
  assert.equal(parsed.externalSystems[0].label, 'Trabajo');
  assert.equal(parsed.ecomapLinks.length, 1);
  assert.equal(parsed.ecomapLinks[0].strength, 'strong');
  assert.equal(parsed.ecomapLinks[0].direction, 'to_family');
});

runTest('createHistoryEntry clona profundamente el estado', () => {
  const nodes = [{ id: 'n1', x: 1, y: 2 }];
  const links = [{ id: 'l1', source: 'n1', target: 'n2' }];
  const households = [{ id: 'h1', members: ['n1'] }];
  const historyEntry = domain.createHistoryEntry(nodes, links, households);

  nodes[0].x = 999;
  households[0].members.push('n2');

  assert.equal(historyEntry.nodes[0].x, 1);
  assert.deepEqual(historyEntry.households[0].members, ['n1']);
});

runTest('pushHistoryEntry respeta el limite maximo de historial', () => {
  const history = Array.from({ length: domain.MAX_HISTORY_ENTRIES }, (_, index) => ({ step: index }));
  const nextHistory = domain.pushHistoryEntry(history, { step: 'latest' });

  assert.equal(nextHistory.length, domain.MAX_HISTORY_ENTRIES);
  assert.equal(nextHistory[0].step, 1);
  assert.equal(nextHistory[nextHistory.length - 1].step, 'latest');
});

runTest('createNodeRecord asigna nombre por defecto segun tipo', () => {
  const node = domain.createNodeRecord('cat', 50, 75);

  assert.equal(node.type, 'cat');
  assert.equal(node.name, 'Gato');
  assert.equal(node.x, 50);
  assert.equal(node.y, 75);
});

runTest('createNodeRecord marca stillbirth como fallecido desde origen', () => {
  const node = domain.createNodeRecord('stillbirth', 10, 15);

  assert.equal(node.type, 'stillbirth');
  assert.equal(node.isDeceased, true);
});

runTest('createNodeRecord inicializa clinicalNote vacia', () => {
  const node = domain.createNodeRecord('female', 10, 20);

  assert.equal(node.clinicalNote, '');
  assert.equal(node.identityMarker, '');
  assert.equal(node.clinicalMarker, '');
});

runTest('parseGenogramData conserva responsables válidos solo en mascotas', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'p1', type: 'female', x: 0, y: 0, name: 'Persona C' },
      { id: 'pet1', type: 'cat', x: 80, y: 80, name: 'Gato', caregiverId: 'p1' },
      { id: 'pet2', type: 'dog', x: 160, y: 80, name: 'Perro', caregiverId: 'ghost' },
      { id: 'p2', type: 'male', x: 160, y: 0, caregiverId: 'p1' }
    ],
    links: [],
    households: []
  });

  assert.equal(parsed.nodes.find(node => node.id === 'pet1').caregiverId, 'p1');
  assert.equal(parsed.nodes.find(node => node.id === 'pet2').caregiverId, '');
  assert.equal(parsed.nodes.find(node => node.id === 'p2').caregiverId, '');
});

runTest('removeSelectedItemFromData elimina nodo, vinculos y limpia hogares', () => {
  const nextState = domain.removeSelectedItemFromData({
    nodes: [
      { id: 'n1' },
      { id: 'n2' }
    ],
    links: [
      { id: 'l1', source: 'n1', target: 'n2' },
      { id: 'l2', source: 'n2', target: 'n1' }
    ],
    households: [
      { id: 'h1', members: ['n1', 'n2'] },
      { id: 'h2', members: ['n1'] }
    ],
    selectedItem: { type: 'node', id: 'n1' }
  });

  assert.deepEqual(nextState.nodes, [{ id: 'n2' }]);
  assert.deepEqual(nextState.links, []);
  assert.deepEqual(nextState.households, [{ id: 'h1', members: ['n2'] }]);
});

runTest('removeSelectedItemFromData limpia el responsable eliminado de una mascota', () => {
  const nextState = domain.removeSelectedItemFromData({
    nodes: [
      { id: 'p1' },
      { id: 'pet1', caregiverId: 'p1' }
    ],
    links: [],
    households: [],
    selectedItem: { type: 'node', id: 'p1' }
  });

  assert.deepEqual(nextState.nodes, [{ id: 'pet1', caregiverId: '' }]);
});

runTest('removeSelectedItemFromData elimina sistema externo y sus vinculos de ecomapa', () => {
  const nextState = domain.removeSelectedItemFromData({
    nodes: [{ id: 'n1' }],
    links: [],
    households: [],
    externalSystems: [
      { id: 's1' },
      { id: 's2' }
    ],
    ecomapLinks: [
      { id: 'el1', externalSystemId: 's1' },
      { id: 'el2', externalSystemId: 's2' }
    ],
    selectedItem: { type: 'externalSystem', id: 's1' }
  });

  assert.deepEqual(nextState.externalSystems, [{ id: 's2' }]);
  assert.deepEqual(nextState.ecomapLinks, [{ id: 'el2', externalSystemId: 's2' }]);
});

runTest('buildConnectionLinks evita duplicados simetricos', () => {
  const links = [
    { id: 'l1', source: 'a', target: 'b', type: 'partner', relationType: 'married', eventYear: '' }
  ];

  const result = domain.buildConnectionLinks({
    mode: 'connect_partner',
    connectingFrom: 'b',
    targetNodeId: 'a',
    links
  });

  assert.deepEqual(result, []);
});

runTest('buildConnectionLinks para child crea solo el vinculo del progenitor elegido', () => {
  const links = [
    { id: 'p1', source: 'parent-1', target: 'parent-2', type: 'partner', relationType: 'married', eventYear: '' }
  ];

  const result = domain.buildConnectionLinks({
    mode: 'connect_child',
    connectingFrom: 'parent-1',
    targetNodeId: 'child-1',
    links
  });

  assert.equal(result.length, 1);
  assert.equal(result[0].source, 'parent-1');
  assert.equal(result[0].target, 'child-1');
  assert.equal(result[0].relationType, 'biological');
});

runTest('getPartnerUnionLayout dibuja la union de pareja como U bajo los simbolos', () => {
  const layout = domain.getPartnerUnionLayout({
    source: { id: 'parent-1', type: 'male', x: 100, y: 100 },
    target: { id: 'parent-2', type: 'female', x: 200, y: 100 }
  });

  assert.ok(layout);
  assert.equal(layout.pathD, 'M 100 120 V 128 H 200 V 120');
  assert.equal(layout.centerX, 150);
  assert.equal(layout.centerY, 128);
});

runTest('getChildLinkLayout conecta un hijo directamente desde la relacion parental', () => {
  const layout = domain.getChildLinkLayout({
    link: { id: 'c1', source: 'parent-1', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
    links: [
      { id: 'p1', source: 'parent-1', target: 'parent-2', type: 'partner', relationType: 'married', eventYear: '' },
      { id: 'c1', source: 'parent-1', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
      { id: 'c2', source: 'parent-2', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' }
    ],
    nodes: [
      { id: 'parent-1', type: 'male', x: 100, y: 100 },
      { id: 'parent-2', type: 'female', x: 200, y: 100 },
      { id: 'child-1', type: 'male', x: 150, y: 260 }
    ]
  });

  assert.ok(layout);
  assert.equal(layout.pathD, 'M 150 128 L 150 235');
  assert.equal(layout.hasTwinLink, false);
  assert.equal(layout.controls, null);
});

runTest('getChildLinkLayout expone una union parental virtual cuando no existe vinculo de pareja', () => {
  const links = [
    { id: 'c1', source: 'parent-1', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c2', source: 'parent-2', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' }
  ];
  const nodes = [
    { id: 'parent-1', type: 'male', x: 100, y: 100 },
    { id: 'parent-2', type: 'female', x: 200, y: 100 },
    { id: 'child-1', type: 'female', x: 150, y: 260 }
  ];

  const firstParentLayout = domain.getChildLinkLayout({ link: links[0], links, nodes });
  const secondParentLayout = domain.getChildLinkLayout({ link: links[1], links, nodes });

  assert.ok(firstParentLayout);
  assert.equal(firstParentLayout.pathD, 'M 150 128 L 150 235');
  assert.equal(firstParentLayout.sourceConnectorPathD, 'M 100 120 V 128 H 150');
  assert.equal(firstParentLayout.shouldRenderSourceConnector, true);
  assert.equal(firstParentLayout.isPrimaryTargetLink, true);
  assert.ok(secondParentLayout);
  assert.equal(secondParentLayout.pathD, '');
  assert.equal(secondParentLayout.sourceConnectorPathD, 'M 200 120 V 128 H 150');
  assert.equal(secondParentLayout.shouldRenderSourceConnector, true);
  assert.equal(secondParentLayout.isPrimaryTargetLink, false);
});

runTest('getChildLinkLayout separa cada tipo de filiacion aunque los progenitores sean pareja', () => {
  const links = [
    { id: 'p1', source: 'parent-1', target: 'parent-2', type: 'partner', relationType: 'married', eventYear: '' },
    { id: 'c1', source: 'parent-1', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c2', source: 'parent-2', target: 'child-1', type: 'child', relationType: 'step', eventYear: '' }
  ];
  const nodes = [
    { id: 'parent-1', type: 'male', x: 100, y: 100 },
    { id: 'parent-2', type: 'female', x: 200, y: 100 },
    { id: 'child-1', type: 'female', x: 150, y: 260 }
  ];

  const biologicalLayout = domain.getChildLinkLayout({ link: links[1], links, nodes });
  const stepLayout = domain.getChildLinkLayout({ link: links[2], links, nodes });

  assert.ok(biologicalLayout);
  assert.equal(biologicalLayout.pathD, 'M 100 120 V 192 H 138 V 235');
  assert.ok(stepLayout);
  assert.equal(stepLayout.pathD, 'M 200 120 V 204 H 162 V 235');
});

runTest('una persona conserva padre y madre biologicos y adoptivos al guardar, importar y deshacer', () => {
  const nodes = [
    { id: 'bio-father', type: 'male', x: 100, y: 100 },
    { id: 'bio-mother', type: 'female', x: 200, y: 100 },
    { id: 'adopt-father', type: 'male', x: 400, y: 100 },
    { id: 'adopt-mother', type: 'female', x: 500, y: 100 },
    { id: 'child', type: 'person', x: 300, y: 300 }
  ];
  const links = [];
  for (const parent of nodes.slice(0, 4)) {
    const added = domain.buildConnectionLinks({
      mode: 'connect_child', connectingFrom: parent.id, targetNodeId: 'child', links,
      relationType: parent.id.startsWith('bio') ? 'biological' : 'adopted'
    });
    assert.equal(added.length, 1);
    links.push(...added);
  }
  const history = domain.createHistoryEntry(nodes, links, []);
  const restored = domain.parseGenogramData(JSON.parse(JSON.stringify({ nodes, links, households: [] })));
  assert.deepEqual(restored.links.map(link => [link.source, link.target, link.relationType]),
    links.map(link => [link.source, link.target, link.relationType]));
  assert.equal(domain.validateGenogramState(restored).length, 0);
  const paths = restored.links.map(link => domain.getChildLinkLayout({ link, links: restored.links, nodes: restored.nodes }));
  assert.equal(paths.filter(layout => layout.pathD).length, 2);
  assert.equal(paths.filter(layout => layout.sourceConnectorPathD).length, 4);
  assert.equal(paths[0].pathD, 'M 150 128 L 288 275');
  assert.equal(paths[2].pathD, 'M 450 128 L 312 275');
  restored.links.splice(2, 1);
  assert.equal(history.links.length, 4);
  assert.equal(history.links[2].relationType, 'adopted');
});

runTest('padre biologico y adoptivo tienen trazados independientes sin una union entre ellos', () => {
  for (const type of ['male', 'female', 'person']) {
    const nodes = [
      { id: 'bio', type, x: 100, y: 100 },
      { id: 'adopt', type, x: 300, y: 100 },
      { id: 'child', type: 'person', x: 200, y: 300 }
    ];
    const links = [
      { id: 'a', source: 'bio', target: 'child', type: 'child', relationType: 'biological' },
      { id: 'b', source: 'adopt', target: 'child', type: 'child', relationType: 'adopted' }
    ];
    const bio = domain.getChildLinkLayout({ link: links[0], links, nodes });
    const adopt = domain.getChildLinkLayout({ link: links[1], links, nodes });
    assert.ok(bio.pathD.startsWith('M 100 120'));
    assert.ok(adopt.pathD.startsWith('M 300 120'));
    assert.ok(bio.pathD.endsWith('H 188 V 275'));
    assert.ok(adopt.pathD.endsWith('H 212 V 275'));
    assert.ok(!bio.sourceConnectorPathD && !adopt.sourceConnectorPathD);
  }
});

runTest('una pareja biologica no oculta un tercer progenitor adoptivo', () => {
  const nodes = [
    { id: 'p1', type: 'male', x: 100, y: 100 },
    { id: 'p2', type: 'female', x: 200, y: 100 },
    { id: 'p3', type: 'male', x: 400, y: 100 },
    { id: 'child', type: 'person', x: 250, y: 300 }
  ];
  const links = [
    { id: 'couple', source: 'p1', target: 'p2', type: 'partner', relationType: 'married' },
    ...nodes.slice(0, 3).map((node, index) => ({ id: node.id, source: node.id, target: 'child', type: 'child', relationType: index < 2 ? 'biological' : 'adopted' }))
  ];
  const biological = domain.getChildLinkLayout({ link: links[1], links, nodes });
  const adopted = domain.getChildLinkLayout({ link: links[3], links, nodes });
  assert.equal(biological.pathD, 'M 150 128 L 238 275');
  assert.ok(adopted.pathD.startsWith('M 400 120'));
  assert.ok(adopted.pathD.endsWith('H 262 V 275'));
});

runTest('mas de dos progenitores del mismo tipo mantienen todas sus conexiones', () => {
  const nodes = [
    ...[100, 200, 400, 500].map((x, index) => ({ id: `p${index}`, type: 'person', x, y: 100 })),
    { id: 'child', type: 'person', x: 300, y: 300 }
  ];
  const childLinks = nodes.slice(0, 4).map(node => ({ id: node.id, source: node.id, target: 'child', type: 'child', relationType: 'adopted' }));
  const soloLayouts = childLinks.map(link => domain.getChildLinkLayout({ link, links: childLinks, nodes }));
  assert.equal(soloLayouts.filter(layout => layout.pathD).length, 4);
  const links = [
    ...childLinks,
    { id: 'couple-a', source: 'p0', target: 'p1', type: 'partner', relationType: 'married' },
    { id: 'couple-b', source: 'p2', target: 'p3', type: 'partner', relationType: 'married' }
  ];
  const layouts = childLinks.map(link => domain.getChildLinkLayout({ link, links, nodes }));
  assert.equal(layouts.filter(layout => layout.pathD).length, 2);
  assert.equal(layouts[0].pathD, 'M 150 128 L 288 275');
  assert.equal(layouts[2].pathD, 'M 450 128 L 312 275');
});

runTest('hermanos comparten filiacion biologica aunque tengan distintas familias adoptivas', () => {
  const nodes = [
    { id: 'p1', type: 'male', x: 100, y: 100 },
    { id: 'p2', type: 'female', x: 200, y: 100 },
    { id: 'p3', type: 'female', x: 500, y: 100 },
    { id: 'c1', type: 'person', x: 150, y: 300 },
    { id: 'c2', type: 'person', x: 300, y: 300 }
  ];
  const links = [
    { id: 'a', source: 'p1', target: 'c1', type: 'child', relationType: 'biological' },
    { id: 'b', source: 'p2', target: 'c1', type: 'child', relationType: 'biological' },
    { id: 'c', source: 'p1', target: 'c2', type: 'child', relationType: 'biological' },
    { id: 'd', source: 'p2', target: 'c2', type: 'child', relationType: 'biological' },
    { id: 'e', source: 'p3', target: 'c1', type: 'child', relationType: 'adopted' }
  ];
  const first = domain.getChildLinkLayout({ link: links[0], links, nodes });
  const second = domain.getChildLinkLayout({ link: links[2], links, nodes });
  const adopted = domain.getChildLinkLayout({ link: links[4], links, nodes });
  assert.deepEqual(first.controls, second.controls);
  assert.equal(first.adjustmentLinkId, second.adjustmentLinkId);
  assert.ok(first.pathD.includes('H 138 H 300'));
  assert.equal(second.pathD, `M 300 ${first.controls.sibling.y} V 275`);
  assert.ok(adopted.pathD.endsWith('H 162 V 275'));
});

runTest('filiaciones adicionales rechazan duplicados, tipos invalidos y ciclos de ascendencia', () => {
  const links = [
    { id: 'a', source: 'grandparent', target: 'parent', type: 'child', relationType: 'biological' },
    { id: 'b', source: 'parent', target: 'child', type: 'child', relationType: 'adopted' }
  ];
  const connect = (source, target, relationType) => domain.buildConnectionLinks({ mode: 'connect_child', connectingFrom: source, targetNodeId: target, links, relationType });
  assert.deepEqual(connect('child', 'grandparent', 'adopted'), []);
  assert.deepEqual(connect('parent', 'child', 'biological'), []);
  assert.deepEqual(connect('child', 'child', 'adopted'), []);
  assert.deepEqual(connect('other', 'child', 'invalid'), []);
  assert.deepEqual(domain.getDescendantIds('grandparent', links), ['parent', 'child']);
  assert.equal(connect('other', 'child', 'adopted').length, 1);
});

runTest('getChildLinkLayout no repite la union parental virtual en cada hermano', () => {
  const links = [
    { id: 'c1', source: 'parent-1', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c2', source: 'parent-2', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c3', source: 'parent-1', target: 'child-2', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c4', source: 'parent-2', target: 'child-2', type: 'child', relationType: 'biological', eventYear: '' }
  ];
  const nodes = [
    { id: 'parent-1', type: 'male', x: 100, y: 100 },
    { id: 'parent-2', type: 'female', x: 200, y: 100 },
    { id: 'child-1', type: 'female', x: 100, y: 260 },
    { id: 'child-2', type: 'male', x: 200, y: 260 }
  ];

  const firstSiblingFirstParentLayout = domain.getChildLinkLayout({ link: links[0], links, nodes });
  const secondSiblingFirstParentLayout = domain.getChildLinkLayout({ link: links[2], links, nodes });

  assert.ok(firstSiblingFirstParentLayout);
  assert.equal(firstSiblingFirstParentLayout.sourceConnectorPathD, 'M 100 120 V 128 H 150');
  assert.ok(secondSiblingFirstParentLayout);
  assert.equal(secondSiblingFirstParentLayout.sourceConnectorPathD, '');
  assert.equal(secondSiblingFirstParentLayout.shouldRenderSourceConnector, false);
});

runTest('getChildLinkLayout mantiene la conexion directa cuando las generaciones estan cerca', () => {
  const layout = domain.getChildLinkLayout({
    link: { id: 'c1', source: 'parent-1', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
    links: [
      { id: 'p1', source: 'parent-1', target: 'parent-2', type: 'partner', relationType: 'married', eventYear: '' },
      { id: 'c1', source: 'parent-1', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
      { id: 'c2', source: 'parent-2', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' }
    ],
    nodes: [
      { id: 'parent-1', type: 'male', x: 100, y: 100 },
      { id: 'parent-2', type: 'female', x: 200, y: 100 },
      { id: 'child-1', type: 'male', x: 150, y: 205 }
    ]
  });

  assert.ok(layout);
  assert.equal(layout.pathD, 'M 150 128 L 150 180');
});

runTest('getChildLinkLayout comparte una sola barra entre hermanos con los mismos padres', () => {
  const links = [
    { id: 'p1', source: 'parent-1', target: 'parent-2', type: 'partner', relationType: 'married', eventYear: '' },
    { id: 'c1', source: 'parent-1', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c2', source: 'parent-2', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c3', source: 'parent-1', target: 'child-2', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c4', source: 'parent-2', target: 'child-2', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c5', source: 'parent-1', target: 'child-3', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c6', source: 'parent-2', target: 'child-3', type: 'child', relationType: 'biological', eventYear: '' }
  ];
  const nodes = [
    { id: 'parent-1', type: 'male', x: 100, y: 100 },
    { id: 'parent-2', type: 'female', x: 200, y: 100 },
    { id: 'child-1', type: 'male', x: 60, y: 260 },
    { id: 'child-2', type: 'female', x: 150, y: 260 },
    { id: 'child-3', type: 'female', x: 260, y: 260 }
  ];

  const firstChildLayout = domain.getChildLinkLayout({
    link: links[1],
    links,
    nodes
  });
  const middleChildLayout = domain.getChildLinkLayout({
    link: links[3],
    links,
    nodes
  });
  const lastChildLayout = domain.getChildLinkLayout({
    link: links[5],
    links,
    nodes
  });

  assert.ok(firstChildLayout);
  assert.equal(firstChildLayout.pathD, 'M 150 128 V 192 H 60 H 260 M 60 192 V 235');
  assert.ok(middleChildLayout);
  assert.equal(middleChildLayout.pathD, 'M 150 192 V 235');
  assert.ok(lastChildLayout);
  assert.equal(lastChildLayout.pathD, 'M 260 192 V 235');
});

runTest('getChildLinkLayout ajusta y expone solo la barra de hermanos', () => {
  const links = [
    { id: 'p1', source: 'parent-1', target: 'parent-2', type: 'partner', relationType: 'married', eventYear: '' },
    {
      id: 'c1',
      source: 'parent-1',
      target: 'child-1',
      type: 'child',
      relationType: 'biological',
      eventYear: '',
      layoutAdjustments: { joinYOffset: 12, siblingYOffset: 10, centerOffsetX: 20 }
    },
    { id: 'c2', source: 'parent-2', target: 'child-1', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c3', source: 'parent-1', target: 'child-2', type: 'child', relationType: 'biological', eventYear: '' },
    { id: 'c4', source: 'parent-2', target: 'child-2', type: 'child', relationType: 'biological', eventYear: '' }
  ];
  const nodes = [
    { id: 'parent-1', type: 'male', x: 100, y: 100 },
    { id: 'parent-2', type: 'female', x: 200, y: 100 },
    { id: 'child-1', type: 'male', x: 100, y: 260 },
    { id: 'child-2', type: 'female', x: 200, y: 260 }
  ];

  const layout = domain.getChildLinkLayout({
    link: links[1],
    links,
    nodes
  });

  assert.ok(layout);
  assert.equal(layout.pathD, 'M 150 128 V 202 H 100 H 200 M 100 202 V 235');
  assert.equal(layout.adjustmentLinkId, 'c1');
  assert.deepEqual(Object.keys(layout.controls), ['sibling']);
  assert.equal(layout.controls.sibling.y, 202);
});

runTest('validateConnectionRequest detecta entradas invalidas', () => {
  const issues = domain.validateConnectionRequest({
    mode: 'select',
    connectingFrom: '',
    targetNodeId: '',
    links: null
  });

  assert.ok(issues.length >= 3);
});

runTest('validateGenogramState reporta vinculos y hogares invalidos', () => {
  const issues = domain.validateGenogramState({
    nodes: [{ id: 'n1', type: 'male', x: 10, y: 10 }],
    links: [{ id: 'l1', source: 'n1', target: 'ghost', type: 'partner', relationType: 'married', eventYear: '' }],
    households: [{ id: 'h1', members: ['ghost'] }],
    pan: { x: 0, y: 0 },
    zoom: 1
  });

  assert.ok(issues.some(issue => issue.includes('Vinculo invalido')));
  assert.ok(issues.some(issue => issue.includes('Hogar invalido')));
});

runTest('getHouseholdPathD devuelve un trazado cerrado cuando hay miembros validos', () => {
  const pathD = domain.getHouseholdPathD(
    ['n1', 'n2'],
    [
      { id: 'n1', x: 100, y: 100 },
      { id: 'n2', x: 180, y: 100 }
    ]
  );

  assert.ok(pathD.startsWith('M '));
  assert.ok(pathD.endsWith(' Z'));
  assert.ok(pathD.includes(' Q '), 'El contorno debe redondear las esquinas.');
});

runTest('los hogares antiguos reciben un layout editable por defecto', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'n1', type: 'male', name: 'A', x: 100, y: 100 }
    ],
    links: [],
    households: [
      { id: 'h1', members: ['n1'], color: { bg: '#f0fdfa', border: '#0d9488' } }
    ]
  });

  assert.deepEqual(parsed.households[0].layout, domain.DEFAULT_HOUSEHOLD_LAYOUT);
});

runTest('el contorno de convivencia respeta desplazamiento, margen y redondez', () => {
  const nodes = [
    { id: 'n1', x: 100, y: 100 },
    { id: 'n2', x: 180, y: 100 }
  ];
  const defaultPath = domain.getHouseholdPathD(['n1', 'n2'], nodes);
  const adjustedPath = domain.getHouseholdPathD(['n1', 'n2'], nodes, {
    offsetX: 35,
    offsetY: -15,
    paddingX: 70,
    paddingY: 55,
    cornerRadius: 50
  });

  assert.notEqual(adjustedPath, defaultPath);
  assert.ok(adjustedPath.includes(' Q '));
});

runTest('parseGenogramData normaliza ecomapLinks hacia personas individuales y hogares con flujo de energía', () => {
  const parsed = domain.parseGenogramData({
    nodes: [
      { id: 'n1', type: 'male', name: 'Padre', x: 100, y: 100 },
      { id: 'n2', type: 'female', name: 'Hija', x: 100, y: 200 }
    ],
    links: [],
    households: [
      { id: 'h1', members: ['n1', 'n2'] }
    ],
    externalSystems: [
      { id: 'es1', x: 300, y: 100, category: 'health', label: 'Hospital' },
      { id: 'es2', x: 300, y: 200, category: 'school', label: 'Escuela' },
      { id: 'es3', x: 300, y: 300, category: 'church', label: 'Parroquia' }
    ],
    ecomapLinks: [
      {
        id: 'el-person',
        externalSystemId: 'es2',
        targetType: 'person',
        targetId: 'n2',
        nature: 'stressful',
        energyFlow: 'outbound',
        note: 'Dificultades académicas'
      },
      {
        id: 'el-household',
        externalSystemId: 'es1',
        targetType: 'household',
        targetId: 'h1',
        nature: 'support',
        energyFlow: 'inbound',
        note: 'Atención primaria familiar'
      },
      {
        id: 'el-legacy',
        externalSystemId: 'es3',
        strength: 'moderate',
        direction: 'bidirectional'
      }
    ]
  });

  assert.equal(parsed.ecomapLinks.length, 3);
  
  const personLink = parsed.ecomapLinks.find(l => l.id === 'el-person');
  assert.ok(personLink);
  assert.equal(personLink.targetType, 'person');
  assert.equal(personLink.targetId, 'n2');
  assert.equal(personLink.nature, 'stressful');
  assert.equal(personLink.strength, 'conflict');
  assert.equal(personLink.energyFlow, 'outbound');

  const householdLink = parsed.ecomapLinks.find(l => l.id === 'el-household');
  assert.ok(householdLink);
  assert.equal(householdLink.targetType, 'household');
  assert.equal(householdLink.targetId, 'h1');
  assert.equal(householdLink.nature, 'support');
  assert.equal(householdLink.energyFlow, 'inbound');

  const legacyLink = parsed.ecomapLinks.find(l => l.id === 'el-legacy');
  assert.ok(legacyLink);
  assert.equal(legacyLink.targetType, 'family');
  assert.equal(legacyLink.targetId, null);
  assert.equal(legacyLink.nature, 'tenuous');
  assert.equal(legacyLink.energyFlow, 'bidirectional');
});

runTest('removeSelectedItemFromData reasigna vinculos de ecomapa a la familia cuando se elimina su persona u hogar', () => {
  const initialState = {
    nodes: [
      { id: 'n1', type: 'male', name: 'A', x: 100, y: 100 }
    ],
    links: [],
    households: [
      { id: 'h1', members: ['n1'] }
    ],
    externalSystems: [
      { id: 'es1', x: 300, y: 100, category: 'work', label: 'Trabajo' }
    ],
    ecomapLinks: [
      {
        id: 'el1',
        externalSystemId: 'es1',
        targetType: 'person',
        targetId: 'n1',
        nature: 'support',
        direction: 'none'
      }
    ]
  };

  const afterDeleteNode = domain.removeSelectedItemFromData({
    ...initialState,
    selectedItem: { type: 'node', id: 'n1' }
  });

  assert.equal(afterDeleteNode.nodes.length, 0);
  assert.equal(afterDeleteNode.ecomapLinks.length, 1);
  assert.equal(afterDeleteNode.ecomapLinks[0].targetType, 'family');
  assert.equal(afterDeleteNode.ecomapLinks[0].targetId, null);
});

if (process.exitCode) {
  process.exit(process.exitCode);
}
