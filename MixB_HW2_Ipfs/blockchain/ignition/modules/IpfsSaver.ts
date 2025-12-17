import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("IpfsSaverModule", (m) => {
  const saver = m.contract("IpfsSaver");

  return { saver };
});
