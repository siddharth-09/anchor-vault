import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { expect } from "chai";
import assert from "assert";
import { AnchorVault } from "../target/types/anchor_vault";

describe("anchor-vault", () => {
  let program: Program<AnchorVault>;
  let authority: any;
  let provider: anchor.AnchorProvider;
  let vaultStatePda: PublicKey;
  let vaultPda: PublicKey;
  let litesvmClient: any;

  before(async () => {
    const al = await import("anchor-litesvm");
    let providerInstance: any;

    if (al.LiteSVMProvider && typeof al.fromWorkspace === "function") {
      const client = al.fromWorkspace(process.cwd());
      providerInstance = new al.LiteSVMProvider(client);
    } else if (typeof al.create === "function") {
      providerInstance = await al.create();
    } else if (typeof al.default === "function") {
      providerInstance = await al.default();
    } else {
      providerInstance = al;
    }

    if (providerInstance && providerInstance.provider) providerInstance = providerInstance.provider;

    if (providerInstance && providerInstance.client) {
      litesvmClient = providerInstance.client;
    }

    anchor.setProvider(providerInstance as anchor.AnchorProvider);

    provider = anchor.getProvider() as anchor.AnchorProvider;
    program = anchor.workspace.anchorVault as Program<AnchorVault>;
    authority = provider.wallet;

    [vaultStatePda] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault_state"), authority.publicKey.toBuffer()],
      program.programId
    );

    [vaultPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), authority.publicKey.toBuffer()],
      program.programId
    );
  });

  it("1): Initializes vault", async () => {
    await program.methods
      .initialize()
      .accounts({
        vaultState: vaultStatePda,
        vault: vaultPda,
        authority: authority.publicKey,
      })
      .rpc();

    const vaultAccount =
      await program.account.vaultState.fetch(vaultStatePda);

    expect(
      vaultAccount.authority.toBase58()
    ).to.equal(authority.publicKey.toBase58());
  });

  it("2): Deposits SOL into vault", async () => {
    const beforeBalance = Number(await litesvmClient.getBalance(vaultPda));

    await program.methods
      .deposit(new anchor.BN(0.5 * LAMPORTS_PER_SOL))
      .accounts({
        vaultState: vaultStatePda,
        vault: vaultPda,
        authority: authority.publicKey,
      })
      .rpc();

    const afterBalance = Number(await litesvmClient.getBalance(vaultPda));

    expect(afterBalance).to.be.greaterThan(beforeBalance);
  });

  it("3): Withdraws SOL from vault", async () => {
    const beforeBalance = Number(await litesvmClient.getBalance(authority.publicKey));

    await program.methods
      .withdraw(new anchor.BN(0.2 * LAMPORTS_PER_SOL))
      .accounts({
        vaultState: vaultStatePda,
        vault: vaultPda,
        authority: authority.publicKey,
      })
      .rpc();

    const afterBalance = Number(await litesvmClient.getBalance(authority.publicKey));

    expect(afterBalance).to.be.greaterThan(beforeBalance - 0.25 * LAMPORTS_PER_SOL);
  });

  it("4): Cannot initialize same vault twice", async () => {
    let ok = false;
    await program.methods.initialize().accounts({
      vaultState: vaultStatePda,
      vault: vaultPda,
      authority: authority.publicKey,
    }).rpc().then(() => { ok = true }).catch(() => { ok = false });
    assert.equal(ok, false);
  });

  it("5): Cannot withdraw more than vault balance", async () => {
    let ok = false;
    await program.methods.withdraw(new anchor.BN(100 * LAMPORTS_PER_SOL)).accounts({
      vaultState: vaultStatePda,
      vault: vaultPda,
      authority: authority.publicKey,
    }).rpc().then(() => { ok = true }).catch(() => { ok = false });
    assert.equal(ok, false);
  });

it("6): Unauthorized user cannot access another vault", async () => {
    const fakeUser = Keypair.generate();

    await litesvmClient.airdrop(fakeUser.publicKey, BigInt(LAMPORTS_PER_SOL));

    let ok = false;
    await program.methods.withdraw(new anchor.BN(0.1 * LAMPORTS_PER_SOL)).accounts({
      vaultState: vaultStatePda,
      vault: vaultPda,
      authority: fakeUser.publicKey,
    }).signers([fakeUser]).rpc().then(() => { ok = true }).catch(() => { ok = false });
    assert.equal(ok, false);
  });

});
