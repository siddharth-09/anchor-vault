use anchor_lang::prelude::*;

#[account]
pub struct VaultState {
    pub authority: Pubkey,
    pub state_bump: u8,
    pub vault_bump: u8,
}

impl VaultState {
    pub const INIT_SPACE: usize =
        8 +
        32 +
        1 +
        1;
}