const conditionGuidance = {
  'Autism Spectrum': [
    'Use one calm speaker and reduce noise, bright lights, and crowding when possible.',
    'Use short, literal phrases. Pause and allow extra time before repeating a question.',
    'Avoid unexpected touch. Ask the guardian what helps the child feel safe.',
  ],
  'Cerebral Palsy': [
    'Speak directly to the child and allow extra time for movement or speech.',
    'Ask before lifting or repositioning. Keep mobility and communication aids with the child.',
    'Speech or movement difficulty does not mean the child cannot understand you.',
  ],
  'Down Syndrome': [
    'Speak directly to the child using clear, one-step instructions.',
    'Allow extra time for the child to answer and show what you mean when helpful.',
    'Ask the guardian about the child\'s usual communication and any care-plan instructions.',
  ],
  'Intellectual Disability': [
    'Use clear, concrete words and give one instruction at a time.',
    'Ask one question at a time, allow extra time to answer, and demonstrate when helpful.',
    'Include the guardian or familiar support person while continuing to speak to the child directly.',
  ],
};

const communicationGuidance = {
  'Non-Verbal': 'Do not assume the child cannot understand. Offer yes/no choices, gestures, pictures, or their communication device.',
  'Limited Verbal': 'Ask one short question at a time. Offer simple choices and give the child time to answer.',
  'Sign Language': 'Face the child so your hands and face are visible. Use the guardian or an interpreter when available.',
  Verbal: 'Speak calmly and directly to the child. Keep questions short and easy to answer.',
};

const mobilityGuidance = {
  'Wheelchair User': 'Ask before moving the child or their wheelchair. Keep the wheelchair nearby unless immediate safety requires otherwise.',
  'Needs Assistance': 'Ask how to help before moving the child. Use their usual mobility aid when available.',
  'Fully Mobile': 'Give the child space to move safely and watch for signs that they may become overwhelmed.',
};

const behavioralGuidance = {
  'Prone to Meltdowns': 'Reduce noise and crowding. Give space, use one calm speaker, and avoid restraint unless there is an immediate safety risk.',
  'Flight Risk / Elopement': 'Stay nearby, watch unsafe exits, and alert the guardian or responders immediately if the child moves away. Avoid sudden pursuit unless there is immediate danger.',
  'Fear of Strangers': 'Approach slowly, introduce yourself, and keep a familiar adult nearby when possible.',
  None: 'Continue using a calm approach and watch the child\'s reactions and body language.',
};

export function getResponderGuidance(profile) {
  return {
    condition: conditionGuidance[profile.disability] || [
      'Use a calm approach and ask the guardian about the child\'s individual support needs.',
    ],
    communication: communicationGuidance[profile.communication],
    mobility: mobilityGuidance[profile.mobility],
    behavior: behavioralGuidance[profile.behavioral],
  };
}
