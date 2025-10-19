/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 nin0
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./misc/style.css";

import { definePluginSettings } from "@api/Settings";
import { wrapTab } from "@components/settings";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType, PluginNative } from "@utils/types";

import { UserPluginsTab } from "./components/SettingsTab";
import UserpluginInstallButton from "./components/UserpluginInstallButton";

export let plugins: any[] = [];
// @ts-ignore
export const Native = VencordNative.pluginHelpers.UserpluginInstaller as PluginNative<typeof import("./native")>;

export const settings = definePluginSettings({
    allowlistedChannels: {
        type: OptionType.STRING,
        description: "Comma separated list of channels where the Install Plugin button should be displayed"
    }
});

const section: any = () => ({
    section: "VCUserplugins",
    label: "UserPlugins",
    element: wrapTab(UserPluginsTab, "UserPlugins"),
    className: "vc-userplugins",
});

export default definePlugin({
    name: "UserpluginInstaller",
    description: "Install userplugins with a simple button click",
    async start() {
        plugins = await Native.getUserplugins();

        (Vencord.Plugins.plugins.Settings as any).customSections.unshift(section);
    },
    stop() {
        ((Vencord.Plugins.plugins.Settings as any).customSections as any[]).splice(((Vencord.Plugins.plugins.Settings as any).customSections as any[]).indexOf(section), 1);
    },
    settings,
    authors: [Devs.nin0dev],
    renderMessageAccessory: props => {
        return <UserpluginInstallButton props={props} />;
    }
});
