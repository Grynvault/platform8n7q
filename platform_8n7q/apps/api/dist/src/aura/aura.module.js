"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuraModule = void 0;
const common_1 = require("@nestjs/common");
const aura_service_1 = require("./aura.service");
const aura_controller_1 = require("./aura.controller");
const aura_scoring_service_1 = require("./aura-scoring.service");
const aura_compute_service_1 = require("./aura-compute.service");
const database_module_1 = require("../database/database.module");
let AuraModule = class AuraModule {
};
exports.AuraModule = AuraModule;
exports.AuraModule = AuraModule = __decorate([
    (0, common_1.Module)({
        imports: [database_module_1.DatabaseModule],
        providers: [aura_service_1.AuraService, aura_scoring_service_1.AuraScoringService, aura_compute_service_1.AuraComputeService],
        controllers: [aura_controller_1.AuraController],
        exports: [aura_service_1.AuraService, aura_scoring_service_1.AuraScoringService, aura_compute_service_1.AuraComputeService],
    })
], AuraModule);
//# sourceMappingURL=aura.module.js.map