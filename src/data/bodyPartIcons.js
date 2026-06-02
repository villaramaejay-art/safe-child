const BODY_PART_ICONS = {
  Head: 'head',
  'Back of head': 'head',
  Chest: 'chest',
  Stomach: 'tummy',
  Arm: 'arm',
  Hand: 'hand',
  Leg: 'leg',
  Eye: 'eye',
  Ear: 'ear',
  Knee: 'knee',
  Toe: 'toe',
  Back: 'backBody',
};

export const getBodyPartIcon = (bodyPart) => (
  BODY_PART_ICONS[bodyPart]
  || BODY_PART_ICONS[bodyPart?.replace(/^(Left|Right) /, '')]
  || 'heart'
);
