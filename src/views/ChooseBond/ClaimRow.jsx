import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {prettyVestingPeriod, trim} from "../../helpers";
import {moveBond, redeemBond} from "../../slices/BondSlice";
import BondLogo from "../../components/BondLogo";
import {Box, Button, TableCell, TableRow, Typography} from "@material-ui/core";
import "./choosebond.scss";
import {Skeleton} from "@material-ui/lab";
import {useBonds, useWeb3Context} from "src/hooks";
import {isClaimable, isPendingTxn, txnButtonText, txnButtonTextGeneralPending} from "src/slices/PendingTxnsSlice";
import {networks} from "../../networks";
import {BondType, PaymentToken} from "../../lib/Bond";

export function ClaimBondTableData({ userBond }) {
  const dispatch = useDispatch();
  const { address, chainId, provider } = useWeb3Context();
  const { bonds } = useBonds(chainId);
  const [moveEnabled, setMoveEnabled] = useState(false);

  const bond = userBond[1];
  const bondName = bond.bond;

  const isAppLoading = useSelector(state => state.app.loading ?? true);

  const currentBlock = useSelector(state => {
    return state.app.currentBlock;
  });

  const epochNumber = useSelector(state => {
    return state.app.epochNumber;
  });

  const pendingTransactions = useSelector(state => {
    return state.pendingTransactions;
  });

  const vestingPeriod = () => {
    return prettyVestingPeriod(chainId, currentBlock, bond.bondMaturationBlock, bond.bondMaturationTimestamp, bond.lastEpochNumber);
  };

  async function onRedeem({ autostake }) {
    let currentBond = bonds.find(bnd => bnd.name === bondName);
    await dispatch(redeemBond({ address, bond: currentBond, networkId: chainId, provider, autostake }));
  }

  async function onMove() {
    let currentBond = bonds.find(bnd => bnd.name === bondName);
    const autostake = true;
    await dispatch(moveBond({ address, bond: currentBond, networkId: chainId, provider, autostake }));
  }

  useEffect(() => {
    if (!bond.lastBlock || !epochNumber) return setMoveEnabled(false);

    // bond move is enabled if it has something in warmup and this warmup is already ended
    let moveEnabled = bond.lastEpochNumber > 0 && epochNumber >= (bond.lastEpochNumber + 2);

    setMoveEnabled(moveEnabled);
  }, [epochNumber]);

  return (
    <TableRow id={`${bondName}--claim`}>
      <TableCell align="left" className="bond-name-cell">
        <BondLogo bond={bond} />
        <div className="bond-name">
          <Typography variant="body1">
            {bond.displayName ? trim(bond.displayName, bond.paymentToken === "FHUD" ? 2 : 4) : <Skeleton width={100} />}
          </Typography>
        </div>
      </TableCell>
      <TableCell align="center">
        {bond.pendingPayout ? (
          trim(bond.pendingPayout, bond.paymentToken === PaymentToken.USDB ? 2 : 4)
        ) : (
          <Skeleton width={100} />
        )}{" "}
        {bond.paymentToken}
      </TableCell>
      <TableCell align="center">
        {bond.interestDue
          ? trim(bond.interestDue, bond.paymentToken === PaymentToken.USDB ? 2 : 4)
          : 0}{" "}
        {bond.paymentToken}
      </TableCell>
      <TableCell align="right" style={{ whiteSpace: "nowrap" }}>
        {isAppLoading ? <Skeleton /> : vestingPeriod()}
      </TableCell>
      <TableCell align="right">
        {moveEnabled && bond.bondType === 3 ? (
          <Button
            variant="outlined"
            color="primary"
            style={{ marginRight: "8px" }}
            disabled={isPendingTxn(pendingTransactions, "move_bond_" + bond.name)}
            onClick={() => {
              onMove();
            }}
          >
            {txnButtonText(
              pendingTransactions,
              "move_bond_" + bond.name,
              bond.lastEpochNumber > 0 ? "Move": "Vesting...",
            )}
          </Button>
        ) : (
          <Button
            variant="outlined"
            color="primary"
            disabled={isPendingTxn(pendingTransactions, "redeem_bond_" + bondName) || !isClaimable(bond)}
            onClick={() => onRedeem({ autostake: false })}
          >
            <Typography variant="h6">
              {!isClaimable(bond)
                ? "Vesting"
                : txnButtonTextGeneralPending(pendingTransactions, "redeem_bond_" + bondName, "Claim")}
            </Typography>
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
}

export function ClaimBondCardData({ userBond }) {
  const dispatch = useDispatch();
  const { address, chainId, provider } = useWeb3Context();
  const { bonds } = useBonds(chainId);
  const [moveEnabled, setMoveEnabled] = useState(false);

  const bond = userBond[1];
  const bondName = bond.bond;

  const currentBlock = useSelector(state => {
    return state.app.currentBlock;
  });

  const epochNumber = useSelector(state => {
    return state.app.epochNumber;
  });

  const pendingTransactions = useSelector(state => {
    return state.pendingTransactions;
  });

  const vestingPeriod = () => {
    return prettyVestingPeriod(chainId, currentBlock, bond.bondMaturationBlock, bond.bondMaturationTimestamp, bond.lastEpochNumber);
  };

  async function onRedeem({ autostake }) {
    let currentBond = bonds.find(bnd => bnd.name === bondName);
    await dispatch(redeemBond({ address, bond: currentBond, networkId: chainId, provider, autostake }));
  }

  async function onMove() {
    let currentBond = bonds.find(bnd => bnd.name === bondName);
    const autostake = true;
    await dispatch(moveBond({ address, bond: currentBond, networkId: chainId, provider, autostake }));
  }

  useEffect(() => {
    if (!bond.lastBlock || !epochNumber) return setMoveEnabled(false);

    // bond move is enabled if it has something in warmup and this warmup is already ended
    let moveEnabled = bond.lastEpochNumber > 0 && epochNumber >= (bond.lastEpochNumber + 2);

    setMoveEnabled(moveEnabled);
  }, [epochNumber]);

  return (
    <Box id={`${bondName}--claim`} className="claim-bond-data-card bond-data-card" style={{ marginBottom: "30px" }}>
      <Box className="bond-pair">
        <BondLogo bond={bond} />
        <Box className="bond-name">
          <Typography>{bond.displayName ? trim(bond.displayName, 4) : <Skeleton width={100} />}</Typography>
        </Box>
      </Box>

      <div className="data-row">
        <Typography>Claimable</Typography>
        <Typography>{bond.pendingPayout ? trim(bond.pendingPayout, 4) : <Skeleton width={100} />}</Typography>
      </div>

      <div className="data-row">
        <Typography>Pending</Typography>
        <Typography>{bond.interestDue ? trim(bond.interestDue, 4) : <Skeleton width={100} />}</Typography>
      </div>

      <div className="data-row" style={{ marginBottom: "20px" }}>
        <Typography>Fully Vested</Typography>
        <Typography>{vestingPeriod()}</Typography>
      </div>
      <Box display="flex" justifyContent="space-around" alignItems="center" className="claim-bond-card-buttons">
        {moveEnabled && bond.type === BondType.Bond_77 && (
          <Button
            variant="outlined"
            color="primary"
            style={{ marginRight: "8px" }}
            disabled={isPendingTxn(pendingTransactions, "move_bond_" + bond.name)}
            onClick={() => {
              onMove();
            }}
          >
            {txnButtonText(
              pendingTransactions,
              "move_bond_" + bond.name,
              bond.lastEpochNumber > 0 ? "Move": "Vesting...",
            )}
          </Button>
        )}
        <Button
          variant="outlined"
          color="primary"
          disabled={isPendingTxn(pendingTransactions, "redeem_bond_" + bondName) || !isClaimable(bond)}
          onClick={() => onRedeem({ autostake: false })}
        >
          <Typography variant="h5">
            {!isClaimable(bond)
              ? "Vesting"
              : txnButtonTextGeneralPending(pendingTransactions, "redeem_bond_" + bondName, "Claim")}
          </Typography>
        </Button>
        {/*<Button variant="outlined" color="primary" onClick={() => onRedeem({ autostake: true })}>*/}
        {/*  <Typography variant="h5">*/}
        {/*    {txnButtonTextGeneralPending(*/}
        {/*      pendingTransactions,*/}
        {/*      "redeem_bond_" + bondName + "_autostake",*/}
        {/*      "Claim and Stake",*/}
        {/*    )}*/}
        {/*  </Typography>*/}
        {/*</Button>*/}
      </Box>
    </Box>
  );
}
