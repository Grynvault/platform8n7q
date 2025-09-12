import { AuraCardService } from './aura-card.service';
export declare class AuraCardController {
    private auraCardService;
    constructor(auraCardService: AuraCardService);
    generateAuraCard(user: any, theme?: string): Promise<{
        url: string;
        theme: string;
    }>;
}
