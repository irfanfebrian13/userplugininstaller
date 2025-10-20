/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 nin0
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Alerts, Button, ChannelStore, useEffect, useState } from "@webpack/common";

import { Native, settings } from "..";

const CLONE_LINK_REGEX = /https:\/\/(?:((?:git(?:hub|lab)\.com|git\.(?:[a-zA-Z0-9]|\.)+|codeberg\.org))\/(?!user-attachments)((?:[a-zA-Z0-9]|-)+)\/((?:[a-zA-Z0-9]|-)+)(?:\.git)?|(plugins\.(nin0)\.dev)\/((?:[a-zA-Z0-9]|-)+))(?:\/)?/;
const WHITELISTED_SHARE_CHANNELS = ["1256395889354997771", "1032200195582197831", "1301947896601509900", "1322935137591365683"];

export default function UserpluginInstallButton({ props }: any) {
    const [plugins, setPlugins] = useState<{
        directory?: string;
    }[]>([]);
    useEffect(() => { Native.getUserplugins().then(pl => setPlugins(pl)); });
    const { message } = props;
    if (![...WHITELISTED_SHARE_CHANNELS, ...(settings.store.allowlistedChannels || "").split(",")].includes(ChannelStore.getChannel(message.channel_id).parent_id) && !WHITELISTED_SHARE_CHANNELS.includes(message.channel_id))
        return;
    const gitLink = (props.message.content as string).match(CLONE_LINK_REGEX);
    if (!gitLink) return;
    const idpl = gitLink.includes("plugins.nin0.dev") ? 1 : 0;
    const installed = plugins.map(p => p.directory).includes(gitLink[[3, 6][idpl]]);
    return <>
        <div style={{ display: "flex" }}>
            <Button style={{
                marginTop: "5px"
            }}
                onClick={async () => {
                    try {
                        const pluginToEnable = await Native.initPluginInstall(gitLink[0], gitLink[[1, 4][idpl]], gitLink[[2, 5][idpl]], gitLink[[3, 6][idpl]]);
                        Alerts.show({
                            title: "Done!",
                            body: `${pluginToEnable} has been successfully installed. What now?`,
                            confirmText: "Enable & refresh",
                            cancelText: "Refresh",
                            secondaryConfirmText: "I'll refresh later",
                            onConfirm() {
                                !Vencord.Plugins.plugins[pluginToEnable] ? Vencord.Settings.plugins[pluginToEnable] = { enabled: true } : Vencord.Settings.plugins[pluginToEnable].enabled = true;
                                window.location.reload();
                            },
                            onCancel: window.location.reload
                        });
                    }
                    catch (e: any) {
                        if (e.toString().includes("silentStop")) return;
                        Alerts.show({
                            title: "Install error",
                            body: e.toString()
                        });
                    }
                }}>
                {installed ? "Update" : "Install"} plugin
            </Button>
            {
                installed && <Button style={{
                    marginTop: "5px",
                    marginLeft: "10px"
                }}
                    color={Button.Colors.RED}
                    onClick={async () => {
                        try {
                            await Native.rmPlugin(gitLink[[3, 6][idpl]]);
                            window.location.reload();
                        }
                        catch (e: any) {
                            if (e.toString().includes("silentStop")) return;
                            Alerts.show({
                                title: "Uninstall error",
                                body: e.toString()
                            });
                        }

                    }}>
                    Uninstall plugin
                </Button>
            }
        </div>
    </>;
}
