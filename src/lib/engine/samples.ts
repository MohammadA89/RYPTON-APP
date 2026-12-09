/** Labeled demo payloads — never presented as live analysis without a real scan. */
export const SAMPLE_UNLIMITED_APPROVE = {
  chainId: 1,
  transaction: {
    to: "0x2222222222222222222222222222222222222222",
    value: "0",
    data: "0x095ea7b3000000000000000000000000333333333333333333333333333333333333333300ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
  },
  context: { origin: "https://demo.invalid" },
  options: { simulate: false },
};

export const SAMPLE_NATIVE_TRANSFER = {
  chainId: 1,
  transaction: {
    to: "0x1111111111111111111111111111111111111111",
    value: "1000000000000000000",
    data: "0x",
  },
  context: { origin: "https://demo.invalid" },
  options: { simulate: false },
};

export const SAMPLE_EIP2612_PERMIT = {
  chainId: 1,
  signer: "0x5555555555555555555555555555555555555555",
  payload: {
    kind: "eip712" as const,
    typedData: {
      domain: {
        name: "Token",
        version: "1",
        chainId: 1,
        verifyingContract: "0x2222222222222222222222222222222222222222",
      },
      types: {
        Permit: [
          { name: "owner", type: "address" },
          { name: "spender", type: "address" },
          { name: "value", type: "uint256" },
          { name: "nonce", type: "uint256" },
          { name: "deadline", type: "uint256" },
        ],
      },
      primaryType: "Permit",
      message: {
        owner: "0x5555555555555555555555555555555555555555",
        spender: "0x3333333333333333333333333333333333333333",
        value: "1000",
        nonce: "0",
        deadline: "2000000000",
      },
    },
  },
  context: { origin: "https://demo.invalid" },
};
