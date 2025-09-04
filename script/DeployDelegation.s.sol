// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/Delegation.sol";

contract DeployDelegation is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY"); // از .env
        vm.startBroadcast(deployerPrivateKey);

        Delegation delegation = new Delegation();
        console.log("Delegation deployed at:", address(delegation));

        vm.stopBroadcast();
    }
}
