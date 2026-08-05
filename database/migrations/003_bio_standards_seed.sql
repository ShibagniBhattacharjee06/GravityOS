-- Migration 003: Seed NASA-STD-3001 Bio-Astronautics Standards Knowledge Base
BEGIN;

INSERT INTO kb_documents (id, title, source_doc, chunk_content, page_number, metadata)
VALUES
  (
    'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a01',
    'NASA-STD-3001 Vol 2: Rotation Rate and Motion Sickness Boundaries',
    'NASA-STD-3001-VOL-2',
    'Human tolerance to sustained habitat rotation is heavily dependent on cross-coupling angular accelerations experienced during head rotations. Un-adapted personnel exhibit vestibular disorientation and motion sickness when habitat rotation exceeds 4.0 RPM. Habitats rotating below 3.0 RPM eliminate over 95% of vestibular illusions, allowing rapid adaptation for multi-year missions.',
    142,
    '{"standard": "NASA-STD-3001", "section": "3.2.1", "topic": "RPM Limits"}'::jsonb
  ),
  (
    'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a02',
    'NASA Human Integration Design Handbook: Gravity Gradients',
    'HIDH-NASA-SP-2010-3407',
    'The hydrostatic gradient between a standing crew member head and feet produces blood pressure shifts and proprioceptive variation. Head-to-foot gravity gradients delta g / g_feet must remain under 15% (0.15) to maintain biological comfort. For a 1.83m crew member, a habitat radius of 50 meters results in an acceptable 3.66% gravity gradient.',
    288,
    '{"standard": "NASA-HIDH", "section": "4.5.2", "topic": "Gravity Gradients"}'::jsonb
  ),
  (
    'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a03',
    'ESA Bio-Astronautics Guidelines: Artificial Gravity Target Levels for Bone & Muscle Preservation',
    'ESA-ECLSS-AG-2023',
    'Microgravity exposure causes 1.0-1.5% monthly bone mineral density loss. Continuous artificial gravity levels between 0.3g (Mars Equivalent) and 1.0g (Earth Equivalent) are sufficient to prevent musculoskeletal degeneration, cardiovascular deconditioning, and neuro-vestibular degradation during long-duration deep space transits.',
    94,
    '{"standard": "ESA-AG-2023", "section": "2.1", "topic": "Target G Fractions"}'::jsonb
  )
ON CONFLICT DO NOTHING;

INSERT INTO schema_migrations (version, name) VALUES (3, '003_bio_standards_seed') ON CONFLICT DO NOTHING;

COMMIT;
