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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GuildsController = void 0;
const common_1 = require("@nestjs/common");
const houses_service_1 = require("../houses/houses.service");
const client_1 = require("@prisma/client");
let GuildsController = class GuildsController {
    constructor(housesService) {
        this.housesService = housesService;
    }
    async getGuildSummary(window = 'all') {
        return this.housesService.getHouseSummary(window);
    }
    async getAssignment(address) {
        return this.housesService.getAssignmentByAddress(address);
    }
    async createContract(address, body) {
        const { guildId, duration = 30 } = body;
        return this.housesService.createContract(address, guildId, duration);
    }
    async getGuildLeaderboard(guild, window = 'all', limitStr = '100', offsetStr = '0') {
        const limit = Math.min(parseInt(limitStr) || 100, 1000);
        const offset = Math.max(parseInt(offsetStr) || 0, 0);
        return this.housesService.getHouseLeaderboard(guild, window, limit, offset);
    }
};
exports.GuildsController = GuildsController;
__decorate([
    (0, common_1.Get)('summary'),
    __param(0, (0, common_1.Query)('window')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GuildsController.prototype, "getGuildSummary", null);
__decorate([
    (0, common_1.Get)('assignment/:address'),
    __param(0, (0, common_1.Param)('address')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GuildsController.prototype, "getAssignment", null);
__decorate([
    (0, common_1.Post)('contract/:address'),
    __param(0, (0, common_1.Param)('address')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], GuildsController.prototype, "createContract", null);
__decorate([
    (0, common_1.Get)(':guild/leaderboard'),
    __param(0, (0, common_1.Param)('guild')),
    __param(1, (0, common_1.Query)('window')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('offset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], GuildsController.prototype, "getGuildLeaderboard", null);
exports.GuildsController = GuildsController = __decorate([
    (0, common_1.Controller)('guilds'),
    __metadata("design:paramtypes", [houses_service_1.HousesService])
], GuildsController);
//# sourceMappingURL=guilds.controller.js.map