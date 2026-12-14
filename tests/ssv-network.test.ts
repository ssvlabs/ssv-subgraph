import { assert, clearStore, describe, test } from "matchstick-as/assembly/index"
import { Address, BigInt, Bytes } from "@graphprotocol/graph-ts"
import {
  handleClusterBalanceUpdated,
  handleClusterDeposited,
  handleClusterLiquidated,
  handleClusterMigratedToETH,
  handleClusterReactivated,
  handleClusterWithdrawn,
  handleLiquidationThresholdPeriodUpdated,
  handleNetworkFeeUpdated,
  handleOperatorFeeDeclared,
  handleOperatorAdded,
  handleOperatorWithdrawn,
  handleOracleReplaced,
  handleOperatorWhitelistUpdated,
  handleOperatorWhitelistingContractUpdated,
  handleQuorumUpdated,
  handleSSVNetworkUpgradeBlock,
  handleValidatorAdded,
  handleValidatorRemoved,
} from "../src/ssv-network"
import { compareSemver } from "../src/helpers"
import {
  createClusterBalanceUpdatedEvent,
  createClusterSnapshot,
  createClusterDepositedEvent,
  createClusterLiquidatedEvent,
  createClusterMigratedToETHEvent,
  createClusterReactivatedEvent,
  createClusterWithdrawnEvent,
  createLiquidationThresholdPeriodUpdatedEvent,
  createNetworkFeeUpdatedEvent,
  createOperatorAddedEvent,
  createOperatorFeeDeclaredEvent,
  createOperatorWithdrawnEvent,
  createOracleReplacedEvent,
  createOperatorWhitelistUpdatedEvent,
  createOperatorWhitelistingContractUpdatedEvent,
  createQuorumUpdatedEvent,
  createSSVNetworkUpgradeBlockEvent,
  createValidatorAddedEvent,
  createValidatorRemovedEvent,
  setEventMetadata,
} from "./ssv-network-utils"

const NETWORK_ADDRESS = Address.fromString(
  "0x1000000000000000000000000000000000000001",
)
const OPERATOR_OWNER = Address.fromString(
  "0x2000000000000000000000000000000000000001",
)
const VALIDATOR_OWNER = Address.fromString(
  "0x3000000000000000000000000000000000000001",
)
const WHITELISTED_ADDRESS = Address.fromString(
  "0x4000000000000000000000000000000000000001",
)
const WHITELISTING_CONTRACT = Address.fromString(
  "0x5000000000000000000000000000000000000001",
)
const ZERO_ADDRESS = Address.fromString(
  "0x0000000000000000000000000000000000000000",
)

const OPERATOR_ONE_ID = BigInt.fromI32(1)
const OPERATOR_TWO_ID = BigInt.fromI32(2)
const OPERATOR_FEE = BigInt.fromI32(42)
const DEFAULT_OPERATOR_ETH_FEE = BigInt.fromI32(1778800000)
const THIRTY_TWO_ETH = BigInt.fromI32(32)
const CLUSTER_VUNITS = BigInt.fromI32(100000)
const NETWORK_FEE_OLD = BigInt.fromI32(10)
const NETWORK_FEE_NEW = BigInt.fromI32(15)
const DEPOSITED_CLUSTER_BALANCE = BigInt.fromI32(90)
const WITHDRAWN_CLUSTER_BALANCE = BigInt.fromI32(80)
const DECLARED_OPERATOR_FEE = BigInt.fromI32(77)
const OPERATOR_WITHDRAWAL_AMOUNT = BigInt.fromI32(13)
const ORACLE_ID = BigInt.fromI32(7)
const QUORUM_BPS = 7500
const LIQUIDATION_THRESHOLD = BigInt.fromI32(100800)

const OPERATOR_PUBLIC_KEY = Bytes.fromHexString("0x01020304") as Bytes
const SECOND_OPERATOR_PUBLIC_KEY = Bytes.fromHexString("0x01020305") as Bytes
const VALIDATOR_PUBLIC_KEY = Bytes.fromHexString("0x11121314") as Bytes
const SECOND_VALIDATOR_PUBLIC_KEY = Bytes.fromHexString("0x11121315") as Bytes
const ORACLE_EFFECTIVE_BALANCE = BigInt.fromI32(4096)
const VALIDATOR_SHARES = Bytes.fromHexString("0x22232425") as Bytes
const OLD_ORACLE_ADDRESS = Address.fromString(
  "0x6000000000000000000000000000000000000001",
)
const FIRST_ORACLE_ADDRESS = Address.fromString(
  "0x6000000000000000000000000000000000000002",
)
const SECOND_ORACLE_ADDRESS = Address.fromString(
  "0x6000000000000000000000000000000000000003",
)

function operatorAddedEventId(logIndex: string, txHash: string): string {
  return `${txHash}-${logIndex}`
}

function addOperator(
  operatorId: BigInt,
  publicKey: Bytes,
  logIndex: i32,
  txHash: string,
): void {
  let event = createOperatorAddedEvent(
    operatorId,
    OPERATOR_OWNER,
    publicKey,
    OPERATOR_FEE,
  )
  setEventMetadata(event, NETWORK_ADDRESS, 100 + logIndex, 1_000 + logIndex, logIndex, txHash)
  handleOperatorAdded(event)
}

function addValidator(
  publicKey: Bytes,
  validatorCount: i32,
  logIndex: i32,
  txHash: string,
): void {
  let event = createValidatorAddedEvent(
    VALIDATOR_OWNER,
    [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
    publicKey,
    VALIDATOR_SHARES,
    createClusterSnapshot(
      BigInt.fromI32(validatorCount),
      BigInt.zero(),
      BigInt.fromI32(5),
      true,
      BigInt.fromI32(64),
    ),
  )
  setEventMetadata(event, NETWORK_ADDRESS, 200 + logIndex, 2_000 + logIndex, logIndex, txHash)
  handleValidatorAdded(event)
}

function removeValidator(
  publicKey: Bytes,
  validatorCount: i32,
  logIndex: i32,
  txHash: string,
  active: boolean = true,
): void {
  let event = createValidatorRemovedEvent(
    VALIDATOR_OWNER,
    [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
    publicKey,
    createClusterSnapshot(
      BigInt.fromI32(validatorCount),
      BigInt.fromI32(6),
      BigInt.fromI32(7),
      active,
      BigInt.fromI32(32),
    ),
  )
  setEventMetadata(event, NETWORK_ADDRESS, 300 + logIndex, 3_000 + logIndex, logIndex, txHash)
  handleValidatorRemoved(event)
}

function updateOracleBalance(
  effectiveBalance: BigInt,
  active: boolean,
  logIndex: i32,
  txHash: string,
): void {
  let event = createClusterBalanceUpdatedEvent(
    VALIDATOR_OWNER,
    [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
    BigInt.fromI32(250 + logIndex),
    effectiveBalance,
    createClusterSnapshot(
      BigInt.fromI32(2),
      BigInt.zero(),
      BigInt.fromI32(5),
      active,
      active ? BigInt.fromI32(64) : BigInt.zero(),
    ),
  )
  setEventMetadata(event, NETWORK_ADDRESS, 250 + logIndex, 2_500 + logIndex, logIndex, txHash)
  handleClusterBalanceUpdated(event)
}

function liquidateCluster(logIndex: i32, txHash: string): void {
  let event = createClusterLiquidatedEvent(
    VALIDATOR_OWNER,
    [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
    createClusterSnapshot(
      BigInt.fromI32(2),
      BigInt.zero(),
      BigInt.zero(),
      false,
      BigInt.zero(),
    ),
  )
  setEventMetadata(event, NETWORK_ADDRESS, 270 + logIndex, 2_700 + logIndex, logIndex, txHash)
  handleClusterLiquidated(event)
}

function migrateCluster(effectiveBalance: BigInt, logIndex: i32, txHash: string, validatorCount: i32 = 2): void {
  let event = createClusterMigratedToETHEvent(
    VALIDATOR_OWNER,
    [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
    BigInt.fromI32(1),
    BigInt.zero(),
    effectiveBalance,
    createClusterSnapshot(
      BigInt.fromI32(validatorCount),
      BigInt.zero(),
      BigInt.fromI32(5),
      true,
      BigInt.fromI32(1),
    ),
  )
  setEventMetadata(event, NETWORK_ADDRESS, 280 + logIndex, 2_800 + logIndex, logIndex, txHash)
  handleClusterMigratedToETH(event)
}

function reactivateCluster(logIndex: i32, txHash: string, validatorCount: i32 = 2): void {
  let event = createClusterReactivatedEvent(
    VALIDATOR_OWNER,
    [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
    createClusterSnapshot(
      BigInt.fromI32(validatorCount),
      BigInt.zero(),
      BigInt.fromI32(5),
      true,
      BigInt.fromI32(1),
    ),
  )
  setEventMetadata(event, NETWORK_ADDRESS, 280 + logIndex, 2_800 + logIndex, logIndex, txHash)
  handleClusterReactivated(event)
}

function upgradeNetwork(version: string, blockNumber: i32, logIndex: i32, txHash: string): void {
  let event = createSSVNetworkUpgradeBlockEvent(version, BigInt.fromI32(blockNumber))
  setEventMetadata(event, NETWORK_ADDRESS, blockNumber, blockNumber * 10, logIndex, txHash)
  handleSSVNetworkUpgradeBlock(event)
}

function updateNetworkFee(oldFee: BigInt, newFee: BigInt, blockNumber: i32, txHash: string): void {
  let event = createNetworkFeeUpdatedEvent(oldFee, newFee)
  setEventMetadata(event, NETWORK_ADDRESS, blockNumber, blockNumber * 10, 0, txHash)
  handleNetworkFeeUpdated(event)
}

function updateLiquidationThreshold(value: BigInt, blockNumber: i32, txHash: string): void {
  let event = createLiquidationThresholdPeriodUpdatedEvent(value)
  setEventMetadata(event, NETWORK_ADDRESS, blockNumber, blockNumber * 10, 0, txHash)
  handleLiquidationThresholdPeriodUpdated(event)
}

function assertTotals(ownerBalance: string, totalBalance: string, ethBalance: string): void {
  assert.fieldEquals("Account", VALIDATOR_OWNER.toHexString(), "effectiveBalance", ownerBalance)
  assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalEffectiveBalance", totalBalance)
  assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "effectiveBalanceETH", ethBalance)
}

// Every count and balance total shows one 32 ETH validator in an ETH cluster.
function assertOneValidatorCounted(): void {
  assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "1")
  assert.fieldEquals("Account", VALIDATOR_OWNER.toHexString(), "validatorCount", "1")
  assert.fieldEquals("Operator", "1", "validatorCount", "1")
  assert.fieldEquals("Operator", "2", "validatorCount", "1")
  assert.fieldEquals("Cluster", `${VALIDATOR_OWNER.toHexString()}-1-2`, "effectiveBalance", "32")
  assertTotals("32", "32", "32")
}

// Two validators in a cluster: an ETH cluster when the network is upgraded
// first, a legacy SSV cluster otherwise.
function setUpClusterWithTwoValidators(upgraded: boolean): void {
  addOperator(
    OPERATOR_ONE_ID,
    OPERATOR_PUBLIC_KEY,
    1,
    "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd01",
  )
  addOperator(
    OPERATOR_TWO_ID,
    SECOND_OPERATOR_PUBLIC_KEY,
    2,
    "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd02",
  )

  if (upgraded) {
    upgradeNetwork(
      "v2.0.0",
      150,
      3,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd03",
    )
  }

  addValidator(
    VALIDATOR_PUBLIC_KEY,
    1,
    4,
    "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd04",
  )
  addValidator(
    SECOND_VALIDATOR_PUBLIC_KEY,
    2,
    5,
    "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd05",
  )
}

// Two validators in an ETH cluster, with an oracle effective balance above
// the 32 ETH per validator baseline (both validators at the 2048 ETH maximum).
function setUpEthClusterWithOracleBalance(): void {
  setUpClusterWithTwoValidators(true)
  updateOracleBalance(
    ORACLE_EFFECTIVE_BALANCE,
    true,
    6,
    "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd06",
  )
}

describe("SSVNetwork mappings", () => {
  test("handleOperatorAdded bootstraps DAO, owner account, and legacy SSV operator fee state", () => {
    clearStore()

    let event = createOperatorAddedEvent(
      OPERATOR_ONE_ID,
      OPERATOR_OWNER,
      OPERATOR_PUBLIC_KEY,
      OPERATOR_FEE,
    )
    setEventMetadata(
      event,
      NETWORK_ADDRESS,
      101,
      1_001,
      7,
      "0x1111111111111111111111111111111111111111111111111111111111111111",
    )

    handleOperatorAdded(event)

    assert.entityCount("OperatorAdded", 1)
    assert.entityCount("DAOValues", 1)
    assert.entityCount("Account", 1)
    assert.entityCount("Operator", 1)

    assert.fieldEquals(
      "OperatorAdded",
      operatorAddedEventId(
        "00007",
        "0x1111111111111111111111111111111111111111111111111111111111111111",
      ),
      "operatorId",
      "1",
    )

    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "updateType", "OPERATOR_ADDED")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalAccounts", "1")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalOperators", "1")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "operatorsAdded", "1")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "version", "v1.2.0")

    assert.fieldEquals("Account", OPERATOR_OWNER.toHexString(), "feeRecipient", OPERATOR_OWNER.toHexString())
    assert.fieldEquals("Account", OPERATOR_OWNER.toHexString(), "validatorCount", "0")
    assert.fieldEquals("Account", OPERATOR_OWNER.toHexString(), "effectiveBalance", "0")

    assert.fieldEquals("Operator", "1", "owner", OPERATOR_OWNER.toHexString())
    assert.fieldEquals("Operator", "1", "fee", DEFAULT_OPERATOR_ETH_FEE.toString())
    assert.fieldEquals("Operator", "1", "feeSSV", OPERATOR_FEE.toString())
    assert.fieldEquals("Operator", "1", "feeIndexBlockNumber", "0")
    assert.fieldEquals("Operator", "1", "feeIndexBlockNumberSSV", "101")
    assert.fieldEquals("Operator", "1", "validatorCount", "0")

    clearStore()
  })

  test("handleValidatorAdded creates the validator owner account and cluster projection", () => {
    clearStore()

    addOperator(
      OPERATOR_ONE_ID,
      OPERATOR_PUBLIC_KEY,
      1,
      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    )
    addOperator(
      OPERATOR_TWO_ID,
      SECOND_OPERATOR_PUBLIC_KEY,
      2,
      "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    )

    let event = createValidatorAddedEvent(
      VALIDATOR_OWNER,
      [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
      VALIDATOR_PUBLIC_KEY,
      VALIDATOR_SHARES,
      createClusterSnapshot(
        BigInt.fromI32(1),
        BigInt.zero(),
        BigInt.fromI32(5),
        true,
        BigInt.fromI32(64),
      ),
    )
    setEventMetadata(
      event,
      NETWORK_ADDRESS,
      200,
      2_000,
      9,
      "0x2222222222222222222222222222222222222222222222222222222222222222",
    )

    handleValidatorAdded(event)

    let clusterId = `${VALIDATOR_OWNER.toHexString()}-1-2`

    assert.entityCount("ValidatorAdded", 1)
    assert.entityCount("Validator", 1)
    assert.entityCount("Cluster", 1)
    assert.entityCount("Account", 2)

    assert.fieldEquals(
      "ValidatorAdded",
      operatorAddedEventId(
        "00009",
        "0x2222222222222222222222222222222222222222222222222222222222222222",
      ),
      "cluster",
      clusterId,
    )

    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "updateType", "VALIDATOR_ADDED")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalAccounts", "2")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "1")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalEffectiveBalance", "32")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "effectiveBalanceETH", "0")

    assert.fieldEquals("Account", VALIDATOR_OWNER.toHexString(), "nonce", "1")
    assert.fieldEquals("Account", VALIDATOR_OWNER.toHexString(), "validatorCount", "1")
    assert.fieldEquals("Account", VALIDATOR_OWNER.toHexString(), "effectiveBalance", THIRTY_TWO_ETH.toString())
    assert.fieldEquals("Account", VALIDATOR_OWNER.toHexString(), "feeRecipient", VALIDATOR_OWNER.toHexString())

    assert.fieldEquals("Cluster", clusterId, "owner", VALIDATOR_OWNER.toHexString())
    assert.fieldEquals("Cluster", clusterId, "validatorCount", "1")
    assert.fieldEquals("Cluster", clusterId, "effectiveBalance", THIRTY_TWO_ETH.toString())
    assert.fieldEquals("Cluster", clusterId, "vUnits", CLUSTER_VUNITS.toString())
    assert.fieldEquals("Cluster", clusterId, "feeAsset", "SSV")
    assert.fieldEquals("Cluster", clusterId, "index", "5")
    assert.fieldEquals("Cluster", clusterId, "balance", "64")

    assert.fieldEquals("Validator", VALIDATOR_PUBLIC_KEY.toHexString(), "owner", VALIDATOR_OWNER.toHexString())
    assert.fieldEquals("Validator", VALIDATOR_PUBLIC_KEY.toHexString(), "cluster", clusterId)
    assert.fieldEquals("Validator", VALIDATOR_PUBLIC_KEY.toHexString(), "removed", "false")

    assert.fieldEquals("Operator", "1", "validatorCount", "1")
    assert.fieldEquals("Operator", "2", "validatorCount", "1")

    clearStore()
  })

  test("cluster deposit and withdrawal handlers persist cluster projection updates", () => {
    clearStore()

    addOperator(
      OPERATOR_ONE_ID,
      OPERATOR_PUBLIC_KEY,
      1,
      "0x8888888888888888888888888888888888888888888888888888888888888888",
    )
    addOperator(
      OPERATOR_TWO_ID,
      SECOND_OPERATOR_PUBLIC_KEY,
      2,
      "0x9999999999999999999999999999999999999999999999999999999999999999",
    )

    let validatorAddedEvent = createValidatorAddedEvent(
      VALIDATOR_OWNER,
      [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
      VALIDATOR_PUBLIC_KEY,
      VALIDATOR_SHARES,
      createClusterSnapshot(
        BigInt.fromI32(1),
        BigInt.zero(),
        BigInt.fromI32(5),
        true,
        BigInt.fromI32(64),
      ),
    )
    setEventMetadata(
      validatorAddedEvent,
      NETWORK_ADDRESS,
      200,
      2_000,
      9,
      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    )
    handleValidatorAdded(validatorAddedEvent)

    let clusterId = `${VALIDATOR_OWNER.toHexString()}-1-2`

    let depositedEvent = createClusterDepositedEvent(
      VALIDATOR_OWNER,
      [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
      BigInt.fromI32(20),
      createClusterSnapshot(
        BigInt.fromI32(1),
        BigInt.fromI32(10),
        BigInt.fromI32(11),
        true,
        DEPOSITED_CLUSTER_BALANCE,
      ),
    )
    setEventMetadata(
      depositedEvent,
      NETWORK_ADDRESS,
      210,
      2_100,
      10,
      "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    )
    handleClusterDeposited(depositedEvent)

    assert.fieldEquals("Cluster", clusterId, "networkFeeIndex", "10")
    assert.fieldEquals("Cluster", clusterId, "index", "11")
    assert.fieldEquals("Cluster", clusterId, "balance", DEPOSITED_CLUSTER_BALANCE.toString())
    assert.fieldEquals("Cluster", clusterId, "lastUpdateBlockNumber", "210")

    let withdrawnEvent = createClusterWithdrawnEvent(
      VALIDATOR_OWNER,
      [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
      BigInt.fromI32(10),
      createClusterSnapshot(
        BigInt.fromI32(1),
        BigInt.fromI32(12),
        BigInt.fromI32(13),
        false,
        WITHDRAWN_CLUSTER_BALANCE,
      ),
    )
    setEventMetadata(
      withdrawnEvent,
      NETWORK_ADDRESS,
      211,
      2_110,
      11,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
    )
    handleClusterWithdrawn(withdrawnEvent)

    assert.fieldEquals("Cluster", clusterId, "networkFeeIndex", "12")
    assert.fieldEquals("Cluster", clusterId, "index", "13")
    assert.fieldEquals("Cluster", clusterId, "active", "false")
    assert.fieldEquals("Cluster", clusterId, "balance", WITHDRAWN_CLUSTER_BALANCE.toString())
    assert.fieldEquals("Cluster", clusterId, "lastUpdateBlockNumber", "211")

    clearStore()
  })

  test("handleValidatorRemoved persists validator, cluster, operator, and DAO updates", () => {
    clearStore()

    addOperator(
      OPERATOR_ONE_ID,
      OPERATOR_PUBLIC_KEY,
      1,
      "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb01",
    )
    addOperator(
      OPERATOR_TWO_ID,
      SECOND_OPERATOR_PUBLIC_KEY,
      2,
      "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb02",
    )

    let validatorAddedEvent = createValidatorAddedEvent(
      VALIDATOR_OWNER,
      [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
      VALIDATOR_PUBLIC_KEY,
      VALIDATOR_SHARES,
      createClusterSnapshot(
        BigInt.fromI32(1),
        BigInt.zero(),
        BigInt.fromI32(5),
        true,
        BigInt.fromI32(64),
      ),
    )
    setEventMetadata(
      validatorAddedEvent,
      NETWORK_ADDRESS,
      200,
      2_000,
      9,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
    )
    handleValidatorAdded(validatorAddedEvent)

    let validatorRemovedEvent = createValidatorRemovedEvent(
      VALIDATOR_OWNER,
      [OPERATOR_ONE_ID, OPERATOR_TWO_ID],
      VALIDATOR_PUBLIC_KEY,
      createClusterSnapshot(
        BigInt.zero(),
        BigInt.fromI32(6),
        BigInt.fromI32(7),
        true,
        BigInt.fromI32(32),
      ),
    )
    setEventMetadata(
      validatorRemovedEvent,
      NETWORK_ADDRESS,
      220,
      2_200,
      10,
      "0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    )
    handleValidatorRemoved(validatorRemovedEvent)

    let clusterId = `${VALIDATOR_OWNER.toHexString()}-1-2`

    assert.fieldEquals("Validator", VALIDATOR_PUBLIC_KEY.toHexString(), "removed", "true")
    assert.fieldEquals("Validator", VALIDATOR_PUBLIC_KEY.toHexString(), "lastUpdateBlockNumber", "220")
    assert.fieldEquals("Cluster", clusterId, "validatorCount", "0")
    assert.fieldEquals("Cluster", clusterId, "effectiveBalance", "0")
    assert.fieldEquals("Cluster", clusterId, "index", "7")
    assert.fieldEquals("Account", VALIDATOR_OWNER.toHexString(), "validatorCount", "0")
    assert.fieldEquals("Account", VALIDATOR_OWNER.toHexString(), "effectiveBalance", "0")
    assert.fieldEquals("Operator", "1", "validatorCount", "0")
    assert.fieldEquals("Operator", "1", "lastUpdateBlockNumber", "220")
    assert.fieldEquals("Operator", "2", "validatorCount", "0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalEffectiveBalance", "0")

    clearStore()
  })

  test("handleValidatorRemoved clears the oracle effective balance when an ETH cluster becomes empty", () => {
    clearStore()

    setUpEthClusterWithOracleBalance()

    let clusterId = `${VALIDATOR_OWNER.toHexString()}-1-2`
    assert.fieldEquals("Cluster", clusterId, "feeAsset", "ETH")
    assert.fieldEquals("Cluster", clusterId, "effectiveBalance", ORACLE_EFFECTIVE_BALANCE.toString())

    // Bulk removal: every event carries the final validator count
    removeValidator(
      VALIDATOR_PUBLIC_KEY,
      0,
      7,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
    )
    removeValidator(
      SECOND_VALIDATOR_PUBLIC_KEY,
      0,
      8,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
    )

    assert.fieldEquals("Cluster", clusterId, "validatorCount", "0")
    assert.fieldEquals("Cluster", clusterId, "effectiveBalance", "0")
    assert.fieldEquals("Cluster", clusterId, "vUnits", "0")
    assert.fieldEquals("Account", VALIDATOR_OWNER.toHexString(), "validatorCount", "0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "0")
    assertTotals("0", "0", "0")

    clearStore()
  })

  test("handleValidatorRemoved keeps the oracle deviation while an ETH cluster has validators", () => {
    clearStore()

    setUpEthClusterWithOracleBalance()

    removeValidator(
      VALIDATOR_PUBLIC_KEY,
      1,
      7,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
    )

    // Like the contract, only the 32 ETH baseline of the removed validator goes
    let clusterId = `${VALIDATOR_OWNER.toHexString()}-1-2`
    assert.fieldEquals("Cluster", clusterId, "validatorCount", "1")
    assert.fieldEquals("Cluster", clusterId, "effectiveBalance", "4064")
    assert.fieldEquals("Cluster", clusterId, "vUnits", "12700000")
    assertTotals("4064", "4064", "4064")

    clearStore()
  })

  test("handleClusterBalanceUpdated leaves totals unchanged for a liquidated cluster", () => {
    clearStore()

    setUpEthClusterWithOracleBalance()
    liquidateCluster(
      7,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
    )
    updateOracleBalance(
      BigInt.fromI32(2048),
      false,
      8,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd08",
    )

    // The cluster snapshot still follows the oracle, like the contract's vUnits
    let clusterId = `${VALIDATOR_OWNER.toHexString()}-1-2`
    assert.fieldEquals("Cluster", clusterId, "effectiveBalance", "2048")
    assertTotals("0", "0", "0")

    clearStore()
  })

  test("validator additions grow the ETH total by 32 ETH each", () => {
    clearStore()

    setUpClusterWithTwoValidators(true)

    assertTotals("64", "64", "64")

    clearStore()
  })

  test("handleValidatorRemoved clears the oracle effective balance when an SSV cluster becomes empty", () => {
    clearStore()

    setUpClusterWithTwoValidators(false)
    updateOracleBalance(
      ORACLE_EFFECTIVE_BALANCE,
      true,
      6,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd06",
    )

    let clusterId = `${VALIDATOR_OWNER.toHexString()}-1-2`
    assert.fieldEquals("Cluster", clusterId, "feeAsset", "SSV")
    assertTotals("4096", "4096", "0")

    removeValidator(
      VALIDATOR_PUBLIC_KEY,
      0,
      7,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
    )
    removeValidator(
      SECOND_VALIDATOR_PUBLIC_KEY,
      0,
      8,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
    )

    assert.fieldEquals("Cluster", clusterId, "effectiveBalance", "0")
    assert.fieldEquals("Cluster", clusterId, "vUnits", "0")
    assertTotals("0", "0", "0")

    clearStore()
  })

  test("handleValidatorRemoved leaves totals unchanged for a liquidated cluster", () => {
    clearStore()

    setUpEthClusterWithOracleBalance()
    liquidateCluster(
      7,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
    )
    assertTotals("0", "0", "0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "0")

    removeValidator(
      VALIDATOR_PUBLIC_KEY,
      0,
      8,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd08",
      false,
    )
    removeValidator(
      SECOND_VALIDATOR_PUBLIC_KEY,
      0,
      9,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd08",
      false,
    )

    let clusterId = `${VALIDATOR_OWNER.toHexString()}-1-2`
    assert.fieldEquals("Cluster", clusterId, "effectiveBalance", "0")
    assertTotals("0", "0", "0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "0")

    clearStore()
  })

  test("reactivating a liquidated ETH cluster counts only the validators it still has", () => {
    clearStore()

    setUpClusterWithTwoValidators(true)
    liquidateCluster(
      6,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd06",
    )
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "0")

    removeValidator(
      VALIDATOR_PUBLIC_KEY,
      1,
      7,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
      false,
    )
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "validatorsRemoved", "1")

    reactivateCluster(
      8,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd08",
      1,
    )

    assertOneValidatorCounted()

    clearStore()
  })

  test("migrating a liquidated SSV cluster counts only the validators it still has", () => {
    clearStore()

    setUpClusterWithTwoValidators(false)
    liquidateCluster(
      6,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd06",
    )
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "0")

    removeValidator(
      VALIDATOR_PUBLIC_KEY,
      1,
      7,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
      false,
    )
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "totalValidators", "0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "validatorsRemoved", "1")

    // The contract emits ClusterReactivated right after the migration
    migrateCluster(
      THIRTY_TWO_ETH,
      8,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd08",
      1,
    )
    reactivateCluster(
      9,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd08",
      1,
    )

    assertOneValidatorCounted()

    clearStore()
  })

  test("handleClusterMigratedToETH moves an active cluster's balance into the ETH total", () => {
    clearStore()

    setUpClusterWithTwoValidators(false)
    assertTotals("64", "64", "0")

    migrateCluster(
      ORACLE_EFFECTIVE_BALANCE,
      6,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd06",
    )

    let clusterId = `${VALIDATOR_OWNER.toHexString()}-1-2`
    assert.fieldEquals("Cluster", clusterId, "feeAsset", "ETH")
    assert.fieldEquals("Cluster", clusterId, "effectiveBalance", ORACLE_EFFECTIVE_BALANCE.toString())
    assertTotals("4096", "4096", "4096")

    clearStore()
  })

  test("migrating a liquidated cluster counts its balance once, on reactivation", () => {
    clearStore()

    setUpClusterWithTwoValidators(false)
    liquidateCluster(
      6,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd06",
    )
    assertTotals("0", "0", "0")

    // The contract emits ClusterReactivated right after the migration
    migrateCluster(
      ORACLE_EFFECTIVE_BALANCE,
      7,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
    )
    reactivateCluster(
      8,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd07",
    )

    assertTotals("4096", "4096", "4096")

    clearStore()
  })

  test("upgrade and network fee update switch DAO fee writes to ETH fields", () => {
    clearStore()

    addOperator(
      OPERATOR_ONE_ID,
      OPERATOR_PUBLIC_KEY,
      1,
      "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    )

    upgradeNetwork(
      "v2.0.0",
      150,
      3,
      "0x3333333333333333333333333333333333333333333333333333333333333333",
    )
    updateNetworkFee(
      NETWORK_FEE_OLD,
      NETWORK_FEE_NEW,
      160,
      "0x4444444444444444444444444444444444444444444444444444444444444444",
    )

    assert.entityCount("SSVNetworkUpgradeBlock", 1)
    assert.entityCount("NetworkFeeUpdated", 1)

    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "version", "v2.0.0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "updateType", "NETWORK_FEE")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFee", NETWORK_FEE_NEW.toString())
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFeeIndex", "0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFeeIndexBlockNumber", "160")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFeeSSV", "0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFeeIndexBlockNumberSSV", "0")

    clearStore()
  })

  test("a contract deployed at v2.0.0 indexes its fees in the ETH fields", () => {
    clearStore()

    // The v2.0.0 initializer emits QuorumUpdated and the upgrade event before
    // any fee or operator event (as on Hoodi at block 4186808).
    let quorumEvent = createQuorumUpdatedEvent(QUORUM_BPS)
    setEventMetadata(
      quorumEvent,
      NETWORK_ADDRESS,
      50,
      500,
      2,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee01",
    )
    handleQuorumUpdated(quorumEvent)
    upgradeNetwork(
      "v2.0.0",
      50,
      3,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee01",
    )
    updateNetworkFee(
      BigInt.zero(),
      NETWORK_FEE_NEW,
      60,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee02",
    )

    addOperator(
      OPERATOR_ONE_ID,
      OPERATOR_PUBLIC_KEY,
      1,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee03",
    )
    addOperator(
      OPERATOR_TWO_ID,
      SECOND_OPERATOR_PUBLIC_KEY,
      2,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee04",
    )
    addValidator(
      VALIDATOR_PUBLIC_KEY,
      1,
      3,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee05",
    )

    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "version", "v2.0.0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "quorum", QUORUM_BPS.toString())
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFee", NETWORK_FEE_NEW.toString())
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFeeSSV", "0")
    assert.fieldEquals("Cluster", `${VALIDATOR_OWNER.toHexString()}-1-2`, "feeAsset", "ETH")
    assertTotals("32", "32", "32")

    clearStore()
  })

  test("handleSSVNetworkUpgradeBlock creates DAO values when it comes first", () => {
    clearStore()

    upgradeNetwork(
      "v2.0.0",
      150,
      0,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee06",
    )

    assert.entityCount("DAOValues", 1)
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "updateType", "SSV_NETWORK_UPGRADE")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "version", "v2.0.0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFeeIndexBlockNumber", "150")

    clearStore()
  })

  test("handleLiquidationThresholdPeriodUpdated labels the update with its fee regime", () => {
    clearStore()

    updateLiquidationThreshold(
      LIQUIDATION_THRESHOLD,
      140,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee07",
    )
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "updateType", "LIQUIDATION_THRESHOLD_SSV")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "liquidationThresholdSSV", LIQUIDATION_THRESHOLD.toString())

    upgradeNetwork(
      "v2.0.0",
      150,
      0,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee08",
    )
    updateLiquidationThreshold(
      LIQUIDATION_THRESHOLD,
      160,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee09",
    )
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "updateType", "LIQUIDATION_THRESHOLD")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "liquidationThreshold", LIQUIDATION_THRESHOLD.toString())

    clearStore()
  })

  test("upgrades within v2 keep the ETH network fee index", () => {
    clearStore()

    upgradeNetwork(
      "v2.0.0",
      150,
      0,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee10",
    )
    updateNetworkFee(
      BigInt.zero(),
      NETWORK_FEE_NEW,
      160,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee11",
    )
    upgradeNetwork(
      "v2.1.0",
      170,
      0,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee12",
    )

    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "version", "v2.1.0")
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFeeIndexBlockNumber", "160")

    updateNetworkFee(
      NETWORK_FEE_NEW,
      NETWORK_FEE_OLD,
      180,
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee13",
    )

    // 20 blocks (160 to 180) at a fee of 15
    assert.fieldEquals("DAOValues", NETWORK_ADDRESS.toHexString(), "networkFeeIndex", "300")

    clearStore()
  })

  test("whitelist handlers create accounts and update operator access controls", () => {
    clearStore()

    addOperator(
      OPERATOR_ONE_ID,
      OPERATOR_PUBLIC_KEY,
      1,
      "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
    )

    let whitelistEvent = createOperatorWhitelistUpdatedEvent(
      OPERATOR_ONE_ID,
      WHITELISTED_ADDRESS,
    )
    setEventMetadata(
      whitelistEvent,
      NETWORK_ADDRESS,
      170,
      1_700,
      5,
      "0x5555555555555555555555555555555555555555555555555555555555555555",
    )
    handleOperatorWhitelistUpdated(whitelistEvent)

    let contractEvent = createOperatorWhitelistingContractUpdatedEvent(
      [OPERATOR_ONE_ID],
      WHITELISTING_CONTRACT,
    )
    setEventMetadata(
      contractEvent,
      NETWORK_ADDRESS,
      171,
      1_701,
      6,
      "0x6666666666666666666666666666666666666666666666666666666666666666",
    )
    handleOperatorWhitelistingContractUpdated(contractEvent)

    let removeWhitelistEvent = createOperatorWhitelistUpdatedEvent(
      OPERATOR_ONE_ID,
      ZERO_ADDRESS,
    )
    setEventMetadata(
      removeWhitelistEvent,
      NETWORK_ADDRESS,
      172,
      1_702,
      7,
      "0x7777777777777777777777777777777777777777777777777777777777777777",
    )
    handleOperatorWhitelistUpdated(removeWhitelistEvent)

    assert.entityCount("OperatorWhitelistUpdated", 2)
    assert.entityCount("OperatorWhitelistingContractUpdated", 1)
    assert.entityCount("Account", 2)

    assert.fieldEquals(
      "OperatorWhitelistUpdated",
      operatorAddedEventId(
        "00005",
        "0x5555555555555555555555555555555555555555555555555555555555555555",
      ),
      "whitelisted",
      WHITELISTED_ADDRESS.toHexString(),
    )
    assert.fieldEquals(
      "OperatorWhitelistingContractUpdated",
      operatorAddedEventId(
        "00006",
        "0x6666666666666666666666666666666666666666666666666666666666666666",
      ),
      "whitelistingContract",
      WHITELISTING_CONTRACT.toHexString(),
    )

    assert.fieldEquals("Operator", "1", "whitelistedContract", WHITELISTING_CONTRACT.toHexString())
    assert.fieldEquals("Operator", "1", "isPrivate", "false")
    assert.fieldEquals("Account", WHITELISTED_ADDRESS.toHexString(), "feeRecipient", WHITELISTED_ADDRESS.toHexString())

    clearStore()
  })

  test("operator fee declaration and withdrawal persist updated operator fields", () => {
    clearStore()

    addOperator(
      OPERATOR_ONE_ID,
      OPERATOR_PUBLIC_KEY,
      1,
      "0x1212121212121212121212121212121212121212121212121212121212121212",
    )

    let feeDeclaredEvent = createOperatorFeeDeclaredEvent(
      OPERATOR_OWNER,
      OPERATOR_ONE_ID,
      BigInt.fromI32(240),
      DECLARED_OPERATOR_FEE,
    )
    setEventMetadata(
      feeDeclaredEvent,
      NETWORK_ADDRESS,
      240,
      2_400,
      8,
      "0x1313131313131313131313131313131313131313131313131313131313131313",
    )
    handleOperatorFeeDeclared(feeDeclaredEvent)

    assert.fieldEquals("Operator", "1", "declaredSSVFee", DECLARED_OPERATOR_FEE.toString())
    assert.fieldEquals("Operator", "1", "lastUpdateBlockNumber", "240")

    upgradeNetwork(
      "v2.0.0",
      250,
      9,
      "0x1414141414141414141414141414141414141414141414141414141414141414",
    )

    let withdrawnEvent = createOperatorWithdrawnEvent(
      OPERATOR_OWNER,
      OPERATOR_ONE_ID,
      OPERATOR_WITHDRAWAL_AMOUNT,
    )
    setEventMetadata(
      withdrawnEvent,
      NETWORK_ADDRESS,
      260,
      2_600,
      10,
      "0x1515151515151515151515151515151515151515151515151515151515151515",
    )
    handleOperatorWithdrawn(withdrawnEvent)

    assert.fieldEquals("Operator", "1", "totalWithdrawn", OPERATOR_WITHDRAWAL_AMOUNT.toString())
    assert.fieldEquals("Operator", "1", "totalWithdrawnSSV", "0")
    assert.fieldEquals("Operator", "1", "lastUpdateBlockNumber", "260")

    clearStore()
  })

  test("oracle replacement persists newly created and updated oracle records", () => {
    clearStore()

    let firstOracleReplacedEvent = createOracleReplacedEvent(
      ORACLE_ID,
      OLD_ORACLE_ADDRESS,
      FIRST_ORACLE_ADDRESS,
    )
    setEventMetadata(
      firstOracleReplacedEvent,
      NETWORK_ADDRESS,
      300,
      3_000,
      11,
      "0x1616161616161616161616161616161616161616161616161616161616161616",
    )
    handleOracleReplaced(firstOracleReplacedEvent)

    assert.entityCount("Oracle", 1)
    assert.fieldEquals("Oracle", ORACLE_ID.toString(), "oracleAddress", FIRST_ORACLE_ADDRESS.toHexString())
    assert.fieldEquals("Oracle", ORACLE_ID.toString(), "lastUpdateBlockNumber", "300")

    let secondOracleReplacedEvent = createOracleReplacedEvent(
      ORACLE_ID,
      FIRST_ORACLE_ADDRESS,
      SECOND_ORACLE_ADDRESS,
    )
    setEventMetadata(
      secondOracleReplacedEvent,
      NETWORK_ADDRESS,
      301,
      3_010,
      12,
      "0x1717171717171717171717171717171717171717171717171717171717171717",
    )
    handleOracleReplaced(secondOracleReplacedEvent)

    assert.fieldEquals("Oracle", ORACLE_ID.toString(), "oracleAddress", SECOND_ORACLE_ADDRESS.toHexString())

    clearStore()
  })
})

describe("DAO helpers", () => {
  test("compareSemver compares major, minor and patch parts", () => {
    assert.i32Equals(1, compareSemver("v2.1.0", "v2.0.0"))
    assert.i32Equals(-1, compareSemver("v2.0.0", "v2.0.1"))
    assert.i32Equals(-1, compareSemver("v1.2.0", "v2.0.0"))
    assert.i32Equals(0, compareSemver("v2.0.0", "v2.0.0"))
    assert.i32Equals(0, compareSemver("v2", "v2.0.0"))
  })
})
