use anchor_lang::prelude::*;

#[error_code]
pub enum VaultError {
    #[msg("Insufficient funds in vault")]
    InsufficientFunds,

    #[msg("Invalid amount")]
    InvalidAmount,

    #[msg("Unauthorized access")]
    Unauthorized,
}