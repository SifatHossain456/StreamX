// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title StreamToken (STRM)
 * @notice ERC20 token for the StreamX protocol.
 *         Deployer receives 10,000,000 STRM at deploy time.
 *         Any address can call faucet() once to receive 10,000 STRM.
 */
contract StreamToken is ERC20 {
    uint256 public constant FAUCET_AMOUNT = 10_000 * 1e18;
    uint256 private constant INITIAL_SUPPLY = 10_000_000 * 1e18;

    mapping(address => bool) public hasUsedFaucet;

    event FaucetUsed(address indexed recipient, uint256 amount);

    constructor() ERC20("Stream Token", "STRM") {
        _mint(msg.sender, INITIAL_SUPPLY);
    }

    /**
     * @notice Mint 10,000 STRM to caller. Can only be called once per address.
     */
    function faucet() external {
        require(!hasUsedFaucet[msg.sender], "Faucet already used");
        hasUsedFaucet[msg.sender] = true;
        _mint(msg.sender, FAUCET_AMOUNT);
        emit FaucetUsed(msg.sender, FAUCET_AMOUNT);
    }
}
