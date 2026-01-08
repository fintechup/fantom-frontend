import { setAll } from "../helpers";
import { createSlice, createSelector, createAsyncThunk } from "@reduxjs/toolkit";
import { RootState } from "src/store";
import { IBaseAsyncThunk } from "./interfaces";
import { enabledMainNetworkIds, enabledNetworkIds } from "src/networks";
import { findOrLoadMarketPrice, loadNetworkDetails } from "./NetworkSlice";

const initialState = {
	loading: false,
	loadingMarketPrice: false,
};

export const loadAppDetails = createAsyncThunk(
	"app/loadAppDetails",
	async ({ networkId }: IBaseAsyncThunk, {dispatch}) => {
		const networkDetailsList = await Promise.all(enabledNetworkIds.map(enabledNetworkId => dispatch(loadNetworkDetails({ networkId: enabledNetworkId })).unwrap()));
		const localNetworkDetails = networkDetailsList.find(networkDetails => networkDetails.networkId === networkId);
		if (localNetworkDetails === undefined) {
			throw new Error(`Unable to load local network details. networkId: ${networkId}`);
		}

		const prodNetworkDetailsList = networkDetailsList.filter(networkDetails => enabledMainNetworkIds.includes(networkDetails.networkId));

		// Global network calculations
		const globalMarketCap = prodNetworkDetailsList.map(networkDetails => networkDetails.marketCap).reduce((sum, a) => sum + a, 0);
		const globalCircSupply = prodNetworkDetailsList.map(networkDetails => networkDetails.circSupply).reduce((sum, a) => sum + a, 0);
		const globalCircSupplyBurnt = prodNetworkDetailsList.map(networkDetails => networkDetails.circSupplyBurnt).reduce((sum, a) => sum + a, 0);
		const globalTotalSupply = prodNetworkDetailsList.map(networkDetails => networkDetails.totalSupply).reduce((sum, a) => sum + a, 0);
		const globalStakingTVL = prodNetworkDetailsList.map(networkDetails => networkDetails.stakingTVL).reduce((sum, a) => sum + a, 0);
		const globalStakingRewardFHM = prodNetworkDetailsList.map(networkDetails => networkDetails.stakingRewardFHM).reduce((sum, a) => sum + a, 0);
		const globalStakingCircSupply = prodNetworkDetailsList.map(networkDetails => networkDetails.stakingCircSupply).reduce((sum, a) => sum + a, 0);

		const globalStakingRebase = globalStakingRewardFHM / globalStakingCircSupply;
		const globalFiveDayRate = prodNetworkDetailsList.map(networkDetails => networkDetails.fiveDayRate).reduce((sum, a) => sum + a * (1 / enabledMainNetworkIds.length), 0);
		const globalStakingAPY = prodNetworkDetailsList.map(networkDetails => networkDetails.stakingAPY).reduce((sum, a) => sum + a * (1 / enabledMainNetworkIds.length), 0);
		const globalNinetyDayStakingAPY = prodNetworkDetailsList.map(networkDetails => networkDetails.ninetyDayAPY).reduce((sum, a) => sum + a * (1 / enabledMainNetworkIds.length), 0);

		// FIXME moonriver has 0% apy so display only ftm side
		// const globalHundredEightyDayStakingAPY = prodNetworkDetailsList.map(networkDetails => networkDetails.hundredEightyDayAPY).reduce((sum, a) => sum + a * (1 / enabledMainNetworkIds.length), 0);
		const globalHundredEightyDayStakingAPY = prodNetworkDetailsList.map(networkDetails => networkDetails.hundredEightyDayAPY).reduce((sum, a) => sum + a, 0);

		const globalNinetyDayActualRewards = prodNetworkDetailsList.map(networkDetails => networkDetails.ninetyDayActualRewards).reduce((sum, a) => sum + a * (1 / enabledMainNetworkIds.length), 0);
		const globalHundredEightyDayActualRewards = prodNetworkDetailsList.map(networkDetails => networkDetails.hundredEightyDayActualRewards).reduce((sum, a) => sum + a * (1 / enabledMainNetworkIds.length), 0);
		const globalNinetyDayTVL = prodNetworkDetailsList.map(networkDetails => networkDetails.ninetyDayTVL).reduce((sum, a) => sum + a * (1 / enabledMainNetworkIds.length), 0);
		const globalHundredEightyDayTVL = prodNetworkDetailsList.map(networkDetails => networkDetails.hundredEightyDayTVL).reduce((sum, a) => sum + a * (1 / enabledMainNetworkIds.length), 0);

		return {
			currentIndex: localNetworkDetails.currentIndex,
			currentBlock: localNetworkDetails.currentBlock,
			fiveDayRate: localNetworkDetails.fiveDayRate,
			ninetyDayRate: localNetworkDetails.ninetyDayRate,
			hundredEightyDayRate: localNetworkDetails.hundredEightyDayRate,
			stakingAPY: localNetworkDetails.stakingAPY,
			stakingTVL: localNetworkDetails.stakingTVL,
			stakingRebase: localNetworkDetails.stakingRebase,
			marketCap: localNetworkDetails.marketCap,
			marketPrice: localNetworkDetails.marketPrice,
			circSupply: localNetworkDetails.circSupply,
			totalSupply: localNetworkDetails.totalSupply,
			treasuryMarketValue: localNetworkDetails.treasuryMarketValue,
			stakingRewardFHM: localNetworkDetails.stakingRewardFHM,
			stakingCircSupply: localNetworkDetails.stakingCircSupply,
			secondsPerEpoch: localNetworkDetails.secondsPerEpoch,
			globalMarketCap,
			globalCircSupply,
			globalCircSupplyBurnt,
			globalTotalSupply,
			globalStakingTVL,
			globalFiveDayRate,
			globalStakingAPY,
			globalNinetyDayStakingAPY,
			globalHundredEightyDayStakingAPY,
			globalStakingRebase,
			globalStakingRewardFHM,
			globalStakingCircSupply,
			globalNinetyDayActualRewards,
			globalHundredEightyDayActualRewards,
			globalNinetyDayTVL,
			globalHundredEightyDayTVL,
			endBlock: localNetworkDetails.endBlock,
			epochNumber: localNetworkDetails.epochNumber,
			ninetyDayBlocksPerSample: localNetworkDetails.ninetyDayBlocksPerSample,
			ninetyDayActualRewards: localNetworkDetails.ninetyDayActualRewards,
			ninetyDayFutureRewards: localNetworkDetails.ninetyDayFutureRewards,
			ninetyDayStakingRebase: localNetworkDetails.ninetyDayStakingRebase,
			ninetyDayLastRebaseBlock: localNetworkDetails.ninetyDayLastRebaseBlock,
			ninetyDayTVL: localNetworkDetails.ninetyDayTVL,
			ninetyDayAPY: localNetworkDetails.ninetyDayAPY,
			hundredEightyDayBlocksPerSample: localNetworkDetails.hundredEightyDayBlocksPerSample,
			hundredEightyDayActualRewards: localNetworkDetails.hundredEightyDayActualRewards,
			hundredEightyDayFutureRewards: localNetworkDetails.hundredEightyDayFutureRewards,
			hundredEightyDayStakingRebase: localNetworkDetails.hundredEightyDayStakingRebase,
			hundredEightyDayLastRebaseBlock: localNetworkDetails.hundredEightyDayLastRebaseBlock,
			hundredEightyDayTVL: localNetworkDetails.hundredEightyDayTVL,
			hundredEightyDayAPY: localNetworkDetails.hundredEightyDayAPY,
		} as IAppData;
    },
);

interface IAppData {
    readonly circSupply: number;
    readonly currentIndex?: string;
    readonly currentBlock?: number;
    readonly fiveDayRate?: number;
    readonly ninetyDayRate?: number;
    readonly hundredEightyDayRate?: number;
    readonly marketCap: number;
    readonly marketPrice: number;
    readonly stakingAPY?: number;
    readonly stakingRebase?: number;
    readonly stakingTVL: number;
    readonly totalSupply: number;
    readonly treasuryBalance?: number;
    readonly treasuryMarketValue?: number;
    readonly stakingRewardFHM?: number;
    readonly stakingCircSupply?: number;
    readonly secondsPerEpoch?: number;
    readonly globalMarketCap: number;
    readonly globalCircSupply: number;
    readonly globalCircSupplyBurnt: number;
    readonly globalTotalSupply: number;
    readonly globalStakingTVL: number;
    readonly globalFiveDayRate: number;
    readonly globalStakingAPY: number;
    readonly globalNinetyDayStakingAPY: number;
    readonly globalHundredEightyDayStakingAPY: number;
    readonly globalStakingRebase: number;
    readonly globalStakingRewardFHM: number;
    readonly globalStakingCircSupply: number;
    readonly globalNinetyDayActualRewards: number;
    readonly globalHundredEightyDayActualRewards: number;
    readonly globalNinetyDayTVL: number;
    readonly globalHundredEightyDayTVL: number;
    readonly lastSampleBlockNumber: number;
	readonly endBlock: number;
	readonly epochNumber: number;
	readonly ninetyDayBlocksPerSample: number;
	readonly ninetyDayActualRewards: number;
	readonly ninetyDayFutureRewards: number;
	readonly ninetyDayStakingRebase: number;
	readonly ninetyDayLastRebaseBlock: number;
	readonly ninetyDayTVL: number;
	readonly ninetyDayAPY: number;
	readonly hundredEightyDayBlocksPerSample: number;
	readonly hundredEightyDayActualRewards: number;
	readonly hundredEightyDayFutureRewards: number;
	readonly hundredEightyDayStakingRebase: number;
	readonly hundredEightyDayLastRebaseBlock: number;
	readonly hundredEightyDayTVL: number;
	readonly hundredEightyDayAPY: number;
}

const appSlice = createSlice({
	name: "app",
	initialState,
	reducers: {
		fetchAppSuccess(state, action) {
			setAll(state, action.payload);
		},
	},
	extraReducers: builder => {
		builder
			.addCase(loadAppDetails.pending, state => {
				state.loading = true;
			})
			.addCase(loadAppDetails.fulfilled, (state, action) => {
				setAll(state, action.payload);
				state.loading = false;
			})
			.addCase(loadAppDetails.rejected, (state, {error}) => {
				state.loading = false;
				console.error(error.name, error.message, error.stack);
			});
	},
});

const baseInfo = (state: RootState) => state.app;

export default appSlice.reducer;

export const {fetchAppSuccess} = appSlice.actions;

export const getAppState = createSelector(baseInfo, app => app);
