import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";
import { BigNumber, ethers } from "ethers";
import { NetworkId, networks } from "src/networks";
import { chains } from "src/providers";
import { RootState } from "src/store";
import { IBaseAsyncThunk } from "./interfaces";
import { abi as OlympusStakingv2 } from "../abi/OlympusStakingv2.json";
import { abi as StakingRewardsContract } from "../abi/StakingRewardsHolder.json";
import { abi as StakingStakingContract } from "../abi/StakingStaking.json";
import { abi as StakingStakingContractV2 } from "../abi/StakingStakingV2.json";
import { abi as DistributorContract } from "../abi/DistributorContract.json";
import { abi as BurnHelperV3Contract } from "../abi/BurnHelperV3.json";
import { abi as sOHM } from "../abi/sOHM.json";
import { abi as sOHMv2 } from "../abi/sOhmv2.json";
import { abi as CirculatingSupplyContract } from "../abi/CirculatingSupplyContract.json";
import { getMarketPrice, getTokenPrice } from "src/helpers";

export interface INetworkDetails {
	readonly networkId: NetworkId;
	readonly circSupply: number;
	readonly circSupplyBurnt: number;
	readonly currentIndex: string;
	readonly currentBlock: number;
	readonly fiveDayRate: number;
	readonly marketCap: number;
	readonly marketPrice: number;
	readonly stakingAPY: number;
	readonly stakingRebase: number;
	readonly stakingTVL: number;
	readonly totalSupply: number;
	readonly treasuryBalance: number;
	readonly treasuryMarketValue: number;
	readonly stakingRewardFHM: number;
	readonly stakingCircSupply: number;
	readonly secondsPerEpoch: number;
	readonly endBlock: number;
	readonly epochNumber: number;
	readonly ninetyDayBlocksPerSample: number;
	readonly ninetyDayActualRewards: number;
	readonly ninetyDayFutureRewards: number;
	readonly ninetyDayStakingRebase: number;
	readonly ninetyDayLastRebaseBlock: number;
	readonly ninetyDayTVL: number;
	readonly ninetyDayRate: number;
	readonly ninetyDayAPY: number;
	readonly hundredEightyDayBlocksPerSample: number;
	readonly hundredEightyDayActualRewards: number;
	readonly hundredEightyDayFutureRewards: number;
	readonly hundredEightyDayStakingRebase: number;
	readonly hundredEightyDayLastRebaseBlock: number;
	readonly hundredEightyDayTVL: number;
	readonly hundredEightyDayRate: number;
	readonly hundredEightyDayAPY: number;
}

/**
 * - fetches the FHM Price from CoinGecko (via getTokenPrice)
 * - falls back to fetch marketPrice from ohm-dai contract
 * - updates the App.slice when it runs
 */
const loadMarketPrice = createAsyncThunk("networks/loadMarketPrice", async ({ networkId }: IBaseAsyncThunk) => {
	let marketPrice: number;
	try {
		marketPrice = await getMarketPrice(networkId);
	} catch (e) {
		marketPrice = await getTokenPrice("fantohm");
	}
	return {marketPrice};
});

/**
 * checks if networks.slice has marketPrice already for this network
 * if yes then simply load that state
 * if no then fetches via `loadMarketPrice`
 *
 * `usage`:
 * ```
 * const originalPromiseResult = await dispatch(
 *    findOrLoadMarketPrice({ networkId: networkId }),
 *  ).unwrap();
 * originalPromiseResult?.whateverValue;
 * ```
 */
export const findOrLoadMarketPrice = createAsyncThunk(
	"networks/findOrLoadMarketPrice",
	async ({ networkId }: IBaseAsyncThunk, { dispatch, getState }) => {
		const state: any = getState();
		let marketPrice;
		// check if we already have loaded market price
		if (networkId in state.networks && state.networks[networkId].marketPrice != null) {
			// go get marketPrice from networks.state
			marketPrice = state.networks[networkId].marketPrice;
		} else {
			// we don't have marketPrice in networks.state, so go get it
			try {
				const originalPromiseResult = await dispatch(
					loadMarketPrice({ networkId }),
				).unwrap();
				marketPrice = originalPromiseResult?.marketPrice;
			} catch (rejectedValueOrSerializedError) {
				// handle error here
				console.error("Returned a null response from dispatch(loadMarketPrice)");
				return;
			}
		}
		return {marketPrice};
	},
);

export const loadNetworkDetails = createAsyncThunk(
	"networks/loadNetworkDetails",
	async ({ networkId }: IBaseAsyncThunk, { dispatch }): Promise<INetworkDetails> => {
		const provider = await chains[networkId].provider;
		const addresses = networks[networkId].addresses;

		let currentIndex = "";
		let currentBlock = 0;
		let fiveDayRate = 0;
		let stakingAPY = 0;
		let stakingTVL = 0;
		let stakingRebase = 0;
		let marketCap = 0;
		let marketPrice = 0;
		let circSupply = 0;
		let circSupplyBurnt = 0;
		let totalSupply = 0;
		let treasuryMarketValue = 0;
		let stakingRewardFHM = 0;
		let stakingCircSupply = 0;
		let secondsPerEpoch = 0;
		let endBlock = 0;
		let epochNumber = 0;
		let ninetyDayBlocksPerSample = 0;
		let ninetyDayActualRewards = 0;
		let ninetyDayFutureRewards = 0;
		let ninetyDayStakingRebase = 0;
		let ninetyDayLastRebaseBlock = 0;
		let ninetyDayTVL = 0;
		let ninetyDayRate = 0;
		let ninetyDayAPY = 0;
		let hundredEightyDayBlocksPerSample = 0;
		let hundredEightyDayActualRewards = 0;
		let hundredEightyDayFutureRewards = 0;
		let hundredEightyDayStakingRebase = 0;
		let hundredEightyDayLastRebaseBlock = 0;
		let hundredEightyDayTVL = 0;
		let hundredEightyDayRate = 0;
		let hundredEightyDayAPY = 0;

		if (!addresses.OHM_ADDRESS) {
			return {
				networkId,
				currentIndex,
				currentBlock,
				fiveDayRate,
				stakingAPY,
				stakingTVL,
				stakingRebase,
				marketCap,
				marketPrice,
				circSupply,
				circSupplyBurnt,
				totalSupply,
				treasuryMarketValue,
				stakingRewardFHM,
				stakingCircSupply,
				secondsPerEpoch,
				endBlock,
				epochNumber,
				ninetyDayBlocksPerSample,
				ninetyDayActualRewards,
				ninetyDayFutureRewards,
				ninetyDayStakingRebase,
				ninetyDayLastRebaseBlock,
				ninetyDayTVL,
				ninetyDayRate,
				ninetyDayAPY,
				hundredEightyDayBlocksPerSample,
				hundredEightyDayActualRewards,
				hundredEightyDayFutureRewards,
				hundredEightyDayStakingRebase,
				hundredEightyDayLastRebaseBlock,
				hundredEightyDayTVL,
				hundredEightyDayRate,
				hundredEightyDayAPY
			} as INetworkDetails;
		}

		// Contracts
		const circSupplyContract = new ethers.Contract(addresses.CIRCULATING_SUPPLY_ADDRESS as string, CirculatingSupplyContract, provider);
		const sfhmMainContract = new ethers.Contract(addresses.SOHM_ADDRESS as string, sOHMv2, provider);
		const fhmContract = new ethers.Contract(addresses.OHM_ADDRESS as string, sOHM, provider);
		const stakingContract = new ethers.Contract(addresses.STAKING_ADDRESS as string, OlympusStakingv2, provider);
		const distributorContract = new ethers.Contract(addresses.DISTRIBUTOR_ADDRESS as string, DistributorContract, provider);

		const indexDivider = (networkId == 250 || networkId == 4002) ? 17 : 1; // for Fantom /17

		// Contract interactions
		let epoch;
		let daoSfhmBalance = 0;
		let originalStakingCircSupply = 0;
		let ninetyDayDistributorRate = 0;
		let hundredEightyDayDistributorRate = 0;

		[marketPrice, daoSfhmBalance, epoch, originalStakingCircSupply, totalSupply, circSupply, currentIndex, ninetyDayDistributorRate, hundredEightyDayDistributorRate] = await Promise.all([
			dispatch(findOrLoadMarketPrice({ networkId: networkId })).unwrap(),
			sfhmMainContract.balanceOf(addresses.DAO_ADDRESS),
			stakingContract.epoch(),
			sfhmMainContract.circulatingSupply(),
			fhmContract.totalSupply(),
			circSupplyContract.OHMCirculatingSupply(),
			stakingContract.index(),
			distributorContract.info(networks[networkId].acceleratedStaking90DistributorIndex ? networks[networkId].acceleratedStaking90DistributorIndex : 1),
			distributorContract.info(networks[networkId].acceleratedStaking180DistributorIndex ? networks[networkId].acceleratedStaking180DistributorIndex : 1)
		]).then(([marketPrice, daoSfhmBalance, epoch, originalStakingCircSupply, totalSupply, fhmCircSupply, stakingIndex, ninetyDayDistributorRate, hundredEightyDayDistributorRate]) => [
			marketPrice?.marketPrice || 0,
			daoSfhmBalance / Math.pow(10, 9),
			epoch,
			originalStakingCircSupply / Math.pow(10, 9),
			totalSupply / Math.pow(10, 9),
			fhmCircSupply / Math.pow(10, 9),
			ethers.utils.formatUnits(BigNumber.from(String(stakingIndex)).div(indexDivider), "gwei"),
			ninetyDayDistributorRate[0],
			hundredEightyDayDistributorRate[0]
		]);

		// Calculations
		const distribute = epoch.distribute / Math.pow(10, 9);
		marketCap = marketPrice * circSupply;
		stakingCircSupply = originalStakingCircSupply - daoSfhmBalance;
		stakingTVL = stakingCircSupply * marketPrice;
		stakingRewardFHM = distribute * stakingCircSupply / originalStakingCircSupply;
		// const currentIndex = ethers.utils.formatUnits((await stakingContract.index())/indexDivider, "gwei")
		currentBlock = await provider.getBlockNumber()
		stakingRebase = stakingRewardFHM / originalStakingCircSupply
		secondsPerEpoch = networks[networkId].blocktime * networks[networkId].epochInterval
		endBlock = epoch.endBlock
		epochNumber = epoch.number

		const rebasesPerDay = 24 * 60 * 60 / secondsPerEpoch;

		fiveDayRate = Math.pow(1 + stakingRebase, 5 * rebasesPerDay) - 1;
		stakingAPY = Math.pow(1 + stakingRebase, 365 * rebasesPerDay) - 1;

		if (addresses.STAKING_REWARDS_HOLDER_90_ADDRESS && addresses.STAKINGSTAKING_90_ADDRESS && addresses.STAKINGSTAKING_90_ADDRESS !== "0x0000000000000000000000000000000000000000") {
			const stakingRewardsContract = new ethers.Contract(addresses.STAKING_REWARDS_HOLDER_90_ADDRESS as string, StakingRewardsContract, provider);
			const stakingStakingContract = new ethers.Contract(addresses.STAKINGSTAKING_90_ADDRESS as string, StakingStakingContractV2, provider);

			[ninetyDayBlocksPerSample, ninetyDayActualRewards, ninetyDayTVL, ninetyDayFutureRewards, ninetyDayLastRebaseBlock, circSupplyBurnt] = await Promise.all([
				stakingRewardsContract.blocksPerSample(),
				stakingStakingContract.actualRewards(),
				stakingStakingContract.totalValueLocked(),
				distributorContract.nextRewardAt(ninetyDayDistributorRate),
				stakingRewardsContract.lastSampleBlockNumber(),
				stakingStakingContract.totalBurntFhm()
			]).then(([ninetyDayBlocksPerSample, ninetyDayActualRewards, ninetyDayTVL, ninetyDayFutureRewards, ninetyDayLastRebaseBlock, circSupplyBurnt]) => [
				Number(String(ninetyDayBlocksPerSample)),
				Number(ninetyDayActualRewards),
				Number(ninetyDayTVL),
				(Number(ninetyDayFutureRewards) * 10**9) / Number(currentIndex),
				ninetyDayLastRebaseBlock,
				circSupplyBurnt / Math.pow(10, 9)
			]);

			ninetyDayStakingRebase = ninetyDayFutureRewards / ninetyDayTVL;

			console.debug(`6,6 ${networkId} ninetyDayActualRewards: ${ninetyDayActualRewards}`);
			console.debug(`6,6 ${networkId} ninetyDayFutureRewards: ${ninetyDayFutureRewards}`);
			console.debug(`6,6 ${networkId} ninetyDayTVL: ${ninetyDayTVL}`);
			console.debug(`6,6 ${networkId} stakingRebase: ${stakingRebase}`);
			console.debug(`6,6 ${networkId} ninetyDayStakingRebase: ${ninetyDayStakingRebase}`);
			console.debug(`6,6 ${networkId} ninetyDayLastRebaseBlock: ${ninetyDayLastRebaseBlock}`);

			ninetyDayRate = Math.pow(1 + stakingRebase + ninetyDayStakingRebase, 90 * rebasesPerDay) - 1;

			console.debug(`6,6 ${networkId} staking 90 day apy: `, Math.pow(1 + stakingRebase, 90 * rebasesPerDay) - 1);
			console.debug(`6,6 ${networkId} pool 90 day apy: `, Math.pow(1 + ninetyDayStakingRebase, 90 * rebasesPerDay) - 1);
			console.debug(`6,6 ${networkId} ninetyDayRate 90 day apy: `, ninetyDayRate);

			ninetyDayAPY = Math.pow(1 + stakingRebase + ninetyDayStakingRebase, 365 * rebasesPerDay) - 1;
			console.debug(`6,6 ${networkId} ninetyDayAPY: ${ninetyDayAPY}`);
		}
		
		if (addresses.STAKING_REWARDS_HOLDER_180_ADDRESS && addresses.STAKINGSTAKING_180_ADDRESS && addresses.STAKINGSTAKING_180_ADDRESS !== "0x0000000000000000000000000000000000000000") {
			const stakingRewardsContract = new ethers.Contract(addresses.STAKING_REWARDS_HOLDER_180_ADDRESS as string, StakingRewardsContract, provider);
			const stakingStakingContract = new ethers.Contract(addresses.STAKINGSTAKING_180_ADDRESS as string, StakingStakingContract, provider);

			[hundredEightyDayBlocksPerSample, hundredEightyDayActualRewards, hundredEightyDayTVL, hundredEightyDayFutureRewards, hundredEightyDayLastRebaseBlock] = await Promise.all([
				stakingRewardsContract.blocksPerSample(),
				stakingStakingContract.actualRewards(),
				stakingStakingContract.totalValueLocked(),
				distributorContract.nextRewardAt(hundredEightyDayDistributorRate),
				stakingRewardsContract.lastSampleBlockNumber()
			]).then(([hundredEightyDayBlocksPerSample, hundredEightyDayActualRewards, hundredEightyDayTVL, hundredEightyDayFutureRewards, hundredEightyDayLastRebaseBlock]) => [
				Number(String(hundredEightyDayBlocksPerSample)),
				Number(hundredEightyDayActualRewards),
				Number(hundredEightyDayTVL),
				(Number(hundredEightyDayFutureRewards) * 10**9) / Number(currentIndex),
				hundredEightyDayLastRebaseBlock
			]);

			hundredEightyDayStakingRebase = hundredEightyDayFutureRewards / hundredEightyDayTVL;

			console.debug(`6,6 ${networkId} hundredEightyDayActualRewards: ${hundredEightyDayActualRewards}`);
			console.debug(`6,6 ${networkId} hundredEightyDayFutureRewards: ${hundredEightyDayFutureRewards}`);
			console.debug(`6,6 ${networkId} hundredEightyDayTVL: ${hundredEightyDayTVL}`);
			console.debug(`6,6 ${networkId} stakingRebase: ${stakingRebase}`);
			console.debug(`6,6 ${networkId} hundredEightyDayStakingRebase: ${hundredEightyDayStakingRebase}`);
			console.debug(`6,6 ${networkId} hundredEightyDayLastRebaseBlock: ${hundredEightyDayLastRebaseBlock}`);

			hundredEightyDayRate = Math.pow(1 + stakingRebase + hundredEightyDayStakingRebase, 180 * rebasesPerDay) - 1;

			console.debug(`6,6 ${networkId} staking 180 day apy: `, Math.pow(1 + stakingRebase, 180 * rebasesPerDay) - 1);
			console.debug(`6,6 ${networkId} pool 180 day apy: `, Math.pow(1 + hundredEightyDayStakingRebase, 180 * rebasesPerDay) - 1);
			console.debug(`6,6 ${networkId} hundredEightyDayRate 180 day apy: `, hundredEightyDayRate);

			hundredEightyDayAPY = Math.pow(1 + stakingRebase + hundredEightyDayStakingRebase, 365 * rebasesPerDay) - 1;
			console.debug(`6,6 ${networkId} hundredEightyDayAPY: ${hundredEightyDayAPY}`);
		}

		// FIXME redeploy FHM->USDB bond to have there burn statistics
		if (addresses.BURN_HELPER_ADDRESS) {
			const burnHelper = new ethers.Contract(addresses.BURN_HELPER_ADDRESS as string, BurnHelperV3Contract, provider);
			circSupplyBurnt += await burnHelper.totalFhmBurnt() / Math.pow(10, 9);
		}

		return {
			networkId,
			currentIndex,
			currentBlock,
			fiveDayRate,
			stakingAPY,
			stakingTVL,
			stakingRebase,
			marketCap,
			marketPrice,
			circSupply,
			circSupplyBurnt,
			totalSupply,
			treasuryMarketValue,
			stakingRewardFHM,
			stakingCircSupply,
			secondsPerEpoch,
			endBlock,
			epochNumber,
			ninetyDayBlocksPerSample,
			ninetyDayActualRewards,
			ninetyDayFutureRewards,
			ninetyDayStakingRebase,
			ninetyDayLastRebaseBlock,
			ninetyDayTVL,
			ninetyDayRate,
			ninetyDayAPY,
			hundredEightyDayBlocksPerSample,
			hundredEightyDayActualRewards,
			hundredEightyDayFutureRewards,
			hundredEightyDayStakingRebase,
			hundredEightyDayLastRebaseBlock,
			hundredEightyDayTVL,
			hundredEightyDayRate,
			hundredEightyDayAPY
		} as INetworkDetails;
	},
);

interface INetworksSlice {
	[key: number]: INetworkDetails;
}

const initialState: INetworksSlice = {
};

const networksSlice = createSlice({
	name: "networks",
	initialState,
	reducers: { },

	extraReducers: builder => {
		builder
			.addCase(loadNetworkDetails.fulfilled, (state, action) => {
				const networkId = action.payload.networkId;
				state[networkId] = action.payload;
			})
			.addCase(loadNetworkDetails.rejected, (state, { error }) => {
				console.error(error.message);
			});
	},
});

export default networksSlice.reducer;

const baseInfo = (state: RootState) => state.networks;

export const getNetworksState = createSelector(baseInfo, networks => networks);