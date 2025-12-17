import { Builder } from '@ton/core'
import { Slice } from '@ton/core'
import { beginCell } from '@ton/core'
import { BitString } from '@ton/core'
import { Cell } from '@ton/core'
import { Address } from '@ton/core'
import { ExternalAddress } from '@ton/core'
import { Dictionary } from '@ton/core'
import { DictionaryValue } from '@ton/core'
import { TupleItem } from '@ton/core'
import { parseTuple } from '@ton/core'
import { serializeTuple } from '@ton/core'
export function bitLen(n: number) {
    return n.toString(2).length;
}

export interface Bool {
    readonly kind: 'Bool';
    readonly value: boolean;
}

export function loadBool(slice: Slice): Bool {
    if (slice.remainingBits >= 1) {
        let value = slice.loadUint(1);
        return {
            kind: 'Bool',
            value: value == 1
        }

    }
    throw new Error('Expected one of "BoolFalse" in loading "BoolFalse", but data does not satisfy any constructor');
}

export function storeBool(bool: Bool): (builder: Builder) => void {
    return ((builder: Builder) => {
        builder.storeUint(bool.value ? 1: 0, 1);
    })

}



export function loadBoolFalse(slice: Slice): Bool {
  if (((slice.remainingBits >= 1) && (slice.preloadUint(1) == 0b0))) {
      slice.loadUint(1);
      return {
          kind: 'Bool',
          value: false
      }

  }
  throw new Error('Expected one of "BoolFalse" in loading "BoolFalse", but data does not satisfy any constructor');
}

export function loadBoolTrue(slice: Slice): Bool {
  if (((slice.remainingBits >= 1) && (slice.preloadUint(1) == 0b1))) {
      slice.loadUint(1);
      return {
          kind: 'Bool',
          value: true
      }

  }
  throw new Error('Expected one of "BoolTrue" in loading "BoolTrue", but data does not satisfy any constructor');
}

export function copyCellToBuilder(from: Cell, to: Builder): void {
    let slice = from.beginParse();
    to.storeBits(slice.loadBits(slice.remainingBits));
    while (slice.remainingRefs) {
        to.storeRef(slice.loadRef());
    }
}
// ed25519_pubkey#8e81278a pubkey:bits256 = SigPubKey;

export interface SigPubKey {
    readonly kind: 'SigPubKey';
    readonly pubkey: Buffer;
}

// validator_addr#73 public_key:SigPubKey weight:uint64 adnl_addr:bits256 = ValidatorDescr;

export interface ValidatorDescr {
    readonly kind: 'ValidatorDescr';
    readonly public_key: SigPubKey;
    readonly weight: bigint;
    readonly adnl_addr: Buffer;
}

/*
validators_ext#12 utime_since:uint32 utime_until:uint32 
  total:(## 16) main:(## 16) { main <= total } { main >= 1 } 
  total_weight:uint64 list:(HashmapE 16 ValidatorDescr) = ValidatorSet;
*/

export interface ValidatorSet {
    readonly kind: 'ValidatorSet';
    readonly utime_since: number;
    readonly utime_until: number;
    readonly total: number;
    readonly main: number;
    readonly total_weight: bigint;
    readonly list: Dictionary<number, ValidatorDescr>;
}

// _ cur_validators:ValidatorSet = ConfigParam 34;

export interface ConfigParam {
    readonly kind: 'ConfigParam';
    readonly cur_validators: ValidatorSet;
}

// ed25519_pubkey#8e81278a pubkey:bits256 = SigPubKey;

export function loadSigPubKey(slice: Slice): SigPubKey {
    if (((slice.remainingBits >= 32) && (slice.preloadUint(32) == 0x8e81278a))) {
        slice.loadUint(32);
        let pubkey: Buffer = slice.loadBuffer((256 / 8));
        return {
            kind: 'SigPubKey',
            pubkey: pubkey,
        }

    }
    throw new Error('Expected one of "SigPubKey" in loading "SigPubKey", but data does not satisfy any constructor');
}

export function storeSigPubKey(sigPubKey: SigPubKey): (builder: Builder) => void {
    return ((builder: Builder) => {
        builder.storeUint(0x8e81278a, 32);
        builder.storeBuffer(sigPubKey.pubkey, (256 / 8));
    })

}

// validator_addr#73 public_key:SigPubKey weight:uint64 adnl_addr:bits256 = ValidatorDescr;

export function loadValidatorDescr(slice: Slice): ValidatorDescr {
    if (((slice.remainingBits >= 8) && (slice.preloadUint(8) == 0x73))) {
        slice.loadUint(8);
        let public_key: SigPubKey = loadSigPubKey(slice);
        let weight: bigint = slice.loadUintBig(64);
        let adnl_addr: Buffer = slice.loadBuffer((256 / 8));
        return {
            kind: 'ValidatorDescr',
            public_key: public_key,
            weight: weight,
            adnl_addr: adnl_addr,
        }

    }
    throw new Error('Expected one of "ValidatorDescr" in loading "ValidatorDescr", but data does not satisfy any constructor');
}

export function storeValidatorDescr(validatorDescr: ValidatorDescr): (builder: Builder) => void {
    return ((builder: Builder) => {
        builder.storeUint(0x73, 8);
        storeSigPubKey(validatorDescr.public_key)(builder);
        builder.storeUint(validatorDescr.weight, 64);
        builder.storeBuffer(validatorDescr.adnl_addr, (256 / 8));
    })

}

/*
validators_ext#12 utime_since:uint32 utime_until:uint32 
  total:(## 16) main:(## 16) { main <= total } { main >= 1 } 
  total_weight:uint64 list:(HashmapE 16 ValidatorDescr) = ValidatorSet;
*/

export function loadValidatorSet(slice: Slice): ValidatorSet {
    if (((slice.remainingBits >= 8) && (slice.preloadUint(8) == 0x12))) {
        slice.loadUint(8);
        let utime_since: number = slice.loadUint(32);
        let utime_until: number = slice.loadUint(32);
        let total: number = slice.loadUint(16);
        let main: number = slice.loadUint(16);
        let total_weight: bigint = slice.loadUintBig(64);
        let list: Dictionary<number, ValidatorDescr> = Dictionary.load(Dictionary.Keys.Uint(16), {
            serialize: () => { throw new Error('Not implemented') },
            parse: loadValidatorDescr,
        }, slice);
        if ((!(main <= total))) {
            throw new Error('Condition (main <= total) is not satisfied while loading "ValidatorSet" for type "ValidatorSet"');
        }
        if ((!(main >= 1))) {
            throw new Error('Condition (main >= 1) is not satisfied while loading "ValidatorSet" for type "ValidatorSet"');
        }
        return {
            kind: 'ValidatorSet',
            utime_since: utime_since,
            utime_until: utime_until,
            total: total,
            main: main,
            total_weight: total_weight,
            list: list,
        }

    }
    throw new Error('Expected one of "ValidatorSet" in loading "ValidatorSet", but data does not satisfy any constructor');
}

export function storeValidatorSet(validatorSet: ValidatorSet): (builder: Builder) => void {
    return ((builder: Builder) => {
        builder.storeUint(0x12, 8);
        builder.storeUint(validatorSet.utime_since, 32);
        builder.storeUint(validatorSet.utime_until, 32);
        builder.storeUint(validatorSet.total, 16);
        builder.storeUint(validatorSet.main, 16);
        builder.storeUint(validatorSet.total_weight, 64);
        builder.storeDict(validatorSet.list, Dictionary.Keys.Uint(16), {
            serialize: ((arg: ValidatorDescr, builder: Builder) => {
            storeValidatorDescr(arg)(builder);
        }),
            parse: () => { throw new Error('Not implemented') },
        });
        if ((!(validatorSet.main <= validatorSet.total))) {
            throw new Error('Condition (validatorSet.main <= validatorSet.total) is not satisfied while loading "ValidatorSet" for type "ValidatorSet"');
        }
        if ((!(validatorSet.main >= 1))) {
            throw new Error('Condition (validatorSet.main >= 1) is not satisfied while loading "ValidatorSet" for type "ValidatorSet"');
        }
    })

}

// _ cur_validators:ValidatorSet = ConfigParam 34;

export function loadConfigParam(slice: Slice, arg0: number): ConfigParam {
    let cur_validators: ValidatorSet = loadValidatorSet(slice);
    return {
        kind: 'ConfigParam',
        cur_validators: cur_validators,
    }

}

export function storeConfigParam(configParam: ConfigParam): (builder: Builder) => void {
    return ((builder: Builder) => {
        storeValidatorSet(configParam.cur_validators)(builder);
    })

}

