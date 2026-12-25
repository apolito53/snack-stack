export const hats = [
  { id: 'none', name: 'Bare ears' },
  { id: 'chef', name: 'Sous thief' },
  { id: 'sheriff', name: 'Sheriff' },
  { id: 'propeller', name: 'Air support' },
  { id: 'pirate', name: 'Captain' },
  { id: 'crown', name: 'Trash royalty' },
];

export function hatId(value) {
  return hats.some((h) => h.id === value) ? value : 'none';
}
