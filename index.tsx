/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 nin0
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./misc/style.css";

import { showNotification } from "@api/Notifications";
import { definePluginSettings } from "@api/Settings";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType, PluginNative } from "@utils/types";
import { SettingsRouter } from "@webpack/common";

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
    async start() {
        // @ts-ignore
        Vencord.Plugins.plugins.Settings.customSections.unshift(this.section);

        const plugins = await Native.getUserplugins();
        const updates = await Promise.all(plugins.map(p => Native.isUpdateAvailableForPlugin(p.directory!)));
        if (updates.some(t => t)) {
            const pluginsWithUpdates = plugins.filter((_, i) => updates[i]).map(p => p.name);
            showNotification({
                title: "UserPlugin updates are available!",
                body: `${pluginsWithUpdates.length < 3 ? pluginsWithUpdates.join("and") : `${pluginsWithUpdates.slice(0, 2).join(", ")} and ${pluginsWithUpdates.length - 2} more`} ${pluginsWithUpdates.length === 1 || (pluginsWithUpdates.length - 2 === 1 && pluginsWithUpdates.length > 2) ? "is" : "are"} out-of-date`,
                noPersist: true,
                permanent: true,
                onClick() {
                    SettingsRouter.open("VCUserplugins");
                },
            });
        }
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
