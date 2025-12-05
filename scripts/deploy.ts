import { ethers } from "hardhat";

async function main(){
    const studycoin = await ethers.deployContract("StudyCoin");

    await studycoin.waitForDeployment();

    console.log(`Contract deployed at ${studycoin.target}`);
}

// We recommend this pattern to be able to use async/await everywhere and properly handle errors.
main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});