import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("SwapModule", (m) => {
  const swap = m.contract("Swap");

  return { swap };
});
