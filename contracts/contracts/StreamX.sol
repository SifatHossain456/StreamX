// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * StreamX — Real-time Payment Streaming Protocol
 *
 * Sablier v1-style: each stream linearly releases tokens per second.
 *
 * Core math:
 *   ratePerSecond = deposit / duration
 *   elapsed       = min(now, stopTime) - startTime
 *   streamed      = ratePerSecond * elapsed
 *   withdrawable  = streamed - withdrawn (recipient)
 *   senderBalance = deposit - streamed (if active), 0 if completed
 */
contract StreamX is ReentrancyGuard {
    using SafeERC20 for IERC20;

    struct Stream {
        address sender;
        address recipient;
        address token;
        uint256 deposit;       // total locked tokens
        uint256 ratePerSecond; // tokens per second (scaled same as token decimals)
        uint256 startTime;
        uint256 stopTime;
        uint256 withdrawn;     // amount recipient already withdrew
        bool exists;
        bool cancelled;
    }

    uint256 public nextStreamId = 1;
    mapping(uint256 => Stream) public streams;

    // address => list of stream IDs they are sender or recipient of
    mapping(address => uint256[]) private _senderStreams;
    mapping(address => uint256[]) private _recipientStreams;

    event StreamCreated(
        uint256 indexed streamId,
        address indexed sender,
        address indexed recipient,
        address token,
        uint256 deposit,
        uint256 startTime,
        uint256 stopTime,
        uint256 ratePerSecond
    );
    event Withdrawal(uint256 indexed streamId, address indexed recipient, uint256 amount);
    event StreamCancelled(uint256 indexed streamId, uint256 senderRefund, uint256 recipientAmount);

    // ── Create ────────────────────────────────────────────────────────────────

    /**
     * @notice Create a stream. Locks `deposit` tokens linearly released over the duration.
     * @param recipient Who receives the tokens.
     * @param deposit Total tokens to stream.
     * @param token ERC20 token address.
     * @param startTime Unix timestamp when streaming begins (>= now).
     * @param stopTime Unix timestamp when stream ends (> startTime).
     */
    function createStream(
        address recipient,
        uint256 deposit,
        address token,
        uint256 startTime,
        uint256 stopTime
    ) external nonReentrant returns (uint256 streamId) {
        require(recipient != address(0) && recipient != address(this), "Invalid recipient");
        require(deposit > 0, "Zero deposit");
        require(startTime >= block.timestamp, "Start in past");
        require(stopTime > startTime, "Stop <= start");

        uint256 duration = stopTime - startTime;
        // ratePerSecond must divide evenly; remainder goes to sender if not
        require(deposit >= duration, "Deposit too small");
        uint256 rate = deposit / duration;
        // adjust deposit to be exactly divisible (avoids dust)
        uint256 adjustedDeposit = rate * duration;

        streamId = nextStreamId++;
        streams[streamId] = Stream({
            sender: msg.sender,
            recipient: recipient,
            token: token,
            deposit: adjustedDeposit,
            ratePerSecond: rate,
            startTime: startTime,
            stopTime: stopTime,
            withdrawn: 0,
            exists: true,
            cancelled: false
        });

        _senderStreams[msg.sender].push(streamId);
        _recipientStreams[recipient].push(streamId);

        IERC20(token).safeTransferFrom(msg.sender, address(this), adjustedDeposit);

        emit StreamCreated(streamId, msg.sender, recipient, token, adjustedDeposit, startTime, stopTime, rate);
    }

    // ── Withdraw ──────────────────────────────────────────────────────────────

    /**
     * @notice Recipient withdraws their earned tokens.
     */
    function withdrawFromStream(uint256 streamId, uint256 amount) external nonReentrant {
        Stream storage s = streams[streamId];
        require(s.exists && !s.cancelled, "Stream not active");
        require(msg.sender == s.recipient, "Not recipient");

        uint256 available = recipientBalance(streamId);
        require(amount > 0 && amount <= available, "Invalid amount");

        s.withdrawn += amount;
        IERC20(s.token).safeTransfer(s.recipient, amount);

        emit Withdrawal(streamId, s.recipient, amount);
    }

    // ── Cancel ────────────────────────────────────────────────────────────────

    /**
     * @notice Sender cancels the stream. Recipient gets earned portion; sender gets remainder.
     */
    function cancelStream(uint256 streamId) external nonReentrant {
        Stream storage s = streams[streamId];
        require(s.exists && !s.cancelled, "Stream not active");
        require(msg.sender == s.sender, "Not sender");

        uint256 recipientAmt = recipientBalance(streamId);
        uint256 senderAmt = senderBalance(streamId);

        s.cancelled = true;

        if (recipientAmt > 0) IERC20(s.token).safeTransfer(s.recipient, recipientAmt);
        if (senderAmt > 0)    IERC20(s.token).safeTransfer(s.sender, senderAmt);

        emit StreamCancelled(streamId, senderAmt, recipientAmt);
    }

    // ── View ──────────────────────────────────────────────────────────────────

    /** @notice How many tokens have streamed to the recipient so far (total, including already withdrawn). */
    function streamedAmount(uint256 streamId) public view returns (uint256) {
        Stream storage s = streams[streamId];
        if (!s.exists || s.startTime > block.timestamp) return 0;
        uint256 elapsed = (block.timestamp < s.stopTime ? block.timestamp : s.stopTime) - s.startTime;
        return s.ratePerSecond * elapsed;
    }

    /** @notice Recipient's withdrawable balance right now. */
    function recipientBalance(uint256 streamId) public view returns (uint256) {
        Stream storage s = streams[streamId];
        if (!s.exists || s.cancelled) return 0;
        uint256 streamed = streamedAmount(streamId);
        return streamed > s.withdrawn ? streamed - s.withdrawn : 0;
    }

    /** @notice Sender's refundable balance (unstreamed portion). */
    function senderBalance(uint256 streamId) public view returns (uint256) {
        Stream storage s = streams[streamId];
        if (!s.exists || s.cancelled) return 0;
        return s.deposit - streamedAmount(streamId);
    }

    /** @notice Full stream details plus live balances in one call. */
    function getStream(uint256 streamId) external view returns (
        address sender,
        address recipient,
        address token,
        uint256 deposit,
        uint256 ratePerSecond,
        uint256 startTime,
        uint256 stopTime,
        uint256 withdrawn,
        uint256 recipientBal,
        uint256 senderBal,
        bool exists,
        bool cancelled
    ) {
        Stream storage s = streams[streamId];
        return (
            s.sender, s.recipient, s.token,
            s.deposit, s.ratePerSecond, s.startTime, s.stopTime,
            s.withdrawn,
            recipientBalance(streamId),
            senderBalance(streamId),
            s.exists, s.cancelled
        );
    }

    /** @notice All stream IDs where `who` is the sender. */
    function getSenderStreams(address who) external view returns (uint256[] memory) {
        return _senderStreams[who];
    }

    /** @notice All stream IDs where `who` is the recipient. */
    function getRecipientStreams(address who) external view returns (uint256[] memory) {
        return _recipientStreams[who];
    }

    /** @notice Protocol-level totals. */
    function getStats() external view returns (uint256 totalStreams, uint256 activeStreams) {
        totalStreams = nextStreamId - 1;
        for (uint256 i = 1; i < nextStreamId; i++) {
            if (streams[i].exists && !streams[i].cancelled && block.timestamp < streams[i].stopTime) {
                activeStreams++;
            }
        }
    }
}
