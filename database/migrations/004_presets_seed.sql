-- Migration 004: Seed Simulation Presets Database
BEGIN;

INSERT INTO simulation_presets (name, category, description, preset_radius_m, preset_rpm, preset_deck_count, preset_spoke_count, preset_material_key)
VALUES
  (
    'Mars Transfer Cycler (0.38g)',
    'TETHER',
    'Dual-pod tethered centrifuge system designed for crew transit between Earth and Mars, maintaining Mars equivalent surface gravity (0.38g).',
    108.50,
    1.77,
    2,
    2,
    'KEVLAR_29'
  ),
  (
    'Stanford Torus Baseline (1.0g)',
    'TORUS',
    'Classic 1.8km diameter rotating torus station designed for 10,000 permanent space habitat residents under Earth-normal 1.0g artificial gravity.',
    895.00,
    1.00,
    4,
    6,
    'ALUMINUM_LITHIUM_2195'
  ),
  (
    'O''Neill Island One Cylinder (1.0g)',
    'CYLINDER',
    'Counter-rotating paired cylinder habitat (500m radius) providing 1.0g artificial gravity at 1.34 RPM for agricultural and bio-habitat decks.',
    500.00,
    1.34,
    6,
    8,
    'CARBON_FIBER_COMPOSITE'
  ),
  (
    'Lunar Orbital Ring (0.166g)',
    'STATION',
    'Low-RPM orbital station providing Lunar gravity equivalent (0.166g) for astronaut acclimation prior to surface lunar landing.',
    60.00,
    1.57,
    1,
    4,
    'TITANIUM_GRADE_5'
  )
ON CONFLICT (name) DO UPDATE SET
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  preset_radius_m = EXCLUDED.preset_radius_m,
  preset_rpm = EXCLUDED.preset_rpm,
  preset_deck_count = EXCLUDED.preset_deck_count,
  preset_spoke_count = EXCLUDED.preset_spoke_count,
  preset_material_key = EXCLUDED.preset_material_key;

INSERT INTO schema_migrations (version, name) VALUES (4, '004_presets_seed') ON CONFLICT DO NOTHING;

COMMIT;
