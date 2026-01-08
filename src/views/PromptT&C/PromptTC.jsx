import { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Box,
    Button,
    Paper,
    Typography,
    Zoom,
} from "@material-ui/core";
import { getOhmTokenImage, getTokenImage, trim } from "../../helpers";
import "./../Stake/stake.scss";
import { useWeb3Context } from "src/hooks/web3Context";
import PrivacyPolicy from "src/assets/Privacy_Policy.pdf";
import TermsAndConditions from "src/assets/Terms_and_Conditions.pdf";

function a11yProps(index) {
    return {
        id: `simple-tab-${index}`,
        "aria-controls": `simple-tabpanel-${index}`,
    };
}

const sOhmImg = getTokenImage("sfhm");
const ohmImg = getOhmTokenImage(16, 16);

function PromptTC() {
    const dispatch = useDispatch();
    const { provider, address, connected, connect, chainId } = useWeb3Context();

    const [zoomed, setZoomed] = useState(false);
    const [view, setView] = useState(0);
    const [quantity, setQuantity] = useState("");

    const isAppLoading = useSelector(state => state.app.loading);
    const [promptTerms, setPromptTerms] = useState(
        localStorage.getItem("termsAgreed") !== "true"
    );
    const [isChecked, setIsChecked] = useState(false);


    let modalButton = [];

    modalButton.push(
        <Button variant="contained" color="primary" className="connect-button" onClick={connect} key={1}>
            Connect Wallet
        </Button>,
    );

    const handleAgree = () => {
        setPromptTerms(false);
        localStorage.setItem("termsAgreed", "true");
        window.open("/#/accelerated180", "_self");
    };

    return (
        <div class="stake">
            <div id="stake-view">
                <Zoom in={true} onEntered={() => setZoomed(true)}>
                    <Paper className={`ohm-card`}>
                            <div className="staking-area">
                                    <div className="stake-wallet-notification">
                                        <div className="wallet-menu" id="wallet-menu">
                                            <Typography style={{fontSize: "20px"}}>
                                                Accept the Terms of Service and Privacy Policy.{" "}
                                            </Typography>
                                            <div style={{display: "flex", flexDirection: "row", alignItems: "center", marginTop: "20px"}}>
                                                <input
                                                    type="checkbox"
                                                    defaultChecked={isChecked}
                                                    onChange={() => setIsChecked(!isChecked)}
                                                />
                                                <Typography>
                                                    I agree that I have read, understood and accepted all of the{" "}
                                                    <a href={TermsAndConditions} target="_blank" style={{color: "#FFFFFF"}}>
                                                        Terms
                                                    </a>{" "}
                                                    and{" "}
                                                    <a href={PrivacyPolicy} target="_blank" style={{color: "#FFFFFF"}}>
                                                        Privacy Policy
                                                    </a>{" "}
                                                    .
                                                </Typography>
                                            </div>
                                            <Button style={{marginTop: "20px"}} variant="contained" color="primary" className="connect-button" disabled={!isChecked} onClick={handleAgree} key={1}>
                                                Agree
                                            </Button>
                                        </div>
                                    </div>
                            </div>
                    </Paper>
                </Zoom>

                {/*<ExternalStakePool />*/}
            </div>
        </div>
    );
}

export default PromptTC;
