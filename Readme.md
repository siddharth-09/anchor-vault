# Anchor Vault

A simple SOL vault program built on Solana using the Anchor framework. Users can initialize a personal vault, deposit SOL, withdraw SOL, and close the vault.

---

## Program Instructions

| Instruction | Description |
|---|---|
| `initialize` | Creates a vault and vault state PDA for the authority |
| `deposit` | Transfers SOL from authority into the vault |
| `withdraw` | Transfers SOL from the vault back to the authority |

---

## Project Structure

```
anchor-vault/
├── programs/
│   └── anchor-vault/
│       └── src/
│           ├── instructions/
│           │   ├── deposit.rs
│           │   ├── initialize.rs
│           │   ├── withdraw.rs
│           │   └── mod.rs
│           ├── error.rs
│           ├── state.rs
│           └── lib.rs
├── tests/
│   └── anchor-vault.ts         # LiteSVM tests
├── Cargo.toml
├── Anchor.toml
└── package.json
```

---

## Getting Started

### Prerequisites

- [Rust](https://rustup.rs/)
- [Solana CLI](https://docs.solana.com/cli/install-solana-cli-tools)
- [Anchor CLI](https://www.anchor-lang.com/docs/installation)
- Node.js >= 18

### Install Dependencies

```bash
npm install
```

### Build the Program

```bash
anchor build
```

### Run Tests

```bash
npx ts-mocha -p tsconfig.json tests/**/*.ts
```

---

## Tests

Tests are written in TypeScript using **LiteSVM** — a fast in-process Solana VM that runs without needing a local validator.

| # | Test | Type |
|---|---|---|
| 1 | Initializes vault | ✅ Happy |
| 2 | Deposits SOL into vault | ✅ Happy |
| 3 | Withdraws SOL from vault | ✅ Happy |
| 4 | Cannot initialize same vault twice | ❌ Sad |
| 5 | Cannot withdraw more than vault balance | ❌ Sad |
| 6 | Unauthorized user cannot access another vault | ❌ Sad |

---

## Test Results

<!-- Add screenshot of passing tests here -->

![Tests Passing](./Screenshot/image.png)

---

## Tech Stack

- [Anchor Framework](https://www.anchor-lang.com/)
- [LiteSVM](https://github.com/LiteSVM/litesvm)
- [anchor-litesvm](https://github.com/LiteSVM/anchor-litesvm)