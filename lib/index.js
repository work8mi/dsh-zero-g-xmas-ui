/**
 * dsh-zero-g-xmas-ui — host half.
 *
 * Intentionally a lightweight no-op loader entry: all theme tokens,
 * composer snow-cap styling, zero-gravity snowfall canvas, and floating
 * settings popover live in the browser half (`./client`), which DSH's
 * client module loader automatically attaches via `dsh.client` in package.json.
 */

export const name = 'dsh-zero-g-xmas-ui';

/** Host entry point required by Cordis plugin resolution. */
export function apply() {}
