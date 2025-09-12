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
exports.AuraCardController = void 0;
const common_1 = require("@nestjs/common");
const aura_card_service_1 = require("./aura-card.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
let AuraCardController = class AuraCardController {
    constructor(auraCardService) {
        this.auraCardService = auraCardService;
    }
    async generateAuraCard(user, theme = 'dark') {
        return this.auraCardService.generateAuraCard(user.walletId, theme);
    }
};
exports.AuraCardController = AuraCardController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('theme')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AuraCardController.prototype, "generateAuraCard", null);
exports.AuraCardController = AuraCardController = __decorate([
    (0, common_1.Controller)('aura-card'),
    __metadata("design:paramtypes", [aura_card_service_1.AuraCardService])
], AuraCardController);
//# sourceMappingURL=aura-card.controller.js.map