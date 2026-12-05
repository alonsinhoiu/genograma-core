(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
    return;
  }

  root.GenogramDomain = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const HOUSEHOLD_COLORS = [
    { border: '#14b8a6', bg: 'rgba(20, 184, 166, 0.05)' },
    { border: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.05)' },
    { border: '#f43f5e', bg: 'rgba(244, 63, 94, 0.05)' },
    { border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.05)' },
    { border: '#3b82f6', bg: 'rgba(59, 130, 246, 0.05)' }
  ];

  const DEFAULT_PAN = { x: 0, y: 0 };
  const DEFAULT_ZOOM = 1;
  const DEFAULT_HOUSEHOLD_LAYOUT = {
    offsetX: 0,
    offsetY: 0,
    paddingX: 42,
    paddingY: 46,
    cornerRadius: 28
  };
  const MAX_HISTORY_ENTRIES = 20;
  const VALID_DIAGRAM_MODES = ['genogram', 'ecomap'];
  const NODE_SHAPE_HALF_SIZE = 20;
  const NODE_NAME_OFFSET_Y = 45;
  const NODE_META_OFFSET_Y = 60;
  const PARTNER_UNION_DROP_Y_OFFSET = 28;
  const CHILD_LINK_DROP_Y_OFFSET = 72;
  const CHILD_LINK_APPROACH_GAP = 24;
  const PET_NODE_TYPES = ['dog', 'cat'];
  const GESTATIONAL_NODE_TYPES = ['pregnancy', 'miscarriage', 'inducedAbortion', 'stillbirth'];
  const LEGACY_NODE_TYPE_ALIASES = {
    abortion: 'inducedAbortion'
  };
  const VALID_NODE_TYPES = ['male', 'female', 'person', 'unknown', ...PET_NODE_TYPES, ...GESTATIONAL_NODE_TYPES, ...Object.keys(LEGACY_NODE_TYPE_ALIASES)];
  const VALID_LINK_TYPES = ['partner', 'child', 'emotional', 'twin'];
  const VALID_IDENTITY_MARKERS = ['', 'lgbt'];
  const VALID_GENDER_IDENTITIES = ['', 'woman', 'man', 'nonbinary', 'agender', 'genderfluid', 'bigender', 'questioning', 'custom', 'not_disclosed', 'unknown'];
  const VALID_GENDER_MODALITIES = ['', 'cis', 'trans', 'another', 'questioning', 'not_disclosed', 'unknown'];
  const VALID_SEXUAL_ORIENTATIONS = ['', 'heterosexual', 'lesbian', 'gay', 'bisexual', 'pansexual', 'asexual', 'queer', 'questioning', 'lgbtq_unspecified', 'custom', 'not_disclosed', 'unknown'];
  const VALID_ROMANTIC_ORIENTATIONS = ['', 'heteroromantic', 'homoromantic', 'biromantic', 'panromantic', 'aromantic', 'queer', 'questioning', 'custom', 'not_disclosed', 'unknown'];
  const VALID_INTERSEX_STATUSES = ['', 'intersex', 'not_intersex', 'not_disclosed', 'unknown'];
  const VALID_IDENTITY_INFORMATION_SOURCES = ['', 'self_reported', 'reported_by_other', 'unknown'];
  const VALID_CLINICAL_MARKERS = ['', 'substance_abuse', 'suspected_abuse', 'substance_treatment', 'serious_mental_health', 'substance_and_health'];
  const VALID_ECOMAP_STRENGTHS = ['strong', 'intense', 'moderate', 'conflict'];
  const VALID_ECOMAP_DIRECTIONS = ['none', 'to_family', 'to_system', 'bidirectional'];
  const VALID_ECOMAP_TARGET_TYPES = ['family', 'person', 'household'];
  const VALID_ECOMAP_NATURES = ['support', 'stressful', 'tenuous', 'broken', 'mixed'];
  const VALID_ECOMAP_ENERGY_FLOWS = ['inbound', 'outbound', 'bidirectional', 'none'];
  const DEFAULT_RELATION_TYPES = {
    partner: 'married',
    child: 'biological',
    emotional: 'close',
    twin: 'fraternal'
  };
  const DEFAULT_EXTERNAL_SYSTEM_COLOR = {
    fill: '#f8fafc',
    stroke: '#475569'
  };
  const IDENTITY_VALUE_META = {
    genderIdentities: {
      woman: { code: 'Mujer', label: 'Identidad de género: mujer' },
      man: { code: 'Hombre', label: 'Identidad de género: hombre' },
      nonbinary: { code: 'NB', label: 'Identidad de género: no binarie' },
      agender: { code: 'AG', label: 'Identidad de género: agénero' },
      genderfluid: { code: 'GF', label: 'Identidad de género: género fluido' },
      bigender: { code: 'BG', label: 'Identidad de género: bigénero' },
      questioning: { code: 'G?', label: 'Identidad de género en cuestionamiento' },
      not_disclosed: { code: 'G·NR', label: 'Identidad de género no revelada' },
      unknown: { code: 'G?', label: 'Identidad de género desconocida' }
    },
    genderModality: {
      cis: { code: 'Cis', label: 'Modalidad de género: cis' },
      trans: { code: 'Trans', label: 'Modalidad de género: trans' },
      another: { code: 'Mod. género', label: 'Otra modalidad de género' },
      questioning: { code: 'Mod.?', label: 'Modalidad de género en cuestionamiento' },
      not_disclosed: { code: 'Mod.·NR', label: 'Modalidad de género no revelada' },
      unknown: { code: 'Mod.?', label: 'Modalidad de género desconocida' }
    },
    sexualOrientations: {
      heterosexual: { code: 'H', label: 'Orientación sexual: heterosexual' },
      lesbian: { code: 'L', label: 'Orientación sexual: lesbiana' },
      gay: { code: 'G', label: 'Orientación sexual: gay' },
      bisexual: { code: 'Bi', label: 'Orientación sexual: bisexual' },
      pansexual: { code: 'Pan', label: 'Orientación sexual: pansexual' },
      asexual: { code: 'Ace', label: 'Orientación sexual: asexual' },
      queer: { code: 'Q', label: 'Orientación sexual: queer' },
      questioning: { code: 'OS?', label: 'Orientación sexual en cuestionamiento' },
      lgbtq_unspecified: { code: 'LGBTQ+', label: 'LGBTQ+ sin especificar' },
      not_disclosed: { code: 'OS·NR', label: 'Orientación sexual no revelada' },
      unknown: { code: 'OS?', label: 'Orientación sexual desconocida' }
    },
    romanticOrientations: {
      heteroromantic: { code: 'HetR', label: 'Orientación romántica: heterorromántica' },
      homoromantic: { code: 'HomR', label: 'Orientación romántica: homorromántica' },
      biromantic: { code: 'BiR', label: 'Orientación romántica: birromántica' },
      panromantic: { code: 'PanR', label: 'Orientación romántica: panromántica' },
      aromantic: { code: 'Aro', label: 'Orientación romántica: arromántica' },
      queer: { code: 'QR', label: 'Orientación romántica: queer' },
      questioning: { code: 'OR?', label: 'Orientación romántica en cuestionamiento' },
      not_disclosed: { code: 'OR·NR', label: 'Orientación romántica no revelada' },
      unknown: { code: 'OR?', label: 'Orientación romántica desconocida' }
    },
    intersexStatus: {
      intersex: { code: 'Intersex', label: 'Variación de características sexuales/intersexual' },
      not_intersex: { code: 'No intersex', label: 'Sin variación intersexual registrada' },
      not_disclosed: { code: 'I·NR', label: 'Variación intersexual no revelada' },
      unknown: { code: 'I?', label: 'Variación intersexual desconocida' }
    }
  };
  const LEGACY_RELATION_TYPE_ALIASES = {
    emotional: {
      violence: 'aggressive',
      ambivalent: 'conflict',
      fused_conflict: 'fused_conflict',
      fused_violence: 'fused_aggressive',
      physical_abuse: 'abuse',
      sexual_abuse: 'abuse',
      focused_on: 'focused'
    }
  };
  const LINK_RELATION_TYPES = {
    partner: ['married', 'cohabiting', 'separated', 'separated_cohabiting', 'divorced', 'reunified_after_divorce'],
    child: ['biological', 'adopted', 'foster', 'step'],
    emotional: ['close', 'distant', 'fused', 'cutoff', 'aggressive', 'distant_aggressive', 'close_conflict', 'conflict', 'fused_aggressive', 'fused_conflict', 'focused', 'conflict_direct', 'abuse'],
    twin: ['fraternal', 'identical']
  };

  const deepClone = (value) => JSON.parse(JSON.stringify(value));
  const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);
  const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const clampNumber = (value, min, max, fallback) => (
    isFiniteNumber(value) ? Math.min(Math.max(value, min), max) : fallback
  );
  const normalizeDiagramMode = (value) => (VALID_DIAGRAM_MODES.includes(value) ? value : 'genogram');
  const normalizeNodeType = (type) => LEGACY_NODE_TYPE_ALIASES[type] || type;
  const normalizeRelationType = (linkType, relationType) => {
    if (typeof relationType !== 'string') return relationType;

    const aliases = LEGACY_RELATION_TYPE_ALIASES[linkType];
    return aliases?.[relationType] || relationType;
  };
  const isValidNodeType = (type) => VALID_NODE_TYPES.includes(type);
  const isValidLinkType = (type) => VALID_LINK_TYPES.includes(type);
  const isValidEcomapStrength = (value) => VALID_ECOMAP_STRENGTHS.includes(value);
  const isValidEcomapDirection = (value) => VALID_ECOMAP_DIRECTIONS.includes(value);
  const isValidEcomapTargetType = (value) => VALID_ECOMAP_TARGET_TYPES.includes(value);
  const isValidEcomapNature = (value) => VALID_ECOMAP_NATURES.includes(value);
  const isValidEcomapEnergyFlow = (value) => VALID_ECOMAP_ENERGY_FLOWS.includes(value);

  const mapStrengthToNature = (strength) => {
    if (strength === 'conflict') return 'stressful';
    if (strength === 'moderate') return 'tenuous';
    return 'support';
  };

  const mapNatureToStrength = (nature) => {
    if (nature === 'stressful' || nature === 'broken') return 'conflict';
    if (nature === 'tenuous') return 'moderate';
    return 'strong';
  };
  const isValidRelationType = (linkType, relationType) => {
    const allowed = LINK_RELATION_TYPES[linkType] || [];
    return allowed.includes(relationType);
  };
  const normalizeIdentityMarker = (value) => (
    VALID_IDENTITY_MARKERS.includes(value) ? value : ''
  );
  const normalizeEnumValue = (value, allowedValues) => (
    typeof value === 'string' && allowedValues.includes(value) ? value : ''
  );
  const normalizeEnumArray = (value, allowedValues) => {
    if (!Array.isArray(value)) return [];

    return [...new Set(value
      .filter(item => typeof item === 'string' && item && allowedValues.includes(item))
    )];
  };
  const normalizeIdentityCustomText = (value) => (
    typeof value === 'string' ? value.trim().slice(0, 80) : ''
  );
  const createDefaultIdentityProfile = (display = {}) => ({
    genderIdentities: [],
    genderModality: '',
    sexualOrientations: [],
    romanticOrientations: [],
    intersexStatus: '',
    customGender: '',
    customSexualOrientation: '',
    customRomanticOrientation: '',
    informationSource: '',
    display: {
      showOnCanvas: Boolean(display.showOnCanvas),
      includeInExport: Boolean(display.includeInExport)
    }
  });
  const normalizeIdentityProfile = (value, legacyIdentityMarker = '') => {
    const hasStructuredProfile = isPlainObject(value);
    const profile = hasStructuredProfile ? value : {};
    const normalized = {
      genderIdentities: normalizeEnumArray(profile.genderIdentities, VALID_GENDER_IDENTITIES),
      genderModality: normalizeEnumValue(profile.genderModality, VALID_GENDER_MODALITIES),
      sexualOrientations: normalizeEnumArray(profile.sexualOrientations, VALID_SEXUAL_ORIENTATIONS),
      romanticOrientations: normalizeEnumArray(profile.romanticOrientations, VALID_ROMANTIC_ORIENTATIONS),
      intersexStatus: normalizeEnumValue(profile.intersexStatus, VALID_INTERSEX_STATUSES),
      customGender: normalizeIdentityCustomText(profile.customGender),
      customSexualOrientation: normalizeIdentityCustomText(profile.customSexualOrientation),
      customRomanticOrientation: normalizeIdentityCustomText(profile.customRomanticOrientation),
      informationSource: normalizeEnumValue(profile.informationSource, VALID_IDENTITY_INFORMATION_SOURCES),
      display: {
        showOnCanvas: Boolean(profile.display?.showOnCanvas),
        includeInExport: Boolean(profile.display?.includeInExport)
      }
    };

    if (!hasStructuredProfile && legacyIdentityMarker === 'lgbt') {
      normalized.sexualOrientations = ['lgbtq_unspecified'];
      normalized.display = { showOnCanvas: true, includeInExport: true };
    }

    return normalized;
  };
  const hasIdentityProfileData = (profileValue) => {
    const profile = normalizeIdentityProfile(profileValue);
    return Boolean(
      profile.genderIdentities.length
      || profile.genderModality
      || profile.sexualOrientations.length
      || profile.romanticOrientations.length
      || profile.intersexStatus
      || profile.customGender
      || profile.customSexualOrientation
      || profile.customRomanticOrientation
    );
  };
  const getIdentityProfileEntries = (nodeOrProfile) => {
    const node = isPlainObject(nodeOrProfile) && ('identityProfile' in nodeOrProfile || 'identityMarker' in nodeOrProfile)
      ? nodeOrProfile
      : null;
    const profile = normalizeIdentityProfile(node ? node.identityProfile : nodeOrProfile, node?.identityMarker);
    const entries = [];
    const addMappedEntries = (field, values) => {
      const normalizedValues = Array.isArray(values) ? values : [values];
      normalizedValues.forEach(value => {
        const meta = IDENTITY_VALUE_META[field]?.[value];
        if (meta) entries.push({ field, value, ...meta });
      });
    };

    addMappedEntries('genderIdentities', profile.genderIdentities);
    addMappedEntries('genderModality', profile.genderModality);
    addMappedEntries('sexualOrientations', profile.sexualOrientations);
    addMappedEntries('romanticOrientations', profile.romanticOrientations);
    addMappedEntries('intersexStatus', profile.intersexStatus);

    if (profile.customGender) entries.push({ field: 'customGender', value: profile.customGender, code: profile.customGender, label: `Identidad de género: ${profile.customGender}` });
    if (profile.customSexualOrientation) entries.push({ field: 'customSexualOrientation', value: profile.customSexualOrientation, code: profile.customSexualOrientation, label: `Orientación sexual: ${profile.customSexualOrientation}` });
    if (profile.customRomanticOrientation) entries.push({ field: 'customRomanticOrientation', value: profile.customRomanticOrientation, code: profile.customRomanticOrientation, label: `Orientación romántica: ${profile.customRomanticOrientation}` });

    return entries;
  };
  const getIdentityProfileShortLabel = (nodeOrProfile, maxItems = 3) => {
    const node = isPlainObject(nodeOrProfile) && ('identityProfile' in nodeOrProfile || 'identityMarker' in nodeOrProfile)
      ? nodeOrProfile
      : null;
    const entries = getIdentityProfileEntries(nodeOrProfile)
      .filter(entry => !(node?.identityMarker === 'lgbt' && entry.value === 'lgbtq_unspecified'));
    const codes = [...new Set(entries.map(entry => entry.code).filter(Boolean))];

    if (codes.length <= maxItems) return codes.join(' · ');
    return `${codes.slice(0, maxItems).join(' · ')} · +${codes.length - maxItems}`;
  };
  const getIdentityLegendItems = (nodes, visibilityField = 'showOnCanvas') => {
    const entriesByKey = new Map();

    (Array.isArray(nodes) ? nodes : []).forEach(node => {
      const profile = normalizeIdentityProfile(node?.identityProfile, node?.identityMarker);
      if (!profile.display?.[visibilityField]) return;

      if (node?.identityMarker === 'lgbt') {
        entriesByKey.set('legacy-lgbt', { code: '▽', label: 'LGBTQ+ sin especificar (marcador heredado)' });
      }

      getIdentityProfileEntries(node)
        .filter(entry => !(node?.identityMarker === 'lgbt' && entry.value === 'lgbtq_unspecified'))
        .forEach(entry => entriesByKey.set(`${entry.code}|${entry.label}`, { code: entry.code, label: entry.label }));
    });

    return [...entriesByKey.values()];
  };
  const normalizeClinicalMarker = (value) => (
    VALID_CLINICAL_MARKERS.includes(value) ? value : ''
  );
  const getDefaultNodeName = (type) => (
    type === 'male' ? 'Hombre'
    : type === 'female' ? 'Mujer'
    : type === 'person' ? 'Persona'
    : type === 'pregnancy' ? 'Embarazo'
    : type === 'dog' ? 'Perro'
    : type === 'cat' ? 'Gato'
    : type === 'miscarriage' ? 'A. Espontáneo'
    : type === 'inducedAbortion' ? 'A. Provocado'
    : type === 'stillbirth' ? 'Mortinato/a'
    : 'Desconocido'
  );
  const getDefaultRelationType = (type) => DEFAULT_RELATION_TYPES[type] || '';
  const getDefaultExternalSystemLabel = (category) => (
    category === 'work' ? 'Trabajo'
    : category === 'school' ? 'Escuela'
    : category === 'friends' ? 'Amigos'
    : category === 'health' ? 'Salud'
    : category === 'church' ? 'Iglesia'
    : category === 'neighborhood' ? 'Barrio'
    : category === 'extended_family' ? 'Familia extensa'
    : 'Sistema externo'
  );
  const normalizeChildLayoutAdjustments = (value) => {
    if (!isPlainObject(value)) return null;

    const siblingYOffset = isFiniteNumber(value.siblingYOffset) ? value.siblingYOffset : 0;
    return siblingYOffset === 0 ? null : { siblingYOffset };
  };
  const normalizeEmotionalLayoutAdjustments = (value) => {
    if (!isPlainObject(value)) return null;

    const curveOffset = isFiniteNumber(value.curveOffset) ? value.curveOffset : 0;
    const curveBias = isFiniteNumber(value.curveBias) ? value.curveBias : 0;

    if (curveOffset === 0 && curveBias === 0) {
      return null;
    }

    return {
      curveOffset,
      curveBias
    };
  };
  const normalizeLinkLayoutAdjustments = (linkType, value) => (
    linkType === 'child' ? normalizeChildLayoutAdjustments(value)
    : linkType === 'emotional' ? normalizeEmotionalLayoutAdjustments(value)
    : null
  );

  const normalizeViewport = (panValue, zoomValue) => ({
    pan: isPlainObject(panValue) && isFiniteNumber(panValue.x) && isFiniteNumber(panValue.y)
      ? { x: panValue.x, y: panValue.y }
      : DEFAULT_PAN,
    zoom: isFiniteNumber(zoomValue) && zoomValue > 0 ? zoomValue : DEFAULT_ZOOM
  });

  const normalizeNode = (node, index) => {
    const normalizedType = normalizeNodeType(node?.type);

    if (!isPlainObject(node) || !isValidNodeType(normalizedType) || !isFiniteNumber(node.x) || !isFiniteNumber(node.y)) {
      return null;
    }

    return {
      id: typeof node.id === 'string' && node.id.trim() ? node.id : `node-${index}-${createId()}`,
      type: normalizedType,
      x: node.x,
      y: node.y,
      name: typeof node.name === 'string' && node.name.trim() ? node.name : getDefaultNodeName(normalizedType),
      age: typeof node.age === 'string' ? node.age : '',
      deathDate: typeof node.deathDate === 'string' ? node.deathDate : '',
      clinicalNote: typeof node.clinicalNote === 'string' ? node.clinicalNote : '',
      identityMarker: normalizeIdentityMarker(node.identityMarker),
      identityProfile: normalizeIdentityProfile(node.identityProfile, normalizeIdentityMarker(node.identityMarker)),
      clinicalMarker: normalizeClinicalMarker(node.clinicalMarker),
      caregiverId: typeof node.caregiverId === 'string' ? node.caregiverId : '',
      isDeceased: normalizedType === 'stillbirth' ? true : Boolean(node.isDeceased),
      isIndexPatient: Boolean(node.isIndexPatient)
    };
  };

  const normalizeExternalSystem = (system, index) => {
    if (!isPlainObject(system) || !isFiniteNumber(system.x) || !isFiniteNumber(system.y)) {
      return null;
    }

    const category = typeof system.category === 'string' && system.category.trim()
      ? system.category.trim()
      : 'custom';
    const color = isPlainObject(system.color) && typeof system.color.fill === 'string' && typeof system.color.stroke === 'string'
      ? system.color
      : DEFAULT_EXTERNAL_SYSTEM_COLOR;

    return {
      id: typeof system.id === 'string' && system.id.trim() ? system.id : `external-system-${index}-${createId()}`,
      x: system.x,
      y: system.y,
      category,
      label: typeof system.label === 'string' && system.label.trim() ? system.label : getDefaultExternalSystemLabel(category),
      shape: system.shape === 'circle' ? 'circle' : 'roundedRect',
      note: typeof system.note === 'string' ? system.note : '',
      color
    };
  };

  const normalizeLink = (link, index, nodeIds) => {
    if (!isPlainObject(link) || !isValidLinkType(link.type)) return null;
    if (typeof link.source !== 'string' || typeof link.target !== 'string') return null;
    if (link.source === link.target || !nodeIds.has(link.source) || !nodeIds.has(link.target)) return null;

    const normalizedRelationType = normalizeRelationType(link.type, link.relationType);
    const relationType = isValidRelationType(link.type, normalizedRelationType)
      ? normalizedRelationType
      : getDefaultRelationType(link.type);

    return {
      id: typeof link.id === 'string' && link.id.trim() ? link.id : `link-${index}-${createId()}`,
      source: link.source,
      target: link.target,
      type: link.type,
      relationType,
      eventYear: typeof link.eventYear === 'string' ? link.eventYear : '',
      layoutAdjustments: normalizeLinkLayoutAdjustments(link.type, link.layoutAdjustments)
    };
  };

  const normalizeEcomapLink = (link, index, externalSystemIds, nodeIds = null, householdIds = null) => {
    if (!isPlainObject(link)) return null;
    if (typeof link.externalSystemId !== 'string' || !externalSystemIds.has(link.externalSystemId)) return null;

    let targetType = 'family';
    let targetId = null;

    if (link.targetType === 'person') {
      if (!nodeIds || nodeIds.has(link.targetId)) {
        targetType = 'person';
        targetId = typeof link.targetId === 'string' && link.targetId.trim() ? link.targetId.trim() : null;
      }
    } else if (link.targetType === 'household') {
      if (!householdIds || householdIds.has(link.targetId)) {
        targetType = 'household';
        targetId = typeof link.targetId === 'string' && link.targetId.trim() ? link.targetId.trim() : null;
      }
    }

    const nature = isValidEcomapNature(link.nature)
      ? link.nature
      : isValidEcomapStrength(link.strength)
      ? mapStrengthToNature(link.strength)
      : 'support';

    const strength = isValidEcomapStrength(link.strength)
      ? link.strength
      : mapNatureToStrength(nature);

    const direction = isValidEcomapDirection(link.direction) ? link.direction : 'none';

    const energyFlow = isValidEcomapEnergyFlow(link.energyFlow)
      ? link.energyFlow
      : direction === 'to_family'
      ? 'inbound'
      : direction === 'to_system'
      ? 'outbound'
      : direction === 'bidirectional'
      ? 'bidirectional'
      : 'none';

    return {
      id: typeof link.id === 'string' && link.id.trim() ? link.id : `ecomap-link-${index}-${createId()}`,
      externalSystemId: link.externalSystemId,
      targetType,
      targetId,
      nature,
      strength,
      direction,
      energyFlow,
      note: typeof link.note === 'string' ? link.note : ''
    };
  };

  const normalizeHousehold = (household, index, nodeIds) => {
    if (!isPlainObject(household) || !Array.isArray(household.members)) return null;

    const members = [...new Set(household.members.filter(id => typeof id === 'string' && nodeIds.has(id)))];
    if (members.length === 0) return null;

    const fallbackColor = HOUSEHOLD_COLORS[index % HOUSEHOLD_COLORS.length];
    const color = isPlainObject(household.color) && typeof household.color.border === 'string' && typeof household.color.bg === 'string'
      ? household.color
      : fallbackColor;

    return {
      id: typeof household.id === 'string' && household.id.trim() ? household.id : `household-${index}-${createId()}`,
      members,
      color,
      layout: normalizeHouseholdLayout(household.layout)
    };
  };

  const parseGenogramData = (rawData) => {
    if (!isPlainObject(rawData)) {
      throw new Error('Formato inválido.');
    }

    const normalizedNodes = Array.isArray(rawData.nodes)
      ? rawData.nodes.map(normalizeNode).filter(Boolean)
      : [];
    const nodeIds = new Set(normalizedNodes.map(node => node.id));
    const nodesWithValidCaregivers = normalizedNodes.map((node) => ({
      ...node,
      caregiverId: PET_NODE_TYPES.includes(node.type) && node.caregiverId !== node.id && nodeIds.has(node.caregiverId)
        ? node.caregiverId
        : ''
    }));

    const normalizedLinks = Array.isArray(rawData.links)
      ? rawData.links.map((link, index) => normalizeLink(link, index, nodeIds)).filter(Boolean)
      : [];

    const normalizedHouseholds = Array.isArray(rawData.households)
      ? rawData.households.map((household, index) => normalizeHousehold(household, index, nodeIds)).filter(Boolean)
      : [];
    const householdIds = new Set(normalizedHouseholds.map(household => household.id));
    const normalizedExternalSystems = Array.isArray(rawData.externalSystems)
      ? rawData.externalSystems.map((system, index) => normalizeExternalSystem(system, index)).filter(Boolean)
      : [];
    const externalSystemIds = new Set(normalizedExternalSystems.map(system => system.id));
    const normalizedEcomapLinks = Array.isArray(rawData.ecomapLinks)
      ? rawData.ecomapLinks.map((link, index) => normalizeEcomapLink(link, index, externalSystemIds, nodeIds, householdIds)).filter(Boolean)
      : [];

    const viewport = normalizeViewport(rawData.pan, rawData.zoom);

    return {
      diagramMode: normalizeDiagramMode(rawData.diagramMode),
      nodes: nodesWithValidCaregivers,
      links: normalizedLinks,
      households: normalizedHouseholds,
      externalSystems: normalizedExternalSystems,
      ecomapLinks: normalizedEcomapLinks,
      pan: viewport.pan,
      zoom: viewport.zoom
    };
  };

  const getConvexHull = (points) => {
    const uniquePts = [];
    const map = new Set();

    points.forEach(point => {
      const key = `${Math.round(point.x)},${Math.round(point.y)}`;
      if (!map.has(key)) {
        map.add(key);
        uniquePts.push(point);
      }
    });

    if (uniquePts.length <= 2) return uniquePts;

    const sorted = [...uniquePts].sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y));
    const cross = (origin, a, b) => (a.x - origin.x) * (b.y - origin.y) - (a.y - origin.y) * (b.x - origin.x);

    const lower = [];
    for (let index = 0; index < sorted.length; index += 1) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], sorted[index]) <= 0) {
        lower.pop();
      }
      lower.push(sorted[index]);
    }

    const upper = [];
    for (let index = sorted.length - 1; index >= 0; index -= 1) {
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], sorted[index]) <= 0) {
        upper.pop();
      }
      upper.push(sorted[index]);
    }

    upper.pop();
    lower.pop();
    return lower.concat(upper);
  };

  const normalizeHouseholdLayout = (layout) => {
    const source = isPlainObject(layout) ? layout : {};

    return {
      offsetX: clampNumber(source.offsetX, -800, 800, DEFAULT_HOUSEHOLD_LAYOUT.offsetX),
      offsetY: clampNumber(source.offsetY, -800, 800, DEFAULT_HOUSEHOLD_LAYOUT.offsetY),
      paddingX: clampNumber(source.paddingX, 20, 160, DEFAULT_HOUSEHOLD_LAYOUT.paddingX),
      paddingY: clampNumber(source.paddingY, 20, 160, DEFAULT_HOUSEHOLD_LAYOUT.paddingY),
      cornerRadius: clampNumber(source.cornerRadius, 0, 80, DEFAULT_HOUSEHOLD_LAYOUT.cornerRadius)
    };
  };

  const getRoundedHullPathD = (hull, cornerRadius) => {
    if (!Array.isArray(hull) || hull.length === 0) return null;
    if (hull.length < 3 || cornerRadius <= 0) {
      return hull.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ') + ' Z';
    }

    const corners = hull.map((point, index) => {
      const previous = hull[(index - 1 + hull.length) % hull.length];
      const next = hull[(index + 1) % hull.length];
      const previousLength = Math.hypot(previous.x - point.x, previous.y - point.y) || 1;
      const nextLength = Math.hypot(next.x - point.x, next.y - point.y) || 1;
      const radius = Math.min(cornerRadius, previousLength * 0.42, nextLength * 0.42);

      return {
        point,
        entry: {
          x: point.x + ((previous.x - point.x) / previousLength) * radius,
          y: point.y + ((previous.y - point.y) / previousLength) * radius
        },
        exit: {
          x: point.x + ((next.x - point.x) / nextLength) * radius,
          y: point.y + ((next.y - point.y) / nextLength) * radius
        }
      };
    });

    let pathD = `M ${corners[0].entry.x} ${corners[0].entry.y}`;
    corners.forEach((corner, index) => {
      if (index > 0) {
        pathD += ` L ${corner.entry.x} ${corner.entry.y}`;
      }
      pathD += ` Q ${corner.point.x} ${corner.point.y} ${corner.exit.x} ${corner.exit.y}`;
    });
    pathD += ` L ${corners[0].entry.x} ${corners[0].entry.y} Z`;
    return pathD;
  };

  const getHouseholdPathD = (membersIds, nodesList, layout = null) => {
    if (!Array.isArray(membersIds) || membersIds.length === 0) return null;

    const points = [];
    const normalizedLayout = normalizeHouseholdLayout(layout);

    membersIds.forEach(id => {
      const node = nodesList.find(candidate => candidate.id === id);
      if (node) {
        const centerX = node.x + normalizedLayout.offsetX;
        const centerY = node.y + normalizedLayout.offsetY;
        points.push({ x: centerX - normalizedLayout.paddingX, y: centerY - normalizedLayout.paddingY });
        points.push({ x: centerX + normalizedLayout.paddingX, y: centerY - normalizedLayout.paddingY });
        points.push({ x: centerX + normalizedLayout.paddingX, y: centerY + normalizedLayout.paddingY });
        points.push({ x: centerX - normalizedLayout.paddingX, y: centerY + normalizedLayout.paddingY });
      }
    });

    if (points.length === 0) return null;

    const hull = getConvexHull(points);
    if (!hull || hull.length === 0) return null;

    return getRoundedHullPathD(hull, normalizedLayout.cornerRadius);
  };

  const getPartnerUnionLayout = ({ source, target }) => {
    if (
      !source || !target ||
      !isFiniteNumber(source.x) || !isFiniteNumber(source.y) ||
      !isFiniteNumber(target.x) || !isFiniteNumber(target.y)
    ) {
      return null;
    }

    const sourceBottomY = source.y + NODE_SHAPE_HALF_SIZE;
    const targetBottomY = target.y + NODE_SHAPE_HALF_SIZE;
    const centerX = (source.x + target.x) / 2;
    const centerY = Math.max(source.y, target.y) + PARTNER_UNION_DROP_Y_OFFSET;

    return {
      pathD: `M ${source.x} ${sourceBottomY} V ${centerY} H ${target.x} V ${targetBottomY}`,
      centerX,
      centerY,
      sourceBottomY,
      targetBottomY
    };
  };
  const getParentChildConnectorPath = ({ parentNode, relationshipAnchorX, relationshipAnchorY }) => {
    if (
      !parentNode ||
      !isFiniteNumber(parentNode.x) ||
      !isFiniteNumber(parentNode.y) ||
      !isFiniteNumber(relationshipAnchorX) ||
      !isFiniteNumber(relationshipAnchorY)
    ) {
      return '';
    }

    return `M ${parentNode.x} ${parentNode.y + NODE_SHAPE_HALF_SIZE} V ${relationshipAnchorY} H ${relationshipAnchorX}`;
  };

  const createHistoryEntry = (nodes, links, households, externalSystems = [], ecomapLinks = []) => ({
    nodes: deepClone(nodes),
    links: deepClone(links),
    households: deepClone(households),
    externalSystems: deepClone(externalSystems),
    ecomapLinks: deepClone(ecomapLinks)
  });

  const pushHistoryEntry = (history, entry) => [
    ...history.slice(-(MAX_HISTORY_ENTRIES - 1)),
    entry
  ];

  const createNodeRecord = (type, x, y) => {
    const normalizedType = normalizeNodeType(type);

    return {
      id: createId(),
      type: normalizedType,
      x,
      y,
      name: getDefaultNodeName(normalizedType),
      age: '',
      deathDate: '',
      clinicalNote: '',
      identityMarker: '',
      identityProfile: createDefaultIdentityProfile(),
      clinicalMarker: '',
      caregiverId: '',
      isDeceased: normalizedType === 'stillbirth',
      isIndexPatient: false
    };
  };

  const createHouseholdRecord = (members, householdCount) => ({
    id: createId(),
    members,
    color: HOUSEHOLD_COLORS[householdCount % HOUSEHOLD_COLORS.length],
    layout: { ...DEFAULT_HOUSEHOLD_LAYOUT }
  });

  const createExternalSystemRecord = (category, x, y, options = {}) => ({
    id: createId(),
    x,
    y,
    category,
    label: typeof options.label === 'string' && options.label.trim()
      ? options.label.trim()
      : getDefaultExternalSystemLabel(category),
    shape: options.shape === 'circle' ? 'circle' : 'roundedRect',
    note: typeof options.note === 'string' ? options.note : '',
    color: isPlainObject(options.color) && typeof options.color.fill === 'string' && typeof options.color.stroke === 'string'
      ? options.color
      : DEFAULT_EXTERNAL_SYSTEM_COLOR
  });

  const createEcomapLinkRecord = (externalSystemId, options = {}) => {
    const targetType = isValidEcomapTargetType(options.targetType) ? options.targetType : 'family';
    const targetId = typeof options.targetId === 'string' && options.targetId.trim() ? options.targetId.trim() : null;
    const nature = isValidEcomapNature(options.nature)
      ? options.nature
      : (isValidEcomapStrength(options.strength) ? mapStrengthToNature(options.strength) : 'support');
    const strength = isValidEcomapStrength(options.strength)
      ? options.strength
      : mapNatureToStrength(nature);
    const direction = isValidEcomapDirection(options.direction) ? options.direction : 'none';
    const energyFlow = isValidEcomapEnergyFlow(options.energyFlow)
      ? options.energyFlow
      : direction === 'to_family'
      ? 'inbound'
      : direction === 'to_system'
      ? 'outbound'
      : direction === 'bidirectional'
      ? 'bidirectional'
      : 'none';

    return {
      id: createId(),
      externalSystemId,
      targetType,
      targetId,
      nature,
      strength,
      direction,
      energyFlow,
      note: typeof options.note === 'string' ? options.note : ''
    };
  };

  const removeNodeRelatedData = (nodes, links, households, nodeId) => ({
    nodes: nodes
      .filter(node => node.id !== nodeId)
      .map(node => node.caregiverId === nodeId ? { ...node, caregiverId: '' } : node),
    links: links.filter(link => link.source !== nodeId && link.target !== nodeId),
    households: households
      .map(household => ({ ...household, members: household.members.filter(id => id !== nodeId) }))
      .filter(household => household.members.length > 0)
  });

  const removeSelectedItemFromData = ({
    nodes,
    links,
    households,
    externalSystems = [],
    ecomapLinks = [],
    selectedItem
  }) => {
    if (!selectedItem || !selectedItem.type) {
      return { nodes, links, households, externalSystems, ecomapLinks };
    }

    if (selectedItem.type === 'node') {
      const nextState = removeNodeRelatedData(nodes, links, households, selectedItem.id);
      const cleanedEcomapLinks = ecomapLinks.map(link => (
        link.targetType === 'person' && link.targetId === selectedItem.id
          ? { ...link, targetType: 'family', targetId: null }
          : link
      ));
      return {
        ...nextState,
        externalSystems,
        ecomapLinks: cleanedEcomapLinks
      };
    }

    if (selectedItem.type === 'link') {
      return {
        nodes,
        links: links.filter(link => link.id !== selectedItem.id),
        households,
        externalSystems,
        ecomapLinks
      };
    }

    if (selectedItem.type === 'household') {
      const cleanedEcomapLinks = ecomapLinks.map(link => (
        link.targetType === 'household' && link.targetId === selectedItem.id
          ? { ...link, targetType: 'family', targetId: null }
          : link
      ));
      return {
        nodes,
        links,
        households: households.filter(household => household.id !== selectedItem.id),
        externalSystems,
        ecomapLinks: cleanedEcomapLinks
      };
    }

    if (selectedItem.type === 'externalSystem') {
      return {
        nodes,
        links,
        households,
        externalSystems: externalSystems.filter(system => system.id !== selectedItem.id),
        ecomapLinks: ecomapLinks.filter(link => link.externalSystemId !== selectedItem.id)
      };
    }

    if (selectedItem.type === 'ecomapLink') {
      return {
        nodes,
        links,
        households,
        externalSystems,
        ecomapLinks: ecomapLinks.filter(link => link.id !== selectedItem.id)
      };
    }

    return { nodes, links, households, externalSystems, ecomapLinks };
  };

  const hasExistingSymmetricLink = (links, sourceId, targetId, linkType) => (
    links.some(link => (
      link.type === linkType && (
        (link.source === sourceId && link.target === targetId) ||
        (link.source === targetId && link.target === sourceId)
      )
    ))
  );

  const getDescendantIds = (nodeId, links) => {
    const descendants = new Set();
    const pending = [nodeId];
    while (pending.length > 0) {
      const currentId = pending.pop();
      links.filter(link => link.type === 'child' && link.source === currentId).forEach(link => {
        if (!descendants.has(link.target)) {
          descendants.add(link.target);
          pending.push(link.target);
        }
      });
    }
    return [...descendants];
  };

  const validateConnectionRequest = ({ mode, connectingFrom, targetNodeId, links }) => {
    const issues = [];

    if (typeof mode !== 'string' || !mode.startsWith('connect_')) {
      issues.push('Modo de conexion invalido.');
    }

    if (typeof connectingFrom !== 'string' || !connectingFrom.trim()) {
      issues.push('Nodo origen invalido.');
    }

    if (typeof targetNodeId !== 'string' || !targetNodeId.trim()) {
      issues.push('Nodo destino invalido.');
    }

    if (connectingFrom && targetNodeId && connectingFrom === targetNodeId) {
      issues.push('No se puede conectar un nodo consigo mismo.');
    }

    const linkType = typeof mode === 'string' ? mode.replace('connect_', '') : '';
    if (linkType && !isValidLinkType(linkType)) {
      issues.push('Tipo de vinculo invalido.');
    }

    if (!Array.isArray(links)) {
      issues.push('Coleccion de vinculos invalida.');
    } else if (linkType === 'child' && getDescendantIds(targetNodeId, links).includes(connectingFrom)) {
      issues.push('La filiación no puede convertir a un descendiente en progenitor de su antepasado.');
    }

    return issues;
  };

  const buildConnectionLinks = ({
    mode,
    connectingFrom,
    targetNodeId,
    links,
    relationType: requestedRelationType
  }) => {
    const issues = validateConnectionRequest({ mode, connectingFrom, targetNodeId, links });
    if (issues.length > 0) return [];

    const linkType = mode.replace('connect_', '');
    if (hasExistingSymmetricLink(links, connectingFrom, targetNodeId, linkType)) {
      return [];
    }

    const relationType = requestedRelationType ?? getDefaultRelationType(linkType);
    if (!isValidRelationType(linkType, relationType)) return [];
    const newLinks = [{
      id: createId(),
      source: connectingFrom,
      target: targetNodeId,
      type: linkType,
      relationType,
      eventYear: ''
    }];

    return newLinks;
  };

  const getChildLinkLayout = ({ link, links, nodes }) => {
    if (!link || link.type !== 'child') return null;

    // Each kind of parentage has its own descent line. Never merge biological
    // and adoptive parents or silently discard a third or fourth parent.
    const groupCache = new Map();
    const getParentGroups = (targetId) => {
      if (groupCache.has(targetId)) return groupCache.get(targetId);
      const groups = [];
      const addGroup = (groupLinks, relationType) => {
        const parentIds = [...new Set(groupLinks.map(candidate => candidate.source))].sort();
        groups.push({ key: JSON.stringify([relationType, parentIds]), links: groupLinks, parentIds });
      };
      LINK_RELATION_TYPES.child.forEach(relationType => {
        const remaining = links.filter(candidate => candidate.type === 'child'
          && candidate.target === targetId && candidate.relationType === relationType);
        if (remaining.length <= 2) {
          if (remaining.length) addGroup(remaining, relationType);
          return;
        }
        // With more than two parents of the same kind, use recorded couples
        // and give every other parent an individual connection.
        links.filter(candidate => candidate.type === 'partner').forEach(partner => {
          const pair = remaining.filter(candidate => candidate.source === partner.source || candidate.source === partner.target);
          if (pair.length !== 2) return;
          addGroup(pair, relationType);
          pair.forEach(candidate => remaining.splice(remaining.indexOf(candidate), 1));
        });
        remaining.sort((a, b) => a.source.localeCompare(b.source)).forEach(candidate => addGroup([candidate], relationType));
      });
      groupCache.set(targetId, groups);
      return groups;
    };
    const group = getParentGroups(link.target).find(candidate => candidate.links.some(item => item.id === link.id));
    if (!group) return null;
    const firstLinkForThisTarget = group.links[0];
    if (!firstLinkForThisTarget) return null;
    const isPrimaryTargetLink = link.id === firstLinkForThisTarget.id;

    const getTargetApproachPoint = (targetId) => {
      const targetNode = nodes.find(node => node.id === targetId);
      if (!targetNode) return null;

      const targetTwinLink = links.find(candidate => candidate.type === 'twin' && (candidate.source === targetId || candidate.target === targetId));
      const isSmallShape = GESTATIONAL_NODE_TYPES.includes(targetNode.type);
      const yOffset = isSmallShape ? 15 : 25;

      let targetX = targetNode.x;
      let targetY = targetNode.y - yOffset;

      if (targetTwinLink) {
        const twinPartnerId = targetTwinLink.source === targetId ? targetTwinLink.target : targetTwinLink.source;
        const twinPartner = nodes.find(node => node.id === twinPartnerId);
        if (twinPartner) {
          targetX = (targetNode.x + twinPartner.x) / 2;
          targetY = Math.min(targetNode.y, twinPartner.y) - 40;
        }
      }

      const targetGroups = getParentGroups(targetId);
      const groupIndex = targetGroups.findIndex(candidate => candidate.key === group.key);
      if (targetGroups.length > 1) {
        targetX += -12 + (24 * groupIndex / (targetGroups.length - 1));
      }

      return {
        targetX,
        targetY,
        hasTwinLink: Boolean(targetTwinLink)
      };
    };

    const parentIds = group.parentIds;
    if (parentIds.length === 0) return null;

    const siblingTargets = [...new Set(
      links
        .filter(candidate => candidate.type === 'child')
        .map(candidate => candidate.target)
    )]
      .filter(targetId => getParentGroups(targetId).some(candidate => candidate.key === group.key))
      .map(targetId => {
        const approach = getTargetApproachPoint(targetId);
        return approach ? { targetId, ...approach } : null;
      })
      .filter(Boolean)
      .sort((left, right) => (
        left.targetX !== right.targetX
          ? left.targetX - right.targetX
          : left.targetId.localeCompare(right.targetId)
      ));

    const currentTargetLayout = siblingTargets.find(candidate => candidate.targetId === link.target);
    if (!currentTargetLayout) return null;

    const firstSibling = siblingTargets[0];
    const lastSibling = siblingTargets[siblingTargets.length - 1];
    const adjustmentLink = firstSibling
      ? getParentGroups(firstSibling.targetId).find(candidate => candidate.key === group.key)?.links[0]
      : null;
    const layoutAdjustments = normalizeChildLayoutAdjustments(adjustmentLink?.layoutAdjustments) || {
      siblingYOffset: 0
    };

    const getSafeLaneY = (minLaneY, maxLaneY) => {
      if (maxLaneY <= minLaneY) {
        return minLaneY;
      }

      return Math.round((minLaneY + maxLaneY) / 2);
    };
    const clampInRange = (value, minValue, maxValue) => {
      if (maxValue <= minValue) {
        return minValue;
      }

      return Math.min(Math.max(value, minValue), maxValue);
    };

    let pathD = '';

    if (parentIds.length >= 2) {
      const parentNodes = parentIds
        .map(parentId => nodes.find(node => node.id === parentId))
        .filter(Boolean)
        .sort((left, right) => (
          left.x !== right.x
            ? left.x - right.x
            : left.id.localeCompare(right.id)
        ));

      if (parentNodes.length >= 2) {
        const [leftParent, rightParent] = parentNodes;
        const partnerUnionLayout = getPartnerUnionLayout({ source: leftParent, target: rightParent });
        if (!partnerUnionLayout) return null;
        const relationshipAnchorX = partnerUnionLayout.centerX;
        const relationshipAnchorY = partnerUnionLayout.centerY;
        const parentChildLinks = group.links;
        const parentRelationTypes = [...new Set(parentChildLinks.map(candidate => candidate.relationType))];
        const hasMixedParentChildRelations = parentRelationTypes.length > 1;
        const hasVisiblePartnerUnion = links.some(candidate => (
          candidate.type === 'partner' &&
          parentIds.includes(candidate.source) &&
          parentIds.includes(candidate.target)
        ));
        const shouldRenderSourceConnector = (
          firstSibling.targetId === link.target &&
          (!hasVisiblePartnerUnion || hasMixedParentChildRelations)
        );
        const sourceParent = parentNodes.find(parentNode => parentNode.id === link.source);
        const sourceConnectorPathD = shouldRenderSourceConnector
          ? getParentChildConnectorPath({ parentNode: sourceParent, relationshipAnchorX, relationshipAnchorY })
          : '';

        if (!isPrimaryTargetLink) {
          return {
            pathD: '',
            sourceConnectorPathD,
            shouldRenderSourceConnector,
            hasVisiblePartnerUnion,
            hasMixedParentChildRelations,
            isPrimaryTargetLink,
            hasTwinLink: currentTargetLayout.hasTwinLink,
            adjustmentLinkId: adjustmentLink?.id || link.id,
            controls: null
          };
        }

        if (siblingTargets.length === 1) {
          pathD = `M ${relationshipAnchorX} ${relationshipAnchorY} L ${currentTargetLayout.targetX} ${currentTargetLayout.targetY}`;

          return {
            pathD,
            sourceConnectorPathD,
            shouldRenderSourceConnector,
            hasVisiblePartnerUnion,
            hasMixedParentChildRelations,
            isPrimaryTargetLink,
            hasTwinLink: currentTargetLayout.hasTwinLink,
            adjustmentLinkId: adjustmentLink?.id || link.id,
            controls: null
          };
        }

        const minSiblingBarY = Math.max(
          leftParent.y + CHILD_LINK_DROP_Y_OFFSET,
          rightParent.y + CHILD_LINK_DROP_Y_OFFSET
        );
        const maxLaneY = Math.min(...siblingTargets.map(candidate => candidate.targetY - CHILD_LINK_APPROACH_GAP));
        const autoSiblingBarY = getSafeLaneY(minSiblingBarY, maxLaneY);
        const siblingBarY = clampInRange(autoSiblingBarY + layoutAdjustments.siblingYOffset, minSiblingBarY, maxLaneY);
        const isPrimarySibling = firstSibling.targetId === link.target;
        const branchSegments = [];

        if (isPrimarySibling) {
          branchSegments.push(`M ${relationshipAnchorX} ${relationshipAnchorY} V ${siblingBarY} H ${firstSibling.targetX} H ${lastSibling.targetX}`);
        }

        branchSegments.push(`M ${currentTargetLayout.targetX} ${siblingBarY} V ${currentTargetLayout.targetY}`);
        pathD = branchSegments.join(' ');

        return {
          pathD,
          sourceConnectorPathD,
          shouldRenderSourceConnector,
          hasVisiblePartnerUnion,
          hasMixedParentChildRelations,
          isPrimaryTargetLink,
          hasTwinLink: currentTargetLayout.hasTwinLink,
          adjustmentLinkId: adjustmentLink?.id || link.id,
          controls: {
            sibling: {
              x: (firstSibling.targetX + lastSibling.targetX) / 2,
              y: siblingBarY,
              minY: minSiblingBarY,
              maxY: maxLaneY,
              autoY: autoSiblingBarY
            }
          }
        };
      }
    } else {
      const p1 = nodes.find(node => node.id === parentIds[0]);

      if (p1) {
        const parentStemStartY = p1.y + NODE_SHAPE_HALF_SIZE;
        const minLaneY = Math.max(
          p1.y + CHILD_LINK_DROP_Y_OFFSET,
          p1.y + NODE_META_OFFSET_Y + 12
        );
        const maxLaneY = Math.min(...siblingTargets.map(candidate => candidate.targetY - CHILD_LINK_APPROACH_GAP));
        const groupIndex = getParentGroups(firstSibling.targetId).findIndex(candidate => candidate.key === group.key);
        const safeLaneY = clampInRange(getSafeLaneY(minLaneY, maxLaneY) + groupIndex * 12, minLaneY, maxLaneY);

        if (siblingTargets.length > 1) {
          const firstSibling = siblingTargets[0];
          const lastSibling = siblingTargets[siblingTargets.length - 1];
          const isPrimarySibling = firstSibling.targetId === link.target;
          const branchSegments = [];

          if (isPrimarySibling) {
            branchSegments.push(`M ${p1.x} ${parentStemStartY} V ${safeLaneY} H ${firstSibling.targetX} H ${lastSibling.targetX}`);
          }

          branchSegments.push(`M ${currentTargetLayout.targetX} ${safeLaneY} V ${currentTargetLayout.targetY}`);
          pathD = branchSegments.join(' ');
        } else {
          pathD = `M ${p1.x} ${parentStemStartY} V ${safeLaneY} H ${currentTargetLayout.targetX} V ${currentTargetLayout.targetY}`;
        }
      }
    }

    if (!pathD) return null;

    return {
      pathD,
      hasTwinLink: currentTargetLayout.hasTwinLink,
      adjustmentLinkId: adjustmentLink?.id || link.id,
      controls: null
    };
  };

  const validateGenogramState = ({
    diagramMode,
    nodes,
    links,
    households,
    externalSystems,
    ecomapLinks,
    pan,
    zoom
  }) => {
    const issues = [];
    const nodeIds = new Set(Array.isArray(nodes) ? nodes.map(node => node.id) : []);
    const externalSystemIds = new Set(Array.isArray(externalSystems) ? externalSystems.map(system => system.id) : []);

    if (!VALID_DIAGRAM_MODES.includes(normalizeDiagramMode(diagramMode))) {
      issues.push('Modo de diagrama invalido.');
    }

    if (!Array.isArray(nodes)) {
      issues.push('nodes debe ser un arreglo.');
    }

    if (!Array.isArray(links)) {
      issues.push('links debe ser un arreglo.');
    }

    if (!Array.isArray(households)) {
      issues.push('households debe ser un arreglo.');
    }

    if (!Array.isArray(externalSystems)) {
      issues.push('externalSystems debe ser un arreglo.');
    }

    if (!Array.isArray(ecomapLinks)) {
      issues.push('ecomapLinks debe ser un arreglo.');
    }

    if (Array.isArray(nodes)) {
      nodes.forEach((node, index) => {
        if (!normalizeNode(node, index)) {
          issues.push(`Nodo invalido en indice ${index}.`);
        }
      });
    }

    if (Array.isArray(links)) {
      links.forEach((link, index) => {
        if (!normalizeLink(link, index, nodeIds)) {
          issues.push(`Vinculo invalido en indice ${index}.`);
        }
      });
    }

    if (Array.isArray(households)) {
      households.forEach((household, index) => {
        if (!normalizeHousehold(household, index, nodeIds)) {
          issues.push(`Hogar invalido en indice ${index}.`);
        }
      });
    }

    if (Array.isArray(externalSystems)) {
      externalSystems.forEach((system, index) => {
        if (!normalizeExternalSystem(system, index)) {
          issues.push(`Sistema externo invalido en indice ${index}.`);
        }
      });
    }

    const householdIds = new Set(Array.isArray(households) ? households.map(h => h.id) : []);

    if (Array.isArray(ecomapLinks)) {
      ecomapLinks.forEach((link, index) => {
        if (!normalizeEcomapLink(link, index, externalSystemIds, nodeIds, householdIds)) {
          issues.push(`Vinculo de ecomapa invalido en indice ${index}.`);
        }
      });
    }

    if (!normalizeViewport(pan, zoom).zoom || zoom <= 0) {
      issues.push('Zoom invalido.');
    }

    return issues;
  };

  return {
    HOUSEHOLD_COLORS,
    DEFAULT_PAN,
    DEFAULT_ZOOM,
    DEFAULT_HOUSEHOLD_LAYOUT,
    MAX_HISTORY_ENTRIES,
    VALID_DIAGRAM_MODES,
    NODE_SHAPE_HALF_SIZE,
    NODE_NAME_OFFSET_Y,
    NODE_META_OFFSET_Y,
    PARTNER_UNION_DROP_Y_OFFSET,
    CHILD_LINK_DROP_Y_OFFSET,
    CHILD_LINK_APPROACH_GAP,
    PET_NODE_TYPES,
    GESTATIONAL_NODE_TYPES,
    LEGACY_NODE_TYPE_ALIASES,
    VALID_NODE_TYPES,
    VALID_LINK_TYPES,
    VALID_IDENTITY_MARKERS,
    VALID_GENDER_IDENTITIES,
    VALID_GENDER_MODALITIES,
    VALID_SEXUAL_ORIENTATIONS,
    VALID_ROMANTIC_ORIENTATIONS,
    VALID_INTERSEX_STATUSES,
    VALID_IDENTITY_INFORMATION_SOURCES,
    VALID_CLINICAL_MARKERS,
    VALID_ECOMAP_STRENGTHS,
    VALID_ECOMAP_DIRECTIONS,
    VALID_ECOMAP_TARGET_TYPES,
    VALID_ECOMAP_NATURES,
    VALID_ECOMAP_ENERGY_FLOWS,
    DEFAULT_RELATION_TYPES,
    LEGACY_RELATION_TYPE_ALIASES,
    LINK_RELATION_TYPES,
    DEFAULT_EXTERNAL_SYSTEM_COLOR,
    IDENTITY_VALUE_META,
    deepClone,
    createId,
    isFiniteNumber,
    isPlainObject,
    normalizeDiagramMode,
    normalizeNodeType,
    normalizeRelationType,
    isValidNodeType,
    isValidLinkType,
    isValidEcomapStrength,
    isValidEcomapDirection,
    isValidEcomapTargetType,
    isValidEcomapNature,
    isValidEcomapEnergyFlow,
    mapStrengthToNature,
    mapNatureToStrength,
    isValidRelationType,
    normalizeIdentityMarker,
    createDefaultIdentityProfile,
    normalizeIdentityProfile,
    hasIdentityProfileData,
    getIdentityProfileEntries,
    getIdentityProfileShortLabel,
    getIdentityLegendItems,
    normalizeClinicalMarker,
    getDefaultNodeName,
    getDefaultRelationType,
    getDefaultExternalSystemLabel,
    normalizeChildLayoutAdjustments,
    normalizeEmotionalLayoutAdjustments,
    normalizeLinkLayoutAdjustments,
    normalizeViewport,
    normalizeNode,
    normalizeExternalSystem,
    normalizeLink,
    normalizeEcomapLink,
    normalizeHouseholdLayout,
    normalizeHousehold,
    parseGenogramData,
    getConvexHull,
    getRoundedHullPathD,
    getHouseholdPathD,
    getPartnerUnionLayout,
    createHistoryEntry,
    pushHistoryEntry,
    createNodeRecord,
    createHouseholdRecord,
    createExternalSystemRecord,
    createEcomapLinkRecord,
    removeNodeRelatedData,
    removeSelectedItemFromData,
    hasExistingSymmetricLink,
    getDescendantIds,
    validateConnectionRequest,
    buildConnectionLinks,
    getChildLinkLayout,
    validateGenogramState
  };
});
