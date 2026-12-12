import { packageMSIX } from "electron-windows-msix";

await packageMSIX({
    appDir: "dist/win-unpacked",
    outputDir: "dist/msix",

    windowsKitPath:
        "C:\\Program Files (x86)\\Windows Kits\\10\\bin\\10.0.28000.0\\x64",

    manifestVariables: {
        packageIdentity: "devtj.DesignaTJ",
        publisher: "CN=01FB47FB-FFB9-4005-8E28-8E5047E871F7",
        publisherDisplayName: "devtj_",

        packageVersion: "1.0.0.0",
        packageDisplayName: "Designa",
        packageDescription: "Aplicativo para criação de designações.",

        appExecutable: "Designa.exe",
        appDisplayName: "Designa",
        targetArch: "x64",

        packageMinOSVersion: "10.0.19041.0",
        packageMaxOSVersionTested: "10.0.28000.0"
    },

    sign: false,
    logLevel: "debug"
});