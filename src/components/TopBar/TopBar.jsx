import { AppBar, Toolbar, Box, Button, SvgIcon, Typography, Link } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { useEffect, useState } from "react";

import { ReactComponent as XIcon } from "../../assets/icons/x.svg";
import { ReactComponent as MenuIcon } from "../../assets/icons/hamburger.svg";
import DaiUSDBLP from "../../assets/tokens/DAI-USDB.svg";
import NetworkMenu from "./NetworkMenu.jsx";
import OhmMenu from "./OhmMenu.jsx";
import ConnectMenu from "./ConnectMenu.jsx";
import { saveBannerStatus, bannerStatus } from "../../helpers";
import "./topbar.scss";

const useStyles = makeStyles(theme => ({
  appBar: {
    [theme.breakpoints.up("sm")]: {
      width: "100%",
    },
    justifyContent: "flex-end",
    alignItems: "flex-end",
    background: "transparent",
    backdropFilter: "none",
    zIndex: 10,
  },
  menuButton: {
    marginRight: theme.spacing(2),
    [theme.breakpoints.up("981")]: {
      display: "none",
    },
  },
}));

function TopBar({ networkId, handleDrawerToggle }) {
  const classes = useStyles();
  const isVerySmallScreen = useMediaQuery("(max-width: 355px)");
  const [showBanner, setShowBanner] = useState(bannerStatus());

  const closeBanner = () => {
    setShowBanner(false);
    saveBannerStatus("hide");
  };

  return (
    <AppBar position="sticky" className={ classes.appBar } elevation={ 0 }>
      {/*{*/}
      {/*  showBanner && (*/}
      {/*    <Box className="top-banner" sx={ {*/}
      {/*      width: "100%",*/}
      {/*      py: "10px",*/}
      {/*      display: "flex",*/}
      {/*      justifyContent: "center",*/}
      {/*      alignItems: "center",*/}
      {/*    } }>*/}
      {/*      <Box sx={ { display: "flex", alignItems: "center" } }>*/}
      {/*        <Box mr="10px">*/}
      {/*          <img src={ DaiUSDBLP } alt="DAI-USDB" height="50px" />*/}
      {/*        </Box>*/}
      {/*        <Box sx={ { display: "flex", flexDirection: { xs: "column", sm: "row" } } }>*/}
      {/*          <Box sx={ { display: "flex", flexDirection: "column" } }>*/}
      {/*            <Box>*/}
      {/*              <Typography variant="h5" style={ { fontWeight: 600 } } color="primary">*/}
      {/*                Earn up to 20% on DAI*/}
      {/*              </Typography>*/}
      {/*            </Box>*/}
      {/*            <Box sx={ { display: { xs: "none", sm: "block" } } }>*/}
      {/*              <Typography className="body2" color="primary">*/}
      {/*                No lockups, no hassle, plus impermanent loss protection*/}
      {/*              </Typography>*/}
      {/*            </Box>*/}
      {/*          </Box>*/}
      {/*          <Box sx={ { ml: { xs: "0", sm: "20px" } } }>*/}
      {/*            <Link*/}
      {/*              key="usdb-staking"*/}
      {/*              href="https://www.usdbalance.com/staking"*/}
      {/*              target="_blank"*/}
      {/*              rel="noreferrer">*/}
      {/*              <Button variant="contained" color="primary" style={ { fontWeight: 500, padding: {xs: "6px", sm: "10px"}, lineHeight: "unset" } }>*/}
      {/*                Learn more*/}
      {/*              </Button>*/}
      {/*            </Link>*/}
      {/*          </Box>*/}
      {/*        </Box>*/}
      {/*      </Box>*/}
      {/*      <Box sx={ { position: "absolute", right: "10px", top: "10px" } }>*/}
      {/*        <SvgIcon component={ XIcon } color="primary" style={{cursor: "pointer"}} onClick={ closeBanner } />*/}
      {/*      </Box>*/}
      {/*    </Box>*/}
      {/*  )*/}
      {/*}*/}
      <Box  sx={ { width: "100%", padding: { xs: "0", sm: "10px" } } }>
        <Toolbar disableGutters className="dapp-topbar">
          <Button
            id="hamburger"
            aria-label="open drawer"
            edge="start"
            size="large"
            variant="contained"
            color="secondary"
            onClick={ handleDrawerToggle }
            className={ classes.menuButton }
          >
            <SvgIcon component={ MenuIcon } />
          </Button>

          <Box display="flex">
            { !isVerySmallScreen && <NetworkMenu /> }
            { !isVerySmallScreen && <OhmMenu /> }

            <ConnectMenu networkId={ networkId } />
          </Box>
        </Toolbar>
      </Box>
    </AppBar>
  );
}

export default TopBar;
