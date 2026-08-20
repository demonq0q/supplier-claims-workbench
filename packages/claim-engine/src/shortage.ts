export type ShortageClaimInput = Readonly<{
  orderedQuantity: number;
  receivedQuantity: number;
  unitCostCents: number;
}>;

export type ShortageClaimResult = Readonly<{
  shortageQuantity: number;
  claimAmountCents: number;
}>;

function assertNonNegativeSafeInteger(value: number, field: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${field} must be a non-negative safe integer.`);
  }
}

export function calculateShortageClaimAmount(
  input: ShortageClaimInput,
): ShortageClaimResult {
  const { orderedQuantity, receivedQuantity, unitCostCents } = input;

  assertNonNegativeSafeInteger(orderedQuantity, "orderedQuantity");
  assertNonNegativeSafeInteger(receivedQuantity, "receivedQuantity");
  assertNonNegativeSafeInteger(unitCostCents, "unitCostCents");

  if (receivedQuantity > orderedQuantity) {
    throw new RangeError(
      "receivedQuantity cannot exceed orderedQuantity for a shortage claim.",
    );
  }

  const shortageQuantity = orderedQuantity - receivedQuantity;

  // Integer cents prevent floating-point rounding from changing a claim amount.
  const claimAmountCents = shortageQuantity * unitCostCents;

  if (!Number.isSafeInteger(claimAmountCents)) {
    throw new RangeError("claimAmountCents exceeds the safe integer range.");
  }

  return { shortageQuantity, claimAmountCents };
}
