import { loadFixture, time } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("StudyCoin", function () {
  
  async function deployFixture(){
    const [owner, otherAccount] = await ethers.getSigners();

    const StudyCoin = await ethers.getContractFactory("StudyCoin");
    const studyCoin = await StudyCoin.deploy();

    return { studyCoin, owner, otherAccount };
  }

  it("Should have correct name", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      const name = await studyCoin.name();
      expect(name).to.equal("StudyCoin");
    });

    it("Should have correct symbol", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      const symbol = await studyCoin.symbol();
      expect(symbol).to.equal("SDC");
    });

    it("Should have correct decimals", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      const decimals = await studyCoin.decimals();
      expect(decimals).to.equal(18);
    });

    it("Should have correct total Supply", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      const totalSuplay = await studyCoin.totalSupply();
      expect(totalSuplay).to.equal(10000000n * 10n ** 18n);
    });

    it("Should get balance", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      const balance = await studyCoin.balanceOf(owner.address);
      expect(balance).to.equal(10000000n * 10n ** 18n);
    });
    
    it("Should transfer", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      const balanceOwnerBefore = await studyCoin.balanceOf(owner.address);
      const balanceOtherBefore = await studyCoin.balanceOf(otherAccount.address);

      await studyCoin.transfer(otherAccount.address, 1n);

      const balanceOwnerAfter = await studyCoin.balanceOf(owner.address);
      const balanceOtherAfter = await studyCoin.balanceOf(otherAccount.address);
      
      expect(balanceOwnerBefore).to.equal(10000000n * 10n ** 18n);
      expect(balanceOtherBefore).to.equal(0);
      expect(balanceOwnerAfter).to.equal((10000000n * 10n ** 18n) - 1n);
      expect(balanceOtherAfter).to.equal(1n);
    });

    it("Should NOT transfer", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      
      const instance = studyCoin.connect(otherAccount);
      await expect(instance.transfer(owner.address, 1n)).to.be.revertedWithCustomError(studyCoin, "ERC20InsufficientBalance");
    });

    it("Should approve", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);

      await studyCoin.approve(otherAccount.address, 1n);

      const value = await studyCoin.allowance(owner.address, otherAccount.address);
      expect(value).to.equal(1n);
    });

    it("Should transfer from", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      const balanceOwnerBefore = await studyCoin.balanceOf(owner.address);
      const balanceOtherBefore = await studyCoin.balanceOf(otherAccount.address);

      await studyCoin.approve(otherAccount.address, 10n);

      const instance = studyCoin.connect(otherAccount);
      await instance.transferFrom(owner.address, otherAccount.address, 5n);

      const balanceOwnerAfter = await studyCoin.balanceOf(owner.address);
      const balanceOtherAfter = await studyCoin.balanceOf(otherAccount.address);
      const allowance = await studyCoin.allowance(owner.address, otherAccount.address);
      
      expect(balanceOwnerBefore).to.equal(10000000n * 10n ** 18n);
      expect(balanceOtherBefore).to.equal(0);
      expect(balanceOwnerAfter).to.equal((10000000n * 10n ** 18n) - 5n);
      expect(balanceOtherAfter).to.equal(5n);
      expect(allowance).to.equal(5n);
    });

    it("Should NOT transfer from (Insufficient balance)", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      
      const instance = studyCoin.connect(otherAccount);
      await instance.approve(owner.address, 1n);


      await expect(studyCoin.transferFrom(otherAccount.address, owner.address, 1n))
        .to.be.revertedWithCustomError(studyCoin, "ERC20InsufficientBalance");
    });

    it("Should NOT transfer from (allowance)", async function () {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      
      const instance = studyCoin.connect(otherAccount);
      await expect(instance.transferFrom(owner.address, otherAccount.address, 1n))
        .to.be.revertedWithCustomError(studyCoin, "ERC20InsufficientAllowance");
    });

    it("Should mint once", async () => {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);

      const mintAmount = 1000n;
      await studyCoin.setMintAmount(mintAmount);

      const balanceBefore = await studyCoin.balanceOf(otherAccount.address);

      await studyCoin.mint(otherAccount.address);

      const balanceAfter = await studyCoin.balanceOf(otherAccount.address);

      expect(balanceAfter).to.equal(balanceBefore + mintAmount);
    })

    it("Should mint twice (different accounts)", async () => {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);

      const mintAmount = 1000n;
      await studyCoin.setMintAmount(mintAmount);

      const balanceBefore = await studyCoin.balanceOf(owner.address);
      await studyCoin.mint(owner.address);

      await studyCoin.mint(otherAccount.address);

      const balanceAfter = await studyCoin.balanceOf(owner.address);

      expect(balanceAfter).to.equal(balanceBefore + mintAmount);
    })

    it("Should mint twice (different moments)", async () => {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);

      const mintAmount = 1000n;
      await studyCoin.setMintAmount(mintAmount);

      const balanceBefore = await studyCoin.balanceOf(otherAccount.address);
      await studyCoin.mint(otherAccount.address);

      const mintDelay = 60 * 60 * 24 * 2; // 2 days in seconds
      await time.increase(mintDelay);

      await studyCoin.mint(otherAccount.address);

      const balanceAfter = await studyCoin.balanceOf(otherAccount.address);

      expect(balanceAfter).to.equal(balanceBefore + (mintAmount * 2n));
    })

    it("Should NOT set mint amount", async () => {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      const mintAmount = 1000n;
      const instance = studyCoin.connect(otherAccount);
      
      await expect(instance.setMintAmount(mintAmount)).to.be.revertedWith("You do not permisssion.");
    })
    
    it("Should NOT set mint delay", async () => {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);
      const mintDelay = 1000n;
      const instance = studyCoin.connect(otherAccount);

      await expect(instance.setMintAmount(mintDelay)).to.be.revertedWith("You do not permisssion.");
    })

    it("Should NOT mint", async () => {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);

      await expect(studyCoin.mint(otherAccount.address)).to.be.revertedWith("Minting is not enabled.");
    })

    it("Should NOT mint twice", async () => {
      const { studyCoin, owner, otherAccount } = await loadFixture(deployFixture);

      await studyCoin.setMintAmount(1000n);
      
      await studyCoin.mint(otherAccount.address);

      await expect(studyCoin.mint(otherAccount.address)).to.be.revertedWith("You cannot twice in a row.");
    })
});
