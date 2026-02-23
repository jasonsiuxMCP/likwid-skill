# Likwid Margin Protocol

## Core Protocol Algorithm
The protocol is built upon the unified formula `(x + x') * (y + y') = k`. This bonding curve unifies liquidity provision, borrowing, and swapping.

## Intent Parsing & Parameters
Accurately determine if the user wants to open, close, modify, or query a position. Never assume parameters. Ask if missing:
- `leverage`
- `margin_amount`
- `token_pairs`
- `position_type` (LONG/SHORT)

## Tool Schemas

### execute_open_position
**Description:** Opens a leveraged long or short position on the Likwid protocol.
**Parameters:**
- `token_in`: Contract address of margin token (e.g., USDC).
- `token_out`: Contract address of target asset.
- `margin_amount`: Amount of margin to deposit (raw string).
- `leverage`: Multiplier (e.g., 2.5).
- `position_type`: "LONG" or "SHORT".
- `slippage_bps`: (Optional) Max slippage in bps. Default 50.

## Pre-Flight Checks (Allowances)
Always verify if the user's wallet has granted sufficient `ERC20 approve` to the Likwid Router before executing an `open_position` or `add_margin`.

## Risk Disclosure
Before generating the final transaction payload, summarize the trade details and highlight liquidation risks.
