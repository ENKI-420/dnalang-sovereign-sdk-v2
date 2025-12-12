/**
 * WASSERSTEIN-2 METRIC MODULE
 * ===========================
 *
 * Implementation of the Wasserstein-2 (W₂) optimal transport distance
 * for measuring similarity between distributions and organism fitness.
 *
 * W₂(μ, ν) = (inf_γ ∫ ||x - y||² dγ(x, y))^(1/2)
 *
 * DARPA Relevance:
 * - BTO-11: Chemical separation similarity
 * - I2O-15: Model similarity for AI tasks
 * - DSO: Physical system trajectory comparison
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface Distribution1D {
  values: number[];
  weights?: number[];  // If not provided, uniform weights
}

export interface Distribution2D {
  points: [number, number][];
  weights?: number[];
}

export interface DistributionND {
  points: number[][];
  weights?: number[];
  dim: number;
}

export interface WassersteinResult {
  distance: number;
  transport_plan?: number[][];  // Optimal coupling matrix
  computation_time_ms: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1D WASSERSTEIN DISTANCE (Exact)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Compute exact W₂ distance for 1D distributions
 * For 1D, W₂ is computed via quantile functions
 */
export function wasserstein1D(
  dist1: Distribution1D,
  dist2: Distribution1D
): WassersteinResult {
  const start = performance.now();

  const n1 = dist1.values.length;
  const n2 = dist2.values.length;

  // Normalize weights
  const w1 = dist1.weights || Array(n1).fill(1 / n1);
  const w2 = dist2.weights || Array(n2).fill(1 / n2);

  // Sort by value while tracking weights
  const sorted1 = dist1.values
    .map((v, i) => ({ v, w: w1[i] }))
    .sort((a, b) => a.v - b.v);
  const sorted2 = dist2.values
    .map((v, i) => ({ v, w: w2[i] }))
    .sort((a, b) => a.v - b.v);

  // Compute cumulative distributions
  const cdf1: number[] = [];
  const cdf2: number[] = [];
  let cum1 = 0, cum2 = 0;

  for (const { w } of sorted1) {
    cum1 += w;
    cdf1.push(cum1);
  }
  for (const { w } of sorted2) {
    cum2 += w;
    cdf2.push(cum2);
  }

  // Compute W₂² using integration over CDF differences
  // For empirical distributions, use sorted samples
  let w2Squared = 0;
  let i = 0, j = 0;
  let prevCdf = 0;

  while (i < n1 && j < n2) {
    const cdf1Val = cdf1[i];
    const cdf2Val = cdf2[j];
    const currCdf = Math.min(cdf1Val, cdf2Val);
    const mass = currCdf - prevCdf;

    const val1 = sorted1[i].v;
    const val2 = sorted2[j].v;

    w2Squared += mass * (val1 - val2) ** 2;

    if (cdf1Val <= cdf2Val) i++;
    if (cdf2Val <= cdf1Val) j++;
    prevCdf = currCdf;
  }

  const distance = Math.sqrt(w2Squared);
  const computation_time_ms = performance.now() - start;

  return { distance, computation_time_ms };
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLICED WASSERSTEIN DISTANCE (For Higher Dimensions)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Compute Sliced Wasserstein distance for N-dimensional distributions
 * Uses random projections to 1D and averages W₂ distances
 */
export function slicedWasserstein(
  dist1: DistributionND,
  dist2: DistributionND,
  numSlices: number = 50
): WassersteinResult {
  const start = performance.now();

  if (dist1.dim !== dist2.dim) {
    throw new Error('Distributions must have same dimension');
  }

  const dim = dist1.dim;
  let totalDistance = 0;

  // Generate random projection directions
  for (let slice = 0; slice < numSlices; slice++) {
    // Random unit vector on sphere
    const direction = randomUnitVector(dim);

    // Project points onto direction
    const proj1 = dist1.points.map(p => dotProduct(p, direction));
    const proj2 = dist2.points.map(p => dotProduct(p, direction));

    // Compute 1D W₂
    const { distance } = wasserstein1D(
      { values: proj1, weights: dist1.weights },
      { values: proj2, weights: dist2.weights }
    );

    totalDistance += distance ** 2;
  }

  const distance = Math.sqrt(totalDistance / numSlices);
  const computation_time_ms = performance.now() - start;

  return { distance, computation_time_ms };
}

/**
 * Generate random unit vector in N dimensions
 */
function randomUnitVector(dim: number): number[] {
  const v: number[] = [];
  let norm = 0;

  for (let i = 0; i < dim; i++) {
    // Box-Muller for Gaussian
    const u1 = Math.random();
    const u2 = Math.random();
    const g = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    v.push(g);
    norm += g ** 2;
  }

  norm = Math.sqrt(norm);
  return v.map(x => x / norm);
}

/**
 * Dot product of two vectors
 */
function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SINKHORN APPROXIMATION (Entropic Regularization)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Sinkhorn algorithm for approximating W₂ with entropic regularization
 * More efficient for large discrete distributions
 */
export function sinkhornDistance(
  dist1: DistributionND,
  dist2: DistributionND,
  epsilon: number = 0.1,
  maxIter: number = 100,
  tolerance: number = 1e-6
): WassersteinResult {
  const start = performance.now();

  const n = dist1.points.length;
  const m = dist2.points.length;

  // Uniform weights if not provided
  const a = dist1.weights || Array(n).fill(1 / n);
  const b = dist2.weights || Array(m).fill(1 / m);

  // Cost matrix C[i,j] = ||x_i - y_j||²
  const C: number[][] = [];
  for (let i = 0; i < n; i++) {
    C[i] = [];
    for (let j = 0; j < m; j++) {
      let dist = 0;
      for (let d = 0; d < dist1.dim; d++) {
        dist += (dist1.points[i][d] - dist2.points[j][d]) ** 2;
      }
      C[i][j] = dist;
    }
  }

  // Kernel K[i,j] = exp(-C[i,j] / epsilon)
  const K: number[][] = C.map(row => row.map(c => Math.exp(-c / epsilon)));

  // Initialize scaling vectors
  let u = Array(n).fill(1);
  let v = Array(m).fill(1);

  // Sinkhorn iterations
  for (let iter = 0; iter < maxIter; iter++) {
    const uPrev = [...u];

    // Update u
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = 0; j < m; j++) {
        sum += K[i][j] * v[j];
      }
      u[i] = a[i] / (sum + 1e-10);
    }

    // Update v
    for (let j = 0; j < m; j++) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        sum += K[i][j] * u[i];
      }
      v[j] = b[j] / (sum + 1e-10);
    }

    // Check convergence
    let maxDiff = 0;
    for (let i = 0; i < n; i++) {
      maxDiff = Math.max(maxDiff, Math.abs(u[i] - uPrev[i]));
    }
    if (maxDiff < tolerance) break;
  }

  // Compute optimal transport cost
  let cost = 0;
  const transport_plan: number[][] = [];
  for (let i = 0; i < n; i++) {
    transport_plan[i] = [];
    for (let j = 0; j < m; j++) {
      const gamma_ij = u[i] * K[i][j] * v[j];
      transport_plan[i][j] = gamma_ij;
      cost += gamma_ij * C[i][j];
    }
  }

  // W₂ is sqrt of cost (since C is squared distances)
  const distance = Math.sqrt(cost);
  const computation_time_ms = performance.now() - start;

  return { distance, transport_plan, computation_time_ms };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG ORGANISM FITNESS (Application)
// ═══════════════════════════════════════════════════════════════════════════════

export interface OrganismState {
  lambda: number;
  phi: number;
  gamma: number;
  xi: number;
  theta: number;
}

/**
 * Measure fitness distance between two organism states using W₂
 */
export function organismFitness(
  current: OrganismState,
  target: OrganismState
): number {
  // Convert states to 5D points
  const currentPoint = [
    current.lambda,
    current.phi / 10,  // Normalize Φ
    current.gamma,
    current.xi / 10,   // Normalize Ξ
    current.theta / 60, // Normalize θ
  ];

  const targetPoint = [
    target.lambda,
    target.phi / 10,
    target.gamma,
    target.xi / 10,
    target.theta / 60,
  ];

  // For single points, W₂ is just Euclidean distance
  let dist = 0;
  for (let i = 0; i < 5; i++) {
    dist += (currentPoint[i] - targetPoint[i]) ** 2;
  }

  return Math.sqrt(dist);
}

/**
 * Compare two organism trajectory distributions
 */
export function trajectoryDistance(
  traj1: OrganismState[],
  traj2: OrganismState[]
): WassersteinResult {
  // Convert to 5D distributions
  const dist1: DistributionND = {
    points: traj1.map(s => [s.lambda, s.phi / 10, s.gamma, s.xi / 10, s.theta / 60]),
    dim: 5,
  };

  const dist2: DistributionND = {
    points: traj2.map(s => [s.lambda, s.phi / 10, s.gamma, s.xi / 10, s.theta / 60]),
    dim: 5,
  };

  return slicedWasserstein(dist1, dist2);
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHEMICAL SIMILARITY (BTO-11 Application)
// ═══════════════════════════════════════════════════════════════════════════════

export interface MolecularDescriptor {
  // Common molecular descriptors
  molecular_weight: number;
  logP: number;          // Partition coefficient
  polar_surface_area: number;
  h_bond_donors: number;
  h_bond_acceptors: number;
  rotatable_bonds: number;
}

/**
 * Compute molecular similarity using W₂ on descriptor distributions
 */
export function molecularSimilarity(
  molecules1: MolecularDescriptor[],
  molecules2: MolecularDescriptor[]
): WassersteinResult {
  // Convert to 6D distributions
  const toPoint = (m: MolecularDescriptor) => [
    m.molecular_weight / 500,  // Normalize
    (m.logP + 5) / 15,         // Shift and normalize
    m.polar_surface_area / 200,
    m.h_bond_donors / 10,
    m.h_bond_acceptors / 15,
    m.rotatable_bonds / 10,
  ];

  const dist1: DistributionND = {
    points: molecules1.map(toPoint),
    dim: 6,
  };

  const dist2: DistributionND = {
    points: molecules2.map(toPoint),
    dim: 6,
  };

  return slicedWasserstein(dist1, dist2, 100);
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODEL SIMILARITY (I2O-15 Application)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Compare two AI model weight distributions
 * Useful for transfer learning and model comparison
 */
export function modelWeightSimilarity(
  weights1: number[],
  weights2: number[]
): WassersteinResult {
  return wasserstein1D(
    { values: weights1 },
    { values: weights2 }
  );
}

/**
 * Compare activation distributions between models
 */
export function activationSimilarity(
  activations1: number[][],
  activations2: number[][]
): WassersteinResult {
  // Flatten to get activation distribution
  const flat1 = activations1.flat();
  const flat2 = activations2.flat();

  return wasserstein1D(
    { values: flat1 },
    { values: flat2 }
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  wasserstein1D,
  slicedWasserstein,
  sinkhornDistance,
  organismFitness,
  trajectoryDistance,
  molecularSimilarity,
  modelWeightSimilarity,
  activationSimilarity,
};
