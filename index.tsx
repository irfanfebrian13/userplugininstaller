/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 nin0
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./misc/style.css";

import { definePluginSettings } from "@api/Settings";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType, PluginNative } from "@utils/types";

import SettingsTab from "./components/SettingsTab";
import UserpluginInstallButton from "./components/UserpluginInstallButton";

// @ts-ignore
export const Native = VencordNative.pluginHelpers.UserpluginInstaller as PluginNative<typeof import("./native")>;

export const settings = definePluginSettings({
    allowlistedChannels: {
        type: OptionType.STRING,
        description: "Comma separated list of channels where the Install Plugin button should be displayed"
    }
});

export default definePlugin({
    name: "UserpluginInstaller",
    description: "Install userplugins with a simple button click",
    section: () => ({
        section: "VCUserplugins",
        label: "UserPlugins",
        element: SettingsTab,
        className: "vc-userplugins",
    }),
    start() {
        // @ts-ignore
        Vencord.Plugins.plugins.Settings.customSections.unshift(this.section);
    },
    stop() {
        // @ts-ignore
        Vencord.Plugins.plugins.Settings.customSections.splice(Vencord.Plugins.plugins.Settings.customSections.indexOf(this.section), 1);
    },
    settings,
    authors: [Devs.nin0dev],
    renderMessageAccessory: props => {
        return <UserpluginInstallButton props={props} />;
    }
});
