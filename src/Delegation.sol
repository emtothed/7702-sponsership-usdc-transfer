// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

contract Delegation {
    function sendWithFee(address token, address to, uint256 amount, address sponsor, uint256 fee) external {
        require(fee <= amount, "fee > amount");
        bool ok = IERC20(token).transferFrom(msg.sender, to, amount - fee);
        require(ok, "transfer to recipient failed");
        if (fee > 0) {
            ok = IERC20(token).transferFrom(msg.sender, sponsor, fee);
            require(ok, "transfer fee failed");
        }
    }
}
