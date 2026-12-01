import Constants from "expo-constants";

export const appCleanName = (Constants.expoConfig?.name ?? "terminaldeck");
export const appName = appCleanName.toUpperCase();
export const APP_TAG = `~/${appCleanName}/`;

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;