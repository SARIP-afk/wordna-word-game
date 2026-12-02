// WORDNA mutation chains, hand-composed and hand-checked: each chain is a path
// of valid words where every step changes exactly one letter. The hidden word
// walks one step along its chain after every guess — that walk IS the mutation.
// Every chain word is in the guess dictionary (words.js).
export const CHAINS = [
  ['light', 'night', 'right', 'sight', 'tight', 'fight', 'might', 'eight'],
  ['plant', 'plank', 'flank', 'blank', 'bland', 'brand', 'grand', 'grant'],
  ['stone', 'shone', 'phone', 'prone', 'crone', 'clone', 'alone'],
  ['shore', 'snore', 'store', 'stove', 'stole', 'stone', 'atone'],
  ['heart', 'heard', 'beard', 'board', 'boars', 'bears', 'beers', 'beery'],
  ['snake', 'shake', 'shame', 'shade', 'share', 'spare', 'spore', 'store'],
  ['dream', 'cream', 'creak', 'break', 'bleak', 'bleat', 'bloat', 'float'],
  ['train', 'brain', 'grain', 'drain', 'drawn', 'drown', 'crown', 'brown'],
  ['brave', 'grave', 'crave', 'crane', 'crone', 'clone', 'alone'],
  ['mouse', 'house', 'horse', 'worse', 'worst', 'wurst', 'burst'],
  ['water', 'hater', 'hates', 'mates', 'dates', 'dares', 'bares', 'bakes'],
  ['sound', 'round', 'wound', 'found', 'pound', 'mound', 'bound'],
  ['fresh', 'flesh', 'flash', 'clash', 'crash', 'trash'],
  ['green', 'greet', 'great', 'treat', 'tread', 'bread', 'break'],
  ['world', 'would', 'wound', 'found', 'pound', 'mound', 'bound'],
  ['sleep', 'sheep', 'sheet', 'sleet', 'sweet', 'sweep'],
  ['table', 'cable', 'fable', 'gable', 'sable', 'sabre'],
  ['bakes', 'lakes', 'likes', 'lives', 'liver', 'river'],
  ['cloud', 'clout', 'flout', 'flour', 'floor', 'flood', 'blood', 'brood'],
  ['toast', 'coast', 'roast', 'boast', 'beast', 'feast', 'least', 'yeast'],
  ['grist', 'wrist', 'wrest', 'crest', 'cress', 'dress', 'tress'],
];
