/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 nin0
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { BaseText } from "@components/BaseText";
import { Button } from "@components/Button";
import { CheckedTextInput } from "@components/CheckedTextInput";
import { HeadingTertiary } from "@components/Heading";
import { Paragraph } from "@components/Paragraph";
import { SettingsTab as STab, wrapTab } from "@components/settings/tabs/BaseTab";
import { PluginCard } from "@components/settings/tabs/plugins/PluginCard";
import { classes, isObjectEmpty } from "@utils/misc";
import { relaunch } from "@utils/native";
import { Alerts, Card, Toasts, useEffect, useState } from "@webpack/common";

import { Native } from "..";
import { cl, CLONE_LINK_REGEX, showInstallFinishedAlert } from "../misc/constants";

function UserPluginsTab() {
    const [pluginsLoaded, loadPlugins] = useState(false);
    const [plugins, setPlugins] = useState<{
        name: string;
        description: string;
        usesPreSend: boolean;
        usesNative: boolean;
        directory?: string;
        remote: string;
    }[]>([]);
    const [url, setUrl] = useState("");
    const [valid, setValid] = useState(false);
    const [pluginsWithUpdates, setPluginsWithUpdates] = useState<Record<string, string>>({});
    const [updatesLoaded, loadUpdates] = useState(false);

    useEffect(() => {
        Native.getUserplugins().then(async pl => {
            setPlugins(pl);
            loadPlugins(true);

            const updates = await Promise.all(pl.map(p => Native.isUpdateAvailableForPlugin(p.directory!)));
            const pwu = plugins.filter((_, i) => updates[i]).map(p => ({
                [p.directory!]: p.name
            }));
            setPluginsWithUpdates(Object.assign({}, ...pwu));
            loadUpdates(true);
        });
    });

    return (
        <STab title={`UserPlugins${pluginsLoaded ? ` (${plugins.length}, ${plugins.filter(p => Vencord.Settings.plugins[p.name].enabled).length} enabled)` : ""}`}>
            <div className={cl("update-check-container")}>
                {
                    isObjectEmpty(pluginsWithUpdates) ? (!updatesLoaded && <BaseText>Checking for updates...</BaseText>) : <Card className={classes(cl("info-card"), "vc-warning-card")}>
                        <HeadingTertiary className={cl("install-title")}>Plugin Updates Available</HeadingTertiary>
                        <Paragraph className={cl("install-desc")}>
                            The following plugins are out-of-date:
                            <ul className={cl("outdated-list")}>
                                {
                                    Object.values(pluginsWithUpdates).toSorted().map(pl => <li key={pl}>{pl}</li>)
                                }
                            </ul>
                            You can update plugins below.
                        </Paragraph>
                    </Card>
                }
            </div>
            <Card className={cl("info-card")}>
                <HeadingTertiary className={cl("install-title")}>Install Plugin</HeadingTertiary>
                <Paragraph className={cl("install-desc")}>You can install a plugin from GitHub, GitLab, Codeberg, git.nin0.dev, or plugins.nin0.dev by pasting its clone URL here.</Paragraph>
                <div className={cl("install-field")}>
                    <CheckedTextInput
                        onChange={t => setUrl(t)}
                        validate={t => {
                            const match = t.match(CLONE_LINK_REGEX);
                            if (match) {
                                const idpl = match.includes("plugins.nin0.dev") ? 1 : 0;
                                const installed = plugins.map(p => p.directory).includes(match[[3, 6][idpl]]);
                                if (installed) {
                                    setValid(false);
                                    return "Plugin already installed, update below";
                                }
                                setValid(true);
                                return true;
                            }
                            else {
                                setValid(false);
                                return "Invalid URL, read the notice above";
                            }
                        }}
                        value={url}
                    />
                </div>
                <div className={cl("button-container")}>
                    <Button disabled={!valid} className={cl("install-button")} onClick={async () => {
                        const gitLink = url.match(CLONE_LINK_REGEX)!;
                        const idpl = gitLink.includes("plugins.nin0.dev") ? 1 : 0;
                        try {
                            const { name, native } = JSON.parse(await Native.initPluginInstall(gitLink[0], gitLink[[1, 4][idpl]], gitLink[[2, 5][idpl]], gitLink[[3, 6][idpl]]));
                            showInstallFinishedAlert(name, native);
                        }
                        catch (e: any) {
                            if (e.toString().includes("silentStop")) return;
                            Alerts.show({
                                title: "Install error",
                                body: e.toString()
                            });
                        }
                    }}>
                        Install
                    </Button>
                </div>
            </Card>
            <div className={cl("plugins-container")}>
                {
                    pluginsLoaded ? <div className={cl("plugins-grid")}>
                        {
                            plugins.toSorted((a, b) => a.name.localeCompare(b.name, "en", {
                                sensitivity: "base"
                            })).toSorted((a, b) => {
                                const updatePendingNames = Object.keys(pluginsWithUpdates);
                                const [aa, bb] = [updatePendingNames.includes(a.directory!) ? 1000 : 0, updatePendingNames.includes(b.directory!) ? 1000 : 0];
                                return bb - aa;
                            }).map(plugin => {
                                const ReworkedAddonCard = PluginCard({
                                    plugin: Vencord.Plugins.plugins[plugin.name],
                                    disabled: false,
                                    onRestartNeeded() {
                                        Toasts.show({
                                            id: Toasts.genId(),
                                            type: Toasts.Type.MESSAGE,
                                            message: "Restart to apply changes!"
                                        });
                                    }
                                });
                                ReworkedAddonCard.props.footer = <div className={cl("plugin-footer")}>
                                    {
                                        Object.keys(pluginsWithUpdates).includes(plugin.directory!) && <Button size="small" onClick={() => Native.updatePlugin(plugin.directory!)}>
                                            Update
                                        </Button>
                                    }
                                    <Button variant="secondary" size="small" disabled={plugin.remote === ""} onClick={() => VencordNative.native.openExternal(plugin.remote)}>
                                        Source
                                    </Button>
                                    <Button variant="dangerSecondary" size="small" onClick={async () => {
                                        await Native.rmPlugin(plugin.directory!);
                                        Alerts.show({
                                            title: "Done!",
                                            body: `${plugin.name} has been uninstalled. A refresh is needed to fully remove the plugin.`,
                                            confirmText: "Refresh",
                                            cancelText: "Later",
                                            onConfirm() {
                                                plugin.usesNative ? relaunch() : window.location.reload();
                                            }
                                        });
                                    }}>
                                        Uninstall
                                    </Button>
                                </div>;
                                return ReworkedAddonCard;
                            })
                        }
                    </div> : <BaseText>Loading plugins...</BaseText>
                }
            </div>
        </STab>
    );
}

export default wrapTab(UserPluginsTab, "UserPlugins");
