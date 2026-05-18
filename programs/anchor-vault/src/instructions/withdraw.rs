use anchor_lang::prelude::*;
use anchor_lang::system_program::{transfer, Transfer};

use crate::error::VaultError;
use crate::state::VaultState;

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(
        mut,
        seeds = [b"vault_state", authority.key().as_ref()],
        bump = vault_state.state_bump,
        has_one = authority
    )]
    pub vault_state: Account<'info, VaultState>,

    #[account(
        mut,
        seeds = [b"vault", authority.key().as_ref()],
        bump = vault_state.vault_bump
    )]
    pub vault: SystemAccount<'info>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
    require!(amount > 0, VaultError::InvalidAmount);

    let vault_balance = ctx.accounts.vault.to_account_info().lamports();

    require!(
        vault_balance >= amount,
        VaultError::InsufficientFunds
    );

    let authority_key = ctx.accounts.authority.key();

    let seeds = &[
        b"vault",
        authority_key.as_ref(),
        &[ctx.accounts.vault_state.vault_bump],
    ];

    let signer_seeds = &[&seeds[..]];

    let cpi_accounts = Transfer {
        from: ctx.accounts.vault.to_account_info(),
        to: ctx.accounts.authority.to_account_info(),
    };

    let cpi_program = ctx.accounts.system_program.to_account_info();

    let cpi_ctx = CpiContext::new_with_signer(
        cpi_program,
        cpi_accounts,
        signer_seeds,
    );

    transfer(cpi_ctx, amount)?;

    Ok(())
}