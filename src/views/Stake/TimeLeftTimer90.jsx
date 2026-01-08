import {useDispatch, useSelector} from "react-redux";
import {prettifySeconds} from "../../helpers";
import {Box, Link, Typography} from "@material-ui/core";
import {Skeleton} from "@material-ui/lab";
import {useEffect, useMemo, useState} from "react";
import {useWeb3Context} from "../../hooks/web3Context";
import {loadAppDetails} from "../../slices/AppSlice";

function TimeLeftTimer90() {
    const dispatch = useDispatch();
    const { provider, staticProviders, chainId } = useWeb3Context();

    const SECONDS_TO_REFRESH = 60;
    const [secondsToStake, setSecondsToStake] = useState(0);
    const [stakeString, setStakeString] = useState("");
    const [secondsToRefresh, setSecondsToRefresh] = useState(SECONDS_TO_REFRESH);

    const noFeeSeconds90 = useSelector(state => {
        return state.account.balances.noFeeSeconds90;
    });

    const lastStakeTimestamp90 = useSelector(state => {
        return state.account.balances.lastStakeTimestamp90;
    });

    const stake90DayTotal = useSelector(state => {
        return state.account.balances.ohmTotal90;
    });
    const stake90DayClaimable = useSelector(state => {
        return state.account.balances.ohmClaimable90;
    });

    function initializeTimer() {
        const noFeeEndTimestamp = Number(lastStakeTimestamp90) + Number(noFeeSeconds90);
        const seconds = noFeeEndTimestamp - Math.floor(new Date().getTime()/1000);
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

    // After every period SECONDS_TO_REFRESH, decrement secondsToStake by SECONDS_TO_REFRESH,
    // keeping the display up to date without requiring an on chain request to update currentBlock.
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

    return (
        <Box>
            <Typography variant="body2">
                {stakeString && stake90DayTotal && stake90DayClaimable? (
                    secondsToStake > 0 && stake90DayTotal !== stake90DayClaimable ? (
                        <>
                            ~<strong>{stakeString}</strong> in lock and receiving rewards.
                        </>
                    ) : (
                        // <span color={"#F7C775"}>Tokens UNLOCKED, no rewards!</span>
                            <span color={"#F7C775"}>If you are staking, tokens are locked and receiving rewards.</span>
                    )
                ) : (
                    <Skeleton width="155px" />
                )}
            </Typography>
        </Box>
    );
}

export default TimeLeftTimer90;
