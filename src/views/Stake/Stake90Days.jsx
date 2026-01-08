import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Button,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  Link,
  OutlinedInput,
  Paper,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  Zoom,
} from "@material-ui/core";
import RebaseTimer from "../../components/RebaseTimer/RebaseTimer";
import TimeLeftTimer90 from "./TimeLeftTimer90";
import TabPanel from "../../components/TabPanel";
import { formatPercent, getOhmTokenImage, getRebaseBlock, getTokenImage, prettifySeconds, trim } from "../../helpers";
import { changeApproval, changeClaim, changeStake } from "../../slices/StakeStakeThunk";
import "./stake30.scss";
import { useWeb3Context } from "src/hooks/web3Context";
import { clearPendingTxn, isPendingTxn, txnButtonText } from "src/slices/PendingTxnsSlice";
import { Skeleton } from "@material-ui/lab";
import {error, info} from "../../slices/MessagesSlice";
import { ethers } from "ethers";
import { NavLink } from "react-router-dom";
import { value } from "lodash/seq";
import { prettyDOM } from "@testing-library/dom";
import { NetworkIds, networks } from "../../networks";
import { Lazy, loadAppDetails } from "../../slices/AppSlice";
import { getBalances, loadAccountDetails } from "../../slices/AccountSlice";
import { loadNetworkDetails } from "../../slices/NetworkSlice";
import { ReactComponent as HackenImg } from "src/assets/icons/hacken.svg";
import PoolRewardsTimer90 from "./PoolRewardsTimer90";
import { LocalStorage } from "../../helpers/LocalStorage";
import { getDownRate } from "../../helpers/Dex";
import HelpOutlineIcon from "@material-ui/icons/HelpOutline";
import {calcWrapValue} from "../../slices/WrapThunk";
import {DebugHelper} from "../../helpers/DebugHelper";

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const sOhmImg = getTokenImage("sfhm");
const ohmImg = getOhmTokenImage(16, 16);

function Stake90Days() {
  const dispatch = useDispatch();
  const { provider, address, connected, connect, chainId } = useWeb3Context();

  const [zoomed, setZoomed] = useState(false);
  const [view, setView] = useState(0);
  const [quantity, setQuantity] = useState("");
  const [convertedQuantity, setConvertedQuantity] = useState(0);

  const SECONDS_TO_REFRESH = 60;
  const [secondsToStake, setSecondsToStake] = useState(0);
  const [stakeString, setStakeString] = useState("");
  const [secondsToRefresh, setSecondsToRefresh] = useState(SECONDS_TO_REFRESH);

  const isAppLoading = useSelector(state => state.app.loading);
  const currentIndex = useSelector(state => {
    return state.app.currentIndex;
  });
  const totalHoldings90 = useSelector(state => {
    return trim(state.account.balances.totalHoldings90, 2);
  });
  const currentBlock = useSelector(state => {
    return state.app.currentBlock;
  });
  const noFeeSeconds90 = useSelector(state => {
    return state.account.balances.noFeeSeconds90;
  });
  const fiveDayRate = useSelector(state => {
    return state.app.fiveDayRate;
  });
  const ninetyDayRate = useSelector(state => {
    return state.app.ninetyDayRate;
  });
  const lastStakeTimestamp90 = useSelector(state => {
    return state.account.balances.lastStakeTimestamp90;
  });
  const ohmBalance = useSelector(state => {
    return state.account.balances && state.account.balances.ohm;
  });
  const oldSohmBalance = useSelector(state => {
    return state.account.balances && state.account.balances.oldsohm;
  });
  const sohmBalance = useSelector(state => {
    return state.account.balances && state.account.balances.sohm;
  });
  const fsohmBalance = useSelector(state => {
    return state.account.balances && state.account.balances.fsohm;
  });
  const wsohmBalance = useSelector(state => {
    return state.account.balances && state.account.balances.wsohm;
  });
  const stakeAllowance = useSelector(state => {
    return state.account.staking && state.account.staking.wsOhmstakeAllowance90;
  });
  const unstakeAllowance = useSelector(state => {
    return state.account.staking && state.account.staking.ohmUnstake;
  });
  const unstake90DayAllowance = useSelector(state => {
    return state.account.staking && state.account.balances.ohmStaked90;
  });
  const stake90DayTotal = useSelector(state => {
    return state.account.staking && state.account.balances.ohmTotal90;
  });
  const stake90DayClaimable = useSelector(state => {
    return state.account.staking && state.account.balances.ohmClaimable90;
  });
  const ninetyDayFutureRewards = useSelector(state => {
    return state.app.ninetyDayFutureRewards;
  });
  const ninetyDayTVL = useSelector(state => {
    return state.app.ninetyDayTVL;
  });
  const ninetyDayAPY = useSelector(state => {
    return state.app.ninetyDayAPY;
  });
  const stakingRebase = useSelector(state => {
    return state.app.stakingRebase;
  });
  const pendingTransactions = useSelector(state => {
    return state.pendingTransactions;
  });

  const stakingRebasePercentage = trim(stakingRebase * 100, 4);
  const ninetyDayRebasePercentage = ninetyDayTVL ? trim((ninetyDayFutureRewards / ninetyDayTVL) * 100, 4) : 0;

  const setMax = () => {
    if (view === 0) {
      setQuantity(wsohmBalance);
    } else {
      setQuantity(stake90DayTotal);
    }
  };

  function initializeTimer() {
    const noFeeEndTimestamp = Number(lastStakeTimestamp90) + Number(noFeeSeconds90);
    const seconds = noFeeEndTimestamp - Math.floor(new Date().getTime() / 1000);
    const prettified = prettifySeconds(seconds);
    setSecondsToStake(seconds);
    setStakeString(prettified !== "Instant" ? prettified : "Less than a minute");
  }

  // This initializes secondsToStake as soon as currentBlock becomes available
  useMemo(() => {
    if (lastStakeTimestamp90 && noFeeSeconds90) {
      initializeTimer();
    }
  }, [lastStakeTimestamp90, noFeeSeconds90]);

  useEffect(() => {
    let interval = null;

    if (secondsToRefresh > 0) {
      interval = setInterval(() => {
        setSecondsToRefresh(secondsToRefresh => secondsToRefresh - 1);
      }, 1000);
    } else {
      // When the countdown goes negative, reload the app details and reinitialize the timer
      if (secondsToStake < 0) {
        async function reload() {
          await dispatch(loadAppDetails({ networkId: chainId }));
        }
        reload();
        setStakeString("");
      } else {
        clearInterval(interval);
        setSecondsToStake(secondsToStake => secondsToStake - SECONDS_TO_REFRESH);
        setSecondsToRefresh(SECONDS_TO_REFRESH);
        const prettified = prettifySeconds(secondsToStake);
        setStakeString(prettified !== "" ? prettified : "Less than a minute");
      }
    }
    return () => clearInterval(interval);
  }, [secondsToStake, secondsToRefresh]);

  const onSeekApproval = async token => {
    await dispatch(changeApproval({ address, token: token + '90', provider, networkId: chainId }));
  };

  const onChangeStake = async action => {
    // eslint-disable-next-line no-restricted-globals
    if ((isNaN(quantity) || Number(quantity) < 0 || quantity === "") && action !== 'relock') {
      // eslint-disable-next-line no-alert
      return dispatch(error("Please enter a value!"));
    }
    if (action === 'relock') {
      await dispatch(changeStake({ action: 'stake90', address, value: Number(0).toString(), provider, networkId: chainId }));
      await Promise.all([
        await dispatch(getBalances({ address: address, networkId: chainId })),
        await dispatch(loadAccountDetails({ address: address, networkId: chainId })),
        await dispatch(loadNetworkDetails({ networkId: chainId })),
      ]);
    }
    // 1st catch if quantity > balance
    let gweiValue = null;
    try {
      gweiValue = ethers.utils.parseUnits(quantity.toString(), 18);
      if (action === "stake" && gweiValue.gt(ethers.utils.parseUnits(wsohmBalance, 18))) {
        return dispatch(error("You cannot stake more than your wsFHM balance."));
      }
    } catch (e) {
      console.error("Cannot parse quantity: " + quantity, e);
      return dispatch(error("You cannot stake more than your wsFHM balance."));
    }


    if (action === "unstake" && gweiValue.gt(ethers.utils.parseUnits(stake90DayTotal.toString(), 18))) {
      return dispatch(error("You cannot unstake more than your sFHM balance."));
    }

    let shouldProceed = "unstake"
    if (action === "unstake" && stake90DayTotal !== stake90DayClaimable) {
      shouldProceed = prompt(
          "You have locked funds. Withdrawing before 90 days will result in loss of 3% of locked funds. Please type \"unstake\" to continue.",
      );
    }
    if (shouldProceed.toLowerCase() === "unstake") {
      await dispatch(changeStake({ action: action + '90', address, value: quantity.toString(), provider, networkId: chainId }));
      await Promise.all([
        await dispatch(getBalances({ address: address, networkId: chainId })),
        await dispatch(loadAccountDetails({ address: address, networkId: chainId })),
        await dispatch(loadNetworkDetails({ networkId: chainId })),
      ]);
    }
  };

  const onChangeClaim = async action => {
    await dispatch(changeClaim({ action: "claim90", address, value: quantity.toString(), provider, networkId: chainId }));
    await Promise.all([
      await dispatch(getBalances({ address: address, networkId: chainId })),
      await dispatch(loadAccountDetails({ address: address, networkId: chainId })),
      await dispatch(loadNetworkDetails({ networkId: chainId })),
    ]);
  };

  useEffect(() => {
    const quantity = stake90DayTotal;
    if (
        isNaN(quantity) || quantity === 0 ||
        quantity === "" || quantity === "0" ||
        !currentIndex || Number(quantity) < 0
    ) {
      setConvertedQuantity(0);
      return;
    }
    if (typeof(quantity) === 'string' && quantity.startsWith('-')) {
      setConvertedQuantity(0);
      return;
    }

    calcWrapValue({
      networkId: chainId,
      isWrap: false,
      value: quantity,
    }).then((value) => {
      setConvertedQuantity(value);
    });
  }, [stake90DayTotal]);

  const hasAllowance = useCallback(
    token => {
      if (token === "sfhm") return unstake90DayAllowance > 0;
      if (token === "wsfhm") return stakeAllowance > 0;
      return 0;
    },
    [stakeAllowance, unstakeAllowance],
  );

  const isAllowanceDataLoading = (stakeAllowance == null && view === 0) || (unstakeAllowance == null && view === 1);
  let modalButton = [];

  modalButton.push(
    <Button variant="contained" color="primary" className="connect-button" onClick={connect} key={1}>
      Connect Wallet
    </Button>,
  );

  const changeView = (event, newView) => {
    setView(newView);
  };

  const trimmedBalance = balance => {
    // TODO show better next yield for wrapped token [sohmBalance, fsohmBalance, wsohmBalance]
    return Number(
      [balance]
        .filter(Boolean)
        .map(balance => Number(balance))
        .reduce((a, b) => a + b, 0)
        .toFixed(4),
    );
  };

  let wsFHM = [NetworkIds.FantomOpera, NetworkIds.FantomTestnet].indexOf(chainId) > -1 ? "fwsFHM" : "wsFHM";
  wsFHM = [NetworkIds.Moonriver, NetworkIds.MoonbaseAlpha].indexOf(chainId) > -1 ? "mwsFHM" : wsFHM;
  wsFHM = [NetworkIds.Ethereum, NetworkIds.Rinkeby].indexOf(chainId) > -1 ? "ewsFHM" : wsFHM;

  return (
    <div id="stake-view">
      <Zoom in={true} onEntered={() => setZoomed(true)}>
        <Paper className={`ohm-card`}>
          <Grid container direction="column" spacing={2}>
            <Grid item>
              <div className="card-header">
                <Typography variant="h5">Accelerated Staking - 90 Days (⚡️,⚡️)</Typography>
                <PoolRewardsTimer90 />
                <div style={{ marginBottom: "5px" }} />
                {connected && <TimeLeftTimer90 />}
              </div>
            </Grid>

            <Grid item>
              <div className="stake-top-metrics">
                <Grid container spacing={2} alignItems="flex-end">
                  <Grid item xs={12} sm={6} md={6} lg={6}>
                    <div className="stake-apy">
                      <Typography variant="h5" color="textSecondary">
                        APY
                      </Typography>
                      <Typography variant="h4">
                        {ninetyDayAPY ? (
                          <Tooltip title="365 day APY which consists of staking rebase part and accelerated staking rebase part, counted as compound interest.">
                            <span>{formatPercent(ninetyDayAPY, 0)}</span>
                          </Tooltip>
                        ) : (
                          <Skeleton width="150px" />
                        )}
                      </Typography>
                    </div>
                  </Grid>

                  <Grid item xs={12} sm={6} md={6} lg={6}>
                    <div className="stake-tvl">
                      <Typography variant="h5" color="textSecondary">
                        Total Value Deposited
                      </Typography>
                      <Typography variant="h4">
                        {ninetyDayTVL ? `${trim(ninetyDayTVL / 10 ** 18, 4)} ${wsFHM}` : <Skeleton width="150px" />}
                      </Typography>
                    </div>
                  </Grid>
                </Grid>
              </div>
            </Grid>

            {
              <Paper className="ohm-card ohm-modal">
                {Number(wsohmBalance) === 0.0 && Number(stake90DayTotal) === 0.0 ?
                  (<Grid container spacing={4}>
                    <Grid item xs={8}>
                      <Typography variant="body1" style={{ lineHeight: 1.5 }}>
                        You don't have any {wsFHM}. Stake and wrap your FHM before you can stake for 90-Days.
                      </Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Link component={NavLink} to={`/wrap`}>
                        <Button className="stake-button" variant="contained" color="primary">
                          {txnButtonText(pendingTransactions, "staking", "Wrap sFHM")}
                        </Button>
                      </Link>
                    </Grid>
                  </Grid>)
                  : (
                    connected && lastStakeTimestamp90 > 0 && secondsToStake <= 0 ?
                      (<Grid container spacing={4}>
                        <Grid item xs={8}>
                          <Typography variant="body1" style={{ lineHeight: 1.5 }}>
                            Your tokens have unlocked. Either withdraw or relock tokens for another 90 days to receive rewards.
                          </Typography>
                        </Grid>
                        <Grid item xs={4}>
                          <Button
                              className="stake-button"
                              variant="contained"
                              color="primary"
                              disabled={isPendingTxn(pendingTransactions, "staking")}
                              onClick={() => {
                                setQuantity("0");
                                onChangeStake("relock");
                              }}
                          >
                            {txnButtonText(pendingTransactions, "staking", "Relock 90-Days")}
                          </Button>
                        </Grid>
                      </Grid>)
                      : view === 0 ?
                        (<Typography className="body1" style={{ lineHeight: 1.5 }}>
                          Each time you stake your 90 day warm-up period resets. When you wait until the end of the warm-up
                          period, you can withdraw without fees.
                        </Typography>)
                        :
                        (<Typography className="body1" style={{ lineHeight: 1.5 }}>
                          If you withdraw {wsFHM} before the warm-up period ends, you will lose 3% of the total withdrawn.
                        </Typography>)
                  )}
              </Paper>
            }

            <div className="staking-area">
              {!address ? (
                <div className="stake-wallet-notification">
                  <div className="wallet-menu" id="wallet-menu">
                    {modalButton}
                  </div>
                  <Typography variant="h6">Connect your wallet to stake {wsFHM}</Typography>
                </div>
              ) : (
                <>
                  <Box className="stake-action-area">
                    <Tabs
                      key={String(zoomed)}
                      centered
                      value={view}
                      textColor="primary"
                      indicatorColor="primary"
                      className="stake-tab-buttons"
                      onChange={changeView}
                      aria-label="stake tabs"
                    >
                      <Tab label="Stake" {...a11yProps(0)} />
                      <Tab label="Unstake" {...a11yProps(1)} />
                    </Tabs>

                    <Box className="stake-action-row " display="flex" alignItems="center">
                      {address && !isAllowanceDataLoading ? (
                        (!hasAllowance("wsfhm") && view === 0) || (!hasAllowance("wsfhm") && view === 1) ? (
                          <Box className="help-text">
                            <Typography variant="body1" className="stake-note" color="textSecondary">
                              {view === 0 ? (
                                <>
                                  First time staking <b>{wsFHM}</b>?
                                  <br />
                                  Please approve FantOHM to use your <b>{wsFHM}</b> for staking.
                                </>
                              ) : (
                                <>
                                  First time unstaking <b>{wsFHM}</b>?
                                  <br />
                                  Please approve FantOHM to use your <b>{wsFHM}</b> for unstaking.
                                </>
                              )}
                            </Typography>
                          </Box>
                        ) : (
                          <FormControl className="ohm-input" variant="outlined" color="primary">
                            <InputLabel htmlFor="amount-input"></InputLabel>
                            <OutlinedInput
                              id="amount-input"
                              type="number"
                              placeholder="Enter an amount"
                              className="stake-input"
                              value={quantity}
                              onChange={e => setQuantity(e.target.value)}
                              labelWidth={0}
                              endAdornment={
                                <InputAdornment position="end">
                                  <Button variant="text" onClick={setMax} color="inherit">
                                    Max
                                  </Button>
                                </InputAdornment>
                              }
                            />
                          </FormControl>
                        )
                      ) : (
                        <Skeleton width="150px" />
                      )}

                      <TabPanel value={view} index={0} className="stake-tab-panel">
                        {isAllowanceDataLoading ? (
                          <Skeleton />
                        ) : address && hasAllowance("wsfhm") ? (
                          <Button
                            className="stake-button"
                            variant="contained"
                            color="primary"
                            disabled={isPendingTxn(pendingTransactions, "staking") || chainId === NetworkIds.Moonriver}
                            onClick={() => {
                              onChangeStake("stake");
                            }}
                          >
                            {txnButtonText(pendingTransactions, "staking", "Lock 90-Days")}
                          </Button>
                        ) : (
                          <Button
                            className="stake-button"
                            variant="contained"
                            color="primary"
                            disabled={isPendingTxn(pendingTransactions, "approve_staking")}
                            onClick={() => {
                              onSeekApproval("wsfhm");
                            }}
                          >
                            {txnButtonText(pendingTransactions, "approve_staking", "Approve")}
                          </Button>
                        )}
                      </TabPanel>

                      <TabPanel value={view} index={1} className="stake-tab-panel">
                        {isAllowanceDataLoading ? (
                          <Skeleton />
                        ) : address && hasAllowance("wsfhm") ? (
                          <Button
                            className="stake-button"
                            variant="contained"
                            color="primary"
                            disabled={isPendingTxn(pendingTransactions, "unstaking")}
                            onClick={() => {
                              onChangeStake("unstake");
                            }}
                          >
                            {txnButtonText(pendingTransactions, "unstaking", `Unstake ${wsFHM}`)}
                          </Button>
                        ) : (
                          <Button
                            className="stake-button"
                            variant="contained"
                            color="primary"
                            disabled={isPendingTxn(pendingTransactions, "approve_unstaking")}
                            onClick={() => {
                              onSeekApproval("wsfhm");
                            }}
                          >
                            {txnButtonText(pendingTransactions, "approve_unstaking", "Approve")}
                          </Button>
                        )}
                      </TabPanel>
                    </Box>
                  </Box>

                  <div className={`stake-user-data`}>
                    <div className="data-row">
                      <Typography variant="body1">Your {wsFHM} Balance</Typography>
                      <Typography variant="body1">
                        {isAppLoading ? (
                          <Skeleton width="80px" />
                        ) : (
                          <>
                            {trim(wsohmBalance, 9)} {wsFHM}
                          </>
                        )}
                      </Typography>
                    </div>

                    <div className="data-row">
                      <Typography variant="body1">Staked Balance</Typography>
                      <Typography variant="body1">
                        {isAppLoading ? (
                          <Skeleton width="80px" />
                        ) : (
                          <>
                            {trim(stake90DayTotal, 9)} {wsFHM}
                          </>
                        )}
                      </Typography>
                    </div>

                    <div className="data-row">
                      <Typography variant="body1">FHM value of staked {wsFHM}</Typography>
                      <Typography variant="body1">
                        {isAppLoading ? (
                            <Skeleton width="80px" />
                        ) : (
                            <>
                              {trim(convertedQuantity, 4)} sFHM
                            </>
                        )}
                      </Typography>
                    </div>

                    {/*{((stake30DayClaimable && stake30DayTotal) && (stake30DayClaimable < stake30DayTotal)) ? (*/}
                    {/*<div className="data-row">*/}
                    {/*  <Typography variant="body1">Withdrawable Balance</Typography>*/}
                    {/*  <Typography variant="body1">*/}
                    {/*    {isAppLoading ? <Skeleton width="80px" /> : <>{trim(stake30DayClaimable, 9)} {wsFHM}</>}*/}
                    {/*  </Typography>*/}
                    {/*</div>*/}
                    {/*  ) : <></>*/}
                    {/*}*/}

                    {
                      DebugHelper.isActive('enable-update-button') && <div className="data-row">
                        <Typography variant="body1"></Typography>
                        <Tooltip
                                arrow
                                title="By calling Update unclaimed rewards belonging to you will be attributed to your account. Don't worry you don't have to update them everytime, protocol auto-compounds them for you."
                        >
                          <Button
                                  className="claim-button"
                                  variant="contained"
                                  color="primary"
                                  disabled={isPendingTxn(pendingTransactions, "claim")}
                                  onClick={() => {
                                    onChangeClaim("claim");
                                  }}
                          >
                            {txnButtonText(pendingTransactions, "claim", `Update`)}
                          </Button>
                        </Tooltip>
                      </div>
                    }

                    <div className="data-row">
                      <Typography variant="body1">Next Reward Yield (Staking)</Typography>
                      <Typography variant="body1">
                        {isAppLoading ? (
                          <Skeleton width="80px" />
                        ) : (
                          <>
                            <span>{stakingRebasePercentage}%</span>

                            <Tooltip arrow title="Rebase reward in FHM which will happen next rebase">
                              <HelpOutlineIcon style={{ height: "50%", overflow: "visible" }} />
                            </Tooltip>
                          </>
                        )}
                      </Typography>
                    </div>

                    <div className="data-row">
                      <Typography variant="body1">Future Reward Yield (Accelerated Staking ⚡️)</Typography>
                      <Typography variant="body1">
                        {isAppLoading ? (
                          <Skeleton width="80px" />
                        ) : (
                          <>
                            <span>{ninetyDayRebasePercentage}%</span>
                            <Tooltip
                              arrow
                              title="Pool reward that will be minted in the next staking rebase and will be put into pool rewards after 2 rebases."
                            >
                              <HelpOutlineIcon style={{ height: "50%", overflow: "visible" }} />
                            </Tooltip>
                          </>
                        )}
                      </Typography>
                    </div>

                    <div className="data-row">
                      <Typography variant="body1">ROI - 90 Day Rate (Staking + Accelerated Staking ⚡️)</Typography>
                      <Typography variant="body1">
                        {isAppLoading ? (
                          <Skeleton width="80px" />
                        ) : (
                          <>
                            <span style={{ height: "50%" }}>{formatPercent(ninetyDayRate, 0)}</span>
                            <Tooltip
                              arrow
                              title="90 day APY which consists of staking rebase part and accelerated staking rebase part, counted as compound interest."
                            >
                              <HelpOutlineIcon style={{ height: "50%", overflow: "visible" }} />
                            </Tooltip>
                          </>
                        )}
                      </Typography>
                    </div>
                  </div>
                </>
              )}
            </div>
          </Grid>
        </Paper>
      </Zoom>
    </div>
  );
}

export default Stake90Days;
