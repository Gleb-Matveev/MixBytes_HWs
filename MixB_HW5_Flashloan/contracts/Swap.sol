// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import '@uniswap/v2-periphery/contracts/interfaces/IUniswapV2Router02.sol';
import '@uniswap/v2-core/contracts/interfaces/IUniswapV2Factory.sol';
import { IUniswapV2Callee } from '@uniswap/v2-core/contracts/interfaces/IUniswapV2Callee.sol';
import { IUniswapV2Pair } from '@uniswap/v2-core/contracts/interfaces/IUniswapV2Pair.sol';
import { IPool } from "@aave/core-v3/contracts/interfaces/IPool.sol";
import { FlashLoanSimpleReceiverBase } from "@aave/core-v3/contracts/flashloan/base/FlashLoanSimpleReceiverBase.sol";
import {IPoolAddressesProvider} from "@aave/core-v3/contracts/interfaces/IPoolAddressesProvider.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "hardhat/console.sol";

contract Swap is IUniswapV2Callee, FlashLoanSimpleReceiverBase {
    address private constant UNISWAP_V2_ROUTER = 0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D;
    address private constant UniswapV2Factory = 0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f;
    address private constant AAVE_POOL_ADDRESS = 0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e;

    address private constant WETH = 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2;
    address private constant USDT = 0xdAC17F958D2ee523a2206206994597C13D831ec7;
    address private constant USDC = 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48;
    address private constant WBTC = 0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599;

    IUniswapV2Router02 private router = IUniswapV2Router02(UNISWAP_V2_ROUTER);
    IERC20 private weth = IERC20(WETH);
    IERC20 private usdt = IERC20(USDT);
    IERC20 private usdc = IERC20(USDC);
    IERC20 private wbtc = IERC20(WBTC);

    event SwapExecuted(uint256 amountIn, uint256 amountOut);

    constructor() FlashLoanSimpleReceiverBase(IPoolAddressesProvider(AAVE_POOL_ADDRESS)) {}

    function swapMultiHopExactAmountIn(uint256 amountIn, uint256 amountOutMin)
        external
    {
        weth.transferFrom(msg.sender, address(this), amountIn);
        weth.approve(address(router), amountIn);

        address[] memory path;
        path = new address[](4);
        path[0] = WETH;
        path[1] = USDC;
        path[2] = USDT;
        path[3] = WETH;

        uint256[] memory amounts = router.swapExactTokensForTokens(
            amountIn, amountOutMin, path, msg.sender, block.timestamp
        );
        
        emit SwapExecuted(amountIn, 0);
    }

    function flashSwap(uint256 amount) external {
        address pair = IUniswapV2Factory(UniswapV2Factory).getPair(WBTC, WETH);
        require(pair != address(0), "Pool does not exist");

        // if pair is fixed this check in unnecessery
        address token0 = IUniswapV2Pair(pair).token0();
        address token1 = IUniswapV2Pair(pair).token1();

        uint256 amount0Out = WETH == token0 ? amount : 0;
        uint256 amount1Out = WETH == token1 ? amount : 0;

        bytes memory data = abi.encode(pair);
        IUniswapV2Pair(pair).swap(amount0Out, amount1Out, address(this), data);
        emit SwapExecuted(amount, 0);
    }

    function uniswapV2Call(address sender, uint amount0, uint amount1, bytes calldata data) external override {
        address token0 = IUniswapV2Pair(msg.sender).token0();
        address token1 = IUniswapV2Pair(msg.sender).token1();
        require(msg.sender == IUniswapV2Factory(UniswapV2Factory).getPair(token0, token1), "Not a uni pair");
        require(sender == address(this), "Tx initiated by malicious user");

        uint256 amount = amount0 == 0 ? amount1 : amount0;
        address pair = abi.decode(data, (address));

        uint fee = (amount * 3) / 997 + 1;
        uint256 amountToRepay = amount + fee;

        address[] memory path;
        path = new address[](4);
        path[0] = WETH;
        path[1] = USDT;
        path[2] = USDC;
        path[3] = WETH;

        weth.approve(address(router), amount);
        router.swapExactTokensForTokens(
            amount, 0, path, address(this), block.timestamp
        );

        weth.transfer(pair, amountToRepay);
    }

    function swapWithAaveLoan(uint256 amount) public {
        weth.transferFrom(msg.sender, address(this), 1 * 10 ** 18);
        bytes memory params = "";

        POOL.flashLoanSimple(
            address(this),
            WETH,
            amount,
            params,
            0
        );

        emit SwapExecuted(amount, 0);
    }

    function  executeOperation(
        address asset,
        uint256 amount,
        uint256 premium,
        address initiator,
        bytes calldata params
    )  external override returns (bool) {
        require(msg.sender == address(POOL), "Caller must be pool");
        require(initiator == address(this), "Initiator must be this contract");
        
        address[] memory path;
        path = new address[](4);
        path[0] = WETH;
        path[1] = USDT;
        path[2] = USDC;
        path[3] = WETH;

        weth.approve(address(router), amount);
        router.swapExactTokensForTokens(
            amount, 0, path, address(this), block.timestamp
        );

        uint256 totalAmount = amount + premium;
        IERC20(asset).approve(address(POOL), totalAmount);

        return true;
    }
}