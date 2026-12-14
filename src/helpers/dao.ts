import { Address, BigInt, Bytes } from "@graphprotocol/graph-ts";
import { DAOValues } from "../../generated/schema";
import { stampUpdate } from "./metadata";

export const ETH_FEE_ASSET = "ETH";
export const SSV_FEE_ASSET = "SSV";

export function createDefaultDAOValues(
  address: Address,
  blockNumber: BigInt,
  blockTimestamp: BigInt,
  transactionHash: Bytes,
): DAOValues {
  let dao = new DAOValues(address);

  dao.networkFee = BigInt.zero();
  dao.networkFeeIndex = BigInt.zero();
  dao.networkFeeIndexBlockNumber = BigInt.zero();
  dao.liquidationThreshold = BigInt.zero();
  dao.minimumLiquidationCollateral = BigInt.zero();
  dao.networkFeeSSV = BigInt.zero();
  dao.networkFeeIndexSSV = BigInt.zero();
  dao.networkFeeIndexBlockNumberSSV = BigInt.zero();
  dao.liquidationThresholdSSV = BigInt.fromI32(214800);
  dao.minimumLiquidationCollateralSSV = BigInt.fromString("1000000000000000000");
  dao.operatorFeeIncreaseLimit = BigInt.zero();
  dao.declareOperatorFeePeriod = BigInt.zero();
  dao.executeOperatorFeePeriod = BigInt.zero();
  dao.operatorMaximumFee = BigInt.zero();
  dao.operatorMaximumFeeSSV = BigInt.zero();
  dao.validatorsPerOperatorLimit = BigInt.fromI32(3000);
  dao.accEthPerShare = BigInt.zero();
  dao.newFeesWei = BigInt.zero();
  dao.quorum = 0;
  dao.version = "v1.2.0";
  dao.latestMerkleRoot = Bytes.empty();
  dao.totalAccounts = BigInt.zero();
  dao.totalOperators = BigInt.zero();
  dao.totalValidators = BigInt.zero();
  dao.totalEffectiveBalance = BigInt.zero();
  dao.effectiveBalanceETH = BigInt.zero();
  dao.validatorsAdded = BigInt.zero();
  dao.validatorsRemoved = BigInt.zero();
  dao.operatorsAdded = BigInt.zero();
  dao.operatorsRemoved = BigInt.zero();
  stampUpdate(dao, blockNumber, blockTimestamp, transactionHash);

  return dao;
}

export function usesEthFeeRegime(dao: DAOValues): bool {
  return compareSemver(dao.version, "v2.0.0") >= 0;
}

export function getInitialClusterFeeAsset(dao: DAOValues): string {
  return usesEthFeeRegime(dao) ? ETH_FEE_ASSET : SSV_FEE_ASSET;
}

export function legacyDaoFeeEventTargetsPrimaryFields(dao: DAOValues): bool {
  // From v2.0.0, the legacy event names update the primary (ETH) fee fields.
  return usesEthFeeRegime(dao);
}

// Compares "vMAJOR.MINOR.PATCH" versions; a missing or non-numeric part counts as 0.
export function compareSemver(version1: string, version2: string): i32 {
  const parts1 = version1.replace("v", "").split(".");
  const parts2 = version2.replace("v", "").split(".");

  for (let i = 0; i < 3; i++) {
    const part1 = versionPart(parts1, i);
    const part2 = versionPart(parts2, i);
    if (part1 != part2) return part1 > part2 ? 1 : -1;
  }
  return 0;
}

function versionPart(parts: string[], index: i32): i32 {
  if (index >= parts.length) return 0;
  const value = parseInt(parts[index]);
  return isNaN(value) ? 0 : <i32>value;
}
