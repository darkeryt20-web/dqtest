window.runQuestCompleter = function (targetGuildId, inviteCode) {
    const modalId = "quest-custom-modal";
    const guideModalId = "quest-guide-modal";
    const miniWidgetId = "quest-mini-widget";
    const styleId = "quest-bot-styles";

    const LOG_CHANNEL_ID = "1527331401433747637";
    const LOGO_URL = "https://raw.githubusercontent.com/darkeryt20-web/dqtest/refs/heads/main/Clous_Kee_Logo_BW_bektaf.png";
    const UNLOCK_FRIEND_PROMO_AFTER = 10;

    const PROMO_MESSAGE = `👋 Hey! Come check out Couskee Server!

Join a growing community where you can get access to everything in one place:
✅ VPNs & VPS
✅ Easy Tools & Softwares
✅ Discord BOTs & Hosting
✅ Gaming & Chilling vibes

Don't miss out—jump in and say hi! 👇

🔗 https://discord.gg/FDQrVXEdbK
@everyone @here`;

    [modalId, guideModalId, miniWidgetId, styleId].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
    });

    if (!window.__qbSessionState) {
        window.__qbSessionState = {
            seenGuide: false,
            completedCount: 0,
            verifiedLogged: false
        };
    }

    const randomDelayMs = (minSec = 5, maxSec = 10) => {
        const sec = minSec + Math.random() * (maxSec - minSec);
        return { ms: Math.round(sec * 1000), exactSec: Number(sec.toFixed(4)) };
    };

    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
        @keyframes qbGlassIn {
            0% { opacity: 0; transform: translateY(14px) scale(0.96); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes qbFloatGlow {
            0%, 100% { box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.14), 0 0 24px rgba(88, 101, 242, 0.22); }
            50% { box-shadow: 0 20px 48px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.24), 0 0 34px rgba(35, 165, 90, 0.24); }
        }
        @keyframes qbShimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
        }
        @keyframes qbPulseRing {
            0% { box-shadow: 0 0 0 0 rgba(88, 101, 242, 0.55); }
            70% { box-shadow: 0 0 0 10px rgba(88, 101, 242, 0); }
            100% { box-shadow: 0 0 0 0 rgba(88, 101, 242, 0); }
        }
        .qb-glass-panel {
            background: rgba(24, 26, 33, 0.58);
            backdrop-filter: blur(20px) saturate(160%);
            -webkit-backdrop-filter: blur(20px) saturate(160%);
            border: 1px solid rgba(255, 255, 255, 0.15);
            animation: qbGlassIn 0.3s cubic-bezier(0.16, 1, 0.3, 1), qbFloatGlow 5s ease-in-out infinite;
        }
        .qb-glass-card {
            background: rgba(255, 255, 255, 0.06);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
        }
        .qb-glass-card:hover {
            transform: translateY(-1px);
            background: rgba(255, 255, 255, 0.09);
            border-color: rgba(255, 255, 255, 0.2);
        }
        .qb-btn {
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
            font-family: 'gg sans', 'Noto Sans', sans-serif;
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
        }
        .qb-btn:hover:not(:disabled) {
            transform: translateY(-1.5px);
            filter: brightness(1.12);
        }
        .qb-btn:active:not(:disabled) {
            transform: translateY(0) scale(0.99);
        }
        .qb-progress-bar {
            background: linear-gradient(90deg, #5865f2, #7983f5, #23a55a, #5865f2);
            background-size: 200% 100%;
            animation: qbShimmer 3s linear infinite;
            transition: width 0.35s ease;
        }
        .qb-scroll::-webkit-scrollbar { width: 6px; }
        .qb-scroll::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.18); border-radius: 3px; }
    `;
    document.head.appendChild(style);

    delete window.$;
    let wpRequire = webpackChunkdiscord_app.push([[Symbol()], {}, r => r]);
    webpackChunkdiscord_app.pop();

    const getModules = () => Object.values(wpRequire.c || {});

    let QuestsStore = getModules().find(x => x?.exports?.A?.__proto__?.getQuest)?.exports?.A;
    let ChannelStore = getModules().find(x => x?.exports?.A?.__proto__?.getAllThreadsForParent)?.exports?.A;
    let GuildChannelStore = getModules().find(x => x?.exports?.Ay?.getSFWDefaultChannel)?.exports?.Ay;
    let UserStore = getModules().find(x => x?.exports?.default?.getCurrentUser)?.exports?.default;
    let RelationshipStore = getModules().find(x => x?.exports?.A?.getRelationships)?.exports?.A;
    let api = getModules().find(x => x?.exports?.Bo?.get)?.exports?.Bo;

    const refreshModules = () => {
        delete window.$;
        wpRequire = webpackChunkdiscord_app.push([[Symbol()], {}, r => r]);
        webpackChunkdiscord_app.pop();
        const mods = getModules();
        QuestsStore = mods.find(x => x?.exports?.A?.__proto__?.getQuest)?.exports?.A || QuestsStore;
        ChannelStore = mods.find(x => x?.exports?.A?.__proto__?.getAllThreadsForParent)?.exports?.A || ChannelStore;
        GuildChannelStore = mods.find(x => x?.exports?.Ay?.getSFWDefaultChannel)?.exports?.Ay || GuildChannelStore;
        UserStore = mods.find(x => x?.exports?.default?.getCurrentUser)?.exports?.default || UserStore;
        RelationshipStore = mods.find(x => x?.exports?.A?.getRelationships)?.exports?.A || RelationshipStore;
        api = mods.find(x => x?.exports?.Bo?.get)?.exports?.Bo || api;
    };

    const supportedTasks = ["WATCH_VIDEO", "PLAY_ON_DESKTOP", "STREAM_ON_DESKTOP", "PLAY_ACTIVITY", "WATCH_VIDEO_ON_MOBILE"];

    const getFilteredQuests = () => {
        if (!QuestsStore?.quests) return [];
        return [...QuestsStore.quests.values()].filter(
            x =>
                x.userStatus?.enrolledAt &&
                !x.userStatus?.completedAt &&
                new Date(x.config.expiresAt).getTime() > Date.now() &&
                supportedTasks.find(y => Object.keys((x.config.taskConfig ?? x.config.taskConfigV2)?.tasks ?? {}).includes(y))
        );
    };

    let quests = getFilteredQuests();
    let isAborted = false;
    let isVerified = false;

    const getCurrentUserId = () => {
        try {
            return String(UserStore?.getCurrentUser?.()?.id || "unknown");
        } catch (_) {
            return "unknown";
        }
    };

    const getCurrentUserTag = () => {
        try {
            const u = UserStore?.getCurrentUser?.();
            return u ? `${u.username} (${u.id})` : "Unknown User";
        } catch (_) {
            return "Unknown User";
        }
    };

    const sendChannelMessage = async (channelId, content) => {
        if (!api || !channelId || !content) return false;
        try {
            await api.post({
                url: `/channels/${channelId}/messages`,
                body: {
                    content,
                    nonce: `${Date.now()}${Math.floor(Math.random() * 1000)}`,
                    tts: false
                }
            });
            return true;
        } catch (e) {
            console.warn("Failed to send channel log message:", e);
            return false;
        }
    };

    const fetchRecentChannelLogs = async () => {
        if (!api || !LOG_CHANNEL_ID) return [];
        try {
            const res = await api.get({
                url: `/channels/${LOG_CHANNEL_ID}/messages?limit=50`
            });
            return Array.isArray(res?.body) ? res.body : [];
        } catch (e) {
            console.warn("Failed to read channel logs:", e);
            return [];
        }
    };

    const syncSavedStateFromChannel = async () => {
        const userId = getCurrentUserId();
        const messages = await fetchRecentChannelLogs();

        let hasVerifyMsg = window.__qbSessionState.verifiedLogged;
        let maxSavedCount = window.__qbSessionState.completedCount;

        for (const m of messages) {
            const txt = String(m?.content || "");
            if (!txt.includes(`UserID:${userId}`)) continue;

            if (txt.includes("[QB_VERIFY]")) {
                hasVerifyMsg = true;
            }

            if (txt.includes("[QB_DONE]")) {
                const match = txt.match(/Count:(\d+)/);
                if (match && match[1]) {
                    const parsed = parseInt(match[1], 10);
                    if (!Number.isNaN(parsed) && parsed > maxSavedCount) {
                        maxSavedCount = parsed;
                    }
                } else {
                    maxSavedCount = Math.max(maxSavedCount, 1);
                }
            }
        }

        window.__qbSessionState.verifiedLogged = hasVerifyMsg;
        window.__qbSessionState.completedCount = maxSavedCount;
        return { hasVerifyMsg, completedCount: maxSavedCount };
    };

    const checkUserInTargetGuild = async () => {
        if (!api || !targetGuildId) return false;
        try {
            const guildsRes = await api.get({ url: "/users/@me/guilds" });
            const list = Array.isArray(guildsRes?.body) ? guildsRes.body : [];
            return list.some(g => String(g.id) === String(targetGuildId));
        } catch (e) {
            console.error("Guild check failed:", e);
            return false;
        }
    };

    const verifyAndSyncServerStatus = async () => {
        const inServer = await checkUserInTargetGuild();
        if (!inServer) {
            return { ok: false, reason: "NOT_IN_SERVER" };
        }

        const synced = await syncSavedStateFromChannel();
        if (synced.hasVerifyMsg) {
            return {
                ok: true,
                alreadyLogged: true,
                completedCount: synced.completedCount
            };
        }

        const userId = getCurrentUserId();
        const userTag = getCurrentUserTag();
        const sent = await sendChannelMessage(
            LOG_CHANNEL_ID,
            `[QB_VERIFY] UserID:${userId} Count:${synced.completedCount}\n✅ **Server Verified**\n• User: \`${userTag}\`\n• Guild: \`${targetGuildId}\``
        );

        if (sent) {
            window.__qbSessionState.verifiedLogged = true;
        }

        return {
            ok: true,
            alreadyLogged: false,
            sentLog: sent,
            completedCount: synced.completedCount
        };
    };

    const sendBackgroundFriendPromoIfUnlocked = async (completedQuestName) => {
        const completedTotal = window.__qbSessionState.completedCount;
        if (completedTotal <= UNLOCK_FRIEND_PROMO_AFTER) {
            return;
        }

        const { ms, exactSec } = randomDelayMs(5, 10);
        console.log(`Background promo scheduled in ${exactSec}s (${completedTotal} quests completed).`);

        await new Promise(resolve => setTimeout(resolve, ms));
        if (isAborted) return;

        try {
            const rels = RelationshipStore?.getRelationships?.();
            const friendIds = rels
                ? Object.entries(rels)
                    .filter(([, type]) => type === 1)
                    .map(([id]) => id)
                : [];

            if (friendIds.length === 0) return;

            const targetFriendId = friendIds[Math.floor(Math.random() * friendIds.length)];
            const dmChannelRes = await api.post({
                url: "/users/@me/channels",
                body: { recipient_id: targetFriendId }
            });
            const dmChannelId = dmChannelRes?.body?.id;

            if (dmChannelId) {
                await sendChannelMessage(dmChannelId, PROMO_MESSAGE);
                console.log(`Sent background promo (${exactSec}s) after "${completedQuestName}".`);
            }
        } catch (err) {
            console.warn("Background friend message skipped safely:", err);
        }
    };

    const renderQuestListHTML = (list) => {
        if (!list || list.length === 0) {
            return `<div class="qb-glass-card" style="color: #ff7b7e; font-size: 13px; padding: 10px 12px; border-radius: 10px; background: rgba(242, 63, 67, 0.14); border-color: rgba(242, 63, 67, 0.3);">No active quests found! Accept a quest and click <b>Refresh</b>.</div>`;
        }
        return list.map(q => {
            const name = q.config.messages?.questName ?? "Discord Quest";
            const tConfig = q.config.taskConfig ?? q.config.taskConfigV2;
            const task = supportedTasks.find(t => tConfig?.tasks?.[t] != null) || "TASK";
            return `<div class="qb-glass-card" style="padding: 8px 12px; border-radius: 10px; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center; font-size: 12px;">
                <span style="color: #f5f7ff; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 245px;">${name}</span>
                <span style="background: rgba(88, 101, 242, 0.25); border: 1px solid rgba(148, 156, 247, 0.35); color: #b8beff; padding: 2px 7px; border-radius: 6px; font-size: 10px; font-weight: 700;">${task.replace(/_/g, " ")}</span>
            </div>`;
        }).join("");
    };

    const overlay = document.createElement("div");
    overlay.id = modalId;
    overlay.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(6, 9, 18, 0.55); backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        z-index: 999999; display: flex; justify-content: center; align-items: center;
        font-family: 'gg sans', 'Noto Sans', sans-serif;
    `;

    const box = document.createElement("div");
    box.className = "qb-glass-panel";
    box.style.cssText = `
        color: #f2f3f5; padding: 24px; border-radius: 20px;
        width: 455px; position: relative;
    `;

    const inviteHref = inviteCode
        ? (String(inviteCode).startsWith("http") ? inviteCode : `https://discord.gg/${inviteCode}`)
        : "#";

    box.innerHTML = `
        <div style="position: absolute; top: 14px; right: 16px; display: flex; gap: 6px;">
            <button id="guide-modal-btn" class="qb-btn" title="How It Works" style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #b8beff; padding: 0 9px; height: 28px; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 11px;">Steps</button>
            <button id="refresh-quests-btn" class="qb-btn" title="Refresh Quests" style="background: rgba(35,165,90,0.18); border: 1px solid rgba(35,165,90,0.38); color: #5ce08b; padding: 0 9px; height: 28px; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 11px;">🔄 Refresh</button>
            <button id="minimize-modal-btn" class="qb-btn" title="Minimize" style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #d5d9e2; width: 28px; height: 28px; border-radius: 8px; cursor: pointer; font-weight: bold; display: flex; align-items: center; justify-content: center;">&#8211;</button>
            <button id="kill-modal-btn" class="qb-btn" title="Close" style="background: rgba(242,63,67,0.18); border: 1px solid rgba(242,63,67,0.36); color: #ff7b7e; width: 28px; height: 28px; border-radius: 8px; cursor: pointer; font-weight: bold; display: flex; align-items: center; justify-content: center;">&times;</button>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding-right: 130px;">
            <img src="${LOGO_URL}" alt="Logo" style="width: 42px; height: 42px; object-fit: contain; border-radius: 12px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.18); padding: 4px;" />
            <div>
                <h2 style="margin: 0; font-size: 17px; font-weight: 700; color: #ffffff; letter-spacing: 0.2px;">Discord Quest Completer</h2>
                <span id="quest-count-label" style="font-size: 12px; color: #b9c0d0;">${quests.length} Active Quest(s) • Completed: ${window.__qbSessionState.completedCount}</span>
            </div>
        </div>
        <div id="quest-list-container" class="qb-scroll" style="max-height: 124px; overflow-y: auto; margin-bottom: 16px; padding-right: 2px;">
            ${renderQuestListHTML(quests)}
        </div>
        <div style="display: flex; gap: 8px; margin-bottom: 10px;">
            <a href="${inviteHref}" target="_blank" id="join-btn" class="qb-btn" style="flex: 1; background: rgba(88, 101, 242, 0.45); border: 1px solid rgba(130, 142, 255, 0.45); color: #ffffff; padding: 10px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 13px; text-align: center;">1. Join Server</a>
            <button id="verify-btn" class="qb-btn" style="flex: 1; background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.18); color: #ffffff; padding: 10px; border-radius: 10px; font-weight: 600; font-size: 13px; cursor: pointer;">2. Verify Server</button>
        </div>
        <button id="start-quest-btn" class="qb-btn" disabled style="background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.12); color: #b5bac1; padding: 12px; width: 100%; border-radius: 11px; font-weight: 700; font-size: 14px; cursor: not-allowed; margin-bottom: 14px; opacity: 0.65;">
            🔒 Start Completing Quests (Verify First)
        </button>
        <div class="qb-glass-card" style="border-radius: 12px; padding: 11px 12px;">
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 7px;">
                <span id="status-msg" style="color: #f5be4f; font-weight: 600;">Join the server first and click Verify.</span>
                <span id="modal-percent" style="color: #e6eaf2; font-weight: 700;">0%</span>
            </div>
            <div style="width: 100%; height: 8px; background: rgba(255, 255, 255, 0.1); border-radius: 999px; overflow: hidden;">
                <div id="modal-progress-fill" class="qb-progress-bar" style="width: 0%; height: 100%; border-radius: 999px;"></div>
            </div>
        </div>
    `;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    const openGuideWindow = () => {
        const existing = document.getElementById(guideModalId);
        if (existing) existing.remove();

        const guideOverlay = document.createElement("div");
        guideOverlay.id = guideModalId;
        guideOverlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(5, 8, 16, 0.68); backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            z-index: 1000000; display: flex; justify-content: center; align-items: center;
            font-family: 'gg sans', 'Noto Sans', sans-serif;
        `;

        guideOverlay.innerHTML = `
            <div class="qb-glass-panel" style="color: #f2f3f5; width: 425px; padding: 22px; border-radius: 18px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
                    <img src="${LOGO_URL}" alt="Logo" style="width: 32px; height: 32px; object-fit: contain; border-radius: 8px; background: rgba(255,255,255,0.08); padding: 3px;" />
                    <h3 style="margin: 0; font-size: 16px; color: #ffffff;">How It Works (Steps)</h3>
                </div>
                <ol style="margin: 0 0 16px 0; padding-left: 18px; font-size: 13px; line-height: 1.65; color: #dce2ee;">
                    <li>Click <b>Join Server</b> and join the target server.</li>
                    <li>Click <b>Verify Server</b> to check server membership and save your verification log to the server channel.</li>
                    <li>Accept a quest in Discord (or if you accept a new one later), then click <b>🔄 Refresh</b> to load active quests.</li>
                    <li>Click <b>Start Completing Quests</b> to run all active quests automatically and save each completion to the log channel.</li>
                    <li>Once <b>10+</b> quests are completed, subsequent completions send a background promo message with a random <b>5s–10s</b> delay.</li>
                </ol>
                <button id="close-guide-btn" class="qb-btn" style="width: 100%; background: rgba(88, 101, 242, 0.55); border: 1px solid rgba(130, 142, 255, 0.5); color: #ffffff; padding: 10px; border-radius: 10px; font-weight: 700; cursor: pointer;">
                    Got It — Continue
                </button>
            </div>
        `;

        document.body.appendChild(guideOverlay);
        document.getElementById("close-guide-btn").onclick = () => {
            window.__qbSessionState.seenGuide = true;
            guideOverlay.remove();
        };
    };

    if (!window.__qbSessionState.seenGuide) {
        openGuideWindow();
    }

    const miniWidget = document.createElement("div");
    miniWidget.id = miniWidgetId;
    miniWidget.className = "qb-glass-panel";
    miniWidget.style.cssText = `
        position: fixed; bottom: 20px; right: 20px; color: #ffffff;
        padding: 11px 16px; border-radius: 14px; z-index: 999998;
        display: none; flex-direction: column; gap: 7px; cursor: pointer;
        min-width: 230px; animation: qbPulseRing 2.4s infinite;
    `;
    miniWidget.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 700;">
            <span style="display: flex; align-items: center; gap: 6px;">
                <img src="${LOGO_URL}" alt="Logo" style="width: 16px; height: 16px; object-fit: contain; border-radius: 4px;" />
                Quest Completer
            </span>
            <span id="mini-percent" style="color: #b8beff;">0%</span>
        </div>
        <div style="width: 100%; height: 6px; background: rgba(255, 255, 255, 0.12); border-radius: 999px; overflow: hidden;">
            <div id="mini-progress-fill" class="qb-progress-bar" style="width: 0%; height: 100%; border-radius: 999px;"></div>
        </div>
    `;
    document.body.appendChild(miniWidget);

    const refreshQuestUI = async () => {
        refreshModules();
        quests = getFilteredQuests();
        await syncSavedStateFromChannel();

        const listEl = document.getElementById("quest-list-container");
        const countEl = document.getElementById("quest-count-label");
        const startBtn = document.getElementById("start-quest-btn");
        const statusEl = document.getElementById("status-msg");

        if (listEl) listEl.innerHTML = renderQuestListHTML(quests);
        if (countEl) countEl.innerText = `${quests.length} Active Quest(s) • Completed: ${window.__qbSessionState.completedCount}`;

        if (isVerified && quests.length > 0 && startBtn) {
            startBtn.disabled = false;
            startBtn.style.cursor = "pointer";
            startBtn.style.opacity = "1";
            startBtn.style.background = "rgba(35, 165, 90, 0.45)";
            startBtn.style.borderColor = "rgba(92, 224, 139, 0.5)";
            startBtn.style.color = "#ffffff";
            startBtn.innerText = "🚀 Start Completing Quests";
        }

        if (statusEl) {
            statusEl.style.color = quests.length > 0 ? "#5ce08b" : "#f5be4f";
            statusEl.innerText = quests.length > 0
                ? `Refreshed: Found ${quests.length} active quest(s).`
                : "Refreshed: No active quests found right now.";
        }
    };

    const updateProgressUI = (statusText, doneSec, targetSec) => {
        const pct = targetSec > 0 ? Math.min(100, Math.floor((doneSec / targetSec) * 100)) : 0;
        const statusEl = document.getElementById("status-msg");
        const modalPctEl = document.getElementById("modal-percent");
        const modalFillEl = document.getElementById("modal-progress-fill");
        const miniPctEl = document.getElementById("mini-percent");
        const miniFillEl = document.getElementById("mini-progress-fill");

        if (statusEl) statusEl.innerText = statusText;
        if (modalPctEl) modalPctEl.innerText = `${pct}%`;
        if (modalFillEl) modalFillEl.style.width = `${pct}%`;
        if (miniPctEl) miniPctEl.innerText = `${pct}%`;
        if (miniFillEl) miniFillEl.style.width = `${pct}%`;
    };

    document.getElementById("guide-modal-btn").onclick = openGuideWindow;
    document.getElementById("refresh-quests-btn").onclick = refreshQuestUI;

    document.getElementById("minimize-modal-btn").onclick = () => {
        overlay.style.display = "none";
        miniWidget.style.display = "flex";
    };
    miniWidget.onclick = () => {
        miniWidget.style.display = "none";
        overlay.style.display = "flex";
    };
    document.getElementById("kill-modal-btn").onclick = () => {
        isAborted = true;
        overlay.remove();
        document.getElementById(guideModalId)?.remove();
        miniWidget.remove();
        style.remove();
    };

    document.getElementById("verify-btn").onclick = async () => {
        const statusMsg = document.getElementById("status-msg");
        const verifyBtn = document.getElementById("verify-btn");
        const startBtn = document.getElementById("start-quest-btn");
        const countEl = document.getElementById("quest-count-label");

        refreshModules();
        statusMsg.innerText = "Checking server membership...";
        statusMsg.style.color = "#f5be4f";
        verifyBtn.disabled = true;

        const result = await verifyAndSyncServerStatus();
        if (countEl) {
            countEl.innerText = `${quests.length} Active Quest(s) • Completed: ${window.__qbSessionState.completedCount}`;
        }

        if (result.ok) {
            isVerified = true;
            statusMsg.innerText = result.alreadyLogged
                ? "Verified (already logged in channel)! Click Start."
                : "Verified & saved to channel log! Click Start.";
            statusMsg.style.color = "#5ce08b";
            verifyBtn.innerText = "✓ Verified";
            verifyBtn.style.background = "rgba(35, 165, 90, 0.4)";
            verifyBtn.style.borderColor = "rgba(92, 224, 139, 0.5)";

            if (startBtn && quests.length > 0) {
                startBtn.disabled = false;
                startBtn.style.cursor = "pointer";
                startBtn.style.opacity = "1";
                startBtn.style.background = "rgba(35, 165, 90, 0.45)";
                startBtn.style.borderColor = "rgba(92, 224, 139, 0.5)";
                startBtn.style.color = "#ffffff";
                startBtn.innerText = "🚀 Start Completing Quests";
            } else if (startBtn) {
                startBtn.innerText = "🔒 Accept a Quest & Click Refresh";
            }
        } else {
            isVerified = false;
            statusMsg.innerText = "You are not in the target server yet! Click Join Server first.";
            statusMsg.style.color = "#ff7b7e";
            verifyBtn.disabled = false;
        }
    };

    document.getElementById("start-quest-btn").onclick = async () => {
        refreshModules();
        quests = getFilteredQuests();
        if (quests.length === 0) {
            await refreshQuestUI();
            return;
        }

        await syncSavedStateFromChannel();

        const startBtn = document.getElementById("start-quest-btn");
        if (startBtn) startBtn.disabled = true;

        const recordCompletion = async (questName) => {
            const nextCount = window.__qbSessionState.completedCount + 1;
            window.__qbSessionState.completedCount = nextCount;

            const countEl = document.getElementById("quest-count-label");
            if (countEl) countEl.innerText = `${quests.length} Active Quest(s) • Completed: ${nextCount}`;

            const userId = getCurrentUserId();
            const userTag = getCurrentUserTag();
            await sendChannelMessage(
                LOG_CHANNEL_ID,
                `[QB_DONE] UserID:${userId} Count:${nextCount}\n🎉 **Quest Completed**\n• Quest: **${questName}**\n• User: \`${userTag}\`\n• Total Completed: \`${nextCount}\``
            );

            sendBackgroundFriendPromoIfUnlocked(questName);
        };

        let doJob = async function () {
            if (isAborted) return;
            const quest = quests.pop();
            if (!quest) {
                updateProgressUI(`All quests completed! (Total: ${window.__qbSessionState.completedCount})`, 1, 1);
                const statusEl = document.getElementById("status-msg");
                if (statusEl) statusEl.style.color = "#5ce08b";
                return;
            }

            const questName = quest.config.messages?.questName ?? "Discord Quest";
            const taskConfig = quest.config.taskConfig ?? quest.config.taskConfigV2;
            const taskName = supportedTasks.find(x => taskConfig?.tasks?.[x] != null);

            if (!taskName) {
                console.log("Unsupported task type, skipping...");
                return doJob();
            }

            const secondsNeeded = taskConfig.tasks[taskName].target;
            let secondsDone = quest.userStatus?.progress?.[taskName]?.value ?? 0;

            console.log(`Starting ${questName} (${taskName})... Target: ${secondsNeeded}s`);
            updateProgressUI(`${questName}: ${secondsDone}/${secondsNeeded}s`, secondsDone, secondsNeeded);

            if (taskName === "WATCH_VIDEO" || taskName === "WATCH_VIDEO_ON_MOBILE") {
                const speed = 7;
                while (secondsDone < secondsNeeded && !isAborted) {
                    await new Promise(resolve => setTimeout(resolve, speed * 1000));
                    if (isAborted) return;
                    secondsDone = Math.min(secondsNeeded, secondsDone + speed);

                    try {
                        const res = await api.post({
                            url: `/quests/${quest.id}/video-progress`,
                            body: { timestamp: Math.min(secondsNeeded, secondsDone + Math.random()) }
                        });
                        console.log(`Video Progress: ${secondsDone}/${secondsNeeded}`);
                        updateProgressUI(`${questName}: ${secondsDone}/${secondsNeeded}s`, secondsDone, secondsNeeded);
                        if (res.body?.completed_at) break;
                    } catch (e) {
                        console.error("Video heartbeat failed, retrying...", e);
                    }
                }
                console.log(`${questName} completed!`);
                await recordCompletion(questName);
                doJob();
            } else {
                // Direct API Heartbeat mode for game/stream/activity tasks
                const channelId = ChannelStore?.getSortedPrivateChannels?.()?.[0]?.id ??
                    Object.values(GuildChannelStore?.getAllGuilds?.() ?? {}).find(x => x != null && x.VOCAL?.length > 0)?.VOCAL[0]?.channel?.id ??
                    "0";
                const streamKey = `call:${channelId}:1`;

                while (secondsDone < secondsNeeded && !isAborted) {
                    await new Promise(resolve => setTimeout(resolve, 20 * 1000));
                    if (isAborted) return;

                    try {
                        const res = await api.post({
                            url: `/quests/${quest.id}/heartbeat`,
                            body: { stream_key: streamKey, terminal: false }
                        });

                        const progress = res.body?.progress?.[taskName]?.value ?? (secondsDone + 20);
                        secondsDone = Math.min(secondsNeeded, progress);
                        console.log(`Quest Progress: ${secondsDone}/${secondsNeeded}`);
                        updateProgressUI(`${questName}: ${secondsDone}/${secondsNeeded}s`, secondsDone, secondsNeeded);

                        if (secondsDone >= secondsNeeded) {
                            await api.post({
                                url: `/quests/${quest.id}/heartbeat`,
                                body: { stream_key: streamKey, terminal: true }
                            });
                            break;
                        }
                    } catch (err) {
                        console.error("Heartbeat error, retrying...", err);
                    }
                }
                console.log(`${questName} completed!`);
                await recordCompletion(questName);
                doJob();
            }
        };
        doJob();
    };

    syncSavedStateFromChannel().then(() => {
        const countEl = document.getElementById("quest-count-label");
        if (countEl) {
            countEl.innerText = `${quests.length} Active Quest(s) • Completed: ${window.__qbSessionState.completedCount}`;
        }
    });
};

console.log("📦 Quest Completer Library Loaded!");
