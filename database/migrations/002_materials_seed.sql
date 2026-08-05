-- Migration 002: Seed Aerospace Structural Materials Database
BEGIN;

INSERT INTO materials (key, name, density_kg_m3, yield_strength_mpa, safety_factor, description)
VALUES
  (
    'CARBON_FIBER_COMPOSITE',
    'Carbon Fiber Composite (T1000G / Epoxy)',
    1600.00,
    3500.00,
    2.00,
    'Ultra-high tensile strength carbon composite fiber widely utilized in rotating space structures, pressure vessels, and high centripetal load tethers.'
  ),
  (
    'TITANIUM_GRADE_5',
    'Titanium Ti-6Al-4V (Grade 5)',
    4430.00,
    880.00,
    1.50,
    'High strength-to-weight aerospace alloy with exceptional corrosion resistance and mechanical integrity under extreme space thermal cycles.'
  ),
  (
    'ALUMINUM_LITHIUM_2195',
    'Aluminum-Lithium 2195',
    2710.00,
    580.00,
    1.50,
    'Advanced low-density aerospace alloy used in cryogenic fuel tanks and habitat pressure hulls to maximize structural stiffness while minimizing launch mass.'
  ),
  (
    'KEVLAR_29',
    'Kevlar 29 Aramid Tether Fiber',
    1440.00,
    2900.00,
    2.50,
    'High-durability aromatic polyamide fiber used in tensioned habitat tether systems and micrometeorite shielding.'
  )
ON CONFLICT (key) DO UPDATE SET
  name = EXCLUDED.name,
  density_kg_m3 = EXCLUDED.density_kg_m3,
  yield_strength_mpa = EXCLUDED.yield_strength_mpa,
  safety_factor = EXCLUDED.safety_factor,
  description = EXCLUDED.description;

INSERT INTO schema_migrations (version, name) VALUES (2, '002_materials_seed') ON CONFLICT DO NOTHING;

COMMIT;
