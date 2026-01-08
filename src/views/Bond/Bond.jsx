import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { formatCurrency } from "../../helpers";
import { Backdrop, Box, Fade, Grid, Paper, Tab, Tabs, Typography } from "@material-ui/core";
import TabPanel from "../../components/TabPanel";
import BondHeader from "./BondHeader";
import BondRedeem from "./BondRedeem";
import BondPurchase from "./BondPurchase";
import "./bond.scss";
import { useWeb3Context } from "src/hooks/web3Context";
import { Skeleton } from "@material-ui/lab";
import { BondType, PaymentToken } from "../../lib/Bond";
import BondMove from "./BondMove";

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

function Bond({ bond }) {
  const { address } = useWeb3Context();

  const [slippage, setSlippage] = useState(0.5);
  const [recipientAddress, setRecipientAddress] = useState(address);

  const [view, setView] = useState(0);

  const isBondLoading = useSelector(state => state.bonding.loading ?? true);

  const onRecipientAddressChange = e => {
    return setRecipientAddress(e.target.value);
  };

  const onSlippageChange = e => {
    return setSlippage(e.target.value);
  };

  useEffect(() => {
    if (address) setRecipientAddress(address);
  }, [address]);

  const changeView = (event, newView) => {
    setView(newView);
  };

  useEffect(() => {
    setView(Number(bond.pendingPayout) > 0 || Number(bond.interestDue) > 0 ? 2 : 0);
  }, [bond.interestDue, bond.pendingPayout]);

  return (
    <Fade in={true} mountOnEnter unmountOnExit>
      <Grid container id="bond-view">
        <Backdrop open={true}>
          <Fade in={true}>
            <Paper className="ohm-card ohm-modal">
              <BondHeader
                bond={bond}
                slippage={slippage}
                recipientAddress={recipientAddress}
                onSlippageChange={onSlippageChange}
                onRecipientAddressChange={onRecipientAddressChange}
              />

              <Box direction="row" className="bond-price-data-row">
                {(!bond.isFhud || bond.name === "usdbFhmBurn") && (
                  <div className="bond-price-data">
                    <Typography variant="h5" color="textSecondary">
                      Bond Price
                    </Typography>
                    <Typography variant="h3" className="price" color="primary">
                      {isBondLoading ? <Skeleton /> : bond.bondPriceText}
                    </Typography>
                  </div>
                )}
                {bond.name !== "usdbFhmBurn" && (
                  <div className="bond-price-data">
                    <Typography variant="h5" color="textSecondary">
                      Market Price
                    </Typography>
                    <Typography variant="h3" color="primary" className="price">
                      {isBondLoading ? <Skeleton /> : "$2.10"}
                    </Typography>
                  </div>
                )}
              </Box>

              <Tabs
                centered
                value={view}
                textColor="primary"
                indicatorColor="primary"
                onChange={changeView}
                aria-label="bond tabs"
              >
                <Tab label={bond.bondAction} {...a11yProps(0)} value={0} />
                {bond.type === BondType.Bond_77 && <Tab label={"Move"} {...a11yProps(1)} value={1} />}
                <Tab label={bond.redeemAction} {...a11yProps(2)} value={2} />
              </Tabs>

              <TabPanel value={view} index={0}>
                <BondPurchase bond={bond} slippage={slippage} recipientAddress={recipientAddress} />
              </TabPanel>

              <TabPanel value={view} index={1}>
                <BondMove bond={bond} recipientAddress={recipientAddress} />
              </TabPanel>

              <TabPanel value={view} index={2}>
                <BondRedeem bond={bond} />
              </TabPanel>
            </Paper>
          </Fade>
        </Backdrop>
      </Grid>
    </Fade>
  );
}

export default Bond;
