// Story Missions (5 Vice City / Leonida Chapters) + Endless Radiant Contracts
window.GTA6 = window.GTA6 || {};

GTA6.Missions = (function () {
  const RACE_CHECKPOINTS = [
    { x: 3320, y: 1140 },
    { x: 2620, y: 480 },
    { x: 1920, y: 480 },
    { x: 1220, y: 1140 },
    { x: 1920, y: 1800 },
    { x: 2620, y: 1800 },
    { x: 3320, y: 1800 }
  ];

  const STORY_MISSIONS = [
    {
      id: 0,
      tag: 'MISSION 1',
      title: 'Welcome to Vice',
      reward: 5000,
      init(state) {
        state.missionStage = 0;
        state.missionProgress = 0;
        // Ensure a signature pink Cheetah Vice is parked right on Ocean Drive near start
        const hasSport = state.vehicles.some(v => !v.destroyed && v.sports && Math.hypot(v.x - 3352, v.y - 1720) < 280);
        if (!hasSport) {
          state.vehicles.push(GTA6.Entities.createVehicle('cheetah', 3352, 1720, -Math.PI / 2, { color: '#ff2e97', accent: '#00f0ff', missionTag: 'm1_car' }));
        }
      },
      update(state, dt) {
        const p = state.player;
        const safe = GTA6.World.LANDMARKS.safehouse;
        if (state.missionStage === 0) {
          if (p.vehicle && p.vehicle.sports) {
            state.missionStage = 1;
            state.ui.toast('Sweet ride! Now drive to the Starfish Island Safehouse.', 'gold');
          }
          return {
            objective: 'Steal a sports car on Ocean Drive [Press F near car]',
            target: { x: 3352, y: 1720, color: '#ffd700', label: 'SPORTS CAR' },
            progress: null
          };
        } else {
          const dist = Math.hypot(p.x - safe.x, p.y - safe.y);
          if (dist < 95 && p.vehicle && p.vehicle.sports) {
            return { completed: true };
          }
          return {
            objective: p.vehicle && p.vehicle.sports
              ? 'Drive the sports car to Starfish Island Safehouse'
              : 'Get in a sports car & drive to Starfish Safehouse',
            target: { x: safe.x, y: safe.y, color: '#ffd700', label: 'SAFEHOUSE' },
            progress: null
          };
        }
      }
    },

    {
      id: 1,
      tag: 'MISSION 2',
      title: 'Ocean View Vault Heist',
      reward: 12000,
      init(state) {
        state.missionStage = 0;
        state.missionProgress = 0;
      },
      update(state, dt) {
        const p = state.player;
        const vault = GTA6.World.LANDMARKS.vault;
        if (state.missionStage === 0) {
          const dist = Math.hypot(p.x - vault.x, p.y - vault.y);
          if (dist < 68) {
            state.missionProgress = Math.min(1, state.missionProgress + dt / 3.8);
            if (state.missionProgress >= 1) {
              state.missionStage = 1;
              state.setWanted(Math.max(state.wanted, 3));
              GTA6.Audio.playCash();
              state.ui.toast('Vault cracked! Lose the 3-Star VCPD or hit Pay \'n\' Spray!', 'pink');
            }
          } else {
            state.missionProgress = Math.max(0, state.missionProgress - dt * 0.25);
          }
          return {
            objective: dist < 68 ? 'Cracking Ocean View Vault... stay inside the zone!' : 'Go to Ocean View Vault & crack the safe',
            target: { x: vault.x, y: vault.y, color: '#ffd700', label: 'VAULT' },
            progress: state.missionProgress > 0 ? state.missionProgress : null
          };
        } else {
          if (state.wanted === 0) {
            return { completed: true };
          }
          // Point player toward nearest Pay 'n' Spray as a helpful tip
          const pns1 = GTA6.World.LANDMARKS.payNSpray1;
          const pns2 = GTA6.World.LANDMARKS.payNSpray2;
          const nearest = Math.hypot(p.x - pns1.x, p.y - pns1.y) < Math.hypot(p.x - pns2.x, p.y - pns2.y) ? pns1 : pns2;
          return {
            objective: 'Escape the VCPD! Break line of sight or drive into Pay \'n\' Spray',
            target: { x: nearest.x, y: nearest.y, color: '#00f0ff', label: "PAY 'N' SPRAY" },
            progress: null
          };
        }
      }
    },

    {
      id: 2,
      tag: 'MISSION 3',
      title: 'Causeway Midnight Run',
      reward: 18000,
      init(state) {
        state.missionStage = 0; // 0 = reach start grid, 1 = racing checkpoints
        state.raceIndex = 0;
        // Set sunset/night atmosphere for street race
        state.timeOfDay = 20.5;
        // Spawn rival racers near Ocean Drive start line
        state.vehicles = state.vehicles.filter(v => v.missionTag !== 'racer');
        const colors = ['#00f0ff', '#ffb830', '#a855f7'];
        for (let i = 0; i < 3; i++) {
          const rv = GTA6.Entities.createVehicle(
            i === 0 ? 'banshee' : i === 1 ? 'sabre' : 'cheetah',
            3290 + i * 28,
            1880 + i * 35,
            -Math.PI / 2,
            { color: colors[i], driver: 'racer', missionTag: 'racer' }
          );
          rv.raceIndex = 0;
          rv.aiTargetSpeed = rv.maxSpeed * (0.76 + i * 0.04);
          state.vehicles.push(rv);
        }
      },
      update(state, dt) {
        const p = state.player;
        const cp = RACE_CHECKPOINTS[state.raceIndex];
        if (!cp) return { completed: true };

        // Move rival racers along checkpoints
        state.vehicles.forEach(v => {
          if (v.missionTag === 'racer' && !v.destroyed && v.driver === 'racer') {
            const target = RACE_CHECKPOINTS[v.raceIndex % RACE_CHECKPOINTS.length];
            const ang = Math.atan2(target.y - v.y, target.x - v.x);
            let diff = ang - v.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const steer = Math.max(-1, Math.min(1, diff * 2.4));
            GTA6.Entities.updateVehiclePhysics(v, 0.92, steer, false, false, dt, GTA6.World, state.particles, state.skids);
            if (Math.hypot(target.x - v.x, target.y - v.y) < 110) {
              v.raceIndex = (v.raceIndex + 1) % RACE_CHECKPOINTS.length;
            }
          }
        });

        const dist = Math.hypot(p.x - cp.x, p.y - cp.y);
        if (dist < 105) {
          state.raceIndex++;
          GTA6.Audio.playCash();
          if (state.raceIndex >= RACE_CHECKPOINTS.length) {
            state.vehicles = state.vehicles.filter(v => v.missionTag !== 'racer');
            return { completed: true };
          }
          state.ui.toast(`Checkpoint ${state.raceIndex}/${RACE_CHECKPOINTS.length} cleared!`, 'gold');
        }

        return {
          objective: `Neon Street Race: Hit checkpoint ${state.raceIndex + 1} of ${RACE_CHECKPOINTS.length}`,
          target: { x: cp.x, y: cp.y, color: '#ff2e97', label: `CP ${state.raceIndex + 1}` },
          progress: state.raceIndex / RACE_CHECKPOINTS.length
        };
      }
    },

    {
      id: 3,
      tag: 'MISSION 4',
      title: 'Harbor Smugglers',
      reward: 22000,
      init(state) {
        state.missionStage = 0;
        const pier = GTA6.World.LANDMARKS.portPier;
        // Clear previous mission guards & spawn 4 cartel guards at Vice Port
        state.peds = state.peds.filter(pe => pe.missionTag !== 'm4_guard');
        const guardSpots = [
          { x: pier.x - 75, y: 2540 },
          { x: pier.x + 75, y: 2540 },
          { x: pier.x - 20, y: 2630 },
          { x: pier.x + 25, y: 2680 }
        ];
        guardSpots.forEach(s => {
          state.peds.push(GTA6.Entities.createPed(s.x, s.y, { role: 'enemy', hp: 85, missionTag: 'm4_guard' }));
        });
        // Ensure smuggler speedboat is moored right off Vice Port Pier
        state.vehicles = state.vehicles.filter(v => v.missionTag !== 'm4_boat');
        state.vehicles.push(GTA6.Entities.createVehicle('boat', pier.x + 72, 2745, Math.PI, { color: '#ffffff', accent: '#00f0ff', missionTag: 'm4_boat' }));
      },
      update(state, dt) {
        const p = state.player;
        const port = GTA6.World.LANDMARKS.portPier;
        const keys = GTA6.World.LANDMARKS.keysPier;
        const aliveGuards = state.peds.filter(pe => pe.missionTag === 'm4_guard' && !pe.dead);

        if (state.missionStage === 0) {
          if (aliveGuards.length === 0) {
            state.missionStage = 1;
            state.ui.toast('Port cleared! Board the Squalo Speedboat off the pier [Press F].', 'gold');
          }
          const targetG = aliveGuards[0] || port;
          return {
            objective: `Eliminate the Cartel guards at Vice Port (${aliveGuards.length} left)`,
            target: { x: targetG.x, y: targetG.y, color: '#ff3b5c', label: 'CARTEL' },
            progress: (4 - aliveGuards.length) / 4
          };
        } else if (state.missionStage === 1) {
          const boat = state.vehicles.find(v => v.missionTag === 'm4_boat' && !v.destroyed);
          if (p.vehicle && p.vehicle.isBoat) {
            state.missionStage = 2;
            state.ui.toast('Pilot the speedboat west across Vice Bay to Keys Smuggler Dock!', 'gold');
          }
          const bx = boat ? boat.x : port.x + 70;
          const by = boat ? boat.y : 2745;
          return {
            objective: 'Board the Squalo Speedboat at Vice Port Marina [Press F]',
            target: { x: bx, y: by, color: '#00f0ff', label: 'SPEEDBOAT' },
            progress: null
          };
        } else {
          const dist = Math.hypot(p.x - keys.x, p.y - keys.y);
          if (dist < 115) {
            return { completed: true };
          }
          return {
            objective: 'Sail west across Vice Bay to the Keys Smuggler Dock',
            target: { x: keys.x, y: keys.y, color: '#38ef7d', label: 'KEYS DOCK' },
            progress: null
          };
        }
      }
    },

    {
      id: 4,
      tag: 'FINALE',
      title: 'The Leonida Grand Score',
      reward: 50000,
      init(state) {
        state.missionStage = 0;
        state.vehicles = state.vehicles.filter(v => v.missionTag !== 'm5_van');
        const van = GTA6.Entities.createVehicle('armored', 1920, 1140, 0, { driver: 'traffic', missionTag: 'm5_van' });
        van.aiTargetSpeed = 190;
        state.vehicles.push(van);
      },
      update(state, dt) {
        const p = state.player;
        const safe = GTA6.World.LANDMARKS.safehouse;
        const van = state.vehicles.find(v => v.missionTag === 'm5_van');

        if (!van || van.destroyed) {
          // Respawn van if player accidentally blew it up so mission never soft-locks!
          const fresh = GTA6.Entities.createVehicle('armored', 1920, 1140, 0, { driver: 'traffic', missionTag: 'm5_van' });
          fresh.aiTargetSpeed = 180;
          state.vehicles.push(fresh);
          state.ui.toast('New Gruppe 6 Armored Van dispatched in Downtown Vice!', 'pink');
          return {
            objective: 'Intercept & hijack the Gruppe 6 Armored Van in Downtown Vice',
            target: { x: fresh.x, y: fresh.y, color: '#ffd700', label: 'ARMORED VAN' },
            progress: null
          };
        }

        if (state.missionStage === 0) {
          if (p.vehicle === van) {
            state.missionStage = 1;
            state.setWanted(Math.max(state.wanted, 4));
            state.ui.toast('You got the Bank Van! 4-Star Lockdown — deliver it to Starfish Safehouse!', 'pink');
          }
          return {
            objective: 'Hijack the Gruppe 6 Armored Van in Downtown Vice [Press F near van]',
            target: { x: van.x, y: van.y, color: '#ffd700', label: 'ARMORED VAN' },
            progress: null
          };
        } else {
          if (p.vehicle !== van) {
            return {
              objective: 'Get back into the Gruppe 6 Armored Van!',
              target: { x: van.x, y: van.y, color: '#ffd700', label: 'ARMORED VAN' },
              progress: null
            };
          }
          const dist = Math.hypot(p.x - safe.x, p.y - safe.y);
          if (dist < 95) {
            state.setWanted(0);
            return { completed: true };
          }
          return {
            objective: 'Deliver the Armored Van to Starfish Island Safehouse!',
            target: { x: safe.x, y: safe.y, color: '#38ef7d', label: 'DELIVER' },
            progress: null
          };
        }
      }
    }
  ];

  // Endless radiant free-roam contract after story completion
  function createRadiantMission(index) {
    const spots = [
      { name: 'Downtown High-Roller Drop', x: 1920, y: 820 },
      { name: 'Ocean Drive VIP Pickup', x: 3320, y: 920 },
      { name: 'Leonida Keys Stash Run', x: 520, y: 1800 },
      { name: 'Vice Port Hot Delivery', x: 1920, y: 2460 }
    ];
    const spot = spots[index % spots.length];
    return {
      id: 100 + index,
      tag: `VICE CONTRACT #${index + 1}`,
      title: spot.name,
      reward: 8500,
      init(state) {
        state.missionStage = 0;
        state.peds = state.peds.filter(pe => pe.missionTag !== 'rad_guard');
        for (let i = 0; i < 3; i++) {
          state.peds.push(GTA6.Entities.createPed(
            spot.x + (Math.random() - 0.5) * 90,
            spot.y + (Math.random() - 0.5) * 90,
            { role: 'enemy', hp: 75, missionTag: 'rad_guard' }
          ));
        }
      },
      update(state) {
        const alive = state.peds.filter(pe => pe.missionTag === 'rad_guard' && !pe.dead);
        if (alive.length === 0) {
          const dist = Math.hypot(state.player.x - spot.x, state.player.y - spot.y);
          if (dist < 95) return { completed: true };
          return {
            objective: 'Collect the cash drop at the marked location',
            target: { x: spot.x, y: spot.y, color: '#ffd700', label: 'CASH DROP' },
            progress: 1
          };
        }
        return {
          objective: `Clear rival crew at ${spot.name} (${alive.length} left)`,
          target: { x: alive[0].x, y: alive[0].y, color: '#ff3b5c', label: 'RIVALS' },
          progress: (3 - alive.length) / 3
        };
      }
    };
  }

  function getMission(index) {
    if (index < STORY_MISSIONS.length) return STORY_MISSIONS[index];
    return createRadiantMission(index - STORY_MISSIONS.length);
  }

  return {
    STORY_COUNT: STORY_MISSIONS.length,
    getMission
  };
})();
