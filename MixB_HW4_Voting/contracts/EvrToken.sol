// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { IERC20Voting } from "./IERC20Voting.sol";
import "hardhat/console.sol";

contract EVR is IERC20Voting {
    mapping (address => Checkpoint[]) balances;

    mapping (address => mapping (address => uint256)) allowed;

    Checkpoint[] totalSupplyHistory;

    constructor()
    {
        _mint(msg.sender, 100 * 10 ** decimals());
    }

    function _mint(address account, uint256 value) internal {
        require(account != address(0), "Invalid address");
        updateValueAtNow(balances[account], value);
        updateValueAtNow(totalSupplyHistory, value);
    }

    function decimals() public pure returns (uint8) {
        return 6;
    }

    function totalSupply() external view returns (uint256) {
        return totalSupplyAt(block.number);
    }

    function totalSupplyAt(uint _blockNumber) public view returns(uint) {
        if ((totalSupplyHistory.length == 0)
            || (totalSupplyHistory[0].fromBlock > _blockNumber)) {
                //console.log("Checkpoints:", totalSupplyHistory[0].fromBlock);
                console.log("Lenght:", totalSupplyHistory.length);
                return 0;
            }
        else {
            return getValueAt(totalSupplyHistory, _blockNumber);
        }
    }

    function balanceOf(address account) external view returns (uint256)
    {
        return balanceOfAt(account, block.number);
    }

    function transfer(address to, uint256 value) external returns (bool) {
        doTransfer(msg.sender, to, value);
        return true;
    }

    function allowance(address owner, address spender) external view returns (uint256) {
          return allowed[owner][spender];
    }

   
    function approve(address spender, uint256 value) external returns (bool) {
        require((value == 0) || (allowed[msg.sender][spender] == 0));

        allowed[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    function transferFrom(address from, address to, uint256 value) external returns (bool) {
        require(allowed[from][msg.sender] >= value);
        allowed[from][msg.sender] -= value;
        doTransfer(from, to, value);
        return true;
    }
    function doTransfer(address _from, address _to, uint _amount
    ) internal {
           if (_amount == 0) {
               emit Transfer(_from, _to, _amount);
               return;
           }
           require((_to != address(0)) && (_to != address(this)));

           uint previousBalanceFrom = balanceOfAt(_from, block.number);

           require(previousBalanceFrom >= _amount);

           updateValueAtNow(balances[_from], previousBalanceFrom - _amount);

           uint previousBalanceTo = balanceOfAt(_to, block.number);
           require(previousBalanceTo + _amount >= previousBalanceTo);
           updateValueAtNow(balances[_to], previousBalanceTo + _amount);

           emit Transfer(_from, _to, _amount);
    }

    function balanceOfAt(address _owner, uint _blockNumber) public view returns (uint) {
        if ((balances[_owner].length == 0)
            || (balances[_owner][0].fromBlock > _blockNumber)) {
                return 0;
        } else {
            return getValueAt(balances[_owner], _blockNumber);
        }
    }

    function getValueAt(Checkpoint[] storage checkpoints, uint _block
    ) view internal returns (uint) {
        if (checkpoints.length == 0) return 0;

        if (_block >= checkpoints[checkpoints.length-1].fromBlock)
            return checkpoints[checkpoints.length-1].value;
        if (_block < checkpoints[0].fromBlock) return 0;

        uint min = 0;
        uint max = checkpoints.length-1;
        while (max > min) {
            uint mid = (max + min + 1)/ 2;
            if (checkpoints[mid].fromBlock<=_block) {
                min = mid;
            } else {
                max = mid-1;
            }
        }
        return checkpoints[min].value;
    }

    function updateValueAtNow(Checkpoint[] storage checkpoints, uint _value
    ) internal  {
        if ((checkpoints.length == 0)
        || (checkpoints[checkpoints.length -1].fromBlock < block.number)) {
               checkpoints.push();
               Checkpoint storage newCheckPoint = checkpoints[checkpoints.length - 1];
               newCheckPoint.fromBlock =  uint128(block.number);
               newCheckPoint.value = uint128(_value);
           } else {
               Checkpoint storage oldCheckPoint = checkpoints[checkpoints.length - 1];
               oldCheckPoint.value = uint128(_value);
           }
    }
}