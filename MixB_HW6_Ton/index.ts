import axios from "axios";
import { Cell } from "@ton/core";
import { loadValidatorSet } from "./validator_set.js";

const TONCENTER_API = "https://toncenter.com/api/v2";

async function getValidatorsForBlock(seqno: number) {
  const headers: Record<string, string> = {};

  const res = await axios.get(`${TONCENTER_API}/getConfigParam`, {
    headers,
    params: {
      config_id: 34,
      seqno
    },
    timeout: 10_000
  });

  if (!res.data?.ok) {
    throw new Error(JSON.stringify(res.data));
  }

  const base64Data = res.data.result.config.bytes;
  const cell = Cell.fromBoc(Buffer.from(base64Data, 'base64'))[0];
  const valSet = loadValidatorSet(cell.beginParse());

  return valSet;
}

(async () => {
  const blockSeqno = 55034333;
  const validators = await getValidatorsForBlock(blockSeqno);
  console.log(validators);

  console.log(`Validators for block ${blockSeqno}:`);
  for (const v of validators.list.values()) {
    console.log({
      public_key: v.public_key.pubkey,
      weight: BigInt(v.weight).toString(),
      adnl_addr: v.adnl_addr
    });
  }
})();
