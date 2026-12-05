# Invoice GST and total fix — evidence

## Prompt basis

The ticket asked for invoices to match checkout: use each line's HSN GST slab, apply the coupon discount (including its cap) before tax, and show the same subtotal, GST, and total as checkout. The requested examples were orders #1001, #1002, #1004, and #1008.

## Reproduced behavior

Before the fix, the isolated app returned these figures for order #1004 (SAVE10 on ₹2,240 of HSN 1508 goods):

| Source | Subtotal | Discount | GST | Total |
| --- | ---: | ---: | ---: | ---: |
| Invoice before fix | ₹2,240.00 | ₹264.32 | ₹403.20 | ₹2,378.88 |
| Checkout | ₹2,240.00 | ₹150.00 | ₹104.50 | ₹2,194.50 |

The invoice used a tax-inclusive coupon basis and did not honor checkout's ₹150 coupon cap in the same way.

## Verification after fix

The fixed invoice calculation uses the checkout coupon and tax helpers. In the isolated app, order #1004 then produced the same subtotal, discount, GST, and total as checkout: ₹2,240.00, ₹150.00, ₹104.50, and ₹2,194.50. Its invoice line showed HSN 1508 at 5% GST with ₹104.50 line tax.

`node --test` passed all 7 tests: four characterization cases for orders #1001, #1002, #1004, and #1008, one checkout-parity test, and two targeted coupon/GST tests. The correct-behavior tests were observed failing before the fix.

## Data integrity

The original `data/db.json` SHA-256 was recorded as `5EB8A81A552CA87E4D0A1A5C78AE0312AF93E45CB70F490470A761460C141B09` and matched after verification. `package-lock.json` was absent before and after. The reproduction and fixed-app checks used temporary project copies.
