import { useSelector, useDispatch } from "react-redux";
import { secondsUntilBlock, prettifySeconds } from "../../helpers";
import { Box, Link, Typography } from "@material-ui/core";
import { Skeleton } from "@material-ui/lab";
import { useEffect, useMemo, useState } from "react";
import { useWeb3Context } from "../../hooks/web3Context";
import {loadAppDetails} from "../../slices/AppSlice";
import {networks} from "../../networks";

function PoolRewardsTimer180() {
    const dispatch = useDispatch();
    const { provider, staticProviders, chainId } = useWeb3Context();

    const SECONDS_TO_REFRESH = 60;
    const [secondsToStake, setSecondsToStake] = useState(0);
    const [stakeString, setStakeString] = useState("");
    const [secondsToRefresh, setSecondsToRefresh] = useState(SECONDS_TO_REFRESH);
    const [countdownUrl, setCountdownUrl] = useState("");

    const currentBlock = useSelector(state => {
        return state.app.currentBlock;
    });

    const hundredEightyDayBlocksPerSample = useSelector(state => {
        return state.app.hundredEightyDayBlocksPerSample;
    });

    const hundredEightyDayLastRebaseBlock = useSelector(state => {
        return state.app.hundredEightyDayLastRebaseBlock;
    });

    function initializeTimer() {
        const nextPoolRewardsBlock = Number(hundredEightyDayLastRebaseBlock) + Number(hundredEightyDayBlocksPerSample);
        setCountdownUrl(networks[chainId].blockCountdownUrl(nextPoolRewardsBlock));
        const seconds = secondsUntilBlock(chainId, currentBlock, nextPoolRewardsBlock);
        const prettified = prettifySeconds(seconds);
        setSecondsToStake(seconds);
        setStakeString(prettified !== "Instant" ? prettified : "Less than a minute");
    }

    // This initializes secondsToStake as soon as currentBlock becomes available
    useMemo(() => {
        if (currentBlock && hundredEightyDayBlocksPerSample && hundredEightyDayLastRebaseBlock) {
            initializeTimer();
        }
    }, [currentBlock, hundredEightyDayBlocksPerSample, hundredEightyDayLastRebaseBlock]);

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
                setStakeString(prettified !== "Instant" ? prettified : "Less than a minute");
            }
        }
        return () => clearInterval(interval);
    }, [secondsToStake, secondsToRefresh]);

    return (
        <Box>
            <Typography variant="body2">
                {stakeString ? (
                    secondsToStake > 0 ? (
                        <>
                            ~<strong>{stakeString}</strong> to next <Link href={countdownUrl} target="_blank" underline="always">pool rewards</Link>
                        </>
                    ) : (
                        <>
                            ~<strong>About to distribute</strong><Link href={countdownUrl} target="_blank" underline="always">  pool rewards</Link>
                        </>
                    )
                ) : (
                    <Skeleton width="155px" />
                )}
            </Typography>
        </Box>
    );
}

export default PoolRewardsTimer180;
