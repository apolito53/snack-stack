// Loot slots are keyed by the stable IDs in hall.js. Author in local coordinates
// on the supporting furniture so a moved table cannot leave its food floating.
function layout() {
  const furniture = [],
    positions = [];
  function put(x, z, height, offsets) {
    for (const [id, dx, dz, rise = 0] of offsets) {
      positions[id] = [x + dx, height + rise, z + dz];
    }
  }
  function add(type, x, z, w, h, d, ...items) {
    furniture.push([type, x, z, w, h, d]);
    put(x, z, h, items);
  }
  const floor = (...items) => put(0, 0, 0, items);
  return { furniture, positions, add, floor };
}

export function diner() {
  const { furniture, positions, add, floor } = layout();
  // Booths flank the entry. A table blocks the middle; sneak under it, or
  // swing the turkey around through the longer open lane past the jukeboxes.
  add('cooler', -0.92, 5.5, 1.68, 0.77, 1.06, [0, 0.03, 0.04], [15, -0.59, 0]);
  add('table', -5.8, 3.7, 4.5, 1.42, 1.95, [2, 1.31, -0.22], [27, -0.96, 0.06], [16, 0.36, 0.38]);
  add('table', 5.85, 3.9, 4.55, 1.42, 1.95, [1, -1.16, 0.1], [12, 1.2, 0.12], [17, -0.15, -0.39]);
  add(
    'table',
    -0.2,
    0.32,
    4.95,
    1.42,
    1.95,
    [8, -1.6, -0.12],
    [3, 0.43, 0.33],
    [18, -0.58, 0.24],
    [19, -0.53, -0.16],
    [20, -0.55, 0.04, 0.533],
    [26, 1.67, -0.15],
  );
  add('jukebox', -6.3, -0.51, 1.98, 3.57, 1.46);
  add('jukebox', 6.24, -0.35, 1.98, 3.57, 1.46);
  add(
    'bar',
    -6.2,
    -4.63,
    4.7,
    1.43,
    1.69,
    [5, -0.96, 0.04],
    [6, 1.47, 0.32],
    [28, 0.62, 0.18],
    [29, 0.45, -0.33],
  );
  add('table', 5.56, -5.65, 4.44, 1.42, 1.95, [11, 0.83, 0.16], [7, -1.15, 0.24]);
  add('cooler', -0.33, -3.91, 1.78, 0.77, 1.04, [4, 0.12, 0.08]);
  add(
    'bar',
    -1.64,
    -7.76,
    7.75,
    1.43,
    1.74,
    [10, 0.97, 0.09],
    [13, -2.61, 0.06],
    [14, 3.26, 0.21],
    [24, -0.75, 0.42],
    [25, -0.52, -0.14],
  );
  add('shelf', -5.96, -10.11, 4.86, 3.59, 1.36);
  add('crate', 6.21, -9.41, 2.73, 1.6, 1.94, [9, -1.13, 0.51]);
  add('ice', 7.76, 9.57, 1.91, 3.96, 1.91);
  add('shelf', -6.69, 10.19, 3.93, 3.59, 1.18);
  floor([21, 2.99, 2.71], [22, 3.27, 2.36], [23, -3.66, -1.36]);
  return {
    name: 'Starbow Diner',
    furniture,
    positions,
    chefStart: { x: -2.22, z: -5.71, yaw: 1.53 },
    waypoints: [
      [3.8, -4],
      [3.8, 2],
      [2.15, 5.92],
      [-3.13, 5.78],
      [-3.99, 1.42],
      [-3.93, -2.51],
      [-1.87, -5.59],
      [2.12, -5.82],
      [6.17, -7.38],
      [6.22, -2.53],
      [-3.82, -1.99],
      [-3.6, 2.21],
      [2.7, 2.03],
      [1.86, -5.28],
    ],
  };
}

export function wharf() {
  const { furniture, positions, add, floor } = layout();
  // Offset chilled tanks cut sightlines along the two main routes. The
  // unobstructed west aisle is the long way around but fits the platter.
  add('cooler', -1.1, 6.13, 1.56, 0.77, 1, [0, 0.15, 0.08], [15, -0.5, -0.17]);
  add('tank', 3.23, 4.74, 4.42, 2.95, 1.41);
  add(
    'table',
    -3.12,
    2.98,
    4.43,
    1.42,
    1.95,
    [1, -0.81, 0.15],
    [2, 1.53, 0.25],
    [16, -1.83, -0.09],
    [17, 0.24, 0.52],
  );
  add('table', 5.84, 0.85, 4.72, 1.42, 1.95, [9, 1.46, -0.31], [26, -0.96, 0.13], [12, 1.08, 0.4]);
  add('tank', -3.27, -0.89, 4.54, 3.35, 1.57);
  add('tank', 4.96, -3.36, 4.64, 3.14, 1.6);
  add(
    'table',
    -3.07,
    -4.65,
    4.7,
    1.42,
    1.95,
    [5, 0.81, 0.07],
    [3, -1.23, -0.07],
    [18, -0.25, 0.1],
    [19, -0.25, -0.31],
    [20, -0.25, -0.1, 0.533],
  );
  add('cooler', 1.35, 1.49, 1.61, 0.77, 1.04, [4, 0.04, 0.05]);
  add('cooler', -7.84, 7.76, 1.65, 0.77, 1.02, [6, 0, 0.08]);
  add('shelf', -8.32, -0.36, 1.1, 3.55, 4.79);
  add('ice', -7.9, -9.7, 1.87, 3.98, 1.86);
  add(
    'bar',
    -3.3,
    -8.59,
    5.76,
    1.43,
    1.76,
    [10, -0.04, 0.06],
    [13, 1.94, 0.09],
    [14, -2.26, -0.01],
    [24, -1.58, 0.43],
    [25, -1.45, -0.2],
  );
  add(
    'table',
    4.4,
    -7.42,
    4.57,
    1.42,
    1.95,
    [11, -0.71, 0.05],
    [8, 1.31, 0.08],
    [28, 0.42, 0.41],
    [29, 0.51, -0.09],
  );
  add('crate', 7.87, 8.05, 1.71, 1.6, 2.87, [7, -0.25, -1.1]);
  add('crate', -4.92, 9.89, 1.78, 1.6, 1.66);
  add('shelf', 5.74, 10.07, 4.93, 3.55, 1.32);
  floor([21, -6.48, 0.52], [22, -6.87, 0.81], [23, 0.42, -3.67], [27, 2.27, 3.15]);
  return {
    name: 'Frostbite Wharf',
    furniture,
    positions,
    chefStart: { x: -3.92, z: -6.56, yaw: -1.59 },
    waypoints: [
      [-6.85, -5],
      [-6.85, 5],
      [-2.82, 5.03],
      [0.03, 3.98],
      [0.04, -2.74],
      [5.5, -1.49],
      [6.88, 3.11],
      [6.95, 5.92],
      [2.8, 2.94],
      [0, -0.12],
      [-4.55, -2.94],
      [0.98, -3.71],
      [4.16, -5.31],
      [0.82, -5.78],
      [-3.02, -6.62],
    ],
  };
}
