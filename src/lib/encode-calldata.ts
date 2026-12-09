/** Minimal ABI encoding for common ERC-20 selectors (no external ABI libs). */

const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;

export function isAddress(value: string): boolean {
  return ADDRESS_RE.test(value.trim());
}

function padAddress(address: string): string {
  return address.trim().toLowerCase().slice(2).padStart(64, "0");
}

function padUint256(decimal: string): string {
  const trimmed = decimal.trim();
  if (!/^(0|[1-9]\d*)$/.test(trimmed)) {
    throw new TypeError("amount must be a base-10 uint256 string");
  }
  const hex = BigInt(trimmed).toString(16);
  if (hex.length > 64) {
    throw new TypeError("amount exceeds uint256");
  }
  return hex.padStart(64, "0");
}

/** ERC-20 / shared approve(address,uint256) */
export function encodeApprove(spender: string, amount: string): string {
  if (!isAddress(spender)) throw new TypeError("invalid spender");
  return `0x095ea7b3${padAddress(spender)}${padUint256(amount)}`;
}

/** ERC-20 transfer(address,uint256) */
export function encodeTransfer(to: string, amount: string): string {
  if (!isAddress(to)) throw new TypeError("invalid recipient");
  return `0xa9059cbb${padAddress(to)}${padUint256(amount)}`;
}

export const UNLIMITED_UINT256 =
  "115792089237316195423570985008687907853269984665640564039457584007913129639935";

export const EXAMPLE_SPENDER = "0x3333333333333333333333333333333333333333";
export const EXAMPLE_RECIPIENT = "0x1111111111111111111111111111111111111111";
