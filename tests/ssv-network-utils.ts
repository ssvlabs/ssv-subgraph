import { newMockEvent } from "matchstick-as"
import { Address, BigInt, Bytes, ethereum } from "@graphprotocol/graph-ts"
import {
  ClusterBalanceUpdated,
  ClusterDeposited,
  ClusterLiquidated,
  ClusterMigratedToETH,
  ClusterReactivated,
  LiquidationThresholdPeriodUpdated,
  NetworkFeeUpdated,
  OperatorFeeDeclared,
  OperatorAdded,
  OperatorWithdrawn,
  OracleReplaced,
  OperatorWhitelistUpdated,
  OperatorWhitelistingContractUpdated,
  QuorumUpdated,
  SSVNetworkUpgradeBlock,
  ValidatorAdded,
  ValidatorRemoved,
  ClusterWithdrawn,
} from "../generated/SSVNetwork/SSVNetwork"

export function setEventMetadata(
  event: ethereum.Event,
  address: Address,
  blockNumber: i32,
  blockTimestamp: i32,
  logIndex: i32,
  transactionHash: string,
): void {
  event.address = address
  event.block.number = BigInt.fromI32(blockNumber)
  event.block.timestamp = BigInt.fromI32(blockTimestamp)
  event.logIndex = BigInt.fromI32(logIndex)
  event.transaction.hash = Bytes.fromHexString(transactionHash) as Bytes
}

export function createClusterSnapshot(
  validatorCount: BigInt,
  networkFeeIndex: BigInt,
  index: BigInt,
  active: boolean,
  balance: BigInt,
): ethereum.Tuple {
  let cluster = new ethereum.Tuple()

  cluster.push(ethereum.Value.fromUnsignedBigInt(validatorCount))
  cluster.push(ethereum.Value.fromUnsignedBigInt(networkFeeIndex))
  cluster.push(ethereum.Value.fromUnsignedBigInt(index))
  cluster.push(ethereum.Value.fromBoolean(active))
  cluster.push(ethereum.Value.fromUnsignedBigInt(balance))

  return cluster
}

export function createClusterBalanceUpdatedEvent(
  owner: Address,
  operatorIds: BigInt[],
  blockNum: BigInt,
  effectiveBalance: BigInt,
  cluster: ethereum.Tuple,
): ClusterBalanceUpdated {
  let event = changetype<ClusterBalanceUpdated>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorIds",
      ethereum.Value.fromUnsignedBigIntArray(operatorIds),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("blockNum", ethereum.Value.fromUnsignedBigInt(blockNum)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "effectiveBalance",
      ethereum.Value.fromUnsignedBigInt(effectiveBalance),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("cluster", ethereum.Value.fromTuple(cluster)),
  )

  return event
}

export function createClusterLiquidatedEvent(
  owner: Address,
  operatorIds: BigInt[],
  cluster: ethereum.Tuple,
): ClusterLiquidated {
  let event = changetype<ClusterLiquidated>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorIds",
      ethereum.Value.fromUnsignedBigIntArray(operatorIds),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("cluster", ethereum.Value.fromTuple(cluster)),
  )

  return event
}

export function createClusterMigratedToETHEvent(
  owner: Address,
  operatorIds: BigInt[],
  ethDeposited: BigInt,
  ssvRefunded: BigInt,
  effectiveBalance: BigInt,
  cluster: ethereum.Tuple,
): ClusterMigratedToETH {
  let event = changetype<ClusterMigratedToETH>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorIds",
      ethereum.Value.fromUnsignedBigIntArray(operatorIds),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "ethDeposited",
      ethereum.Value.fromUnsignedBigInt(ethDeposited),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "ssvRefunded",
      ethereum.Value.fromUnsignedBigInt(ssvRefunded),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "effectiveBalance",
      ethereum.Value.fromUnsignedBigInt(effectiveBalance),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("cluster", ethereum.Value.fromTuple(cluster)),
  )

  return event
}

export function createClusterReactivatedEvent(
  owner: Address,
  operatorIds: BigInt[],
  cluster: ethereum.Tuple,
): ClusterReactivated {
  let event = changetype<ClusterReactivated>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorIds",
      ethereum.Value.fromUnsignedBigIntArray(operatorIds),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("cluster", ethereum.Value.fromTuple(cluster)),
  )

  return event
}

export function createClusterDepositedEvent(
  owner: Address,
  operatorIds: BigInt[],
  value: BigInt,
  cluster: ethereum.Tuple,
): ClusterDeposited {
  let event = changetype<ClusterDeposited>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorIds",
      ethereum.Value.fromUnsignedBigIntArray(operatorIds),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("value", ethereum.Value.fromUnsignedBigInt(value)),
  )
  event.parameters.push(
    new ethereum.EventParam("cluster", ethereum.Value.fromTuple(cluster)),
  )

  return event
}

export function createLiquidationThresholdPeriodUpdatedEvent(
  value: BigInt,
): LiquidationThresholdPeriodUpdated {
  let event = changetype<LiquidationThresholdPeriodUpdated>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("value", ethereum.Value.fromUnsignedBigInt(value)),
  )

  return event
}

export function createNetworkFeeUpdatedEvent(
  oldFee: BigInt,
  newFee: BigInt,
): NetworkFeeUpdated {
  let event = changetype<NetworkFeeUpdated>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("oldFee", ethereum.Value.fromUnsignedBigInt(oldFee)),
  )
  event.parameters.push(
    new ethereum.EventParam("newFee", ethereum.Value.fromUnsignedBigInt(newFee)),
  )

  return event
}

export function createOperatorAddedEvent(
  operatorId: BigInt,
  owner: Address,
  publicKey: Bytes,
  fee: BigInt,
): OperatorAdded {
  let event = changetype<OperatorAdded>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam(
      "operatorId",
      ethereum.Value.fromUnsignedBigInt(operatorId),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam("publicKey", ethereum.Value.fromBytes(publicKey)),
  )
  event.parameters.push(
    new ethereum.EventParam("fee", ethereum.Value.fromUnsignedBigInt(fee)),
  )

  return event
}

export function createOperatorFeeDeclaredEvent(
  owner: Address,
  operatorId: BigInt,
  blockNumber: BigInt,
  fee: BigInt,
): OperatorFeeDeclared {
  let event = changetype<OperatorFeeDeclared>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorId",
      ethereum.Value.fromUnsignedBigInt(operatorId),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "blockNumber",
      ethereum.Value.fromUnsignedBigInt(blockNumber),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("fee", ethereum.Value.fromUnsignedBigInt(fee)),
  )

  return event
}

export function createOperatorWithdrawnEvent(
  owner: Address,
  operatorId: BigInt,
  value: BigInt,
): OperatorWithdrawn {
  let event = changetype<OperatorWithdrawn>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorId",
      ethereum.Value.fromUnsignedBigInt(operatorId),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("value", ethereum.Value.fromUnsignedBigInt(value)),
  )

  return event
}

export function createOracleReplacedEvent(
  oracleId: BigInt,
  oldOracle: Address,
  newOracle: Address,
): OracleReplaced {
  let event = changetype<OracleReplaced>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam(
      "oracleId",
      ethereum.Value.fromUnsignedBigInt(oracleId),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("oldOracle", ethereum.Value.fromAddress(oldOracle)),
  )
  event.parameters.push(
    new ethereum.EventParam("newOracle", ethereum.Value.fromAddress(newOracle)),
  )

  return event
}

export function createOperatorWhitelistUpdatedEvent(
  operatorId: BigInt,
  whitelisted: Address,
): OperatorWhitelistUpdated {
  let event = changetype<OperatorWhitelistUpdated>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam(
      "operatorId",
      ethereum.Value.fromUnsignedBigInt(operatorId),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "whitelisted",
      ethereum.Value.fromAddress(whitelisted),
    ),
  )

  return event
}

export function createOperatorWhitelistingContractUpdatedEvent(
  operatorIds: BigInt[],
  whitelistingContract: Address,
): OperatorWhitelistingContractUpdated {
  let event = changetype<OperatorWhitelistingContractUpdated>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam(
      "operatorIds",
      ethereum.Value.fromUnsignedBigIntArray(operatorIds),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "whitelistingContract",
      ethereum.Value.fromAddress(whitelistingContract),
    ),
  )

  return event
}

export function createQuorumUpdatedEvent(newQuorum: i32): QuorumUpdated {
  let event = changetype<QuorumUpdated>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("newQuorum", ethereum.Value.fromI32(newQuorum)),
  )

  return event
}

export function createSSVNetworkUpgradeBlockEvent(
  version: string,
  blockNumber: BigInt,
): SSVNetworkUpgradeBlock {
  let event = changetype<SSVNetworkUpgradeBlock>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("version", ethereum.Value.fromString(version)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "blockNumber",
      ethereum.Value.fromUnsignedBigInt(blockNumber),
    ),
  )

  return event
}

export function createValidatorAddedEvent(
  owner: Address,
  operatorIds: BigInt[],
  publicKey: Bytes,
  shares: Bytes,
  cluster: ethereum.Tuple,
): ValidatorAdded {
  let event = changetype<ValidatorAdded>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorIds",
      ethereum.Value.fromUnsignedBigIntArray(operatorIds),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("publicKey", ethereum.Value.fromBytes(publicKey)),
  )
  event.parameters.push(
    new ethereum.EventParam("shares", ethereum.Value.fromBytes(shares)),
  )
  event.parameters.push(
    new ethereum.EventParam("cluster", ethereum.Value.fromTuple(cluster)),
  )

  return event
}

export function createValidatorRemovedEvent(
  owner: Address,
  operatorIds: BigInt[],
  publicKey: Bytes,
  cluster: ethereum.Tuple,
): ValidatorRemoved {
  let event = changetype<ValidatorRemoved>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorIds",
      ethereum.Value.fromUnsignedBigIntArray(operatorIds),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("publicKey", ethereum.Value.fromBytes(publicKey)),
  )
  event.parameters.push(
    new ethereum.EventParam("cluster", ethereum.Value.fromTuple(cluster)),
  )

  return event
}

export function createClusterWithdrawnEvent(
  owner: Address,
  operatorIds: BigInt[],
  value: BigInt,
  cluster: ethereum.Tuple,
): ClusterWithdrawn {
  let event = changetype<ClusterWithdrawn>(newMockEvent())

  event.parameters = new Array()
  event.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner)),
  )
  event.parameters.push(
    new ethereum.EventParam(
      "operatorIds",
      ethereum.Value.fromUnsignedBigIntArray(operatorIds),
    ),
  )
  event.parameters.push(
    new ethereum.EventParam("value", ethereum.Value.fromUnsignedBigInt(value)),
  )
  event.parameters.push(
    new ethereum.EventParam("cluster", ethereum.Value.fromTuple(cluster)),
  )

  return event
}
