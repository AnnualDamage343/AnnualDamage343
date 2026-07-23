# Constitution-Class Missile Battleship — Sea Power Mod

A fictional modernized battleship for **Sea Power: Naval Combat in the Missile Age**,
built the way the game expects mods to be built: plain-text `.ini` data files, no
code, following the `StreamingAssets/user/Mods/<ModName>/` layout described in the
official Mod Creation Guide.

## Concept

The **Constitution class** imagines a Cold War-era battleship reactivation in the
same spirit as the real US Navy's 1980s Iowa-class refits (BB-61–64): a WWII-vintage
armored hull kept in the fleet and modernized with missiles, layered air defense, and
modern sensors, rather than a from-scratch design. It fills a niche Sea Power doesn't
currently cover — a heavily armored surface combatant that can survive missile hits
that would sink a cruiser or destroyer outright, while contributing its own
long-range strike and air-defense missile batteries.

## What's in this mod

| File | Purpose |
|---|---|
| `ShipData/Constitution_Class_Battleship.ini` | Hull, propulsion, armor, sensor, and crew definition |
| `ShipData/Constitution_Class_Loadout.ini` | Weapon mounts and magazine loadout |
| `Workshop/mod_manifest.ini` | Steam Workshop metadata (title, description, tags) |

## Installation

1. Copy the `seapower-constitution-class-battleship` folder into your Sea Power
   `StreamingAssets/user/Mods/` directory (create `Mods/` if it doesn't exist).
2. Launch Sea Power, open the **Mod Manager**, and enable
   "Constitution-Class Missile Battleship" in the load order.
3. The ship becomes available in the Order of Battle / mission editor under the
   Battleship hull class.

To publish it yourself, use the in-game **Create Mod** window to upload this folder
to the Steam Workshop — `Workshop/mod_manifest.ini` already has the title,
description, and tags filled in.

## Notes / limitations

This mod ships the gameplay data (stats, armor, weapons, sensors) as text files
only. It intentionally does **not** include 3D meshes or textures — those are
authored/kitbashed separately in a 3D tool per the Kitbashing Guide and dropped into
a `Models/` folder alongside these `.ini` files. Until model assets are added, the
game will fall back to a placeholder/stand-in hull mesh.

Stats below are a hand-tuned starting point for balance testing, not a claim about
any real-world vessel.
