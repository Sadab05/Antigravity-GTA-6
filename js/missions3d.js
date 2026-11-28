// Story Campaign (5 Missions with Lucia & Jason Dialogue + Vice Reserve Heist Planning Board) & Dynamic Free-Roam World Events
import { LANDMARKS } from './world3d.js';
import { createVehicle3D, updateVehiclePhysics3D } from './vehicles3d.js';
import { createPed3D } from './characters3d.js';

const RACE_CHECKPOINTS = [
  { x: 280, z: -70 },
  { x: 150, z: -210 },
  { x: 0, z: -210 },
  { x: -150, z: -70 },
  { x: 0, z: 70 },
  { x: 150, z: 70 },
  { x: 280, z: 70 }
];

const STORY_MISSIONS = [
  {
    id: 0,
    tag: 'MISSION 1',
    title: 'Welcome to Vice',
    reward: 5000,
    init(g) {
      g.missionStage = 0;
      g.missionProgress = 0;
      g.showDialogue('LUCIA', "Vice City hasn't changed a bit. Grab that pink Cheetah on Ocean Drive — let's check out our Starfish Island place.");
    },
    update(g) {
      const p = g.player;
      const safe = LANDMARKS.safehouse;
      if (g.missionStage === 0) {
        if (p.vehicle && p.vehicle.sports) {
          g.missionStage = 1;
          g.showDialogue('JASON', "Oh yeah, this V10 purrs. Follow the gold GPS across to Starfish Island.");
        }
        return {
          objective: 'Steal the pink Cheetah Vice on Ocean Drive [Press F]',
          target: { x: 286, z: 54, color: '#ffd700', label: 'SPORTS CAR' },
          progress: null
        };
      }
      if (Math.hypot(p.x - safe.x, p.z - safe.z) < 19 && p.vehicle && p.vehicle.sports) {
        return { completed: true };
      }
      return {
        objective: 'Drive the sports car to Starfish Island Safehouse',
        target: { x: safe.x, z: safe.z, color: '#ffd700', label: 'SAFEHOUSE' },
        progress: null
      };
    }
  },
  {
    id: 1,
    tag: 'MISSION 2',
    title: 'Ocean View Vault',
    reward: 12000,
    init(g) {
      g.missionStage = 0;
      g.missionProgress = 0;
      g.showDialogue('LUCIA', "Ocean View Hotel's back vault is loaded. We crack the safe, shake the VCPD, and double our bankroll.");
    },
    update(g, dt) {
      const p = g.player;
      const ov = LANDMARKS.oceanVault;
      if (g.missionStage === 0) {
        const d = Math.hypot(p.x - ov.x, p.z - ov.z);
        if (d < 15) {
          g.missionProgress = Math.min(1, g.missionProgress + dt / 3.6);
          if (g.missionProgress >= 1) {
            g.missionStage = 1;
            g.setWanted(Math.max(g.wanted, 3));
            g.audio.playCash();
            g.showDialogue('JASON', "Silent alarm tripped! 3-Star VCPD inbound — hit Pay 'n' Spray or burn rubber!");
          }
        } else {
          g.missionProgress = Math.max(0, g.missionProgress - dt * 0.25);
        }
        return {
          objective: d < 15 ? 'Cracking Ocean View Vault... hold position!' : 'Go to Ocean View Vault on Ocean Beach',
          target: { x: ov.x, z: ov.z, color: '#ffd700', label: 'VAULT' },
          progress: g.missionProgress > 0 ? g.missionProgress : null
        };
      }
      if (g.wanted === 0) return { completed: true };
      const p1 = LANDMARKS.payNSpray1, p2 = LANDMARKS.payNSpray2;
      const near = Math.hypot(p.x - p1.x, p.z - p1.z) < Math.hypot(p.x - p2.x, p.z - p2.z) ? p1 : p2;
      return {
        objective: "Escape the VCPD! Break sight or drive into Pay 'n' Spray",
        target: { x: near.x, z: near.z, color: '#00f0ff', label: "PAY 'N' SPRAY" },
        progress: null
      };
    }
  },
  {
    id: 2,
    tag: 'MISSION 3',
    title: 'Causeway Midnight Run',
    reward: 18000,
    init(g) {
      g.raceIndex = 0;
      g.timeOfDay = 21.5;
      g.clearMissionTag('racer');
      const cols = ['#00f0ff', '#ffb830', '#a855f7'];
      for (let i = 0; i < 3; i++) {
        const rv = createVehicle3D(g.scene, i === 0 ? 'banshee' : i === 1 ? 'sabre' : 'cheetah', 274 + i * 5, 84 + i * 7, Math.PI, {
          color: cols[i], driver: 'racer', missionTag: 'racer', underglow: cols[i]
        });
        rv.raceIndex = 0;
        g.vehicles.push(rv);
      }
      g.showDialogue('JASON', "Midnight street race across Vice City! Use nitro [Shift] on the straights and drift the corners [Space].");
    },
    update(g, dt) {
      const p = g.player;
      const cp = RACE_CHECKPOINTS[g.raceIndex];
      if (!cp) return { completed: true };

      g.vehicles.forEach(v => {
        if (v.missionTag === 'racer' && !v.destroyed && v.driver === 'racer') {
          const tgt = RACE_CHECKPOINTS[v.raceIndex % RACE_CHECKPOINTS.length];
          const desiredYaw = Math.atan2(tgt.x - v.x, tgt.z - v.z);
          let diff = desiredYaw - v.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          updateVehiclePhysics3D(v, 0.88, Math.max(-1, Math.min(1, -diff * 2.4)), false, false, dt, g.world, null, g.spawnParticle, 0);
          if (Math.hypot(tgt.x - v.x, tgt.z - v.z) < 22) v.raceIndex = (v.raceIndex + 1) % RACE_CHECKPOINTS.length;
        }
      });

      if (Math.hypot(p.x - cp.x, p.z - cp.z) < 22) {
        g.raceIndex++;
        g.audio.playCash();
        if (g.raceIndex >= RACE_CHECKPOINTS.length) {
          g.clearMissionTag('racer');
          return { completed: true };
        }
        g.toast(`Checkpoint ${g.raceIndex}/${RACE_CHECKPOINTS.length} cleared!`, 'gold');
      }
      return {
        objective: `Neon Street Race: Hit checkpoint ${g.raceIndex + 1} of ${RACE_CHECKPOINTS.length}`,
        target: { x: cp.x, z: cp.z, color: '#ff2e97', label: `CP ${g.raceIndex + 1}` },
        progress: g.raceIndex / RACE_CHECKPOINTS.length
      };
    }
  },
  {
    id: 3,
    tag: 'MISSION 4',
    title: 'Harbor Smugglers',
    reward: 24000,
    init(g) {
      g.missionStage = 0;
      g.clearMissionTag('m4_guard');
      g.clearMissionTag('m4_boat');
      const port = LANDMARKS.portPier;
      [[-18, 224], [18, 224], [-6, 244], [6, 254]].forEach(([gx, gz]) => {
        g.peds.push(createPed3D(g.scene, gx, gz, { role: 'enemy', hp: 90, missionTag: 'm4_guard' }));
      });
      g.vehicles.push(createVehicle3D(g.scene, 'boat', port.x + 15, port.z + 6, -Math.PI / 2, { color: '#ffffff', accent: '#00f0ff', missionTag: 'm4_boat' }));
      g.showDialogue('LUCIA', "Cartel smugglers at Vice Port Marina. Try your Sniper [5] or Remote C4 [6] — then take their Squalo west to Keys Dock!");
    },
    update(g) {
      const p = g.player;
      const alive = g.peds.filter(pe => pe.missionTag === 'm4_guard' && !pe.dead);
      if (g.missionStage === 0) {
        if (alive.length === 0) {
          g.missionStage = 1;
          g.showDialogue('JASON', "Marina's clear! Hop into the Squalo Speedboat off the pier [Press F].");
        }
        const t = alive[0] || LANDMARKS.portPier;
        return {
          objective: `Eliminate Cartel guards at Vice Port (${alive.length} left)`,
          target: { x: t.x, z: t.z, color: '#ff3b5c', label: 'CARTEL' },
          progress: (4 - alive.length) / 4
        };
      }
      if (g.missionStage === 1) {
        if (p.vehicle && p.vehicle.isBoat) {
          g.missionStage = 2;
          g.toast('Race west across Vice Bay to Keys Smuggler Dock!', 'gold');
        }
        const boat = g.vehicles.find(v => v.missionTag === 'm4_boat' && !v.destroyed);
        return {
          objective: 'Board the Squalo Speedboat at Vice Port Marina [Press F]',
          target: { x: boat ? boat.x : 15, z: boat ? boat.z : 280, color: '#00f0ff', label: 'SPEEDBOAT' },
          progress: null
        };
      }
      const keys = LANDMARKS.keysPier;
      if (Math.hypot(p.x - keys.x, p.z - keys.z) < 28) return { completed: true };
      return {
        objective: 'Sail west across Vice Bay to Keys Smuggler Dock',
        target: { x: keys.x, z: keys.z, color: '#38ef7d', label: 'KEYS DOCK' },
        progress: null
      };
    }
  },
  {
    id: 4,
    tag: 'GRAND HEIST',
    title: 'The Vice Reserve Score',
    reward: 65000,
    init(g) {
      g.missionStage = 0; // 0 = choose heist plan on board, 1 = execute heist, 2 = escape & deliver
      g.missionProgress = 0;
      g.heistApproach = null;
      g.openHeistBoard();
    },
    update(g, dt) {
      const p = g.player;
      const bank = LANDMARKS.vault;
      const safe = LANDMARKS.safehouse;

      if (!g.heistApproach) {
        return {
          objective: 'Choose Stealth Hacker or Loud Armored Assault on the Heist Board!',
          target: { x: bank.x, z: bank.z, color: '#ffd700', label: 'VICE RESERVE' },
          progress: null
        };
      }

      if (g.missionStage === 0) {
        const d = Math.hypot(p.x - bank.x, p.z - bank.z);
        if (d < 16) {
          const speed = g.heistApproach === 'stealth' ? 4.2 : 3.2;
          g.missionProgress = Math.min(1, g.missionProgress + dt / speed);
          if (g.missionProgress >= 1) {
            g.missionStage = 1;
            const stars = g.heistApproach === 'stealth' ? 2 : 4;
            g.setWanted(Math.max(g.wanted, stars));
            g.audio.playCash();
            // Spawn getaway vehicle right outside bank!
            const vType = g.heistApproach === 'stealth' ? 'cheetah' : 'armored';
            g.vehicles.push(createVehicle3D(g.scene, vType, bank.x + 14, bank.z + 18, 0, {
              color: g.heistApproach === 'stealth' ? '#00f0ff' : '#10b981',
              armored: true, turbo: true, bulletproofTires: true, underglow: '#ffd700', missionTag: 'heist_car'
            }));
            g.showDialogue('LUCIA', g.heistApproach === 'stealth'
              ? "Vault laser bypassed clean! Only 2-Star response — grab our getaway Cheetah and head to Starfish Island!"
              : "BOOM! Vault blown open! 4-Star Lockdown — pile into the Armored Van and punch it to Starfish Island!");
          }
        }
        return {
          objective: d < 16
            ? (g.heistApproach === 'stealth' ? 'Hacking Vice Reserve Vault laser...' : 'Breaching Vice Reserve Vault...')
            : 'Head to Vice Reserve Bank in Downtown Vice',
          target: { x: bank.x, z: bank.z, color: '#ffd700', label: 'VICE RESERVE' },
          progress: g.missionProgress > 0 ? g.missionProgress : null
        };
      }

      if (Math.hypot(p.x - safe.x, p.z - safe.z) < 22) {
        g.setWanted(0);
        g.showDialogue('JASON', "WE DID IT! $65,000 clean — Vice City is officially ours.");
        return { completed: true };
      }
      return {
        objective: 'Escape VCPD and deliver the Vice Reserve loot to Starfish Safehouse!',
        target: { x: safe.x, z: safe.z, color: '#38ef7d', label: 'SAFEHOUSE' },
        progress: null
      };
    }
  }
];

export function getMission3D(index) {
  if (index < STORY_MISSIONS.length) return STORY_MISSIONS[index];
  const rIdx = index - STORY_MISSIONS.length;
  const spots = [
    { name: 'Downtown High-Roller Drop', x: 0, z: -135 },
    { name: 'Ocean Drive VIP Score', x: 280, z: -115 },
    { name: 'Leonida Keys Stash Run', x: -300, z: 70 },
    { name: 'Vice Port Hot Delivery', x: 0, z: 210 }
  ];
  const spot = spots[rIdx % spots.length];
  return {
    id: 100 + rIdx,
    tag: `VICE CONTRACT #${rIdx + 1}`,
    title: spot.name,
    reward: 9500,
    init(g) {
      g.clearMissionTag('rad_guard');
      for (let i = 0; i < 3; i++) {
        g.peds.push(createPed3D(g.scene, spot.x + (Math.random() - 0.5) * 18, spot.z + (Math.random() - 0.5) * 18, {
          role: 'enemy', hp: 85, missionTag: 'rad_guard'
        }));
      }
    },
    update(g) {
      const alive = g.peds.filter(pe => pe.missionTag === 'rad_guard' && !pe.dead);
      if (alive.length === 0) {
        if (Math.hypot(g.player.x - spot.x, g.player.z - spot.z) < 20) return { completed: true };
        return { objective: 'Collect the cash drop at the beacon', target: { x: spot.x, z: spot.z, color: '#ffd700', label: 'CASH DROP' }, progress: 1 };
      }
      return {
        objective: `Clear rival crew at ${spot.name} (${alive.length} left)`,
        target: { x: alive[0].x, z: alive[0].z, color: '#ff3b5c', label: 'RIVALS' },
        progress: (3 - alive.length) / 3
      };
    }
  };
}

export function spawnRandomWorldEvent(g) {
  const roll = Math.floor(Math.random() * 3);
  if (roll === 0) {
    // Armored Cash Convoy!
    const van = createVehicle3D(g.scene, 'armored', 0, -70, Math.PI / 2, { driver: 'traffic', missionTag: 'world_event' });
    g.vehicles.push(van);
    g.worldEvent = { type: 'convoy', label: 'ARMORED CASH CONVOY', entity: van, reward: 4500, timer: 90 };
    g.banner('RANDOM EVENT: CASH CONVOY', 'HIJACK OR BLOW OPEN THE GRUPPE 6 VAN (+$4,500)', 3.0);
  } else if (roll === 1) {
    // Ocean Drive Illegal Street Meet!
    const cols = ['#ff2e97', '#00f0ff', '#ffb830'];
    cols.forEach((c, i) => {
      g.vehicles.push(createVehicle3D(g.scene, i === 0 ? 'cheetah' : i === 1 ? 'banshee' : 'sabre', 274 + i * 6, -150 + i * 10, 0, {
        color: c, turbo: true, underglow: c, spoiler: true
      }));
    });
    g.worldEvent = { type: 'meet', label: 'OCEAN DRIVE STREET MEET', x: 280, z: -140, reward: 2000, timer: 75 };
    g.banner('RANDOM EVENT: STREET MEET', 'TUNED NEON SUPERCARS SPOTTED ON OCEAN DRIVE!', 3.0);
  } else {
    // Cartel Harbor Ambush
    for (let i = 0; i < 4; i++) {
      g.peds.push(createPed3D(g.scene, -40 + i * 14, 210 + (i % 2) * 8, { role: 'enemy', hp: 85, missionTag: 'event_cartel' }));
    }
    g.worldEvent = { type: 'cartel', label: 'CARTEL HARBOR RAID', x: -20, z: 210, reward: 3500, timer: 90 };
    g.banner('RANDOM EVENT: CARTEL RAID', 'CLEAR CARTEL CREW AT VICE PORT (+$3,500)', 3.0);
  }
}
