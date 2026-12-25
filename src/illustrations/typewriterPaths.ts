export const typewriterPaths = [
  'M102 16h96v70h-96z',
  'M112 26h76v50h-76z',
  'M92 76h116v18H92z',
  'M56 94h188l20 61H36z',
  'M69 104h162l-5 15H74z',
  'M70 128h160',
  'M84 146h132',
  'M75 155v9m150-9v9',
  'M42 145h14m188 0h14',
  'M118 89v-6m64 6v-6',
  'M46 51h20m-10-10v20m197-10h-20m10-10v20',
] as const

export function getTypewriterKeys() {
  return Array.from({ length: 5 }, (_, row) =>
    Array.from({ length: 7 }, (_, column) => ({
      cx: 87 + column * 20 + (row % 2) * 4,
      cy: 106 + row * 8,
      r: 2.2,
    })),
  ).flat()
}
