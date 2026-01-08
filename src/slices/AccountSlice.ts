import { ethers } from "ethers";
import { addresses } from "../constants";
import { abi as ierc20Abi } from "../abi/IERC20.json";
import { abi as usdbAbi } from "../abi/USDBContract.json";
import { abi as sOHM } from "../abi/sOHM.json";
import { abi as sOHMv2 } from "../abi/sOhmv2.json";
import { abi as StakingStaking } from "../abi/StakingStaking.json";
import { abi as StakingStakingV2 } from "../abi/StakingStakingV2.json";
import { abi as fuseProxy } from "../abi/FuseProxy.json";
import { abi as wsOHM } from "../abi/wsOHM.json";
import { abi as OlympusStaking } from "../abi/OlympusStakingv2.json";
import { abi as fhudAbi } from "../abi/FHUDContract.json";
import { abi as usdbMinterAbi } from "../abi/USDBMinter.json";

import { setAll } from "../helpers";

import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";
import { RootState } from "src/store";
import { IBaseAddressAsyncThunk, ICalcUserBondDetailsAsyncThunk } from "./interfaces";
import Lazy from "./AppSlice";
import { chains } from "src/providers";
import { BondAction, BondType, PaymentToken } from "src/lib/Bond";
import { info } from "./MessagesSlice";

export const getBalances = createAsyncThunk(
    "account/getBalances",
    async ({ address, networkId }: IBaseAddressAsyncThunk) => {
        const provider = await chains[networkId].provider;

        async function getBridgeTokenBalance() {
            if (addresses[networkId].BRIDGE_TOKEN_ADDRESS) {
                const bridgeTokenContract = new ethers.Contract(
                    addresses[networkId].BRIDGE_TOKEN_ADDRESS as string,
                    ierc20Abi,
                    provider,
                );
                return await bridgeTokenContract.balanceOf(address);
            } else {
                return 0;
            }
        }

        let ohmBalance = 0;
        let sohmBalance = 0;
        let wsohmBalance = 0;
        let bridgeTokenBalance = 0;
        let fhudBalance = 0;
        let usdbBalance = 0;
        if (networkId === 250) {
            const fhudContract = new ethers.Contract(addresses[networkId].FHUD_ADDRESS as string, fhudAbi, provider);
            const usdbContract = new ethers.Contract(addresses[networkId].USDB_ADDRESS as string, usdbAbi, provider);
            [fhudBalance, usdbBalance] = await Promise.all([
                fhudContract.balanceOf(address),
                usdbContract.balanceOf(address)
            ]);
        }
        // Contract interactions
        if (addresses[networkId].OHM_ADDRESS || addresses[networkId].SOHM_ADDRESS || addresses[networkId].WSOHM_ADDRESS) {
            const ohmContract = new ethers.Contract(addresses[networkId].OHM_ADDRESS as string, ierc20Abi, provider);
            const sohmContract = new ethers.Contract(addresses[networkId].SOHM_ADDRESS as string, ierc20Abi, provider);
            const wsohmContract = new ethers.Contract(addresses[networkId].WSOHM_ADDRESS as string, wsOHM, provider);

            [ohmBalance, sohmBalance, wsohmBalance, bridgeTokenBalance] = await Promise.all([
                ohmContract.balanceOf(address),
                sohmContract.balanceOf(address),
                wsohmContract.balanceOf(address),
                getBridgeTokenBalance(),
            ]);
        }

        let poolBalance = 0;
        // const poolTokenContract = new ethers.Contract(addresses[networkId].PT_TOKEN_ADDRESS as string, ierc20Abi, provider);
        // poolBalance = await poolTokenContract.balanceOf(address);

        return {
            balances: {
                ohm: ethers.utils.formatUnits(ohmBalance, "gwei"),
                sohm: ethers.utils.formatUnits(sohmBalance, "gwei"),
                wsohm: ethers.utils.formatUnits(wsohmBalance, 18),
                fhud: ethers.utils.formatUnits(fhudBalance, 18),
                usdb: ethers.utils.formatUnits(usdbBalance, 18),
                pool: ethers.utils.formatUnits(poolBalance, "gwei"),
                bridge: ethers.utils.formatUnits(bridgeTokenBalance, "gwei"),
            },
        };
    },
);

interface IUserAccountDetails {
    balances: {
        dai: string;
        ohm: string;
        sohm: string;
        wsohm: string;
        fhud: string;
        usdb: string;
        ohmStaked90: number;
        ohmClaimable90: number;
        ohmTotal90: number;
        lastStakeTimestamp90: number;
        noFeeSeconds90: number;
        totalHoldings90: number;
        ohmStaked180: number;
        ohmClaimable180: number;
        ohmTotal180: number;
        lastStakeTimestamp180: number;
        noFeeSeconds180: number;
        totalHoldings180: number;
    };
    staking: {
        ohmStake: number;
        ohmUnstake: number;
        fhudAllowance: number;
        wsohmStake: number;
        needToClaim: boolean;
    };
    warmup: {
        depositAmount: number;
        warmUpAmount: number;
        expiryBlock: number;
    };
    bonding: {
        daiAllowance: number;
    };
    bridging: {
        // for incoming (in FHM.m)
        bridgeDownstreamAllowance: number;
        // for outgoing (in FHM)
        bridgeUpstreamAllowance: number;
    };
}

export const loadAccountDetails = createAsyncThunk(
    "account/loadAccountDetails",
    async ({ networkId, address }: IBaseAddressAsyncThunk, { dispatch }) => {
        const provider = await chains[networkId].provider;

        async function loadBridgeAccountDetails() {
            let bridgeTokenBalance = 0;
            let bridgeUpstreamAllowance = 0;
            let bridgeDownstreamAllowance = 0;
            if (addresses[networkId].BRIDGE_TOKEN_ADDRESS && addresses[networkId].BRIDGE_ADDRESS) {
                const ohmContract = new ethers.Contract(addresses[networkId].OHM_ADDRESS as string, ierc20Abi, provider);
                const bridgeContract = new ethers.Contract(
                    addresses[networkId].BRIDGE_TOKEN_ADDRESS as string,
                    ierc20Abi,
                    provider,
                );
                [bridgeTokenBalance, bridgeUpstreamAllowance, bridgeDownstreamAllowance] = await Promise.all([
                    bridgeContract.balanceOf(address),
                    ohmContract.allowance(address, addresses[networkId].BRIDGE_ADDRESS),
                    bridgeContract.allowance(address, addresses[networkId].BRIDGE_ADDRESS),
                ]);
            }

            return {
                bridgeTokenBalance,
                bridgeUpstreamAllowance,
                bridgeDownstreamAllowance,
            };
        }

        let ohmBalance = 0;
        let stakeAllowance = 0;
        let sohmBalance = 0;
        let unstakeAllowance = 0;
        let poolAllowance = 0;
        let wsohmBalance = 0;
        let sohmWrappingAllowance = 0;
        let wsohmUnwrappingAllowance = 0;
        let bridgeTokenBalance = 0;
        let bridgeUpstreamAllowance = 0;
        let bridgeDownstreamAllowance = 0;

        let fhudBalance = 0;
        let fhudAllowance = 0;
        let usdbBalance = 0;

        let depositAmount = 0;
        let warmUpAmount = 0;
        let expiry = 0;

        // Contracts
        if (addresses[networkId].OHM_ADDRESS || addresses[networkId].SOHM_ADDRESS || addresses[networkId].WSOHM_ADDRESS) {
            const ohmContract = new ethers.Contract(addresses[networkId].OHM_ADDRESS as string, ierc20Abi, provider);
            const sohmContract = new ethers.Contract(addresses[networkId].SOHM_ADDRESS as string, sOHMv2, provider);
            const wsohmContract = new ethers.Contract(addresses[networkId].WSOHM_ADDRESS as string, wsOHM, provider);
            const stakingContract = new ethers.Contract(
                addresses[networkId].STAKING_ADDRESS as string,
                OlympusStaking,
                provider,
            );

            // Contract Interactions
            let warmupInfo;
            [
                ohmBalance,
                stakeAllowance,
                sohmBalance,
                unstakeAllowance,
                poolAllowance,
                wsohmBalance,
                sohmWrappingAllowance,
                wsohmUnwrappingAllowance,
                warmupInfo,
                { bridgeTokenBalance, bridgeUpstreamAllowance, bridgeDownstreamAllowance },
            ] = await Promise.all([
                ohmContract.balanceOf(address),
                ohmContract.allowance(address, addresses[networkId].STAKING_HELPER_ADDRESS),
                sohmContract.balanceOf(address),
                sohmContract.allowance(address, addresses[networkId].STAKING_ADDRESS),
                sohmContract.allowance(address, addresses[networkId].PT_PRIZE_POOL_ADDRESS),
                wsohmContract.balanceOf(address),
                sohmContract.allowance(address, addresses[networkId].WSOHM_ADDRESS),
                wsohmContract.allowance(address, addresses[networkId].WSOHM_ADDRESS),
                stakingContract.warmupInfo(address),
                loadBridgeAccountDetails(),
            ]);

            if (networkId === 250) {
                const fhudContract = new ethers.Contract(addresses[networkId].FHUD_ADDRESS as string, fhudAbi, provider);
                const usdbContract = new ethers.Contract(addresses[networkId].USDB_ADDRESS as string, usdbAbi, provider);

                [fhudBalance, fhudAllowance, usdbBalance] = await Promise.all([
                    fhudContract.balanceOf(address),
                    fhudContract.allowance(address, addresses[networkId].USDB_MINTER),
                    usdbContract.balanceOf(address)
                ]);
            }
            const balance = await sohmContract.balanceForGons(warmupInfo.gons);
            depositAmount = warmupInfo.deposit;
            warmUpAmount = +ethers.utils.formatUnits(balance, "gwei");
            expiry = warmupInfo.expiry;
        }

        let fsohmBalance = 0;
        let lpStaked = 0;
        let pendingRewards = 0;
        let lpBondAllowance = 0;
        let daiBondAllowance = 0;
        let aOHMAbleToClaim = 0;
        let poolBalance = 0;
        let wsOhmstakeAllowance90 = 0;
        let lastStakeTimestamp90 = 0;
        let noFeeSeconds90 = 0;
        let stake90DayTotal = 0;
        let totalHoldings90 = 0;
        let ohmClaimable90 = 0;
        let needToClaim90 = false;
        let wsOhmstakeAllowance180 = 0;
        let lastStakeTimestamp180 = 0;
        let noFeeSeconds180 = 0;
        let stake180DayTotal = 0;
        let totalHoldings180 = 0;
        let ohmClaimable180 = 0;
        let needToClaim180 = false;


        // if (addresses[networkId].PT_TOKEN_ADDRESS) {
        //   const poolTokenContract = await new ethers.Contract(addresses[networkId].PT_TOKEN_ADDRESS, ierc20Abi, provider);
        //   poolBalance = await poolTokenContract.balanceOf(address);
        // }

        // for (const fuseAddressKey of ["FUSE_6_SOHM", "FUSE_18_SOHM"]) {
        //   if (addresses[networkId][fuseAddressKey]) {
        //     const fsohmContract = await new ethers.Contract(
        //       addresses[networkId][fuseAddressKey] as string,
        //       fuseProxy,
        //       provider,
        //     );
        //     fsohmContract.signer;
        //     const exchangeRate = ethers.utils.formatEther(await fsohmContract.exchangeRateStored());
        //     const balance = ethers.utils.formatUnits(await fsohmContract.balanceOf(address), "gwei");
        //     fsohmBalance += Number(balance) * Number(exchangeRate);
        //   }
        // }

        if (addresses[networkId].STAKINGSTAKING_90_ADDRESS && addresses[networkId].WSOHM_ADDRESS) {
            const wsohmContract = new ethers.Contract(addresses[networkId].WSOHM_ADDRESS as string, wsOHM, provider);
            const stakingstakingContract = new ethers.Contract(addresses[networkId].STAKINGSTAKING_90_ADDRESS as string, StakingStakingV2, provider);

            let userInfo90DayStake = null;
            let userBalance90DayStake = [];
            [
                wsOhmstakeAllowance90,
                userInfo90DayStake,
                userBalance90DayStake,
                needToClaim90,
                noFeeSeconds90,
                totalHoldings90
            ] = await Promise.all([
                wsohmContract.allowance(address, addresses[networkId].STAKINGSTAKING_90_ADDRESS),
                stakingstakingContract.userInfo(address),
                stakingstakingContract.userBalance(address),
                stakingstakingContract.needToClaim(address),
                stakingstakingContract.noFeeSeconds(),
                stakingstakingContract.totalHoldings()
            ]);

            lastStakeTimestamp90 = userInfo90DayStake.lastStakeTimestamp;
            stake90DayTotal += userBalance90DayStake[0];
            ohmClaimable90 += userBalance90DayStake[1];

            // if (lastStakeTimestamp90 > 0 && userBalance90DayStake[0].eq(userBalance90DayStake[1])) {
            //     dispatch(info("Your 90 day stake has expired. Please withdraw or relock to continue collecting rewards"));
            // }
        }

        if (addresses[networkId].STAKINGSTAKING_180_ADDRESS && addresses[networkId].WSOHM_ADDRESS) {
            const wsohmContract = new ethers.Contract(addresses[networkId].WSOHM_ADDRESS as string, wsOHM, provider);
            const stakingstakingContract = new ethers.Contract(addresses[networkId].STAKINGSTAKING_180_ADDRESS as string, StakingStaking, provider);

            let userInfo180DayStake = null;
            let userBalance180DayStake = [];
            [
                wsOhmstakeAllowance180,
                userInfo180DayStake,
                userBalance180DayStake,
                needToClaim180,
                noFeeSeconds180,
                totalHoldings180
            ] = await Promise.all([
                wsohmContract.allowance(address, addresses[networkId].STAKINGSTAKING_180_ADDRESS),
                stakingstakingContract.userInfo(address),
                stakingstakingContract.userBalance(address),
                stakingstakingContract.needToClaim(address),
                stakingstakingContract.noFeeSeconds(),
                stakingstakingContract.totalHoldings()
            ]);

            lastStakeTimestamp180 = userInfo180DayStake.lastStakeTimestamp;
            stake180DayTotal += userBalance180DayStake[0];
            ohmClaimable180 += userBalance180DayStake[1];

            // if (lastStakeTimestamp180 > 0 && userBalance180DayStake[0].eq(userBalance180DayStake[1])) {
            //     dispatch(info("Your 180 day stake has expired. Please withdraw or relock to continue collecting rewards"));
            // }
        }


        return {
            balances: {
                ohm: ethers.utils.formatUnits(ohmBalance, "gwei"),
                sohm: ethers.utils.formatUnits(sohmBalance, "gwei"),
                fsohm: 0,
                wsohm: ethers.utils.formatUnits(wsohmBalance, 18),
                fhud: ethers.utils.formatUnits(fhudBalance, 18),
                usdb: ethers.utils.formatUnits(usdbBalance, 18),
                pool: ethers.utils.formatUnits(0, "gwei"),
                bridge: ethers.utils.formatUnits(bridgeTokenBalance, "gwei"),
                ohmStaked90: "0",
                ohmClaimable90: ethers.utils.formatUnits(ohmClaimable90, 18),
                ohmTotal90: ethers.utils.formatUnits(stake90DayTotal, 18),
                lastStakeTimestamp90,
                noFeeSeconds90,
                totalHoldings90: ethers.utils.formatUnits(totalHoldings90, 18),
                ohmStaked180: "0",
                ohmClaimable180: ethers.utils.formatUnits(ohmClaimable180, 18),
                ohmTotal180: ethers.utils.formatUnits(stake180DayTotal, 18),
                lastStakeTimestamp180,
                noFeeSeconds180,
                totalHoldings180: ethers.utils.formatUnits(totalHoldings180, 18),
            },
            staking: {
                ohmStake: +stakeAllowance,
                ohmUnstake: +unstakeAllowance,
                fhudAllowance: +fhudAllowance,
                wsOhmstakeAllowance90: +wsOhmstakeAllowance90,
                needToClaim90,
                wsOhmstakeAllowance180: +wsOhmstakeAllowance180,
                needToClaim180,
            },
            wrapping: {
                sohmWrappingAllowance: +sohmWrappingAllowance,
                wsohmUnwrappingAllowance: +wsohmUnwrappingAllowance,
            },
            warmup: {
                depositAmount: +ethers.utils.formatUnits(depositAmount, "gwei"),
                warmUpAmount,
                expiryBlock: expiry,
            },
            bonding: {
                daiAllowance: 0,
            },
            pooling: {
                sohmPool: +poolAllowance,
            },
            bridging: {
                bridgeUpstreamAllowance: +bridgeUpstreamAllowance,
                bridgeDownstreamAllowance: +bridgeDownstreamAllowance,
            },
        };
    },
);

export interface IUserBondDetails {
    allowance: number;
    interestDue: number;
    bondMaturationBlock: number;
    bondMaturationTimestamp: number;
    pendingPayout: string; //Payout formatted in gwei.
    bondType: BondType;
    readonly paymentToken: PaymentToken;
    readonly bondAction: BondAction;
    lastBlock: number;
    lastTimestamp: number;
    lastEpochNumber: number;
}
export const calculateUserBondDetails = createAsyncThunk(
    "account/calculateUserBondDetails",
    async ({ address, bond, networkId }: ICalcUserBondDetailsAsyncThunk) => {

        function emptyBond() {
            return {
                bond: "",
                displayName: "",
                bondIconSvg: "",
                isLP: false,
                allowance: 0,
                balance: "0",
                interestDue: 0,
                bondMaturationBlock: 0,
                bondMaturationTimestamp: 0,
                pendingPayout: "",
                bondType: BondType.Bond_11,
                paymentToken: bond.paymentToken,
                bondAction: bond.bondAction,
                lastBlock: 0,
                lastTimestamp: 0,
                lastEpochNumber: 0
            };
        }

        if (!address || !bond || !networkId) return emptyBond();
        // dispatch(fetchBondInProgress());

        const provider = await chains[networkId].provider;

        // Contracts
        const bondContract = await bond.getContractForBond(networkId);
        const reserveContract = await bond.getContractForReserve(networkId);
        if (!bondContract || !reserveContract) return emptyBond();

        let interestDue, bondMaturationBlock, bondMaturationTimestamp, lastEpochNumber;

        const paymentTokenDecimals = (bond.paymentToken === PaymentToken.USDB || bond.paymentToken === PaymentToken.wsFHM || bond.paymentToken === PaymentToken.BLNC || bond.paymentToken === PaymentToken.DAI) ? 18 : 9;

        // Contract Interactions
        const [bondDetails, pendingPayout, allowance, balance] = await Promise.all([
            bondContract.bondInfo(address),
            bondContract.pendingPayoutFor(address),
            reserveContract.allowance(address, bond.getAddressForBond(networkId)),
            reserveContract.balanceOf(address),
        ]).then(([bondDetails, pendingPayout, allowance, balance]) => [
            bondDetails,
            ethers.utils.formatUnits(pendingPayout, paymentTokenDecimals),
            Number(allowance),
            // balance should NOT be converted to a number. it loses decimal precision
            ethers.utils.formatUnits(balance, bond.isLP ? 18 : bond.decimals),
        ]);

        if (bondDetails["payoutInWsFHM"]) {
            interestDue = bondDetails.payoutInWsFHM / Math.pow(10, paymentTokenDecimals);
        } else {
            interestDue = bondDetails.payout / Math.pow(10, paymentTokenDecimals);
        }

        bondMaturationBlock = +bondDetails.vesting + +bondDetails.lastBlock;
        bondMaturationTimestamp = +bondDetails.vestingSeconds + +bondDetails.lastTimestamp;
        lastEpochNumber = 0;
        if (bondDetails["lastEpochNumber"]) {
            lastEpochNumber = Number(bondDetails["lastEpochNumber"]);
        }

        if (bond.type === BondType.Bond_77 || bond.type === BondType.Bond_77_v2) {
            console.debug(bondDetails[3])
        }
        return {
            bond: bond.name,
            displayName: bond.displayName,
            bondIconSvg: bond.bondIconSvg,
            isLP: bond.isLP,
            allowance,
            balance,
            interestDue,
            bondMaturationBlock,
            bondMaturationTimestamp,
            pendingPayout,
            bondType: bond.type,
            paymentToken: bond.paymentToken,
            bondAction: bond.bondAction,
            lastBlock: bondDetails.lastBlock,
            lastTimestamp: bondDetails.lastTimestamp,
            lastEpochNumber: lastEpochNumber,
        };
    },
);

interface IAccountSlice {
    bonds: { [key: string]: IUserBondDetails };
    balances: {
        ohm: string;
        sohm: string;
        dai: string;
        oldsohm: string;
    };
    loading: boolean;
}
const initialState: IAccountSlice = {
    loading: false,
    bonds: {},
    balances: { ohm: "", sohm: "", dai: "", oldsohm: "" },
};

const accountSlice = createSlice({
    name: "account",
    initialState,
    reducers: {
        fetchAccountSuccess(state, action) {
            setAll(state, action.payload);
        },
    },
    extraReducers: builder => {
        builder
            .addCase(loadAccountDetails.pending, state => {
                state.loading = true;
            })
            .addCase(loadAccountDetails.fulfilled, (state, action) => {
                setAll(state, action.payload);
                state.loading = false;
            })
            .addCase(loadAccountDetails.rejected, (state, { error }) => {
                state.loading = false;
                console.log(error);
            })
            .addCase(getBalances.pending, state => {
                state.loading = true;
            })
            .addCase(getBalances.fulfilled, (state, action) => {
                setAll(state, action.payload);
                state.loading = false;
            })
            .addCase(getBalances.rejected, (state, { error }) => {
                state.loading = false;
                console.log(error);
            })
            .addCase(calculateUserBondDetails.pending, state => {
                state.loading = true;
            })
            .addCase(calculateUserBondDetails.fulfilled, (state, action) => {
                if (!action.payload) return;
                const bond = action.payload.bond;
                state.bonds[bond] = action.payload;
                state.loading = false;
            })
            .addCase(calculateUserBondDetails.rejected, (state, { error }) => {
                state.loading = false;
                console.log(error);
            });
    },
});

export default accountSlice.reducer;

export const { fetchAccountSuccess } = accountSlice.actions;

const baseInfo = (state: RootState) => state.account;

export const getAccountState = createSelector(baseInfo, account => account);