export interface LSSettings {
    enabled: boolean;
    fontScale: number;
    highContrast: boolean;
    numberBoost: boolean;
    lineHeight: number;
    letterSpacing: number;
}

export const DEFAULTS: LSSettings= {
    enabled: true,
    fontScale: 1.2,
    highContrast: false,
    numberBoost: true,
    lineHeight: 1.6,
    letterSpacing: 0
}