# Frame-rate check (`--only=audit_fps`): the same scene at 30, 60 and 120 frames a second

Floor 1 laid from a fixed number; WALK 1.5 s one way; FIGHT 20 s beside an unkillable Skeleton, his quick attack and hold held down, his life filled each frame; CHASE the Skeleton put 6 tiles off, 1.5 s.

| class | fps | walk tiles/s | dealt/s | frames with damage/s | taken/s | Skeleton wind-ups in 20 s | Skeleton's path tiles/s |
|---|---|---|---|---|---|---|---|
| warrior | 30 | 4.498 | 15.45 | 1.70 | 2.000 | 12 | 2.933 |
| warrior | 60 | 4.600 | 16.35 | 1.70 | 2.050 | 12 | 3.000 |
| warrior | 120 | 4.600 | 15.55 | 1.70 | 1.950 | 13 | 2.983 |
| ranger | 30 | 4.498 | 0.95 | 0.25 | 2.000 | 12 | 2.933 |
| ranger | 60 | 4.600 | 1.25 | 0.25 | 1.950 | 12 | 3.000 |
| ranger | 120 | 4.600 | 0.95 | 0.25 | 2.100 | 12 | 2.983 |
| mage | 30 | 4.498 | 2.70 | 0.25 | 2.000 | 12 | 2.933 |
| mage | 60 | 4.600 | 2.10 | 0.25 | 1.950 | 12 | 2.967 |
| mage | 120 | 4.600 | 2.10 | 0.25 | 2.100 | 13 | 2.967 |
| warlock | 30 | 4.498 | 0.70 | 0.65 | 2.050 | 13 | 2.933 |
| warlock | 60 | 4.600 | 0.70 | 0.65 | 2.050 | 12 | 3.000 |
| warlock | 120 | 4.600 | 0.70 | 0.65 | 2.000 | 13 | 2.983 |
| tinkerer | 30 | 4.498 | 4.55 | 0.45 | 2.000 | 12 | 2.933 |
| tinkerer | 60 | 4.600 | 3.95 | 0.45 | 2.050 | 12 | 3.000 |
| tinkerer | 120 | 4.600 | 4.20 | 0.45 | 1.950 | 12 | 2.967 |
| brawler | 30 | 4.498 | 1.15 | 0.05 | 1.900 | 12 | 2.933 |
| brawler | 60 | 4.600 | 1.25 | 0.05 | 2.050 | 12 | 3.000 |
| brawler | 120 | 4.600 | 1.10 | 0.05 | 2.150 | 12 | 2.983 |

(The ranged classes' damage here is low because the Skeleton strafes about him at 1.2 tiles; held still, they hit every time at every distance: `audit_range`, in the report. What matters here is each row against its own class at the other two rates.)
