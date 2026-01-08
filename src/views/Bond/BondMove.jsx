import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {Box, Button, Slide, Typography} from "@material-ui/core";
import {moveBond} from "../../slices/BondSlice";
import {useWeb3Context} from "src/hooks/web3Context";
import {formatPercent, prettifySeconds, prettyVestingPeriod, secondsUntilBlock, trim,} from "../../helpers";
import {isPendingTxn, txnButtonText} from "src/slices/PendingTxnsSlice";
import {Skeleton} from "@material-ui/lab";
import {BondType} from "src/lib/Bond";

function BondMove({ bond }) {
  // const { bond: bondName } = bond;
  const dispatch = useDispatch();
  const { provider, address, chainId } = useWeb3Context();
  const [moveEnabled, setMoveEnabled] = useState(false);

  const isBondLoading = useSelector(state => state.bonding.loading ?? true);

  const currentBlock = useSelector(state => {
    return state.app.currentBlock;
  });

  const epochNumber = useSelector(state => {
    return state.app.epochNumber;
  });

  const pendingTransactions = useSelector(state => {
    return state.pendingTransactions;
  });
  const bondingState = useSelector(state => {
    return state.bonding && state.bonding[bond.name];
  });
  const bondDetails = useSelector(state => {
    return state.account.bonds && state.account.bonds[bond.name];
  });

  async function onMove() {
    const autostake = true;
    await dispatch(moveBond({ address, bond: bond, networkId: chainId, provider, autostake }));
  }

  const vestingTime = () => {
    return prettyVestingPeriod(chainId, currentBlock, bond.bondMaturationBlock, bond.bondMaturationTimestamp, bond.lastEpochNumber);
  };

  const vestingPeriod = () => {
    if (bondingState.vestingTermSeconds) {
      return prettifySeconds(bondingState.vestingTermSeconds, "day");
    } else {
      const vestingBlock = parseInt(currentBlock) + parseInt(bondingState.vestingTerm);
      const seconds = secondsUntilBlock(chainId, currentBlock, vestingBlock);
      return prettifySeconds(seconds, "day");
    }
  };

  useEffect(() => {
    if (!bond.lastBlock || !epochNumber) return setMoveEnabled(false);

    console.debug("bond.lastEpochNumber", bond.lastEpochNumber);
    console.debug("epochNumber", Number(epochNumber));

    // bond move is enabled if it has something in warmup and this warmup is already ended
    let moveEnabled = bond.lastEpochNumber > 0 && epochNumber >= (bond.lastEpochNumber + 2);

    setMoveEnabled(moveEnabled);
  }, [epochNumber]);

  return (
    <Box display="flex" flexDirection="column">
      <Box display="flex" justifyContent="space-around" flexWrap="wrap">
        <Button
          variant="contained"
          color="primary"
          id="bond-claim-btn"
          className="transaction-button"
          fullWidth
          disabled={isPendingTxn(pendingTransactions, "move_bond_" + bond.name) || !moveEnabled}
          onClick={() => {
            onMove();
          }}
        >
          {txnButtonText(
            pendingTransactions,
            "move_bond_" + bond.name,
            bond.lastEpochNumber > 0 && !moveEnabled ? "In Warmup..." : "Move",
          )}
        </Button>
      </Box>

      <Slide direction="right" in={true} mountOnEnter unmountOnExit {...{ timeout: 533 }}>
        <Box className="bond-data">
          <div className="data-row">
            <Typography>Pending Rewards</Typography>
            <Typography className="price-data">
              {isBondLoading ? <Skeleton width="100px" /> : `${trim(bond.interestDue, 4)} ${bond.paymentToken}`}
            </Typography>
          </div>
          <div className="data-row">
            <Typography>Claimable Rewards</Typography>
            <Typography className="price-data">
              {isBondLoading ? <Skeleton width="100px" /> : `${trim(bond.pendingPayout, 4)} ${bond.paymentToken}`}
            </Typography>
          </div>
          {!bond.isFhud && (
            <div className="data-row">
              <Typography>Time until fully vested</Typography>
              <Typography className="price-data">
                {isBondLoading ? <Skeleton width="100px" /> : vestingTime()}
              </Typography>
            </div>
          )}

          {/*{!bond.isFhud && (*/}
          {/*  <div className="data-row">*/}
          {/*    <Typography>*/}
          {/*      {bond.type === BondType.Bond_44 || bond.type === BondType.Bond_77 ? "Bond ROI" : "Discount"}*/}
          {/*    </Typography>*/}
          {/*    <Typography>*/}
          {/*      {isBondLoading ? <Skeleton width="100px" /> : `${formatPercent(bond.bondDiscount, 2)}`}*/}
          {/*    </Typography>*/}
          {/*  </div>*/}
          {/*)}*/}

          {/*{!bond.isFhud && (*/}
          {/*  <div className="data-row">*/}
          {/*    <Typography>Debt Ratio</Typography>*/}
          {/*    <Typography>*/}
          {/*      {isBondLoading ? <Skeleton width="100px" /> : `${trim(bond.debtRatio / 10000000, 2)}%`}*/}
          {/*    </Typography>*/}
          {/*  </div>*/}
          {/*)}*/}

          {!bond.isFhud && (
            <div className="data-row">
              <Typography>Vesting Term</Typography>
              <Typography>{isBondLoading ? <Skeleton width="100px" /> : vestingPeriod()}</Typography>
            </div>
          )}
        </Box>
      </Slide>
    </Box>
  );
}

export default BondMove;
