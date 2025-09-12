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
exports.HouseRuleEngine = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const client_1 = require("@prisma/client");
const crypto = require("crypto");
let HouseRuleEngine = class HouseRuleEngine {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async assignHouse(walletId, address) {
        const metrics = await this.getWizardMetrics(walletId, address);
        const rules = await this.prisma.houseRule.findMany({
            where: { enabled: true },
            orderBy: { priority: 'asc' },
        });
        for (const rule of rules) {
            const match = await this.evaluateRule(rule, metrics);
            if (match) {
                return rule.house;
            }
        }
        return this.hashBasedFallback(address);
    }
    async getWizardMetrics(walletId, address) {
        const [wallet, auraSnapshot, runeBalances, ordinalHoldings, recentEvents] = await Promise.all([
            this.prisma.wallet.findUnique({
                where: { id: walletId },
                include: { mage: true },
            }),
            this.prisma.auraSnapshot.findUnique({
                where: {
                    walletId_window: { walletId, window: 'all' },
                },
            }),
            this.prisma.runeBalance.findMany({
                where: { walletId },
            }),
            this.prisma.ordinalHolding.findMany({
                where: { walletId },
            }),
            this.prisma.auraEvent.findMany({
                where: {
                    walletId,
                    happenedAt: {
                        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                    },
                },
            }),
        ]);
        return {
            walletId,
            address,
            rhs: auraSnapshot?.rhs ? parseFloat(auraSnapshot.rhs.toString()) : 0,
            ras: auraSnapshot?.ras ? parseFloat(auraSnapshot.ras.toString()) : 0,
            ohs: auraSnapshot?.ohs ? parseFloat(auraSnapshot.ohs.toString()) : 0,
            oas: auraSnapshot?.oas ? parseFloat(auraSnapshot.oas.toString()) : 0,
            age: auraSnapshot?.age ? parseFloat(auraSnapshot.age.toString()) : 0,
            ver: auraSnapshot?.ver ? parseFloat(auraSnapshot.ver.toString()) : 0,
            runeCount: runeBalances.length,
            ordinalCount: ordinalHoldings.length,
            totalActivity: recentEvents.length,
        };
    }
    async evaluateRule(rule, metrics) {
        try {
            const condition = rule.ruleJson;
            if (condition.hold_rune) {
                return await this.evaluateRuneHolding(condition.hold_rune, metrics.walletId);
            }
            if (condition.hold_collection) {
                return await this.evaluateCollectionHolding(condition.hold_collection, metrics.walletId);
            }
            if (condition.metric) {
                return this.evaluateMetricCondition(condition.metric, metrics);
            }
            if (condition.composite) {
                return this.evaluateCompositeCondition(condition.composite, metrics);
            }
            if (condition.fallback) {
                return false;
            }
            return false;
        }
        catch (error) {
            console.error(`Error evaluating rule ${rule.id}:`, error);
            return false;
        }
    }
    async evaluateRuneHolding(condition, walletId) {
        const balance = await this.prisma.runeBalance.findUnique({
            where: {
                walletId_runeId: {
                    walletId,
                    runeId: condition.id,
                },
            },
        });
        if (!balance)
            return false;
        const balanceNum = parseFloat(balance.balance.toString());
        const minRequired = condition.min || 1;
        return balanceNum >= minRequired;
    }
    async evaluateCollectionHolding(condition, walletId) {
        const count = await this.prisma.ordinalHolding.count({
            where: {
                walletId,
                collectionId: condition.id,
            },
        });
        const minRequired = condition.min || 1;
        return count >= minRequired;
    }
    evaluateMetricCondition(condition, metrics) {
        const metricValue = this.getMetricValue(condition.name, metrics);
        if (condition.percentile) {
            const threshold = this.getPercentileThreshold(condition.name, condition.gte || condition.lte);
            if (condition.gte) {
                return metricValue >= threshold;
            }
            if (condition.lte) {
                return metricValue <= threshold;
            }
        }
        if (condition.gte && metricValue < condition.gte)
            return false;
        if (condition.lte && metricValue > condition.lte)
            return false;
        if (condition.gt && metricValue <= condition.gt)
            return false;
        if (condition.lt && metricValue >= condition.lt)
            return false;
        if (condition.eq && metricValue !== condition.eq)
            return false;
        return true;
    }
    evaluateCompositeCondition(condition, metrics) {
        for (const [metricName, metricCondition] of Object.entries(condition)) {
            const metricValue = this.getMetricValue(metricName, metrics);
            const conditionStr = metricCondition;
            const match = conditionStr.match(/^([><=!]+)(\d+)([p%]?)$/);
            if (!match)
                continue;
            const [, operator, valueStr, unit] = match;
            const value = parseInt(valueStr);
            const isPercentile = unit === 'p' || unit === '%';
            const threshold = isPercentile
                ? this.getPercentileThreshold(metricName, value)
                : value;
            let satisfied = false;
            switch (operator) {
                case '>=':
                    satisfied = metricValue >= threshold;
                    break;
                case '>':
                    satisfied = metricValue > threshold;
                    break;
                case '<=':
                    satisfied = metricValue <= threshold;
                    break;
                case '<':
                    satisfied = metricValue < threshold;
                    break;
                case '=':
                case '==':
                    satisfied = Math.abs(metricValue - threshold) < 0.001;
                    break;
            }
            if (!satisfied)
                return false;
        }
        return true;
    }
    getMetricValue(metricName, metrics) {
        switch (metricName.toUpperCase()) {
            case 'RHS': return metrics.rhs;
            case 'RAS': return metrics.ras;
            case 'OHS': return metrics.ohs;
            case 'OAS': return metrics.oas;
            case 'AGE': return metrics.age;
            case 'VER': return metrics.ver;
            case 'RUNE_COUNT': return metrics.runeCount;
            case 'ORDINAL_COUNT': return metrics.ordinalCount;
            case 'TOTAL_ACTIVITY': return metrics.totalActivity;
            default: return 0;
        }
    }
    getPercentileThreshold(metricName, percentile) {
        const thresholds = {
            RHS: { 50: 100, 75: 500, 90: 1000, 95: 2000 },
            RAS: { 50: 50, 75: 200, 90: 500, 95: 1000 },
            OHS: { 50: 25, 75: 100, 90: 300, 95: 500 },
            OAS: { 50: 10, 75: 50, 90: 100, 95: 200 },
            AGE: { 50: 30, 75: 60, 90: 80, 95: 90 },
            VER: { 50: 50, 75: 60, 90: 70, 95: 80 },
        };
        const metricThresholds = thresholds[metricName.toUpperCase()] || {};
        const availablePercentiles = Object.keys(metricThresholds).map(Number).sort();
        const closest = availablePercentiles.reduce((prev, curr) => Math.abs(curr - percentile) < Math.abs(prev - percentile) ? curr : prev);
        return metricThresholds[closest] || 0;
    }
    hashBasedFallback(address) {
        const hash = crypto.createHash('sha256').update(address).digest('hex');
        const hashInt = parseInt(hash.slice(0, 8), 16);
        const houseIndex = hashInt % 4;
        const houses = ['gryvenmoor', 'humberpuff', 'slythermere', 'ravencourt'];
        return houses[houseIndex];
    }
    async getDefaultRules() {
        return [
            {
                priority: 1,
                ruleJson: { hold_rune: { id: 'GRYN', min: 1 } },
                house: client_1.HouseType.gryvenmoor,
                enabled: true,
            },
            {
                priority: 2,
                ruleJson: { hold_collection: { id: 'wzrds', min: 1 } },
                house: client_1.HouseType.ravencourt,
                enabled: true,
            },
            {
                priority: 3,
                ruleJson: { metric: { name: 'RHS', gte: 95, percentile: true } },
                house: client_1.HouseType.slythermere,
                enabled: true,
            },
            {
                priority: 4,
                ruleJson: {
                    composite: {
                        OHS: '>=80p',
                        AGE: '>=50p',
                        RAS: '<50p',
                    },
                },
                house: client_1.HouseType.ravencourt,
                enabled: true,
            },
            {
                priority: 5,
                ruleJson: {
                    composite: {
                        RAS: '>=75p',
                        OAS: '>=75p',
                        TOTAL_ACTIVITY: '>=50p',
                    },
                },
                house: client_1.HouseType.humberpuff,
                enabled: true,
            },
            {
                priority: 6,
                ruleJson: {
                    composite: {
                        RHS: '>=80p',
                        TOTAL_ACTIVITY: '<25p',
                    },
                },
                house: client_1.HouseType.slythermere,
                enabled: true,
            },
        ];
    }
    validateRule(ruleJson) {
        const errors = [];
        if (!ruleJson || typeof ruleJson !== 'object') {
            errors.push('Rule JSON must be an object');
            return { valid: false, errors };
        }
        const validKeys = ['hold_rune', 'hold_collection', 'metric', 'composite', 'fallback'];
        const ruleKeys = Object.keys(ruleJson);
        if (ruleKeys.length === 0) {
            errors.push('Rule must have at least one condition');
        }
        if (ruleKeys.some(key => !validKeys.includes(key))) {
            errors.push(`Invalid rule keys. Valid keys: ${validKeys.join(', ')}`);
        }
        if (ruleJson.hold_rune) {
            if (!ruleJson.hold_rune.id) {
                errors.push('hold_rune rule must have id');
            }
        }
        if (ruleJson.hold_collection) {
            if (!ruleJson.hold_collection.id) {
                errors.push('hold_collection rule must have id');
            }
        }
        if (ruleJson.metric) {
            if (!ruleJson.metric.name) {
                errors.push('metric rule must have name');
            }
        }
        return { valid: errors.length === 0, errors };
    }
};
exports.HouseRuleEngine = HouseRuleEngine;
exports.HouseRuleEngine = HouseRuleEngine = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HouseRuleEngine);
//# sourceMappingURL=house-rule-engine.service.js.map