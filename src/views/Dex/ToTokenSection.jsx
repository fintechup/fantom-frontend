import { Box, FormControl, InputAdornment, OutlinedInput, Typography } from "@material-ui/core";
import { memo } from "react";
import ReactLoading from "react-loading";

import { formatCurrency } from "../../helpers";
import { formatAmount, getDownRate } from "../../helpers/Dex";
import { modalType } from "./data";
import "./dex.scss";

function ToTokenSection(props) {

  return (
    <Box>
      <Typography variant="body2">You receive</Typography>
      <Box display="flex" mt="5px" flexWrap={ { xs: "wrap", sm: "nowrap" } }
           flexDirection={ { xs: "column-reverse", sm: "row" } }>
        <Box flex={ { xs: "100%", sm: "100%" } } pr={ { sm: "5px" } }>
          <Box display="flex" flexDirection={ { xs: "column", sm: "row" } } alignItems="center" justifyContent="center"
               px="15px" className="line-border" height={ { xs: "100px", sm: "78px" } }>
            <Box display="flex" alignItems="center" flex="100%" mr={ { xs: "0", sm: "10px" } }
                 width={ { xs: "100%", sm: "unset" } }>
              <FormControl className="w-full" variant="standard" color="primary">
                <OutlinedInput
                  id="from-token-amount-input"
                  type="number"
                  placeholder="Enter an amount"
                  value={ props?.toTokenAmount }
                  labelWidth={ 0 }
                  style={ { fontSize: "20px" } }
                  notchedOutline={ false }
                  endAdornment={
                    <InputAdornment position="end">
                      <Box display={ { xs: "none", sm: "block" } } maxWidth="200px">
                        <Typography variant="h6" noWrap
                                    color="textPrimary">≈ { formatCurrency(props?.toTokenAmount * (props?.toToken?.usdPrice || 0), 2) }</Typography>
                      </Box>
                      <Box ml="5px">
                        {
                          getDownRate(props?.fromToken, props?.toToken, props?.fromTokenAmount, props?.toTokenAmount) &&
                          <Typography variant="body2"
                                      style={ { color: "#F7C775" } }>({ getDownRate(props?.fromToken, props?.toToken, props?.fromTokenAmount, props?.toTokenAmount).toFixed(2) }%)</Typography>
                        }
                      </Box>
                    </InputAdornment>
                  }
                />
              </FormControl>
            </Box>
            {
              props?.toUpdateTokenLoading ? (
                <ReactLoading type="spinningBubbles" color="#fff" width={ 35 } height={ 35 } />
              ) : (
                <Box display="flex" alignItems="center" justifyContent="space-between" className="cursor-pointer"
                     onClick={ () => props?.openTokenModal(modalType.to) } mb={ { xs: "5px", sm: "0" } }
                     width={ { xs: "100%", sm: "unset" } }>
                  <Box display={ { xs: "block", sm: "none" } } maxWidth="150px">
                    <Typography variant="h6" noWrap
                                color="textPrimary">≈ { formatCurrency(props?.toTokenAmount * (props?.toToken?.usdPrice || 0), 2) }</Typography>
                  </Box>
                  <Box display="flex">
                    <Box mr="5px">
                      <Typography variant="h6" className="font-weight-bolder"
                                  align="right">{ props?.toToken?.symbol }</Typography>
                      {
                        props?.toToken && <Typography noWrap variant="body2"
                                                      align="right">{ formatAmount(props?.toToken?.amount, props?.toToken?.decimals, 2, props?.toToken?.symbol) }</Typography>
                      }
                    </Box>
                    <Box display="flex" alignItems="center" width="35px">
                      <img src={ props?.toToken?.image } alt={ props?.toToken?.symbol } className="w-full" />
                    </Box>
                  </Box>
                </Box>
              )
            }
          </Box>
        </Box>
        <Box flex={ { xs: "100%", sm: "90px" } } className="line-border" display="flex" py={ { xs: "5px", sm: "10px" } }
             flexDirection="column" justifyContent="center" alignItems="center" mb={ { xs: "10px", sm: "0" } }
             onClick={ () => props?.opeNetworkModal(modalType.to) }>
          <Box mb={ { xs: "0", sm: "5px" } } width="35px">
            { props?.toNetwork && props?.toNetwork?.logo }
          </Box>
          <Box display={ { xs: "none", sm: "block" } }>{ props?.toNetwork?.name }</Box>
        </Box>
      </Box>
    </Box>
  );
}

export default memo(ToTokenSection);