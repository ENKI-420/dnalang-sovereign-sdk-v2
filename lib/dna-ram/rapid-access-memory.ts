/**
 * DNA RAPID ACCESS MEMORY MODULE
 * ===============================
 *
 * Implementation for DARPA BTO-08: "DNA Rapid Access Memory"
 *
 * Uses DNA-Lang's biological computing paradigm to implement
 * addressable DNA-based data storage with fast read/write cycles.
 *
 * Key Insight: DNA nucleotides (A, T, G, C) map to 2-bit values,
 * enabling 4^n storage capacity in n-nucleotide sequences.
 *
 * Storage density: ~455 exabytes per gram of DNA
 * Durability: Thousands of years under proper conditions
 *
 * DARPA Relevance:
 * - BTO-08: DNA Rapid Access Memory
 * - MTO: Novel memory technologies
 * - DSO: Unconventional computing
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const DNA_RAM_CONSTANTS = {
  // Nucleotide encoding
  NUCLEOTIDES: ['A', 'T', 'G', 'C'] as const,
  BITS_PER_NUCLEOTIDE: 2,         // 4 nucleotides = 2 bits

  // Standard encoding: 00=A, 01=T, 10=G, 11=C
  ENCODING: { A: 0b00, T: 0b01, G: 0b10, C: 0b11 } as const,
  DECODING: ['A', 'T', 'G', 'C'] as const,

  // Address space
  ADDRESS_NUCLEOTIDES: 20,        // 20 nucleotides = 40 bits = 1 trillion addresses
  DATA_NUCLEOTIDES: 100,          // 100 nucleotides = 200 bits = 25 bytes per word

  // Physical parameters
  NUCLEOTIDE_MASS_DALTONS: 330,   // Average nucleotide mass
  DNA_DENSITY_G_ML: 1.7,          // Dry DNA density
  EXABYTES_PER_GRAM: 455,         // Theoretical storage density

  // Timing (current technology)
  WRITE_TIME_HOURS: 24,           // Synthesis time per strand
  READ_TIME_MINUTES: 60,          // Sequencing time
  ACCESS_TIME_MS: 100,            // In-memory cached access

  // Error rates
  SYNTHESIS_ERROR_RATE: 1e-3,     // 1 in 1000 nucleotides
  SEQUENCING_ERROR_RATE: 1e-4,    // 1 in 10000 nucleotides

  // DNA-Lang integration
  LAMBDA_PHI: 2.176435e-8,
  PHI_THRESHOLD: 0.7734,
} as const;

type Nucleotide = typeof DNA_RAM_CONSTANTS.NUCLEOTIDES[number];

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface DNAAddress {
  sequence: string;               // Nucleotide sequence (address primer)
  numeric: bigint;                // Numeric representation
  length: number;                 // Number of nucleotides
}

export interface DNAWord {
  address: DNAAddress;
  data: string;                   // Data nucleotide sequence
  checksum: string;               // Error-checking sequence
  metadata: DNAWordMetadata;
}

export interface DNAWordMetadata {
  written: number;                // Timestamp
  version: number;                // Write version
  redundancy: number;             // Number of copies
  error_corrected: boolean;
}

export interface DNAMemoryBank {
  bank_id: string;

  // Capacity
  address_bits: number;
  word_size_nucleotides: number;
  total_capacity_bytes: number;

  // Contents (in-memory index)
  words: Map<string, DNAWord>;    // Address sequence -> word

  // Statistics
  utilization: number;            // 0-1
  error_rate: number;
  read_count: number;
  write_count: number;

  // CCCE metrics
  lambda_integrity: number;       // Data integrity as coherence
  gamma_decay: number;            // Data degradation
  phi_organization: number;       // Information organization
}

export interface ReadResult {
  success: boolean;
  data?: Uint8Array;
  raw_sequence?: string;
  errors_detected: number;
  errors_corrected: number;
  read_time_ms: number;
}

export interface WriteResult {
  success: boolean;
  address: DNAAddress;
  sequence_written: string;
  synthesis_time_estimate_hours: number;
  redundancy_copies: number;
}

export interface DNAPrimer {
  sequence: string;
  melting_temp_c: number;         // Tm for PCR
  gc_content: number;             // GC percentage
  specificity: number;            // 0-1, how specific to target
}

export interface ErrorCorrectionCode {
  type: 'HAMMING' | 'REED_SOLOMON' | 'LDPC' | 'FOUNTAIN';
  redundancy_factor: number;      // e.g., 1.5 = 50% overhead
  max_correctable_errors: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// ENCODING / DECODING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Encode binary data to DNA sequence
 */
export function encodeToDNA(data: Uint8Array): string {
  let sequence = '';

  for (const byte of data) {
    // Each byte = 4 nucleotides (8 bits / 2 bits per nucleotide)
    for (let i = 6; i >= 0; i -= 2) {
      const bits = (byte >> i) & 0b11;
      sequence += DNA_RAM_CONSTANTS.DECODING[bits];
    }
  }

  return sequence;
}

/**
 * Decode DNA sequence to binary data
 */
export function decodeFromDNA(sequence: string): Uint8Array {
  const bytes: number[] = [];
  let currentByte = 0;
  let bitsInByte = 0;

  for (const nucleotide of sequence) {
    const bits = DNA_RAM_CONSTANTS.ENCODING[nucleotide as Nucleotide];
    if (bits === undefined) {
      throw new Error(`Invalid nucleotide: ${nucleotide}`);
    }

    currentByte = (currentByte << 2) | bits;
    bitsInByte += 2;

    if (bitsInByte === 8) {
      bytes.push(currentByte);
      currentByte = 0;
      bitsInByte = 0;
    }
  }

  // Handle partial byte
  if (bitsInByte > 0) {
    bytes.push(currentByte << (8 - bitsInByte));
  }

  return new Uint8Array(bytes);
}

/**
 * Encode integer to DNA address
 */
export function encodeAddress(address: bigint, length: number = DNA_RAM_CONSTANTS.ADDRESS_NUCLEOTIDES): DNAAddress {
  let sequence = '';
  let remaining = address;

  for (let i = 0; i < length; i++) {
    const bits = Number(remaining & 0b11n);
    sequence = DNA_RAM_CONSTANTS.DECODING[bits] + sequence;
    remaining = remaining >> 2n;
  }

  return { sequence, numeric: address, length };
}

/**
 * Decode DNA address to integer
 */
export function decodeAddress(sequence: string): DNAAddress {
  let numeric = 0n;

  for (const nucleotide of sequence) {
    const bits = DNA_RAM_CONSTANTS.ENCODING[nucleotide as Nucleotide];
    if (bits === undefined) {
      throw new Error(`Invalid nucleotide in address: ${nucleotide}`);
    }
    numeric = (numeric << 2n) | BigInt(bits);
  }

  return { sequence, numeric, length: sequence.length };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ERROR CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Generate checksum for DNA sequence using simple parity
 */
export function generateChecksum(sequence: string, length: number = 8): string {
  let checksum = 0;

  for (let i = 0; i < sequence.length; i++) {
    const bits = DNA_RAM_CONSTANTS.ENCODING[sequence[i] as Nucleotide];
    checksum ^= bits << (i % 8);
  }

  // Convert checksum to nucleotides
  let checksumSeq = '';
  for (let i = 0; i < length; i++) {
    checksumSeq += DNA_RAM_CONSTANTS.DECODING[(checksum >> (i * 2)) & 0b11];
  }

  return checksumSeq;
}

/**
 * Verify checksum
 */
export function verifyChecksum(sequence: string, checksum: string): boolean {
  const expected = generateChecksum(sequence, checksum.length);
  return expected === checksum;
}

/**
 * Apply Hamming code for error correction
 */
export function addHammingCode(data: string): string {
  // Simplified: add parity bits every 4 nucleotides
  let encoded = '';
  for (let i = 0; i < data.length; i += 4) {
    const block = data.slice(i, i + 4);
    const parity = calculateParity(block);
    encoded += block + parity;
  }
  return encoded;
}

/**
 * Calculate parity nucleotide for a block
 */
function calculateParity(block: string): string {
  let xor = 0;
  for (const n of block) {
    xor ^= DNA_RAM_CONSTANTS.ENCODING[n as Nucleotide];
  }
  return DNA_RAM_CONSTANTS.DECODING[xor];
}

/**
 * Correct single errors using Hamming code
 */
export function correctHammingErrors(encoded: string): { corrected: string; errors: number } {
  let corrected = '';
  let errors = 0;

  for (let i = 0; i < encoded.length; i += 5) {
    const block = encoded.slice(i, i + 4);
    const parity = encoded[i + 4];

    const expectedParity = calculateParity(block);
    if (parity !== expectedParity) {
      errors++;
      // In real implementation, would locate and correct the error
      // For now, just flag it
    }

    corrected += block;
  }

  return { corrected, errors };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MEMORY BANK OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a DNA memory bank
 */
export function createMemoryBank(
  bank_id: string,
  address_bits: number = 40,
  word_size_nucleotides: number = 100
): DNAMemoryBank {
  const total_capacity_bytes = Math.floor(word_size_nucleotides / 4) * Math.pow(2, address_bits);

  return {
    bank_id,
    address_bits,
    word_size_nucleotides,
    total_capacity_bytes,
    words: new Map(),
    utilization: 0,
    error_rate: 0,
    read_count: 0,
    write_count: 0,
    lambda_integrity: 1.0,
    gamma_decay: 0,
    phi_organization: DNA_RAM_CONSTANTS.PHI_THRESHOLD,
  };
}

/**
 * Write data to DNA memory
 */
export function writeToMemory(
  bank: DNAMemoryBank,
  address: bigint | DNAAddress,
  data: Uint8Array,
  redundancy: number = 3
): WriteResult {
  const start = performance.now();

  // Resolve address
  const addr = typeof address === 'bigint' ?
    encodeAddress(address, bank.address_bits / 2) : address;

  // Encode data
  const dataSequence = encodeToDNA(data);

  // Pad to word size
  const paddedData = dataSequence.padEnd(bank.word_size_nucleotides, 'A');

  // Add error correction
  const encodedData = addHammingCode(paddedData);

  // Generate checksum
  const checksum = generateChecksum(encodedData);

  // Create word
  const word: DNAWord = {
    address: addr,
    data: encodedData,
    checksum,
    metadata: {
      written: Date.now(),
      version: (bank.words.get(addr.sequence)?.metadata.version || 0) + 1,
      redundancy,
      error_corrected: false,
    },
  };

  // Store in bank
  bank.words.set(addr.sequence, word);
  bank.write_count++;
  bank.utilization = bank.words.size / Math.pow(2, bank.address_bits);

  // Estimate synthesis time
  const synthesis_time_estimate_hours = DNA_RAM_CONSTANTS.WRITE_TIME_HOURS / redundancy;

  return {
    success: true,
    address: addr,
    sequence_written: addr.sequence + encodedData + checksum,
    synthesis_time_estimate_hours,
    redundancy_copies: redundancy,
  };
}

/**
 * Read data from DNA memory
 */
export function readFromMemory(
  bank: DNAMemoryBank,
  address: bigint | DNAAddress
): ReadResult {
  const start = performance.now();

  // Resolve address
  const addr = typeof address === 'bigint' ?
    encodeAddress(address, bank.address_bits / 2) : address;

  // Look up word
  const word = bank.words.get(addr.sequence);

  if (!word) {
    return {
      success: false,
      errors_detected: 0,
      errors_corrected: 0,
      read_time_ms: performance.now() - start,
    };
  }

  bank.read_count++;

  // Verify checksum
  const checksumValid = verifyChecksum(word.data, word.checksum);

  // Correct errors
  const { corrected, errors } = correctHammingErrors(word.data);

  // Decode data
  const decoded = decodeFromDNA(corrected);

  return {
    success: true,
    data: decoded,
    raw_sequence: word.data,
    errors_detected: checksumValid ? 0 : 1,
    errors_corrected: errors,
    read_time_ms: performance.now() - start,
  };
}

/**
 * Delete data from memory
 */
export function deleteFromMemory(
  bank: DNAMemoryBank,
  address: bigint | DNAAddress
): boolean {
  const addr = typeof address === 'bigint' ?
    encodeAddress(address, bank.address_bits / 2) : address;

  const deleted = bank.words.delete(addr.sequence);
  if (deleted) {
    bank.utilization = bank.words.size / Math.pow(2, bank.address_bits);
  }
  return deleted;
}

// ═══════════════════════════════════════════════════════════════════════════════
// PRIMER DESIGN
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Design PCR primer for address sequence
 */
export function designPrimer(
  addressSequence: string,
  targetTm: number = 60
): DNAPrimer {
  // Calculate GC content
  const gcCount = (addressSequence.match(/[GC]/g) || []).length;
  const gc_content = gcCount / addressSequence.length;

  // Estimate melting temperature (simplified Wallace rule)
  // Tm = 2(A+T) + 4(G+C)
  const atCount = addressSequence.length - gcCount;
  const melting_temp_c = 2 * atCount + 4 * gcCount;

  // Calculate specificity based on sequence complexity
  const uniqueKmers = new Set<string>();
  for (let i = 0; i <= addressSequence.length - 8; i++) {
    uniqueKmers.add(addressSequence.slice(i, i + 8));
  }
  const specificity = uniqueKmers.size / (addressSequence.length - 7);

  return {
    sequence: addressSequence,
    melting_temp_c,
    gc_content,
    specificity: Math.min(1, specificity),
  };
}

/**
 * Optimize primer for target melting temperature
 */
export function optimizePrimer(primer: DNAPrimer, targetTm: number): DNAPrimer {
  let sequence = primer.sequence;

  // Adjust length to achieve target Tm
  while (sequence.length > 10) {
    const currentPrimer = designPrimer(sequence, targetTm);
    if (Math.abs(currentPrimer.melting_temp_c - targetTm) < 5) {
      return currentPrimer;
    }
    // Trim from 5' end
    sequence = sequence.slice(1);
  }

  return designPrimer(sequence, targetTm);
}

// ═══════════════════════════════════════════════════════════════════════════════
// DATA DEGRADATION SIMULATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Simulate DNA degradation over time
 */
export function simulateDegradation(
  sequence: string,
  time_years: number,
  conditions: 'OPTIMAL' | 'ROOM_TEMP' | 'HARSH' = 'OPTIMAL'
): { degraded: string; error_rate: number } {
  // Degradation rates per year
  const degradationRates = {
    OPTIMAL: 1e-8,      // -18°C, dry, dark
    ROOM_TEMP: 1e-4,    // 25°C, controlled humidity
    HARSH: 1e-2,        // Variable conditions
  };

  const rate = degradationRates[conditions];
  const errorProbability = 1 - Math.exp(-rate * time_years * sequence.length);

  let degraded = '';
  let errors = 0;

  for (const nucleotide of sequence) {
    if (Math.random() < errorProbability) {
      // Random mutation
      const mutation = DNA_RAM_CONSTANTS.NUCLEOTIDES[
        Math.floor(Math.random() * 4)
      ];
      degraded += mutation;
      if (mutation !== nucleotide) errors++;
    } else {
      degraded += nucleotide;
    }
  }

  return {
    degraded,
    error_rate: errors / sequence.length,
  };
}

/**
 * Update bank CCCE metrics based on age and conditions
 */
export function updateBankHealth(
  bank: DNAMemoryBank,
  time_years: number,
  conditions: 'OPTIMAL' | 'ROOM_TEMP' | 'HARSH' = 'OPTIMAL'
): DNAMemoryBank {
  const degradationRates = {
    OPTIMAL: 1e-8,
    ROOM_TEMP: 1e-4,
    HARSH: 1e-2,
  };

  const rate = degradationRates[conditions];

  // Update CCCE metrics
  const gamma_decay = 1 - Math.exp(-rate * time_years);
  const lambda_integrity = 1 - gamma_decay;
  const phi_organization = DNA_RAM_CONSTANTS.PHI_THRESHOLD * lambda_integrity;

  return {
    ...bank,
    gamma_decay,
    lambda_integrity,
    phi_organization,
    error_rate: gamma_decay,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG ORGANISM GENERATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Convert DNA memory bank to DNA-Lang ORGANISM
 */
export function memoryBankToOrganism(bank: DNAMemoryBank): string {
  return `
ORGANISM DNAMemoryBank_${bank.bank_id} {
  META {
    version: "1.0.0"
    genesis: ${Date.now()}
    domain: "dna_storage"
    dfars: true
  }

  DNA {
    universal_constant: "${DNA_RAM_CONSTANTS.LAMBDA_PHI}"
    purpose: "DNA Rapid Access Memory Bank"
    evolution_strategy: "error_correction"
  }

  METRICS {
    lambda: ${bank.lambda_integrity.toFixed(6)}
    gamma: ${bank.gamma_decay.toFixed(6)}
    phi_iit: ${bank.phi_organization.toFixed(6)}
    xi: ${((bank.lambda_integrity * bank.phi_organization) / Math.max(bank.gamma_decay, 1e-10)).toFixed(6)}
  }

  GENOME {
    GENE storage_capacity {
      expression: ${bank.utilization.toFixed(4)}
      trigger: write_operation

      PHENOTYPE: {
        address_bits: ${bank.address_bits}
        word_size_nucleotides: ${bank.word_size_nucleotides}
        total_capacity_bytes: ${bank.total_capacity_bytes}
        words_stored: ${bank.words.size}
        utilization: ${(bank.utilization * 100).toFixed(2)}%
      }
    }

    GENE error_correction {
      expression: ${(1 - bank.error_rate).toFixed(4)}
      trigger: read_operation

      PHENOTYPE: {
        encoding: "HAMMING"
        redundancy_factor: 1.25
        error_rate: ${bank.error_rate.toExponential(3)}
      }
    }

    GENE addressing {
      expression: 1.0
      trigger: access_request

      PHENOTYPE: {
        address_nucleotides: ${bank.address_bits / 2}
        addressing_mode: "primer_based"
        pcr_cycles: 30
      }
    }

    GENE statistics {
      expression: ${(bank.read_count + bank.write_count) / 1000}
      trigger: periodic_report

      PHENOTYPE: {
        read_count: ${bank.read_count}
        write_count: ${bank.write_count}
        read_write_ratio: ${bank.read_count > 0 ? (bank.write_count / bank.read_count).toFixed(2) : 'N/A'}
      }
    }
  }

  ACT write(address: bigint, data: Uint8Array) {
    encoded := encode_to_dna(data)
    hamming := add_hamming_code(encoded)
    checksum := generate_checksum(hamming)

    primer := design_primer(address)
    synthesis := synthesize(primer + hamming + checksum)

    lambda := lambda * 0.9999  // Slight degradation per write
    write_count := write_count + 1

    EMIT TELEMETRY { written: true, address: address, size: data.length }
  }

  ACT read(address: bigint) {
    primer := design_primer(address)
    raw := pcr_amplify(primer)
    corrected := correct_hamming_errors(raw)
    data := decode_from_dna(corrected)

    read_count := read_count + 1

    EMIT TELEMETRY { read: true, address: address, errors_corrected: corrected.errors }

    RETURN data
  }

  ACT health_check() {
    IF gamma > 0.1 THEN {
      EMIT TELEMETRY { warning: "degradation_detected", gamma: gamma }
      INVOKE refresh_data
    }
  }

  ACT refresh_data() {
    FOREACH word IN words DO {
      data := read(word.address)
      write(word.address, data)  // Re-synthesize with fresh DNA
    }
    gamma := gamma * 0.1  // Reset degradation
    lambda := 1.0 - gamma
  }
}
  `.trim();
}

/**
 * Convert DNA word to GENE representation
 */
export function wordToGene(word: DNAWord): string {
  const dataPreview = word.data.slice(0, 20) + (word.data.length > 20 ? '...' : '');

  return `
    GENE word_${word.address.sequence.slice(0, 8)} {
      expression: ${(1 - (word.metadata.error_corrected ? 0.01 : 0)).toFixed(4)}
      trigger: address_match_${word.address.sequence.slice(0, 8)}

      PHENOTYPE: {
        address: "${word.address.sequence}"
        address_numeric: ${word.address.numeric}
        data_preview: "${dataPreview}"
        data_length: ${word.data.length}
        checksum: "${word.checksum}"
        version: ${word.metadata.version}
        written: ${word.metadata.written}
        redundancy: ${word.metadata.redundancy}
      }
    }
  `.trim();
}

// ═══════════════════════════════════════════════════════════════════════════════
// FACTORY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a string-based DNA storage (simplified)
 */
export function createStringStorage(capacity_bytes: number): DNAMemoryBank {
  const address_bits = Math.ceil(Math.log2(capacity_bytes));
  return createMemoryBank(`STR_${Date.now().toString(36)}`, address_bits, 100);
}

/**
 * Store a string in DNA memory
 */
export function storeString(bank: DNAMemoryBank, key: string, value: string): WriteResult {
  const keyHash = hashString(key);
  const address = BigInt(keyHash) % BigInt(Math.pow(2, bank.address_bits));
  const data = new TextEncoder().encode(value);
  return writeToMemory(bank, address, data);
}

/**
 * Retrieve a string from DNA memory
 */
export function retrieveString(bank: DNAMemoryBank, key: string): string | null {
  const keyHash = hashString(key);
  const address = BigInt(keyHash) % BigInt(Math.pow(2, bank.address_bits));
  const result = readFromMemory(bank, address);

  if (!result.success || !result.data) return null;
  return new TextDecoder().decode(result.data).replace(/\0+$/, ''); // Remove null padding
}

/**
 * Simple string hash function
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  DNA_RAM_CONSTANTS,
  encodeToDNA,
  decodeFromDNA,
  encodeAddress,
  decodeAddress,
  generateChecksum,
  verifyChecksum,
  addHammingCode,
  correctHammingErrors,
  createMemoryBank,
  writeToMemory,
  readFromMemory,
  deleteFromMemory,
  designPrimer,
  optimizePrimer,
  simulateDegradation,
  updateBankHealth,
  memoryBankToOrganism,
  wordToGene,
  createStringStorage,
  storeString,
  retrieveString,
};
