Title: 

URL Source: https://docs.xverse.app/sats-connect/introduction.md

Markdown Content:
# Introduction

[Sats Connect](https://github.com/secretkeylabs/sats-connect) is a simple javascript library that connects apps to Bitcoin, Stacks & Bitcoin Layer 2 wallets like [Xverse](https://www.xverse.app/). 

Developers building apps on the Bitcoin ecosystem can use Sats connect to interact with users' wallets:

* Retrieve Bitcoin & Stacks wallet addresses
* Request the signature of messages & transactions

This documentation will take you through all the Bitcoin & Stacks methods required for your application to:

1. Retrieve users' wallet address(es)
2. Request the signature of arbitrary messages for authentication purposes
3. Request the signature of partially signed Bitcoin transactions (PSBT)
4. Request BTC or Stacks transfers to one or multiple recipients
5. Request Stacks contract interactions and deployments
6. Inscribe sats with arbitrary content for ordinals & BRC-20 use cases

To get started, import `sats-connect` into your project.

```sh
npm install sats-connect@3.0.x
```

If you are a developer looking for help with an integration, please join our [developer forum](https://discord.gg/tN84HhSDrz).
