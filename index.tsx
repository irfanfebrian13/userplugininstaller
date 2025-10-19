/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { Devs } from "@utils/constants";
import definePlugin, { PluginNative } from "@utils/types";

import UserpluginInstallButton from "./UserpluginInstallButton";

export let plugins: any[] = [];
// @ts-ignore
export const Native = VencordNative.pluginHelpers.UserpluginInstaller as PluginNative<typeof import("./native")>;

export default definePlugin({
    name: "UserpluginInstaller",
    description: "Install userplugins with a simple button click",
    async start() {
        plugins = await Native.getUserplugins();
    },
    authors: [Devs.nin0dev],
    renderMessageAccessory: props => {
        return <UserpluginInstallButton props={props} />;
    }
});
