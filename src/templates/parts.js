export const flattenParts = (parts) =>
  parts.flatMap((part) => [
    part,
    ...flattenParts(part.part ? [part.part] : []),
    ...flattenParts(part.parts ?? []),
  ]);
