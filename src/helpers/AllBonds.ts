import { StableBond, LPBond, CustomBond, BondAssetType, BondType, PaymentToken, BondAction, RedeemAction } from "src/lib/Bond";
import { addresses } from "src/constants";
import { NetworkIds } from "src/networks";

import { ReactComponent as DaiImg } from "src/assets/tokens/DAI.svg";
import { ReactComponent as MimImg } from "src/assets/tokens/MIM.svg";
import { ReactComponent as OhmDaiImg } from "src/assets/tokens/OHM-DAI.svg";
import { ReactComponent as OhmFraxImg } from "src/assets/tokens/OHM-FRAX.svg";
import { ReactComponent as OhmUsdcImg } from "src/assets/tokens/OHM-USDC.svg";
import { ReactComponent as OhmLusdImg } from "src/assets/tokens/OHM-LUSD.svg";
import { ReactComponent as OhmEthImg } from "src/assets/tokens/OHM-WETH.svg";
import { ReactComponent as sSpellImg } from "src/assets/tokens/sSPELL.svg";
import { ReactComponent as wFTMImg } from "src/assets/tokens/wFTM.svg";
import { ReactComponent as LusdImg } from "src/assets/tokens/LUSD.svg";
import { ReactComponent as UsdcImg } from "src/assets/tokens/USDC.svg";
import { ReactComponent as UsdtImg } from "src/assets/tokens/USDT.svg";
import { ReactComponent as UsdbImg } from "src/assets/tokens/USDB.svg";
import { ReactComponent as FhmImg } from "src/assets/tokens/token_OHM.svg";
import { ReactComponent as EthImg } from "src/assets/tokens/ETH.svg";
import { ReactComponent as LunaImg } from "src/assets/tokens/LUNA.svg";
import { ReactComponent as MovrImg } from "src/assets/tokens/MOVR.svg";
import { ReactComponent as BlncImg } from "src/assets/tokens/BLNC.svg";

import { abi as BondOhmDaiContract } from "src/abi/bonds/OhmDaiContract.json";
import { abi as BondOhmLusdContract } from "src/abi/bonds/OhmLusdContract.json";
import { abi as BondOhmEthContract } from "src/abi/bonds/OhmEthContract.json";

import { abi as DaiBondContract } from "src/abi/bonds/DaiContract.json";
import { abi as ReserveOhmLusdContract } from "src/abi/reserves/OhmLusd.json";
import { abi as ReserveOhmDaiContract } from "src/abi/reserves/OhmDai.json";
import { abi as ReserveOhmEthContract } from "src/abi/reserves/OhmEth.json";

import { abi as LusdBondContract } from "src/abi/bonds/LusdContract.json";
import { abi as EthBondContract } from "src/abi/bonds/EthContract.json";

import { abi as BondDepositoryContract } from "src/abi/bonds/BondDepository.json";
import { abi as BondStakingDepositoryContract } from "src/abi/bonds/BondStakingDepository.json";
import { abi as UsdbABondDepositoryContract } from "src/abi/bonds/UsdbABondDepository.json";
import { abi as UsdbBBondDepositoryContract } from "src/abi/bonds/UsdbBBondDepository.json";
import { abi as UsdbA2BondDepositoryContract } from "src/abi/bonds/UsdbA2BondDepository.json";
import { abi as UsdbFhmBurnBondDepositoryContract } from "src/abi/bonds/UsdbFhmBurnBondDepository.json";
import { abi as NonStableCoinBondDepositoryContract } from "src/abi/bonds/NonStableCoinBondDepository.json";
import { abi as NonStableCoinBondStakingDepositoryContract } from "src/abi/bonds/NonStableCoinBondStakingDepository.json";
import { abi as BondStakingStakingDepositoryContract } from "src/abi/bonds/BondStakingStakingDepository.json";
import { abi as BondStakingStakingDepositoryV2Contract } from "src/abi/bonds/BondStakingStakingDepositoryV2.json";
import { abi as RFVBondDepositoryContract } from "src/abi/bonds/RFVBondDepository.json";
import { abi as FHMToBLNCBondDepositoryContract } from "src/abi/bonds/FHMToBLNCBondDepository.json";
import { abi as DAIToBLNCBondDepositoryContract } from "src/abi/bonds/DAIToBLNCBondDepository.json";

import { abi as ierc20Abi } from "src/abi/IERC20.json";
import { getBondCalculator } from "src/helpers/BondCalculator";
import { getTokenPrice } from "./index";
import { ethers } from "ethers";

// // TODO(zx): Further modularize by splitting up reserveAssets into vendor token definitions
// //   and include that in the definition of a bond

export const dai_11 = new StableBond({
  name: "dai",
  type: BondType.Bond_11,
  displayName: "DAI",
  bondToken: "DAI",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true/*, [NetworkIds.Rinkeby]: true*/ },
  isPurchasable: false,
  bondIconSvg: DaiImg,
  bondContractABI: BondDepositoryContract,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0xA6E6e8720C70f4715a34783381d6745a7aC32652",
      reserveAddress: "0x8D11eC38a3EB5E956B052f67Da8Bdc9bef8Abf3E",
    },
    // [NetworkIds.Rinkeby]: {
    //   bondAddress: "0xAA2d73E900ef65D7b6B6D013171301e70f0Fc059",
    //   reserveAddress: "0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
    // },
  },
});

export const usdc_11 = new StableBond({
  name: "usdc",
  type: BondType.Bond_11,
  displayName: "USDC",
  bondToken: "USDC",
  decimals: 6,
  bondPriceDecimals: 6,
  isAvailable: { [NetworkIds.FantomOpera]: true },
  isPurchasable: false,
  bondIconSvg: UsdcImg,
  bondContractABI: BondDepositoryContract,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0x662151A32251B5aB59C6acbcC21Aff47a42b2e18",
      reserveAddress: "0x04068DA6C83AFCFA0e13ba15A6696662335D5B75",
    }
  },
});

export const mim_DO_NOT_DELETE = new StableBond({
  name: "mim",
  type: BondType.Bond_11,
  displayName: "MIM",
  bondToken: "MIM",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomTestnet]: true },
  isPurchasable: false,
  bondIconSvg: MimImg,
  bondContractABI: DaiBondContract,
  networkAddrs: {
    // [NetworkIds.FantomOpera]: {
    //   bondAddress: "0x3C1a9b5Ff3196C43BcB05Bf1B7467fbA8e07EE61",
    //   reserveAddress: "0x82f0B8B456c1A451378467398982d4834b6829c1",
    // },
    [NetworkIds.FantomTestnet]: {
      bondAddress: "0x6307251Cf95ac2373EDf3838e349c7C25Ccd1204",
      reserveAddress: "0xFE2A3Da01681BD281cc77771c985CD7c4E372755",
    },
  },
});

export const usdcm = new StableBond({
  name: "usdcm",
  type: BondType.Bond_11,
  displayName: "USDC.m",
  bondToken: "USDC.m",
  decimals: 6,
  bondPriceDecimals: 6,
  isAvailable: {  },
  isPurchasable: false,
  bondIconSvg: UsdcImg,
  bondContractABI: DaiBondContract,
  networkAddrs: {
    // [NetworkIds.Moonriver]: {
    //   bondAddress: "0x25CCF3D5B5B856Bf019ECFb0C1dcC500C6D8E0a9",
    //   reserveAddress: "0x748134b5f553f2bcbd78c6826de99a70274bdeb3",
    // },
  },
});

export const usdcm_44 = new StableBond({
  name: "usdcm44",
  type: BondType.Bond_44,
  displayName: "USDC.m",
  bondToken: "USDC.m",
  decimals: 6,
  bondPriceDecimals: 6,
  isAvailable: { [NetworkIds.Moonriver]: true },
  isPurchasable: false,
  bondIconSvg: UsdcImg,
  bondContractABI: BondStakingDepositoryContract,
  paymentToken: PaymentToken.sFHM,
  networkAddrs: {
    [NetworkIds.Moonriver]: {
      bondAddress: "0xd7a8CedAAE9426F156CB987F8DFAEC58c0904876",
      reserveAddress: "0x748134b5f553f2bcbd78c6826de99a70274bdeb3",
    },
  },
});


export const usdtm = new StableBond({
  name: "usdtm",
  type: BondType.Bond_11,
  displayName: "USDT.m",
  bondToken: "USDT.m",
  decimals: 6,
  bondPriceDecimals: 6,
  isAvailable: {  },
  isPurchasable: false,
  bondIconSvg: UsdtImg,
  bondContractABI: DaiBondContract,
  networkAddrs: {
    // [NetworkIds.Moonriver]: {
    //   bondAddress: "0xC0c4209E3a6d227ad9Fe4dd3f064A1A1Ab6a3Ce5",
    //   reserveAddress: "0xE936CAA7f6d9F5C9e907111FCAf7c351c184CDA7",
    // },
  },
});

export const usdtm_44 = new StableBond({
  name: "usdtm44",
  type: BondType.Bond_44,
  displayName: "USDT.m",
  bondToken: "USDT.m",
  decimals: 6,
  bondPriceDecimals: 6,
  isAvailable: { [NetworkIds.Moonriver]: true },
  isPurchasable: false,
  bondIconSvg: UsdtImg,
  bondContractABI: BondStakingDepositoryContract,
  paymentToken: PaymentToken.sFHM,
  networkAddrs: {
    [NetworkIds.Moonriver]: {
      bondAddress: "0x0B75299da2065998Ec9C3139b22036a7e2CFe13E",
      reserveAddress: "0xE936CAA7f6d9F5C9e907111FCAf7c351c184CDA7",
    },
  },
});

export const usdc_44 = new StableBond({
  name: "usdc44",
  type: BondType.Bond_44,
  displayName: "USDC",
  bondToken: "USDC",
  decimals: 6,
  bondPriceDecimals: 6,
  isAvailable: { [NetworkIds.Moonriver]: true },
  isPurchasable: true,
  bondIconSvg: UsdcImg,
  bondContractABI: BondStakingDepositoryContract,
  paymentToken: PaymentToken.sFHM,
  networkAddrs: {
    [NetworkIds.Moonriver]: {
      bondAddress: "0xaD70BCB8073958D32f29Fd5a59A899932b6F679C",
      reserveAddress: "0xE3F5a90F9cb311505cd691a46596599aA1A0AD7D",
    },
  },
});

export const wftm_44 = new CustomBond({
  name: "wftm44",
  type: BondType.Bond_44,
  displayName: "wFTM",
  lpUrl: "",
  assetType: BondAssetType.StableAsset,
  bondToken: "wFTM",
  isAvailable: { [NetworkIds.FantomOpera]: true },
  isPurchasable: false,
  decimals: 18,
  bondPriceDecimals: 18,
  isRiskFree: false,
  bondIconSvg: wFTMImg,
  paymentToken: PaymentToken.sFHM,
  bondContractABI: NonStableCoinBondStakingDepositoryContract,
  reserveContract: ierc20Abi, // The Standard ierc20Abi since they're normal tokens
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0xE6C2056eaA2Dd82eBF2Fa8191734d0e15753D5D2",
      reserveAddress: "0x21be370D5312f44cB42ce377BC9b8a0cEF1A4C83",
    },
  },
  customTreasuryBalanceFunc: async function (this: CustomBond, networkId) {
    const ethBondContract = await this.getContractForBond(networkId);
    const token = await this.getContractForReserve(networkId);
    if (!ethBondContract || !token) return 0;
    const [ethPrice, ethAmount] = await Promise.all([
      ethBondContract.assetPrice(),
      token.balanceOf(addresses[networkId].TREASURY_ADDRESS),
    ]).then(([ethPrice, ethAmount]) => [
      ethPrice / Math.pow(10, 8),
      ethAmount / Math.pow(10, 18),
    ]);
    return ethAmount * ethPrice;
  },
});

export const fhm_dai_lp_44 = new LPBond({
  name: "fhm_dai_lp44",
  type: BondType.Bond_44,
  displayName: "FHM-DAI LP",
  bondToken: "DAI",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true },
  isPurchasable: false,
  bondIconSvg: OhmFraxImg,
  bondContractABI: BondStakingDepositoryContract,
  reserveContract: ReserveOhmDaiContract,
  paymentToken: PaymentToken.sFHM,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0xFe0aEb293a2d297BE699a9f23F75Fd31C864674d",
      reserveAddress: "0xd77fc9c4074b56ecf80009744391942fbfddd88b",
    },
  },
  lpUrl:
    "https://spookyswap.finance/add/0x8D11eC38a3EB5E956B052f67Da8Bdc9bef8Abf3E/0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
});

export const fhm_usdcm_lp_44 = new LPBond({
  name: "fhm_usdcm_lp44",
  type: BondType.Bond_44,
  displayName: "FHM-USDC.m LP",
  bondToken: "USDC.m",
  decimals: 18, // LP has 18 decimals but asset price is in 6 decimals
  bondPriceDecimals: 6,
  isAvailable: { [NetworkIds.Moonriver]: true },
  isPurchasable: false,
  bondIconSvg: OhmUsdcImg,
  bondContractABI: BondStakingDepositoryContract,
  reserveContract: ReserveOhmDaiContract,
  paymentToken: PaymentToken.sFHM,
  networkAddrs: {
    [NetworkIds.Moonriver]: {
      bondAddress: "0xdF3697fC8ba5421E79922a279EB62364503fb60C",
      reserveAddress: "0x0b6116bb2926d996cdeba9e1a79e44324b0401c9",
    },
  },
  lpUrl:
    "https://www.huckleberry.finance/#/add/0x748134b5F553F2bcBD78c6826De99a70274bDEb3/0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
});

export const usdb = new StableBond({
  name: "usdb",
  type: BondType.Bond_44,
  displayName: "USDB",
  bondToken: "USDB",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: {  },
  isPurchasable: false,
  bondIconSvg: UsdbImg,
  bondContractABI: BondStakingDepositoryContract,
  paymentToken: PaymentToken.sFHM,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0xcF7d038432B7220b44687b13Fbb3001cd1117cD0",
      reserveAddress: "0x6Fc9383486c163fA48becdEC79d6058f984f62cA",
    },
    [NetworkIds.Moonriver]: {
      bondAddress: "0xC6858F8A824d43Acc778d50603528458510D8763",
      reserveAddress: "0x3E193c39626BaFb41eBe8BDd11ec7ccA9b3eC0b2",
    },
    [NetworkIds.FantomTestnet]: {
      bondAddress: "0xd96f833613b4a85c26D870f71F0450E07dc6Efc9",
      reserveAddress: "0xD40f6eDc014b42cF678D7eeF4A1310EEe229C50f",
    },
    // [NetworkIds.Rinkeby]: {
    //   bondAddress: "0xB94893B3e4eFA89e2c4a8eE3F10139Bb1eCE9af4",
    //   reserveAddress: "0xE827c1D2da22496A09055140c2454c953710751C",
    // },
  },
});


export const usdb_dai_lp2 = new StableBond({
  name: "udsb_dai_lp",
  type: BondType.Bond_44,
  displayName: "USDB-DAI LP",
  bondToken: "USDB-DAI LP",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: {  },
  isPurchasable: false,
  bondIconSvg: UsdbImg,
  bondContractABI: BondStakingDepositoryContract,
  paymentToken: PaymentToken.sFHM,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0xcDB9482480f93bb8140b24Cd38DC86971Ce1Bd8a",
      reserveAddress: "0xD5E946b5619fFf054c40D38c976f1d06C1e2fA82",
    }
  },
});


export const dai_44 = new StableBond({
  name: "dai44",
  type: BondType.Bond_44,
  displayName: "DAI",
  bondToken: "DAI",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true, [NetworkIds.FantomTestnet]: true },
  isPurchasable: false,
  bondIconSvg: DaiImg,
  bondContractABI: BondStakingDepositoryContract,
  paymentToken: PaymentToken.sFHM,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0xC2B356342D191E2E068B3c9876Fc0440b4d5Ed25",
      reserveAddress: "0x8D11eC38a3EB5E956B052f67Da8Bdc9bef8Abf3E",
    },
    [NetworkIds.FantomTestnet]: {
      bondAddress: "0xc7C64C8A27F1c52C0EecAF4542d3b100f5e27a27",
      reserveAddress: "0x05db87C4Cbb198717F590AabA613cdD2180483Ce",
    },
  },
});

export const usdbBuy = new StableBond({
  name: "usdbBuy",
  type: BondType.Bond_USDB,
  displayName: "DAI ➜ USDB",
  bondToken: "DAI",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true, [NetworkIds.FantomTestnet]: true/*, [NetworkIds.Rinkeby]: true*/ },
  isPurchasable: true,
  bondIconSvg: UsdbImg,
  bondContractABI: UsdbABondDepositoryContract,
  paymentToken: PaymentToken.USDB,
  bondAction: BondAction.Mint,
  redeemAction: RedeemAction.Collect,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0x299f15b527fdBf76A7CA6087a521e60c18F80529",
      reserveAddress: "0x8D11eC38a3EB5E956B052f67Da8Bdc9bef8Abf3E",
    },
    [NetworkIds.FantomTestnet]: {
      bondAddress: "0xA73e67e87a0479e9bB75e6d2451aE904DA135Cbd",
      reserveAddress: "0x05db87C4Cbb198717F590AabA613cdD2180483Ce",
    },
    // [NetworkIds.Rinkeby]: {
    //   bondAddress: "0x3C37c5195839cEf16262f2Ed57d4c1F54c630d16",
    //   reserveAddress: "0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
    // },
  },
});


// export const usdbBuyOpenMarket = new StableBond({
//   name: "usdbBuyOpenMarket",
//   type: BondType.Bond_USDB,
//   displayName: "DAI ➜ FHM Buyback and burn ➜ USDB",
//   bondToken: "DAI",
//   decimals: 18,
//   bondPriceDecimals: 18,
//   isAvailable: { [NetworkIds.Rinkeby]: true },
//   isPurchasable: true,
//   bondIconSvg: UsdbImg,
//   bondContractABI: UsdbA2BondDepositoryContract,
//   paymentToken: PaymentToken.USDB,
//   bondAction: BondAction.Mint,
//   redeemAction: RedeemAction.Collect,
//   networkAddrs: {
//     [NetworkIds.Rinkeby]: {
//       bondAddress: "0x3a48a6ff9018944Eaf696B29359F329b0bbF78Bd",
//       reserveAddress: "0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
//     },
//   },
// });

export const usdbFhmBurn = new StableBond({
  name: "usdbFhmBurn",
  type: BondType.Bond_USDB,
  displayName: "FHM ➜ USDB",
  bondToken: "FHM",
  decimals: 9,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true, [NetworkIds.FantomTestnet]: true },
  isPurchasable: true,
  bondIconSvg: FhmImg,
  bondContractABI: UsdbFhmBurnBondDepositoryContract,
  paymentToken: PaymentToken.USDB,
  bondAction: BondAction.Mint,
  redeemAction: RedeemAction.Collect,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0x5ba97cAD8Eb46EFeEd70FD4f9463fBB5E68A4Bf3",
      reserveAddress: "0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
    },
    [NetworkIds.FantomTestnet]: {
      bondAddress: "0xA1DFDc1d9dA00aaE194871C3fb2bF572EB1cC53e",
      reserveAddress: "0x4B209fd2826e6880e9605DCAF5F8dB0C2296D6d2",
    },
  },
});

// export const inverseDai = new StableBond({
//   name: "inverseDai",
//   type: BondType.Bond_USDB,
//   displayName: "FHM ➜ DAI",
//   bondToken: "FHM",
//   decimals: 9,
//   bondPriceDecimals: 18,
//   isAvailable: { [NetworkIds.Rinkeby]: true },
//   isPurchasable: true,
//   bondIconSvg: FhmImg,
//   bondContractABI: UsdbFhmBurnBondDepositoryContract,
//   paymentToken: PaymentToken.USDB,
//   bondAction: BondAction.Bond,
//   redeemAction: RedeemAction.Redeem,
//   networkAddrs: {
//     [NetworkIds.Rinkeby]: {
//       bondAddress: "0x9c3Ca1E96cB2269056ba89435876Ab17BEBbE856",
//       reserveAddress: "0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
//     },
//   },
// });

export const usdbSell = new StableBond({
  name: "usdbSell",
  type: BondType.Bond_USDB,
  displayName: "USDB ➜ FHM",
  bondToken: "USDB",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true, [NetworkIds.FantomTestnet]: true/*, [NetworkIds.Rinkeby]: true*/ },
  isPurchasable: true,
  bondIconSvg: UsdbImg,
  bondContractABI: UsdbBBondDepositoryContract,
  paymentToken: PaymentToken.FHM,
  bondAction: BondAction.Mint,
  redeemAction: RedeemAction.Collect,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0x8dC59734b753e465dda2ea908A00F46f06522481",
      reserveAddress: "0x6Fc9383486c163fA48becdEC79d6058f984f62cA",
    },
    [NetworkIds.FantomTestnet]: {
      bondAddress: "0x94F634542c3F99f069C49CF708773153A2d0A001",
      reserveAddress: "0xD40f6eDc014b42cF678D7eeF4A1310EEe229C50f",
    },
    // [NetworkIds.Rinkeby]: {
    //   bondAddress: "0x05fE6236F28dCC67C4d6eD8D49369B5519696bA2",
    //   reserveAddress: "0xE827c1D2da22496A09055140c2454c953710751C",
    // },
  },
});

export const dai77 = new StableBond({
  name: "dai77",
  type: BondType.Bond_77,
  displayName: "DAI",
  bondToken: "DAI",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true/*, [NetworkIds.Rinkeby]: true*/ },
  isPurchasable: false,
  bondIconSvg: DaiImg,
  bondContractABI: BondStakingStakingDepositoryContract,
  paymentToken: PaymentToken.wsFHM,
  bondAction: BondAction.Bond,
  redeemAction: RedeemAction.Redeem,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0x0DB997dF489e5E8CE2528840F8a9201Ccf25438e",
      // bondAddress: "0x38A55c3baEB91dF926489354353beE74Db120512",
      reserveAddress: "0x8D11eC38a3EB5E956B052f67Da8Bdc9bef8Abf3E",
    },
    // [NetworkIds.Rinkeby]: {
    //   bondAddress: "0xBcC0aEBc4266BD94789a5FA12A4657Bf874D1a68",
    //   reserveAddress: "0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
    // },
  },
});

// export const dai77_v2 = new StableBond({
//   name: "dai77_v2",
//   type: BondType.Bond_77_v2,
//   displayName: "DAI",
//   bondToken: "DAI",
//   decimals: 18,
//   bondPriceDecimals: 18,
//   isAvailable: { [NetworkIds.Rinkeby]: true },
//   isPurchasable: false,
//   bondIconSvg: DaiImg,
//   bondContractABI: BondStakingStakingDepositoryV2Contract,
//   paymentToken: PaymentToken.wsFHM,
//   bondAction: BondAction.Bond,
//   redeemAction: RedeemAction.Redeem,
//   networkAddrs: {
//     // [NetworkIds.FantomOpera]: {
//     //   bondAddress: "0x2492ec9D60e32813957150FDe84724b85a2F6eca",
//     //   reserveAddress: "0x8D11eC38a3EB5E956B052f67Da8Bdc9bef8Abf3E",
//     // },
//     [NetworkIds.Rinkeby]: {
//       bondAddress: "0xc813c7279281F6265e1A26238fc9b2871e8b78ce",
//       reserveAddress: "0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
//     },
//   },
// });

export const usdc77 = new StableBond({
  name: "udsc77",
  type: BondType.Bond_77,
  displayName: "USDC",
  bondToken: "USDC",
  decimals: 6,
  bondPriceDecimals: 6,
  isAvailable: { [NetworkIds.FantomOpera]:true, [NetworkIds.Moonriver]: true/*, [NetworkIds.Rinkeby]: true*/ },
  isPurchasable: false,
  bondIconSvg: UsdcImg,
  bondContractABI: BondStakingStakingDepositoryContract,
  paymentToken: PaymentToken.wsFHM,
  bondAction: BondAction.Bond,
  redeemAction: RedeemAction.Redeem,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0x519C3d3501Ce5bcFcB3F49bAeAF5e4CC4Ce57610",
      // bondAddress: "0x6b7ddCfad7A7494a3b3096DbFec4f75cE37C20E3",
      reserveAddress: "0x04068DA6C83AFCFA0e13ba15A6696662335D5B75",
    },
    [NetworkIds.Moonriver]: {
      bondAddress: "0xd79a2257B7Fe7973083bF371358aaC903Eb7245d",
      reserveAddress: "0xE3F5a90F9cb311505cd691a46596599aA1A0AD7D"
    },
    // [NetworkIds.Rinkeby]: {
    //   bondAddress: "0xC90080F0989B964807593C68e0d0Fc0F70E31f94",
    //   reserveAddress: "0xa7e237e57F35b930c9E5c6476e4540c0b4AAE81e"
    // }
  },
});

export const usdc77_v2 = new StableBond({
  name: "usdc77_v2",
  type: BondType.Bond_77_v2,
  displayName: "USDC",
  bondToken: "USDC",
  decimals: 6,
  bondPriceDecimals: 6,
  isAvailable: { },
  isPurchasable: false,
  bondIconSvg: UsdcImg,
  bondContractABI: BondStakingStakingDepositoryV2Contract,
  paymentToken: PaymentToken.wsFHM,
  bondAction: BondAction.Bond,
  redeemAction: RedeemAction.Redeem,
  networkAddrs: {
    // [NetworkIds.FantomOpera]: {
    //   bondAddress: "0x3F08b595A1d72247fdCD12b91B5501A34FFc87F1",
    //   reserveAddress: "0x04068DA6C83AFCFA0e13ba15A6696662335D5B75",
    // }
  },
});

export const rfv = new StableBond({
  name: "fhm-dai",
  type: BondType.Bond_BLNC,
  displayName: "FHM ➜ DAI",
  bondToken: "FHM",
  decimals: 9,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true, [NetworkIds.Goerli]: true },
  isPurchasable: true,
  bondIconSvg: DaiImg,
  bondContractABI: RFVBondDepositoryContract,
  paymentToken: PaymentToken.DAI,
  bondAction: BondAction.Bond,
  redeemAction: RedeemAction.Redeem,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0x83CcAd4aaF8707e91e41cF8D8D973d6BDb9CfD99",
      reserveAddress: "0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
    },
    [NetworkIds.Goerli]: {
      bondAddress: "0xe8Dc6cc8241cAd1FEA36821e250212d941E6B759",
      reserveAddress: "0xAEaB817AC64eE7B896739D0339E5daEbB11B1E28",
    },
  },
});

export const daiToblnc = new StableBond({
  name: "dai-blnc",
  type: BondType.Bond_BLNC,
  displayName: "DAI ➜ BLNC",
  bondToken: "DAI",
  decimals: 18,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true, [NetworkIds.Goerli]: true },
  isPurchasable: true,
  bondIconSvg: BlncImg,
  bondContractABI: DAIToBLNCBondDepositoryContract,
  paymentToken: PaymentToken.BLNC,
  bondAction: BondAction.Bond,
  redeemAction: RedeemAction.Redeem,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0x68EFe5a26a106e73A10066d383Eb9bFe8c4fe94B",
      reserveAddress: "0x8D11eC38a3EB5E956B052f67Da8Bdc9bef8Abf3E",
    },
    [NetworkIds.Goerli]: {
      bondAddress: "0xB57e8D8d6BC83130a924270dC00fb53D639722F5",
      reserveAddress: "0xdc31Ee1784292379Fbb2964b3B9C4124D8F89C60",
    },
  },
});

export const fhmToblnc = new StableBond({
  name: "fhm-blnc",
  type: BondType.Bond_BLNC,
  displayName: "FHM ➜ BLNC",
  bondToken: "FHM",
  decimals: 9,
  bondPriceDecimals: 18,
  isAvailable: { [NetworkIds.FantomOpera]: true, [NetworkIds.Goerli]: true },
  isPurchasable: true,
  bondIconSvg: BlncImg,
  bondContractABI: FHMToBLNCBondDepositoryContract,
  paymentToken: PaymentToken.BLNC,
  bondAction: BondAction.Bond,
  redeemAction: RedeemAction.Redeem,
  networkAddrs: {
    [NetworkIds.FantomOpera]: {
      bondAddress: "0x6a047cf6D76e52eA31fa40054aC6535E5d995250",
      reserveAddress: "0xfa1FBb8Ef55A4855E5688C0eE13aC3f202486286",
    },
    [NetworkIds.Goerli]: {
      bondAddress: "0x0AF9a0A1e002f8fc08fca6420Da2D6b84d130a2F",
      reserveAddress: "0xAEaB817AC64eE7B896739D0339E5daEbB11B1E28",
    },
  },
});

// HOW TO ADD A NEW BOND:
// Is it a stableCoin bond? use `new StableBond`
// Is it an LP Bond? use `new LPBond`
// Add new bonds to this array!!
export const allBonds = [
  /// 1,1 stablecoin bonds
  // FTM
  mim_DO_NOT_DELETE,
  dai_11,
  usdc_11,
  // MOVR
  usdcm,
  usdtm,
  // 4,4 stablecoin bonds
  // FTM
  dai_44,
  // MOVR
  usdcm_44,
  usdtm_44,
  usdc_44,
  // 4,4 nonstablecoin bonds
  wftm_44,
  // 4,4 stablecoin LP bonds
  // FTM
  fhm_dai_lp_44,
  // MOVR
  fhm_usdcm_lp_44,
  // 7,7 stablecoin bonds
  dai77,
  usdc77,
  // dai77_v2,
  usdc77_v2,
  // USDB bonds
  usdb,
  usdb_dai_lp2,
  usdbBuy,
  // usdbBuyOpenMarket,
  usdbFhmBurn,
  // inverseDai,
  usdbSell,
  rfv,
  daiToblnc,
  fhmToblnc
];
export const allBondsMap = allBonds.reduce((prevVal, bond) => {
  return { ...prevVal, [bond.name]: bond };
}, {});

// Debug Log
// console.log(allBondsMap);
export default allBonds;
