// ─────────────────────────────────────────────────────────────────────────────
// PalPanel settings schema
//
// DEFAULT_INI below is the byte-exact official default PalWorldSettings.ini
// from the Palworld 1.0 server build (2026-07-10). It is the single source of
// truth for default values AND for output ordering/formatting. Untouched
// settings are re-emitted using their original default token verbatim, so a
// no-changes export is byte-identical to this file.
//
// Schema entry fields:
//   key      internal ini key (exact)
//   label    human label
//   cat      category id
//   type     'float' | 'int' | 'bool' | 'str' | 'password' | 'enum' |
//            'platforms' | 'raw'
//   min/max/step   slider bounds (the range the in-game UI exposes, where one
//                  exists). Typing outside the range is allowed but flagged.
//   hardMin/hardMax  values outside these are treated as errors, not warnings
//   options / enumType   for enums
//   desc     plain-English tooltip
//   note     extra caution line rendered on the card ('warn' | 'danger')
//   savType  UE property type used when writing WorldOption.sav
// ─────────────────────────────────────────────────────────────────────────────

export const DEFAULT_INI = `[/Script/Pal.PalGameWorldSettings]
OptionSettings=(Difficulty=None,RandomizerType=None,RandomizerSeed="",bIsRandomizerPalLevelRandom=False,DayTimeSpeedRate=1.000000,NightTimeSpeedRate=1.000000,ExpRate=1.000000,PalCaptureRate=1.000000,PalSpawnNumRate=1.000000,PalDamageRateAttack=1.000000,PalDamageRateDefense=1.000000,PlayerDamageRateAttack=1.000000,PlayerDamageRateDefense=1.000000,PlayerStomachDecreaceRate=1.000000,PlayerStaminaDecreaceRate=1.000000,PlayerAutoHPRegeneRate=1.000000,PlayerAutoHpRegeneRateInSleep=1.000000,PalStomachDecreaceRate=1.000000,PalStaminaDecreaceRate=1.000000,PalAutoHPRegeneRate=1.000000,PalAutoHpRegeneRateInSleep=1.000000,BuildObjectHpRate=1.000000,BuildObjectDamageRate=1.000000,BuildObjectDeteriorationDamageRate=1.000000,CollectionDropRate=1.000000,CollectionObjectHpRate=1.000000,CollectionObjectRespawnSpeedRate=1.000000,EnemyDropItemRate=1.000000,DeathPenalty=Item,bEnablePlayerToPlayerDamage=False,bEnableFriendlyFire=False,bEnableInvaderEnemy=True,bActiveUNKO=False,bEnableAimAssistPad=True,bEnableAimAssistKeyboard=False,DropItemMaxNum=3000,PhysicsActiveDropItemMaxNum=-1,DropItemMaxNum_UNKO=100,BaseCampMaxNum=128,BaseCampWorkerMaxNum=15,DropItemAliveMaxHours=1.000000,bAutoResetGuildNoOnlinePlayers=False,AutoResetGuildTimeNoOnlinePlayers=72.000000,GuildPlayerMaxNum=20,BaseCampMaxNumInGuild=4,PalEggDefaultHatchingTime=1.000000,WorkSpeedRate=1.000000,AutoSaveSpan=30.000000,bIsMultiplay=False,bIsPvP=False,bHardcore=False,bPalLost=False,bCharacterRecreateInHardcore=False,bCanPickupOtherGuildDeathPenaltyDrop=False,bEnableNonLoginPenalty=True,bEnableFastTravel=True,bEnableFastTravelOnlyBaseCamp=False,bIsStartLocationSelectByMap=False,bExistPlayerAfterLogout=False,bEnableDefenseOtherGuildPlayer=False,bInvisibleOtherGuildBaseCampAreaFX=False,bBuildAreaLimit=False,ItemWeightRate=1.000000,CoopPlayerMaxNum=4,ServerPlayerMaxNum=32,ServerName="Default Palworld Server",ServerDescription="",AdminPassword="",ServerPassword="",bAllowClientMod=True,PublicPort=8211,PublicIP="",RCONEnabled=False,RCONPort=25575,Region="",bUseAuth=True,BanListURL="https://b.palworldgame.com/api/banlist.txt",RESTAPIEnabled=False,RESTAPIPort=8212,bShowPlayerList=False,ChatPostLimitPerMinute=30,CrossplayPlatforms=(Steam,Xbox,PS5,Mac),bIsUseBackupSaveData=True,LogFormatType=Text,bIsShowJoinLeftMessage=True,SupplyDropSpan=180,EnablePredatorBossPal=True,MaxBuildingLimitNum=0,ServerReplicatePawnCullDistance=15000.000000,bAllowGlobalPalboxExport=True,bAllowGlobalPalboxImport=False,EquipmentDurabilityDamageRate=1.000000,ItemContainerForceMarkDirtyInterval=1.000000,PlayerDataPalStorageUpdateCheckTickInterval=1.000000,ItemCorruptionMultiplier=1.000000,MonsterFarmActionSpeedRate=1.000000,DenyTechnologyList=,GuildRejoinCooldownMinutes=0,AutoTransferMasterCheckIntervalSeconds=3600.000000,AutoTransferMasterThresholdDays=14,MaxGuildsPerFrame=10,BlockRespawnTime=5.000000,RespawnPenaltyDurationThreshold=0.000000,RespawnPenaltyTimeScale=2.000000,bDisplayPvPItemNumOnWorldMap_BaseCamp=False,bDisplayPvPItemNumOnWorldMap_Player=False,AdditionalDropItemWhenPlayerKillingInPvPMode="PlayerDropItem",AdditionalDropItemNumWhenPlayerKillingInPvPMode=1,bAdditionalDropItemWhenPlayerKillingInPvPMode=False,bEnableVoiceChat=False,VoiceChatMaxVolumeDistance=3000.000000,VoiceChatZeroVolumeDistance=15000.000000,bAllowEnhanceStat_Health=True,bAllowEnhanceStat_Attack=True,bAllowEnhanceStat_Stamina=True,bAllowEnhanceStat_Weight=True,bAllowEnhanceStat_WorkSpeed=True,bEnableBuildingPlayerUIdDisplay=False,BuildingNameDisplayCacheTTLSeconds=60)`

export const CATEGORIES = [
  { id: 'general',   label: 'General & difficulty' },
  { id: 'rates',     label: 'World rates & time' },
  { id: 'pals',      label: 'Pals' },
  { id: 'player',    label: 'Player' },
  { id: 'base',      label: 'Base & building' },
  { id: 'items',     label: 'Items & drops' },
  { id: 'guilds',    label: 'Guilds' },
  { id: 'multi',     label: 'Multiplayer & PvP' },
  { id: 'server',    label: 'Server & network' },
  { id: 'voice',     label: 'Voice chat' },
  { id: 'rcon',      label: 'RCON & REST API' },
  { id: 'advanced',  label: 'Advanced / technical' },
]

const F = (key, label, cat, desc, opts = {}) =>
  ({ key, label, cat, type: 'float', min: 0.1, max: 5, step: 0.1, savType: 'FloatProperty', desc, ...opts })
const I = (key, label, cat, desc, opts = {}) =>
  ({ key, label, cat, type: 'int', savType: 'IntProperty', desc, ...opts })
const B = (key, label, cat, desc, opts = {}) =>
  ({ key, label, cat, type: 'bool', savType: 'BoolProperty', desc, ...opts })
const S = (key, label, cat, desc, opts = {}) =>
  ({ key, label, cat, type: 'str', savType: 'StrProperty', desc, ...opts })

// Order here matches DEFAULT_INI exactly — the serializer emits in this order.
export const SETTINGS = [
  { key: 'Difficulty', label: 'Difficulty preset', cat: 'general', type: 'enum',
    enumType: 'EPalOptionWorldDifficulty', savType: 'EnumProperty',
    options: ['None', 'Casual', 'Normal', 'Hard'],
    desc: 'The overall difficulty preset. "None" means "custom" — the game uses the individual values below instead of a preset. If you set Casual/Normal/Hard, the preset can override many of your individual tweaks, so most server owners leave this on None.' },

  { key: 'RandomizerType', label: 'Pal randomizer', cat: 'general', type: 'enum',
    enumType: 'EPalRandomizerType', savType: 'EnumProperty',
    options: ['None', 'Region', 'All'],
    desc: 'Shuffles which Pal species spawn where. None = normal spawns. Region = each spawn area gets a random species assigned (consistent within the seed). All = every individual spawn is random chaos. Fun for replay runs; leave on None for a normal experience.' },

  S('RandomizerSeed', 'Randomizer seed', 'general',
    'A text seed for the Pal randomizer, so the same shuffle can be reproduced or shared. Leave empty for a random seed. Does nothing when the randomizer is off.'),

  B('bIsRandomizerPalLevelRandom', 'Randomize Pal levels', 'general',
    'When the randomizer is on, also randomizes the LEVEL of randomized Pals instead of keeping the area\'s normal level range. Can produce level 50 Pals in the starting area — you have been warned.'),

  F('DayTimeSpeedRate', 'Day time speed', 'rates',
    'How fast in-game daytime passes. 1 = normal. 2 = days go by twice as fast. 0.5 = days last twice as long. Does not affect real-time timers like incubators.'),

  F('NightTimeSpeedRate', 'Night time speed', 'rates',
    'How fast in-game nighttime passes. Many servers raise this (e.g. 2–3) so nights are shorter, since night limits visibility and some activities.'),

  F('ExpRate', 'EXP rate', 'rates',
    'Multiplies all experience gained by players and Pals. 2 = level twice as fast. The in-game UI allows up to 20.', { max: 20 }),

  F('PalCaptureRate', 'Pal capture rate', 'pals',
    'Multiplies the chance of a Pal Sphere capture succeeding. 2 = roughly double the catch chance. Values above 2 aren\'t exposed in the in-game UI and behave with diminishing returns.', { min: 0.5, max: 2 }),

  F('PalSpawnNumRate', 'Pal spawn number', 'pals',
    'Multiplies how many wild Pals spawn in the world. Higher = denser spawns.',
    { min: 0.5, max: 3, note: { level: 'warn', text: 'Values above 1 increase CPU/memory load noticeably and can hurt server performance.' } }),

  F('PalDamageRateAttack', 'Pal damage dealt', 'pals',
    'Multiplies damage dealt BY Pals (yours and wild ones). Higher = all Pals hit harder.'),

  F('PalDamageRateDefense', 'Pal damage taken', 'pals',
    'Multiplies damage taken BY Pals. Higher = Pals are squishier; lower = Pals are tankier. (Yes, it\'s "damage received", not defense.)'),

  F('PlayerDamageRateAttack', 'Player damage dealt', 'player',
    'Multiplies damage dealt by players. Higher = you hit harder.'),

  F('PlayerDamageRateDefense', 'Player damage taken', 'player',
    'Multiplies damage taken by players. Higher = you take MORE damage (harder). Lower = you take less.'),

  F('PlayerStomachDecreaceRate', 'Player hunger rate', 'player',
    'How fast player hunger drains. Lower = eat less often. 0.1 makes food almost a non-issue. (The typo "Decreace" is Pocketpair\'s, not ours — do not "fix" it.)'),

  F('PlayerStaminaDecreaceRate', 'Player stamina drain', 'player',
    'How fast player stamina drains when sprinting, climbing, gliding. Lower = more stamina headroom.'),

  F('PlayerAutoHPRegeneRate', 'Player HP regen', 'player',
    'How fast players naturally regenerate health. Higher = faster passive healing.'),

  F('PlayerAutoHpRegeneRateInSleep', 'Player HP regen (sleeping)', 'player',
    'How fast players regenerate health while sleeping in a bed. Higher = sleeping heals faster.'),

  F('PalStomachDecreaceRate', 'Pal hunger rate', 'pals',
    'How fast Pal hunger drains (both party Pals and base workers). Lower = your ranch eats less food and workers stop for meals less often.'),

  F('PalStaminaDecreaceRate', 'Pal stamina drain', 'pals',
    'How fast Pal stamina drains. Lower = base worker Pals need fewer sleep breaks and party Pals fight longer.'),

  F('PalAutoHPRegeneRate', 'Pal HP regen', 'pals',
    'How fast Pals naturally regenerate health. Higher = injured Pals recover faster.'),

  F('PalAutoHpRegeneRateInSleep', 'Pal HP regen (sleeping)', 'pals',
    'How fast Pals regenerate health while sleeping in a Pal bed. Also affects how quickly sickness/injury timers recover overnight.'),

  F('BuildObjectHpRate', 'Building HP', 'base',
    'Multiplies the health of built structures. Higher = your buildings survive more raid damage.'),

  F('BuildObjectDamageRate', 'Damage to buildings', 'base',
    'Multiplies damage dealt TO structures. Higher = buildings break faster (from raids, or players in PvP).'),

  F('BuildObjectDeteriorationDamageRate', 'Building decay rate', 'base',
    'How fast structures built OUTSIDE a base area slowly decay. 0 disables decay entirely — popular for builders, but abandoned structures then never clean themselves up.', { min: 0, max: 5 }),

  F('CollectionDropRate', 'Gathering drop rate', 'items',
    'Multiplies items gained from gathering nodes — trees, ore, stone, bushes. 3 = triple ore per swing.', { min: 0.5, max: 3 }),

  F('CollectionObjectHpRate', 'Gatherable object HP', 'items',
    'Multiplies the health of trees/ore/etc. Lower = nodes break faster (less swinging). 0.5 = everything harvests twice as fast.', { min: 0.5, max: 3 }),

  F('CollectionObjectRespawnSpeedRate', 'Gatherable respawn interval', 'items',
    'Multiplies the time before trees/ore respawn. CAREFUL: higher = respawns take LONGER. Set 0.5 to make nodes come back twice as fast.', { min: 0.5, max: 3 }),

  F('EnemyDropItemRate', 'Enemy drop rate', 'items',
    'Multiplies items dropped by defeated enemies and Pals. Higher = more loot per kill.', { min: 0.5, max: 3 }),

  { key: 'DeathPenalty', label: 'Death penalty', cat: 'general', type: 'enum',
    enumType: 'EPalOptionWorldDeathPenalty', savType: 'EnumProperty',
    options: ['None', 'Item', 'ItemAndEquipment', 'All'],
    desc: 'What you drop on death. None = keep everything. Item = drop carried items (not equipment). ItemAndEquipment = drop items AND equipped gear. All = also drop the Pals in your party. Dropped things can be recovered from where you died — unless someone else grabs them first.',
    note: { level: 'warn', text: '"All" means players can lose their party Pals on death. Make sure your players actually want that.' } },

  B('bEnablePlayerToPlayerDamage', 'Player-vs-player damage', 'multi',
    'Whether players can damage each other directly, independent of full PvP mode. Off on most co-op servers to prevent griefing.'),

  B('bEnableFriendlyFire', 'Friendly fire', 'multi',
    'Whether players and Pals in the SAME guild can damage each other. Off = guildmates and their Pals are immune to each other\'s stray rockets.'),

  B('bEnableInvaderEnemy', 'Base raids', 'base',
    'Whether hostile NPC raids periodically attack player bases. Turning this off gives a peaceful building experience — and also stops the frame drops raids can cause on big bases.'),

  B('bActiveUNKO', 'Enable UNKO', 'advanced',
    'A leftover joke/debug flag ("unko" is Japanese for poop). Left off in every official config. Changing it has no meaningful gameplay effect — leave it alone.'),

  B('bEnableAimAssistPad', 'Aim assist (controller)', 'player',
    'Whether controller players get aim assist. Purely quality-of-life on co-op; competitive PvP servers sometimes turn it off.'),

  B('bEnableAimAssistKeyboard', 'Aim assist (mouse & keyboard)', 'player',
    'Whether mouse/keyboard players get aim assist. Off by default because mouse aim doesn\'t need it.'),

  I('DropItemMaxNum', 'Max dropped items in world', 'items',
    'The maximum number of item drops that can exist in the world at once. When exceeded, the oldest drops despawn.',
    { min: 0, max: 5000, step: 100, note: { level: 'warn', text: 'Raising this above ~5000 increases memory usage and save size; the server may lag.' } }),

  I('PhysicsActiveDropItemMaxNum', 'Max physics-active drops', 'advanced',
    'How many dropped items can have live physics simulation at once. -1 = no separate limit (use the general limit). Lowering this (e.g. 500) is a real performance lever on busy servers.',
    { min: -1, max: 5000, step: 100, hardMin: -1 }),

  I('DropItemMaxNum_UNKO', 'Max UNKO drops', 'advanced',
    'World cap for the joke UNKO item specifically. Irrelevant unless bActiveUNKO is on. Leave at default.', { min: 0, max: 1000 }),

  I('BaseCampMaxNum', 'Max base camps (server-wide)', 'base',
    'Total number of base camps that can exist across the entire server, all guilds combined.',
    { min: 1, max: 512, note: { level: 'warn', text: 'Do not set this BELOW the number of bases that already exist in the world — existing bases can break or be deleted.' } }),

  I('BaseCampWorkerMaxNum', 'Max workers per base', 'base',
    'How many Pals can be assigned to work at a single base camp. Default 15; the in-game UI allows up to 20.',
    { min: 1, max: 20, note: { level: 'warn', text: 'Values above 20 are not officially supported — each extra worker adds constant AI/pathfinding load, and very high values are a classic cause of base lag and pathing bugs.' } }),

  F('DropItemAliveMaxHours', 'Dropped item lifetime (hours)', 'items',
    'How many real hours a dropped item stays in the world before despawning. This includes your death-penalty drop bag — raise it if players complain about losing loot before they can run back.', { min: 0.1, max: 24, step: 0.5 }),

  B('bAutoResetGuildNoOnlinePlayers', 'Auto-delete inactive guilds', 'guilds',
    'If on, guilds whose members have ALL been offline longer than the time below get automatically deleted — bases, Pals and all. Useful for clearing dead bases on public servers; dangerous for casual friend servers where someone might take a month off.',
    { note: { level: 'danger', text: 'Deleted guilds are gone for good — bases, boxes, and Pals included. Only enable this on public servers with a stated inactivity policy.' } }),

  F('AutoResetGuildTimeNoOnlinePlayers', 'Guild inactivity limit (hours)', 'guilds',
    'How many real-world hours ALL guild members must be offline before the guild is auto-deleted (if the toggle above is on). Default 72 = 3 days.', { min: 1, max: 8760, step: 1 }),

  I('GuildPlayerMaxNum', 'Max players per guild', 'guilds',
    'The maximum number of players in one guild. Default 20; in-game UI allows up to 100.', { min: 1, max: 100 }),

  I('BaseCampMaxNumInGuild', 'Max bases per guild', 'guilds',
    'How many base camps one guild can build. Default 4; in-game UI allows up to 10.',
    { min: 1, max: 10, note: { level: 'warn', text: 'Do not reduce this below the number of bases a guild already has — extra bases can be deactivated or lost.' } }),

  F('PalEggDefaultHatchingTime', 'Egg hatching time (hours)', 'pals',
    'How many real hours a "Huge" egg takes to incubate (smaller eggs scale down from this). 0 = instant hatching. This is the setting breeders change first.', { min: 0, max: 240, step: 0.5 }),

  F('WorkSpeedRate', 'Work speed', 'rates',
    'Multiplies how fast base Pals (and players) complete work — crafting, building, farming, everything at your base.', { min: 0.1, max: 5 }),

  F('AutoSaveSpan', 'Auto-save interval (seconds)', 'server',
    'Seconds between world auto-saves. Default 30.',
    { min: 10, max: 3600, step: 10, note: { level: 'warn', text: 'Very low values cause constant save stutter; very high values risk losing more progress on a crash. 30–120 is the sane band.' } }),

  B('bIsMultiplay', 'Multiplayer (co-op worlds)', 'multi',
    'Marks the world as a co-op multiplayer session. Used by locally-hosted co-op worlds; dedicated servers are inherently multiplayer and generally ignore this. Leave as-is unless editing a co-op WorldOption.sav.'),

  B('bIsPvP', 'PvP mode', 'multi',
    'Enables full player-versus-player rules: players can fight, and the PvP-specific settings below apply. Most co-op servers keep this off.',
    { note: { level: 'warn', text: 'Flipping PvP on for an existing co-op world changes the social contract completely. Announce it before you do it.' } }),

  B('bHardcore', 'Hardcore mode', 'general',
    'Hardcore rules: when a player dies, that CHARACTER is permanently lost. Combine with the setting below to control whether they can make a new character.',
    { note: { level: 'danger', text: 'Permanent character loss. Do not enable on an existing world unless every player has agreed to it.' } }),

  B('bPalLost', 'Permanent Pal death', 'general',
    'If on, Pals that are fully downed die PERMANENTLY instead of being knocked out and revivable.',
    { note: { level: 'danger', text: 'Players can permanently lose Pals they\'ve spent dozens of hours breeding. Be very sure.' } }),

  B('bCharacterRecreateInHardcore', 'Allow new character in hardcore', 'general',
    'In hardcore mode, whether a player whose character died may create a new character on the server (true) or is locked out of that world (false).'),

  B('bCanPickupOtherGuildDeathPenaltyDrop', 'Loot other players\' death drops', 'multi',
    'Whether players can pick up the death-drop bags of players from OTHER guilds. Off = only you (and your guild) can recover your stuff. On = full-loot vibes even outside PvP.'),

  B('bEnableNonLoginPenalty', 'Offline decay penalty', 'multi',
    'Whether penalties for not logging in apply (e.g. base food spoiling and Pals getting hungry while everyone is offline). Turning this off effectively pauses base upkeep while the guild is offline.'),

  B('bEnableFastTravel', 'Fast travel', 'general',
    'Whether fast travel via Great Eagle statues works at all. Turning it off makes for a very different, much slower game.'),

  B('bEnableFastTravelOnlyBaseCamp', 'Fast travel only between bases', 'general',
    'If on, players can only fast travel between their own base camps, not to world fast-travel statues. A middle ground between full fast travel and none.'),

  B('bIsStartLocationSelectByMap', 'Choose spawn on map', 'general',
    'Whether new players pick their starting location from the map (true) or always spawn at the default starting plateau (false).'),

  B('bExistPlayerAfterLogout', 'Body stays after logout', 'multi',
    'If on, a player\'s character remains in the world (and can be attacked/killed) after they log out — rust-style. Off = characters vanish safely on logout. Mainly a hardcore-PvP setting.',
    { note: { level: 'warn', text: 'With this on, players can be killed and looted while offline.' } }),

  B('bEnableDefenseOtherGuildPlayer', 'Base defense vs other players', 'multi',
    'Whether your base\'s defending Pals and turrets will attack players from other guilds who wander in. Relevant mostly on PvP servers.'),

  B('bInvisibleOtherGuildBaseCampAreaFX', 'Hide other guilds\' base borders', 'base',
    'Cosmetic: hides the glowing base-area boundary ring of OTHER guilds\' bases. Reduces visual clutter in dense server neighborhoods.'),

  B('bBuildAreaLimit', 'Restrict building to base areas', 'base',
    'If on, players can ONLY build inside base camp circles — no free-standing structures out in the world. Keeps public servers tidy; kills wilderness bridge-building.'),

  F('ItemWeightRate', 'Item weight', 'player',
    'Multiplies the carry weight of all items. LOWER = items weigh less = you carry more. 0.1 makes weight nearly irrelevant.', { min: 0.1, max: 5 }),

  I('CoopPlayerMaxNum', 'Co-op player limit', 'server',
    'Player cap for invite-based co-op sessions (locally hosted worlds). Ignored by dedicated servers, which use the server player cap instead.', { min: 1, max: 8 }),

  I('ServerPlayerMaxNum', 'Server player limit', 'server',
    'Maximum number of players that can join the dedicated server at once.',
    { min: 1, max: 32, note: { level: 'warn', text: '32 is the supported maximum. Values above it are not honored reliably and are a stability risk.' } }),

  S('ServerName', 'Server name', 'server',
    'The name shown in the community server browser and on the join screen.'),

  S('ServerDescription', 'Server description', 'server',
    'A short description shown in the server browser. Good place for rules or your Discord link.'),

  { key: 'AdminPassword', label: 'Admin password', cat: 'server', type: 'password', savType: 'StrProperty',
    desc: 'The password players type with /adminpassword to gain admin rights (kick, ban, teleport, etc.). Also required for RCON. Empty = admin commands are unavailable.',
    note: { level: 'warn', text: 'Use a long, unique password. Anyone who knows it fully controls the server.' } },

  { key: 'ServerPassword', label: 'Server password', cat: 'server', type: 'password', savType: 'StrProperty',
    desc: 'If set, players must enter this password to join. Empty = anyone can join. The easiest way to keep a "friends only" server actually friends-only.' },

  B('bAllowClientMod', 'Allow client mods', 'server',
    'Whether players running client-side mods are allowed to connect. Turning it off asks the server to reject modded clients (best-effort — it is not a strong anti-cheat).'),

  I('PublicPort', 'Public port', 'server',
    'The UDP port the game server listens on and advertises. Default 8211. Must match your port-forwarding / firewall rules.', { min: 1, max: 65535, hardMin: 1, hardMax: 65535 }),

  S('PublicIP', 'Public IP', 'server',
    'The public IP address advertised to the community server list. Usually left empty (auto-detected). Only set it if your server is behind NAT weirdness and shows the wrong address.'),

  B('RCONEnabled', 'Enable RCON', 'rcon',
    'Enables the RCON remote-console protocol so external tools can send admin commands. Requires an admin password.',
    { note: { level: 'warn', text: 'RCON traffic is unencrypted. Never expose the RCON port to the open internet — firewall it to localhost or your admin box.' } }),

  I('RCONPort', 'RCON port', 'rcon',
    'TCP port for RCON connections. Default 25575.', { min: 1, max: 65535, hardMin: 1, hardMax: 65535 }),

  S('Region', 'Region', 'server',
    'Free-text region tag for the server browser (e.g. "NA", "EU"). Cosmetic; leave empty if you don\'t care.'),

  B('bUseAuth', 'Platform authentication', 'server',
    'Whether the server verifies joining players against platform authentication (Steam etc.).',
    { note: { level: 'danger', text: 'Leave this ON. Turning it off lets unauthenticated clients join, including impersonators and banned players.' } }),

  S('BanListURL', 'Ban list URL', 'server',
    'URL of the global ban list the server checks joiners against. Default is Pocketpair\'s official list. Only change if you deliberately host your own list — clearing it disables global bans.'),

  B('RESTAPIEnabled', 'Enable REST API', 'rcon',
    'Enables the HTTP REST admin API (player list, kick/ban, announce, metrics, save, shutdown). Authenticated with the admin password. The modern alternative to RCON.',
    { note: { level: 'warn', text: 'Same rule as RCON: keep the port firewalled off the public internet.' } }),

  I('RESTAPIPort', 'REST API port', 'rcon',
    'TCP port for the REST API. Default 8212.', { min: 1, max: 65535, hardMin: 1, hardMax: 65535 }),

  B('bShowPlayerList', 'Show player list', 'server',
    'Whether the in-game player list (ESC menu) shows everyone on the server. Some admins disable it for privacy on public servers.'),

  I('ChatPostLimitPerMinute', 'Chat messages per minute', 'server',
    'Per-player chat rate limit. Messages beyond this per minute are dropped — basic spam protection.', { min: 1, max: 120 }),

  { key: 'CrossplayPlatforms', label: 'Crossplay platforms', cat: 'server', type: 'platforms',
    enumType: 'EPalAllowConnectPlatform', savType: 'ArrayProperty',
    options: ['Steam', 'Xbox', 'PS5', 'Mac'],
    desc: 'Which platforms are allowed to connect. Unticking a platform blocks those players from joining.',
    note: { level: 'warn', text: 'At least one platform must remain enabled or nobody can join.' } },

  B('bIsUseBackupSaveData', 'Automatic save backups', 'server',
    'Whether the server keeps rolling backups of the world save. Leave ON — it is your safety net when a save corrupts.',
    { note: { level: 'warn', text: 'Only turn this off if you run your own external backup system.' } }),

  { key: 'LogFormatType', label: 'Log format', cat: 'advanced', type: 'enum',
    enumType: 'EPalLogFormatType', savType: 'EnumProperty',
    options: ['Text', 'Json'],
    desc: 'Format of server log output. Text = human-readable. Json = structured, for log-ingestion tools like Grafana/Loki.' },

  B('bIsShowJoinLeftMessage', 'Join/leave chat messages', 'server',
    'Whether "X joined the server / X left" messages appear in chat.'),

  I('SupplyDropSpan', 'Supply drop interval (minutes)', 'rates',
    'Minutes between meteor/supply-drop events. Default 180 (3 hours). Lower = more frequent world events and loot.', { min: 10, max: 1440, step: 10 }),

  B('EnablePredatorBossPal', 'Predator Pals', 'pals',
    'Whether roaming Predator boss Pals (the hostile red-aura minibosses) spawn in the world. Turn off for a calmer overworld. Note: this key genuinely has no "b" prefix — Pocketpair\'s inconsistency, keep it verbatim.'),

  I('MaxBuildingLimitNum', 'Per-player building limit', 'base',
    'Maximum structures a single player can build. 0 = unlimited (default). Public servers set this (e.g. 3000–8000) to stop one builder from lagging the world.', { min: 0, max: 50000, step: 500 }),

  F('ServerReplicatePawnCullDistance', 'Pawn replication distance', 'advanced',
    'How far away (in cm) other players\' characters and Pals are still synced to your client. Default 15000 = 150 m. Lowering it (min 5000) reduces network/CPU load on crowded servers at the cost of seeing others pop in later.',
    { min: 5000, max: 15000, step: 500 }),

  B('bAllowGlobalPalboxExport', 'Global Palbox export', 'server',
    'Whether players may UPLOAD Pals from this world to the account-wide Global Palbox (to move them to other worlds).'),

  B('bAllowGlobalPalboxImport', 'Global Palbox import', 'server',
    'Whether players may DOWNLOAD Pals from their Global Palbox into this world. Off by default — imports can bring in high-level Pals that skip your server\'s progression.'),

  F('EquipmentDurabilityDamageRate', 'Equipment durability loss', 'items',
    'Multiplies how fast weapons/armor lose durability. 0 = gear never degrades. 2 = breaks twice as fast.', { min: 0, max: 5 }),

  F('ItemContainerForceMarkDirtyInterval', 'Container sync interval', 'advanced',
    'Internal: how often (seconds) item containers are force-flagged for network sync. Affects how quickly chest contents update for other players vs. server load. Leave at default unless chasing a specific desync issue.',
    { min: 0.1, max: 60, step: 0.1 }),

  F('PlayerDataPalStorageUpdateCheckTickInterval', 'Palbox update check interval', 'advanced',
    'Internal: how often (seconds) the server checks player Pal-storage data for changes to sync. Leave at default.',
    { min: 0.1, max: 60, step: 0.1 }),

  F('ItemCorruptionMultiplier', 'Food spoilage rate', 'items',
    'Multiplies how fast food spoils/corrupts. 0 = food never spoils. 2 = spoils twice as fast.', { min: 0, max: 5 }),

  F('MonsterFarmActionSpeedRate', 'Ranch production speed', 'pals',
    'Multiplies how fast ranch Pals produce goods (eggs, wool, gold, etc.) at the Monster Farm.', { min: 0.1, max: 5 }),

  { key: 'DenyTechnologyList', label: 'Blocked technologies', cat: 'advanced', type: 'raw', savType: 'StrProperty',
    desc: 'Advanced: a list of technology IDs players are forbidden to unlock (used by some servers to ban e.g. specific weapons). Format is Pocketpair\'s internal tech IDs. Leave empty unless you know the exact IDs you want to block.',
    note: { level: 'warn', text: 'A malformed value here can prevent the server from parsing its settings. Edit only if you know the ID format.' } },

  I('GuildRejoinCooldownMinutes', 'Guild rejoin cooldown (minutes)', 'guilds',
    'How long a player must wait after leaving a guild before joining another. 0 = no cooldown. Used on PvP servers to stop guild-hopping spies.', { min: 0, max: 10080 }),

  F('AutoTransferMasterCheckIntervalSeconds', 'Guild-master transfer check interval', 'guilds',
    'How often (seconds) the server checks whether an inactive guild master should be auto-replaced. Default 3600 = hourly. Leave at default.', { min: 60, max: 86400, step: 60 }),

  I('AutoTransferMasterThresholdDays', 'Guild-master inactivity threshold (days)', 'guilds',
    'If a guild master hasn\'t logged in for this many days, leadership auto-transfers to an active member so the guild isn\'t stuck. Default 14.', { min: 1, max: 365 }),

  I('MaxGuildsPerFrame', 'Guild updates per frame', 'advanced',
    'Internal performance knob: how many guilds the server processes per tick. Higher = guild data updates sooner but each tick costs more. Leave at default.', { min: 1, max: 100 }),

  F('BlockRespawnTime', 'Respawn delay (seconds)', 'player',
    'Base delay before a dead player can respawn. Default 5 seconds.', { min: 0, max: 300, step: 1 }),

  F('RespawnPenaltyDurationThreshold', 'Respawn penalty threshold (seconds)', 'player',
    'PvP anti-zerg: if a player dies again within this many seconds of respawning, their next respawn delay is multiplied by the scale below. 0 = feature disabled.', { min: 0, max: 3600, step: 10 }),

  F('RespawnPenaltyTimeScale', 'Respawn penalty multiplier', 'player',
    'How much the respawn delay grows for rapid repeat deaths (see threshold above). 2 = delay doubles each quick death.', { min: 1, max: 10, step: 0.5 }),

  B('bDisplayPvPItemNumOnWorldMap_BaseCamp', 'Show base loot counts on map (PvP)', 'multi',
    'PvP: shows on the world map how many lootable items are at base camps — advertising raid targets. Off unless you want a loot-hunting meta.'),

  B('bDisplayPvPItemNumOnWorldMap_Player', 'Show player loot counts on map (PvP)', 'multi',
    'PvP: shows on the world map how many items players are carrying — painting targets on rich players. Off unless full-loot PvP is the point of your server.'),

  { key: 'AdditionalDropItemWhenPlayerKillingInPvPMode', label: 'PvP kill bonus drop item', cat: 'multi', type: 'str', savType: 'StrProperty',
    desc: 'Internal item ID of the bonus item dropped when one player kills another in PvP (default "PlayerDropItem" — the head/trophy drop). Only change if you know the exact internal item ID you want.',
    note: { level: 'warn', text: 'An invalid item ID here can cause errors on PvP kills. Leave at default unless you know the ID format.' } },

  I('AdditionalDropItemNumWhenPlayerKillingInPvPMode', 'PvP kill bonus drop count', 'multi',
    'How many of the bonus item drop per PvP kill. Only matters if the toggle below is on.', { min: 1, max: 100 }),

  B('bAdditionalDropItemWhenPlayerKillingInPvPMode', 'Enable PvP kill bonus drop', 'multi',
    'Whether the bonus item (above) drops when a player kills another player in PvP mode.'),

  B('bEnableVoiceChat', 'Voice chat', 'voice',
    'Enables in-game proximity voice chat on the server.'),

  F('VoiceChatMaxVolumeDistance', 'Voice full-volume distance', 'voice',
    'Distance (in cm; 100 = 1 m) within which voice chat plays at full volume. Default 3000 = 30 m.', { min: 100, max: 15000, step: 100 }),

  F('VoiceChatZeroVolumeDistance', 'Voice silence distance', 'voice',
    'Distance (in cm) beyond which voice chat is completely inaudible. Default 15000 = 150 m. Volume fades between the two distances.', { min: 500, max: 50000, step: 500 }),

  B('bAllowEnhanceStat_Health', 'Allow stat points: Health', 'player',
    'Whether players can spend level-up stat points on Health. Turning any of these off removes that stat from the level-up screen.'),
  B('bAllowEnhanceStat_Attack', 'Allow stat points: Attack', 'player',
    'Whether players can spend level-up stat points on Attack.'),
  B('bAllowEnhanceStat_Stamina', 'Allow stat points: Stamina', 'player',
    'Whether players can spend level-up stat points on Stamina.'),
  B('bAllowEnhanceStat_Weight', 'Allow stat points: Weight', 'player',
    'Whether players can spend level-up stat points on carry Weight.'),
  B('bAllowEnhanceStat_WorkSpeed', 'Allow stat points: Work Speed', 'player',
    'Whether players can spend level-up stat points on Work Speed.'),

  B('bEnableBuildingPlayerUIdDisplay', 'Show builder name on structures', 'base',
    'Whether looking at a structure shows which player built it. Handy for moderation on public servers; slight privacy trade-off.'),

  I('BuildingNameDisplayCacheTTLSeconds', 'Builder-name cache lifetime (seconds)', 'advanced',
    'Internal: how long the builder-name lookup (setting above) is cached before re-querying. Leave at default.', { min: 1, max: 3600 }),
]

export const SETTINGS_BY_KEY = Object.fromEntries(SETTINGS.map(s => [s.key, s]))
