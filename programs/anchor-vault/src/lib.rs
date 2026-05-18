use anchor_lang::prelude::*;


pub mod state;
pub mod instructions;
pub mod error;
use instructions::*;

declare_id!("ANVg91tNTKTZMNJVEkc2mgoPGgBfgvfz37BZ2oEkANqN");

#[program]
pub mod anchor_vault {
    use super::*;
     pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        initialize::handler(ctx)
    }

    pub fn deposit(ctx: Context<Deposit>, amount: u64) -> Result<()> {
        deposit::handler(ctx, amount)
    }

    pub fn withdraw(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
        withdraw::handler(ctx, amount)
    }
}