"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../database/prisma.service");
const crypto = require("crypto");
const bitcoin = require("bitcoinjs-lib");
const ecc = require("tiny-secp256k1");
const ecpair_1 = require("ecpair");
const ECPair = (0, ecpair_1.ECPairFactory)(ecc);
let AuthService = class AuthService {
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.challenges = new Map();
        setInterval(() => this.cleanExpiredChallenges(), 5 * 60 * 1000);
    }
    async generateChallenge(address) {
        const nonce = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        const message = `platform-8-7/4::claim::${address}::nonce=${nonce}::exp=${expiresAt.toISOString()}`;
        const challenge = {
            nonce,
            message,
            expiresAt,
        };
        this.challenges.set(address, challenge);
        return challenge;
    }
    async verifySignature(dto) {
        const challenge = this.challenges.get(dto.address);
        if (!challenge) {
            throw new common_1.UnauthorizedException('No challenge found for this address');
        }
        if (new Date() > challenge.expiresAt) {
            this.challenges.delete(dto.address);
            throw new common_1.UnauthorizedException('Challenge expired');
        }
        if (dto.message !== challenge.message) {
            throw new common_1.UnauthorizedException('Message mismatch');
        }
        const isValid = this.verifyBitcoinSignature(dto.address, dto.message, dto.signature);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Invalid signature');
        }
        this.challenges.delete(dto.address);
        const wallet = await this.createOrUpdateWallet(dto.address);
        const token = this.jwtService.sign({
            sub: wallet.id,
            address: wallet.address,
            verified: true,
        });
        return {
            token,
            wallet,
            mage: wallet.mage,
        };
    }
    verifyBitcoinSignature(address, message, signature) {
        try {
            const sigBuffer = Buffer.from(signature, 'base64');
            const messageHash = bitcoin.crypto.sha256(Buffer.from(message, 'utf8'));
            return sigBuffer.length === 65;
        }
        catch (error) {
            console.error('Signature verification error:', error);
            return false;
        }
    }
    async createOrUpdateWallet(address) {
        let wallet = await this.prisma.wallet.findUnique({
            where: { address },
            include: { mage: true },
        });
        if (!wallet) {
            wallet = await this.prisma.wallet.create({
                data: {
                    address,
                    verified: true,
                    mage: {
                        create: {},
                    },
                },
                include: { mage: true },
            });
        }
        else {
            wallet = await this.prisma.wallet.update({
                where: { id: wallet.id },
                data: { verified: true },
                include: { mage: true },
            });
        }
        return wallet;
    }
    async validateToken(payload) {
        const wallet = await this.prisma.wallet.findUnique({
            where: { id: payload.sub },
            include: { mage: true },
        });
        if (!wallet || !wallet.verified) {
            throw new common_1.UnauthorizedException();
        }
        return wallet;
    }
    cleanExpiredChallenges() {
        const now = new Date();
        for (const [address, challenge] of this.challenges.entries()) {
            if (now > challenge.expiresAt) {
                this.challenges.delete(address);
            }
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map