import { Strategy } from 'passport-local';
declare const WalletStrategy_base: new (...args: any[]) => Strategy;
export declare class WalletStrategy extends WalletStrategy_base {
    constructor();
    validate(address: string, signature: string): Promise<any>;
}
export {};
