# Atlas Commerce seller and admin redesign

final result: blocked

## Reference and scope
Source visual truth: supplied 1000265860.jpg, 1000265861.jpg, and 1000265859.jpg (1536px-wide desktop references). Reference direction: soft grey navigation, white workspace, purple primary actions, subtle borders, compact tables, grouped detail panels, and a form with a separate preview region. Commerce data and terminology intentionally replace the HR/invoice example content.

Implemented both workspace shells and shared live order overview; refreshed existing seller commerce screens and shared form components. Product creation now has responsive form/preview columns and a live summary. Seller order CSV export works; order/product metrics are derived from API data. Existing server authentication is retained.

## Evidence and limits
- Seller /dashboard, /dashboard/orders, and /dashboard/create-product compile and return HTTP 200 in Next.js 16.1.6.
- Admin /dashboard and /dashboard/orders compile and return HTTP 200 in Next.js 15.1.8.
- New shared components and changed workflows show no new TypeScript diagnostics. Full project typechecks remain blocked by existing emoji-picker / React type mismatch in seller, and legacy admin login input props, customization null checks, map/chart React types.
- git diff --check passes.
- Browser-rendered implementation screenshot: unavailable.
- Browser navigation to the local relay returned “Site Unavailable. Unable to access this site.” The relay was restarted, but the browser still could not reach it.
- Viewport, density normalization, full-view comparison, and focused comparison: blocked without a browser capture.
- Browser primary interaction checks and console inspection: blocked. HTTP route compilation is not visual verification.
- Temporary sample API responses exist only in the separate local preview harness, outside the repository. Production pages use existing authenticated APIs.

## Fidelity surfaces pending browser comparison
1. Typography: consistent system sans serif, 26px page headings, readable table text; requires rendered comparison.
2. Spacing: shared sidebar/header, 18–24px spacing, responsive metrics and content grids; requires rendered desktop/mobile checks.
3. Colors: purple accent, white canvas, neutral borders, green/orange/red semantic statuses; requires contrast and visible-state checks.
4. Assets: existing product uploads and Lucide icons retained; unrelated HR avatars/logos are intentionally excluded.
5. Copy: commerce-specific tasks, real data, explicit loading/error/empty states; requires interaction review.

## Follow-up gate
Obtain seller/admin desktop and mobile screenshots, compare side by side with supplied references, test search/status/period/sort/navigation/store switching/product preview/CSV download, inspect console, then resolve P0–P2 findings before marking passed. No screenshot fidelity or deployment completion is claimed.
