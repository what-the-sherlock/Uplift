/**
 * Shortens an Ethereum address for display purposes.
 * @param address The full Ethereum address string.
 * @param chars The number of characters to show at the beginning and end.
 * @returns A shortened address string like "0x1234...5678".
 */
export const shortenAddress = (address: string, chars = 4): string => {
  if (!address) return '';
  const prefix = address.substring(0, chars + 2);
  const suffix = address.substring(address.length - chars);
  return `${prefix}...${suffix}`;
};