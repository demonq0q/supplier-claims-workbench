import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateShortageClaimAmount } from "./shortage.ts";

describe("calculateShortageClaimAmount", () => {
  it("calculates a shortage claim in integer cents", () => {
    assert.deepEqual(
      calculateShortageClaimAmount({
        orderedQuantity: 20,
        receivedQuantity: 18,
        unitCostCents: 1_200,
      }),
      {
        shortageQuantity: 2,
        claimAmountCents: 2_400,
      },
    );
  });

  it("returns zero when the full order was received", () => {
    assert.deepEqual(
      calculateShortageClaimAmount({
        orderedQuantity: 20,
        receivedQuantity: 20,
        unitCostCents: 1_200,
      }),
      {
        shortageQuantity: 0,
        claimAmountCents: 0,
      },
    );
  });

  it("returns zero for a free item", () => {
    assert.deepEqual(
      calculateShortageClaimAmount({
        orderedQuantity: 20,
        receivedQuantity: 18,
        unitCostCents: 0,
      }),
      {
        shortageQuantity: 2,
        claimAmountCents: 0,
      },
    );
  });

  it("is deterministic for the same input", () => {
    const input = {
      orderedQuantity: 9,
      receivedQuantity: 4,
      unitCostCents: 375,
    };

    assert.deepEqual(
      calculateShortageClaimAmount(input),
      calculateShortageClaimAmount(input),
    );
  });

  it("rejects negative, fractional, and unsafe integer inputs", () => {
    const invalidInputs = [
      ["orderedQuantity", -1, 0, 100],
      ["receivedQuantity", 1, -1, 100],
      ["unitCostCents", 1, 0, -1],
      ["orderedQuantity", 1.5, 0, 100],
      ["receivedQuantity", 2, 0.5, 100],
      ["unitCostCents", 1, 0, 99.5],
      ["orderedQuantity", Number.MAX_SAFE_INTEGER + 1, 0, 100],
    ];

    for (const [field, orderedQuantity, receivedQuantity, unitCostCents] of invalidInputs) {
      assert.throws(
        () =>
          calculateShortageClaimAmount({
            orderedQuantity,
            receivedQuantity,
            unitCostCents,
          }),
        new RegExp(`${field} must be a non-negative safe integer\\.`),
      );
    }
  });

  it("rejects received quantity greater than ordered quantity", () => {
    assert.throws(
      () =>
        calculateShortageClaimAmount({
          orderedQuantity: 10,
          receivedQuantity: 11,
          unitCostCents: 500,
        }),
      /receivedQuantity cannot exceed orderedQuantity for a shortage claim\./,
    );
  });

  it("rejects a claim amount outside the safe integer range", () => {
    assert.throws(
      () =>
        calculateShortageClaimAmount({
          orderedQuantity: 2,
          receivedQuantity: 0,
          unitCostCents: Number.MAX_SAFE_INTEGER,
        }),
      /claimAmountCents exceeds the safe integer range\./,
    );
  });
});
