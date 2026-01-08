import { useSelector } from "react-redux";
import {
  Box,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Zoom,
} from "@material-ui/core";
import { BondDataCard, BondTableData } from "./BondRow";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { formatCurrency } from "../../helpers";
import useBonds from "../../hooks/Bonds";

import "./choosebond.scss";
import { Skeleton } from "@material-ui/lab";
import ClaimBonds from "./ClaimBonds";
import _ from "lodash";
import { useWeb3Context } from "src/hooks/web3Context";
import useTreasury from "src/hooks/Treasury";
import { BondType, PaymentToken } from "src/lib/Bond";
// import { useFlags } from "launchdarkly-react-client-sdk";

export function getBondTitle(bondType) {
  if (bondType === BondType.Bond_11) {
    return "FantOHM Bonds";
  } else if (bondType === BondType.Bond_44) {
    return "Bond (4,4)";
  } else if (bondType === BondType.Bond_77 || bondType === BondType.Bond_77_v2) {
    return "Accelerated Bonds";
  } else if (bondType === BondType.Bond_USDB) {
    return "USDB Bond";
  } else if (bondType === BondType.Bond_BLNC) {
    return "Balance Bonds";
  } else {
    return "Bond";
  }
}

function ChooseBond({ bondType, showPromo = true }) {
  const { chainId } = useWeb3Context();
  const { bonds } = useBonds(chainId);
  const filteredBonds = bonds.filter(bond => bond.type === bondType);
  const isSmallScreen = useMediaQuery("(max-width: 733px)"); // change to breakpoint query
  const isVerySmallScreen = useMediaQuery("(max-width: 420px)");
  // const { disableBuyUsdb, disableSellUsdb } = useFlags();
  const isAppLoading = useSelector(state => state.app.loading);
  const isAccountLoading = useSelector(state => state.account.loading);

  const accountBonds = useSelector(state => {
    const withInterestDue = [];
    for (const bond in state.account.bonds) {
      if (
        state.account.bonds[bond].bondType === bondType &&
        (((bondType === BondType.Bond_77 || bondType === BondType.Bond_77_v2) &&
          state.account.bonds[bond].lastBlock > 0) ||
          state.account.bonds[bond].interestDue > 0)
      ) {
        withInterestDue.push(state.account.bonds[bond]);
      }
    }
    return withInterestDue;
  });

  const marketPrice = useSelector(state => {
    return state.app.marketPrice;
  });

  const { globalTreasuryBalance, globalBackingPerFHM, globalTrimmedCurrentRunway } = useTreasury();

  return (
    <div id="choose-bond-view">
      <Paper className="ohm-card" style={{ marginBottom: "50px" }}>
        <Box className="ohm-card-container" style={{ width: "100%", fontSize: "0.875rem" }}>
          <Grid container item spacing={2}>
            <Grid item xs={12}>
              Due to multiple requests from the community, we are happy to share that we have added the ability for ALL
              users who voted to redeem to continue the journey with us...
            </Grid>
            <Grid item xs={12} style={{ fontWeight: "bold" }}>
              Therfore, you will be able to customise the amount you redeem. Meaning ANY $FHM that isn't redeemed will
              be eligible to swap for BLNC plus the 5% bonus for the next month!
            </Grid>
            <Grid item xs={12}>
              Community members we've spoken to requested to redeem half of their holdings and keep the other half
              invested in the Balance Ecosystem.
            </Grid>
            <Grid item xs={12}>
              This flexibility empowers you to make the best decision for your personal investment strategy.{" "}
            </Grid>
            <Grid item xs={12}>
              As we move forward together, we want to express our gratitude for your steadfast support throughout this
              journey.{" "}
            </Grid>
            <Grid item xs={12}>
              We have faced numerous challenges, yet we have persevered, streamlining our team for efficiency in order
              to maintain a solid financial runway, and emphasising productivity and growth.{" "}
            </Grid>
            <Grid item xs={12}>
              We're in a strong position and here to stay.
            </Grid>
            <Grid item xs={12}>
              Together, we have weathered some crazy black swan events, and now, more than ever, we stand on the cusp of
              success.{" "}
            </Grid>
            <Grid item xs={12}>
              We are deeply appreciative of your trust and dedication, and we look forward to continuing this exciting
              journey together.
            </Grid>
            <Grid item xs={12} style={{ fontWeight: "bold" }}>
              Key points to note:
            </Grid>
            <Grid container item spacing={1}>
              <Grid item xs={12}>
                •Launch price of BLNC will be $2.1
              </Grid>
              <Grid item xs={12}>
                •Circulating supply of ±1.9M tokens.{" "}
              </Grid>
              <Grid item xs={12}>
                •Market cap of $3.99M, which is smaller than the $4M we have left for runway!
              </Grid>
              <Grid item xs={12}>
                •Redemption period will be 1 month
              </Grid>
              <Grid item xs={12}>
                •5% boost for those who swap to BLNC within the next 30 days.
              </Grid>
            </Grid>
            <Grid item xs={12} style={{ fontWeight: "bold" }}>
              There is 500,000 DAI limit each 24 hours and 100,000 BLNC each 24 hours in each bond. This is a security
              measure put in place in case there is some exploit to ensure that the maximum value that can be lost is
              500k.
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {!isAccountLoading && !_.isEmpty(accountBonds) && <ClaimBonds activeBonds={accountBonds} bondType={bondType} />}

      <Zoom in={true}>
        <Paper className="ohm-card">
          <Box className="card-header">
            <Typography variant="h5">{getBondTitle(bondType)}</Typography>
          </Box>

          <Grid container item xs={12} style={{ margin: "10px 0px 20px" }} className="bond-hero">
            {showPromo && (
              <Grid item xs={12}>
                <a href="https://www.liqdnft.com/" target="_blank">
                  <Box className="fhud-banner" />
                </a>
              </Grid>
            )}
            {/*<Grid item xs={6}>*/}
            {/*  <Box textAlign={`${isVerySmallScreen ? "left" : "center"}`}>*/}
            {/*    <Typography variant="h5" color="textSecondary">*/}
            {/*      Global Treasury Balance*/}
            {/*    </Typography>*/}
            {/*    <Typography variant="h4">*/}
            {/*      {isAppLoading ? (*/}
            {/*        <Skeleton width="180px" />*/}
            {/*      ) : (*/}
            {/*        new Intl.NumberFormat("en-US", {*/}
            {/*          style: "currency",*/}
            {/*          currency: "USD",*/}
            {/*          maximumFractionDigits: 0,*/}
            {/*          minimumFractionDigits: 0,*/}
            {/*        }).format(globalTreasuryBalance)*/}
            {/*      )}*/}
            {/*    </Typography>*/}
            {/*  </Box>*/}
            {/*</Grid>*/}

            {/*<Grid item xs={6} className={`ohm-price`}>*/}
            {/*  <Box textAlign={`${isVerySmallScreen ? "right" : "center"}`}>*/}
            {/*    <Typography variant="h5" color="textSecondary">*/}
            {/*      FHM Price*/}
            {/*    </Typography>*/}
            {/*    <Typography variant="h4">*/}
            {/*      {*/}
            {/*        isAppLoading ? <Skeleton width="100px" /> : "$2.10"*/}
            {/*        // formatCurrency(marketPrice, 2)*/}
            {/*      }*/}
            {/*    </Typography>*/}
            {/*  </Box>*/}
            {/*</Grid>*/}

            {/*<Grid item xs={6}>*/}
            {/*  <Box textAlign={"center"}>*/}
            {/*    <Typography variant="h5" color="textSecondary">*/}
            {/*      Global Book Value per FHM*/}
            {/*    </Typography>*/}
            {/*    <Typography variant="h4">*/}
            {/*      {isAppLoading ? <Skeleton width="100px" /> : formatCurrency(globalBackingPerFHM, 2)}*/}
            {/*    </Typography>*/}
            {/*  </Box>*/}
            {/*</Grid>*/}

            {/*<Grid item xs={6}>*/}
            {/*  <Box textAlign={"center"}>*/}
            {/*    <Typography variant="h5" color="textSecondary">*/}
            {/*      Runway*/}
            {/*    </Typography>*/}
            {/*    <Typography variant="h4">*/}
            {/*      {isAppLoading ? <Skeleton width="100px" /> : globalTrimmedCurrentRunway}*/}
            {/*    </Typography>*/}
            {/*  </Box>*/}
            {/*</Grid>*/}
          </Grid>

          {!isSmallScreen && (
            <Grid container item>
              <TableContainer>
                <Table aria-label="Available bonds">
                  <TableHead>
                    <TableRow>
                      <TableCell align="center">Bond</TableCell>
                      <TableCell align="left">Price</TableCell>
                      {/*{bondType !== BondType.Bond_USDB && (*/}
                      {/*  <TableCell align="left">*/}
                      {/*    {bondType === BondType.Bond_44 ||*/}
                      {/*    bondType === BondType.Bond_77 ||*/}
                      {/*    bondType === BondType.Bond_77_v2*/}
                      {/*      ? "Bond ROI"*/}
                      {/*      : "Discount"}*/}
                      {/*  </TableCell>*/}
                      {/*)}*/}
                      {bondType !== BondType.Bond_USDB && <TableCell align="right">Purchased</TableCell>}
                      <TableCell align="right"></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredBonds.map(bond => (
                      <>
                        {(false && bond.name === "usdbSell") || (false && bond.name === "usdbBuy") ? (
                          <></>
                        ) : (
                          <BondTableData key={bond.name} bond={bond} />
                        )}
                      </>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          )}
        </Paper>
      </Zoom>

      {isSmallScreen && (
        <Box className="ohm-card-container" style={{ width: "100%" }}>
          <Grid container item spacing={2}>
            {filteredBonds.map(bond => (
              <Grid item xs={12} key={bond.name}>
                {(false && bond.name === "usdbSell") || (false && bond.name === "usdbBuy") ? (
                  <></>
                ) : (
                  <BondDataCard key={bond.name} bond={bond} />
                )}
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </div>
  );
}

export default ChooseBond;
