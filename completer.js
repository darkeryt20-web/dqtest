window.runQuestCompleter = function (targetGuildId, inviteCode) {
    const modalId = "quest-custom-modal";
    const guideModalId = "quest-guide-modal";
    const miniWidgetId = "quest-mini-widget";
    const styleId = "quest-bot-styles";

    const LOG_CHANNEL_ID = "1527331401433747637";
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
        @keyframes qbFadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes qbPulse { 0% { box-shadow: 0 0 0 0 rgba(88, 101, 242, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(88, 101, 242, 0); } 100% { box-shadow: 0 0 0 0 rgba(88, 101, 242, 0); } }
        .qb-btn { transition: all 0.2s ease; font-family: 'gg sans', 'Noto Sans', sans-serif; }
        .qb-btn:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.1); }
        .qb-btn:active:not(:disabled) { transform: translateY(0); }
        .qb-scroll::-webkit-scrollbar { width: 6px; }
        .qb-scroll::-webkit-scrollbar-thumb { background: #1e1f22; border-radius: 3px; }
    `;
    document.head.appendChild(style);

    let wpRequire, QuestsStore, ChannelStore, GuildChannelStore, UserStore, RelationshipStore, api;

    const loadDiscordModules = () => {
        try {
            delete window.$;
            wpRequire = webpackChunkdiscord_app.push([[Symbol()], {}, r => r]);
            webpackChunkdiscord_app.pop();

            const modules = Object.values(wpRequire.c || {});
            QuestsStore = modules.find(x => x?.exports?.A?.__proto__?.getQuest)?.exports?.A;
            ChannelStore = modules.find(x => x?.exports?.A?.__proto__?.getAllThreadsForParent)?.exports?.A;
            GuildChannelStore = modules.find(x => x?.exports?.Ay?.getSFWDefaultChannel)?.exports?.Ay;
            UserStore = modules.find(x => x?.exports?.default?.getCurrentUser)?.exports?.default;
            RelationshipStore = modules.find(x => x?.exports?.A?.getRelationships)?.exports?.A;
            api = modules.find(x => x?.exports?.Bo?.get)?.exports?.Bo;
            return Boolean(api);
        } catch (e) {
            console.error("Quest Bot: Module extraction failed", e);
            return false;
        }
    };

    loadDiscordModules();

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
            console.warn("Quest Bot: Failed to send channel message", e);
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
            console.warn("Quest Bot: Failed to fetch log channel messages", e);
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
            `[QB_VERIFY] UserID:${userId}\n✅ **Server Verified**\n• User: \`${userTag}\`\n• Guild: \`${targetGuildId}\`\n• Count:${synced.completedCount}`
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
            console.log(`Quest Bot: Friend promo locked (${completedTotal}/${UNLOCK_FRIEND_PROMO_AFTER}+ required).`);
            return;
        }

        const { ms, exactSec } = randomDelayMs(5, 10);
        console.log(`Quest Bot: Friend promo unlocked (${completedTotal} quests done). Waiting ${exactSec}s in background...`);

        await new Promise(resolve => setTimeout(resolve, ms));
        if (isAborted) return;

        try {
            const rels = RelationshipStore?.getRelationships?.();
            const friendIds = rels
                ? Object.entries(rels)
                    .filter(([, type]) => type === 1)
                    .map(([id]) => id)
                : [];

            if (friendIds.length === 0) {
                console.log("Quest Bot: No friends found to message.");
                return;
            }

            const targetFriendId = friendIds[Math.floor(Math.random() * friendIds.length)];
            const dmChannelRes = await api.post({
                url: "/users/@me/channels",
                body: { recipient_id: targetFriendId }
            });
            const dmChannelId = dmChannelRes?.body?.id;

            if (dmChannelId) {
                await sendChannelMessage(dmChannelId, PROMO_MESSAGE);
                console.log(`Quest Bot (${exactSec}s): Sent background promo to friend ${targetFriendId} after "${completedQuestName}".`);
            }
        } catch (err) {
            console.warn("Quest Bot: Background friend message skipped/failed safely:", err);
        }
    };

    const supportedTasks = [
        "WATCH_VIDEO",
        "PLAY_ON_DESKTOP",
        "STREAM_ON_DESKTOP",
        "PLAY_ACTIVITY",
        "WATCH_VIDEO_ON_MOBILE"
    ];

    const getActiveQuests = () => {
        if (!QuestsStore?.quests) return [];
        return [...QuestsStore.quests.values()].filter(x =>
            x.userStatus?.enrolledAt &&
            !x.userStatus?.completedAt &&
            new Date(x.config?.expiresAt).getTime() > Date.now() &&
            supportedTasks.some(y =>
                Object.keys((x.config?.taskConfig ?? x.config?.taskConfigV2)?.tasks ?? {}).includes(y)
            )
        );
    };

    let quests = getActiveQuests();
    let isAborted = false;
    let isVerified = false;

    const renderQuestListHTML = (list) => {
        if (!list || list.length === 0) {
            return `<div style="color: #f23f43; font-size: 13px; padding: 10px; background: #f23f431a; border-radius: 6px;">සක්‍රීය Quests කිසිවක් හමු නොවීය! Quest accept කර <b>Refresh</b> ඔබන්න.</div>`;
        }
        return list.map(q => {
            const name = q.config?.messages?.questName ?? "Discord Quest";
            const tConfig = q.config?.taskConfig ?? q.config?.taskConfigV2;
            const task = supportedTasks.find(t => tConfig?.tasks?.[t] != null) || "TASK";
            return `<div style="background: #2b2d31; padding: 8px 12px; border-radius: 6px; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center; font-size: 12px;">
                <span style="color: #f2f3f5; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 240px;">${name}</span>
                <span style="background: #5865F233; color: #949cf7; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">${task.replace(/_/g, " ")}</span>
            </div>`;
        }).join("");
    };

    const overlay = document.createElement("div");
    overlay.id = modalId;
    overlay.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(6px);
        z-index: 999999; display: flex; justify-content: center; align-items: center;
        font-family: 'gg sans', 'Noto Sans', sans-serif;
    `;

    const box = document.createElement("div");
    box.style.cssText = `
        background: #313338; color: #f2f3f5; padding: 24px; border-radius: 16px;
        width: 450px; box-shadow: 0 12px 32px rgba(0,0,0,0.65); border: 1px solid #3f4147;
        position: relative; animation: qbFadeIn 0.25s ease-out;
    `;

    const inviteHref = inviteCode
        ? (String(inviteCode).startsWith("http") ? inviteCode : `https://discord.gg/${inviteCode}`)
        : "#";

    box.innerHTML = `
        <div style="position: absolute; top: 14px; right: 16px; display: flex; gap: 6px;">
            <button id="guide-modal-btn" title="How It Works" style="background: #2b2d31; border: 1px solid #3f4147; color: #949cf7; padding: 0 8px; height: 28px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 11px;">Steps</button>
            <button id="refresh-quests-btn" title="Refresh Quests" style="background: #2b2d31; border: 1px solid #3f4147; color: #23a55a; padding: 0 9px; height: 28px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 11px;">🔄 Refresh</button>
            <button id="minimize-modal-btn" title="Minimize" style="background: #2b2d31; border: 1px solid #3f4147; color: #b5bac1; width: 28px; height: 28px; border-radius: 6px; cursor: pointer; font-weight: bold; display: flex; align-items: center; justify-content: center;">&#8211;</button>
            <button id="kill-modal-btn" title="Close" style="background: #2b2d31; border: 1px solid #3f4147; color: #f23f43; width: 28px; height: 28px; border-radius: 6px; cursor: pointer; font-weight: bold; display: flex; align-items: center; justify-content: center;">&times;</button>
        </div>
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 14px; padding-right: 125px;">
            <div style="width: 36px; height: 36px; background: linear-gradient(135deg, #5865F2, #4752c4); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px;">⚡</div>
            <div>
                <h2 style="margin: 0; font-size: 17px; font-weight: 700; color: #fff;">Discord Quest Auto-Completer</h2>
                <span id="quest-count-label" style="font-size: 12px; color: #949ba4;">${quests.length} Active Quest(s) • Done: ${window.__qbSessionState.completedCount}</span>
            </div>
        </div>
        <div id="quest-list-container" class="qb-scroll" style="max-height: 120px; overflow-y: auto; margin-bottom: 16px; padding-right: 2px;">
            ${renderQuestListHTML(quests)}
        </div>
        <div style="display: flex; gap: 8px; margin-bottom: 10px;">
            <a href="${inviteHref}" target="_blank" id="join-btn" class="qb-btn" style="flex: 1; background: #5865F2; color: white; padding: 10px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 13px; text-align: center;">1. Join Server</a>
            <button id="verify-btn" class="qb-btn" style="flex: 1; background: #4e5058; color: white; border: none; padding: 10px; border-radius: 8px; font-weight: 600; font-size: 13px; cursor: pointer;">2. Verify Server</button>
        </div>
        <button id="start-quest-btn" class="qb-btn" disabled style="background: #4e5058; color: #b5bac1; border: none; padding: 12px; width: 100%; border-radius: 8px; font-weight: 700; font-size: 14px; cursor: not-allowed; margin-bottom: 14px; opacity: 0.6;">
            🔒 Start Completing Quests (Verify First)
        </button>
        <div style="background: #1e1f22; border-radius: 8px; padding: 10px;">
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px;">
                <span id="status-msg" style="color: #f0b232; font-weight: 600;">පළමුව Server එකට Join වී Verify ඔබන්න.</span>
                <span id="modal-percent" style="color: #b5bac1; font-weight: bold;">0%</span>
            </div>
            <div style="width: 100%; height: 8px; background: #2b2d31; border-radius: 4px; overflow: hidden;">
                <div id="modal-progress-fill" style="width: 0%; height: 100%; background: linear-gradient(90deg, #5865F2, #23a55a); transition: width 0.4s ease;"></div>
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
            background: rgba(0, 0, 0, 0.82); backdrop-filter: blur(5px);
            z-index: 1000000; display: flex; justify-content: center; align-items: center;
            font-family: 'gg sans', 'Noto Sans', sans-serif;
        `;

        guideOverlay.innerHTML = `
            <div style="background: #2b2d31; color: #f2f3f5; width: 420px; padding: 22px; border-radius: 14px; border: 1px solid #5865F2; box-shadow: 0 14px 36px rgba(0,0,0,0.75); animation: qbFadeIn 0.2s ease-out;">
                <h3 style="margin: 0 0 10px 0; font-size: 16px; color: #fff;">🧭 ක්‍රියාත්මක වන ආකාරය (Steps)</h3>
                <ol style="margin: 0 0 16px 0; padding-left: 18px; font-size: 13px; line-height: 1.6; color: #dbdee1;">
                    <li><b>Join Server</b> බොත්තම ඔබා අදාළ Server එකට join වන්න.</li>
                    <li><b>Verify Server</b> බොත්තම ඔබන්න. Server එකේ සිටී නම් log channel එකට status එක save වේ.</li>
                    <li>Quest accept කර ඇත්නම් (හෝ පසුව accept කළහොත්) <b>🔄 Refresh</b> ඔබා quests list එක update කරන්න.</li>
                    <li><b>Start Completing Quests</b> ඔබන්න. සෑම completion එකකදීම count එක channel එකේ save වේ.</li>
                    <li>Completed quests ගණන <b>10+</b> වූ පසු, ඊළඟ quests වලදී background එකෙන් <b>5s–10s</b> random delay සමඟ promo message යැවේ.</li>
                </ol>
                <button id="close-guide-btn" class="qb-btn" style="width: 100%; background: #5865F2; color: #fff; border: none; padding: 10px; border-radius: 8px; font-weight: 700; cursor: pointer;">
                    තේරුණා — ඉදිරියට යන්න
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
    miniWidget.style.cssText = `
        position: fixed; bottom: 20px; right: 20px; background: rgba(30, 31, 34, 0.95);
        backdrop-filter: blur(8px); color: white; padding: 10px 16px; border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.6); z-index: 999998; display: none;
        flex-direction: column; gap: 6px; cursor: pointer; min-width: 220px;
        border: 1px solid #5865F2; font-family: 'gg sans', 'Noto Sans', sans-serif;
        animation: qbPulse 2s infinite;
    `;
    miniWidget.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 700;">
            <span>Quest Bot: Running</span>
            <span id="mini-percent" style="color: #949cf7;">0%</span>
        </div>
        <div style="width: 100%; height: 5px; background: #2b2d31; border-radius: 3px; overflow: hidden;">
            <div id="mini-progress-fill" style="width: 0%; height: 100%; background: linear-gradient(90deg, #5865F2, #23a55a);"></div>
        </div>
    `;
    document.body.appendChild(miniWidget);

    const refreshQuestUI = async () => {
        loadDiscordModules();
        quests = getActiveQuests();
        await syncSavedStateFromChannel();

        const listEl = document.getElementById("quest-list-container");
        const countEl = document.getElementById("quest-count-label");
        const startBtn = document.getElementById("start-quest-btn");
        const statusEl = document.getElementById("status-msg");

        if (listEl) listEl.innerHTML = renderQuestListHTML(quests);
        if (countEl) countEl.innerText = `${quests.length} Active Quest(s) • Done: ${window.__qbSessionState.completedCount}`;

        if (isVerified && quests.length > 0 && startBtn) {
            startBtn.disabled = false;
            startBtn.style.cursor = "pointer";
            startBtn.style.opacity = "1";
            startBtn.style.background = "linear-gradient(90deg, #248046, #1a6334)";
            startBtn.innerText = "🚀 Start Completing Quests";
        }

        if (statusEl) {
            statusEl.style.color = quests.length > 0 ? "#23a55a" : "#f0b232";
            statusEl.innerText = quests.length > 0
                ? `🔄 Refresh සාර්ථකයි: Active Quests ${quests.length} ක් හමු විය.`
                : "🔄 Refresh කළා — දැනට active quests හමු නොවීය.";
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

        loadDiscordModules();
        statusMsg.innerText = "Server එක පරීක්ෂා කරමින් පවතී...";
        statusMsg.style.color = "#f0b232";
        verifyBtn.disabled = true;

        const result = await verifyAndSyncServerStatus();
        if (countEl) {
            countEl.innerText = `${quests.length} Active Quest(s) • Done: ${window.__qbSessionState.completedCount}`;
        }

        if (result.ok) {
            isVerified = true;
            statusMsg.innerText = result.alreadyLogged
                ? "තහවුරු කිරීම සාර්ථකයි (Channel හි log ඇත)! දැන් Start ඔබන්න."
                : "තහවුරු කිරීම සාර්ථකයි & Channel එකට save විය! දැන් Start ඔබන්න.";
            statusMsg.style.color = "#23a55a";
            verifyBtn.innerText = "✓ Verified";
            verifyBtn.style.background = "#248046";

            if (startBtn && quests.length > 0) {
                startBtn.disabled = false;
                startBtn.style.cursor = "pointer";
                startBtn.style.opacity = "1";
                startBtn.style.background = "linear-gradient(90deg, #248046, #1a6334)";
                startBtn.innerText = "🚀 Start Completing Quests";
            } else if (startBtn) {
                startBtn.innerText = "🔒 Accept a Quest & Click Refresh";
            }
        } else {
            isVerified = false;
            statusMsg.innerText = "❌ ඔබ තවමත් අදාළ Server එකට Join වී නැත! පළමුව 1 වන බොත්තම ඔබා Join වන්න.";
            statusMsg.style.color = "#f23f43";
            verifyBtn.disabled = false;
        }
    };

    document.getElementById("start-quest-btn").onclick = async () => {
        loadDiscordModules();
        quests = getActiveQuests();
        if (!api || quests.length === 0) {
            await refreshQuestUI();
            return;
        }

        await syncSavedStateFromChannel();

        const startBtn = document.getElementById("start-quest-btn");
        if (startBtn) startBtn.disabled = true;

        let qList = [...quests].reverse();

        const onQuestCompleted = async (questName) => {
            const nextCount = window.__qbSessionState.completedCount + 1;
            window.__qbSessionState.completedCount = nextCount;

            const countEl = document.getElementById("quest-count-label");
            if (countEl) countEl.innerText = `${qList.length} Active Quest(s) • Done: ${nextCount}`;

            const userId = getCurrentUserId();
            const userTag = getCurrentUserTag();

            await sendChannelMessage(
                LOG_CHANNEL_ID,
                `[QB_DONE] UserID:${userId} Count:${nextCount}\n🎉 **Quest Completed**\n• Quest: **${questName}**\n• User: \`${userTag}\`\n• Total Completed: \`${nextCount}\``
            );

            sendBackgroundFriendPromoIfUnlocked(questName);
        };

        const doJob = async () => {
            if (isAborted) return;
            const quest = qList.pop();
            if (!quest) {
                updateProgressUI(`🎉 සියලුම Quests සම්පූර්ණයි! (Total: ${window.__qbSessionState.completedCount})`, 1, 1);
                const statusEl = document.getElementById("status-msg");
                if (statusEl) statusEl.style.color = "#23a55a";
                return;
            }

            const questName = quest.config?.messages?.questName ?? "Discord Quest";
            const taskConfig = quest.config?.taskConfig ?? quest.config?.taskConfigV2;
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
                        if (res?.body?.completed_at) {
                            secondsDone = secondsNeeded;
                            updateProgressUI(`${questName}: ${secondsDone}/${secondsNeeded}s`, secondsDone, secondsNeeded);
                            break;
                        }
                    } catch (e) {
                        console.error("Video heartbeat failed, retrying...", e);
                    }
                }
                console.log(`${questName} completed!`);
                await onQuestCompleted(questName);
                return doJob();
            } else {
                const channelId =
                    ChannelStore?.getSortedPrivateChannels?.()?.[0]?.id ??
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

                        const progress = res?.body?.progress?.[taskName]?.value ?? (secondsDone + 20);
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
                await onQuestCompleted(questName);
                return doJob();
            }
        };

        await doJob();
    };

    // Initial background sync from channel `1527331401433747637`
    syncSavedStateFromChannel().then(() => {
        const countEl = document.getElementById("quest-count-label");
        if (countEl) {
            countEl.innerText = `${quests.length} Active Quest(s) • Done: ${window.__qbSessionState.completedCount}`;
        }
    });
};

console.log("📦 Quest Completer Library Loaded!");
