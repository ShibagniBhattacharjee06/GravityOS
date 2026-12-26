export interface Precedent {
  id: string; agency: string; title: string; year: number; lesson: string; safeguard: string; url: string; mapsTo: string[];
}

/** Summaries come from public reports and press coverage; verify against the cited document before relying on them. */
export const PRECEDENTS: Precedent[] = [
  {
    id: 'mco-1999', agency: 'NASA/JPL', title: 'Mars Climate Orbiter lost to a units mismatch', year: 1999,
    lesson: 'Flight software and ground navigation disagreed on units (newtons vs. pound-force). Review processes did not catch it.',
    safeguard: 'Inputs are SI-only with named units and hard range limits; out-of-range values are rejected, not silently accepted.',
    url: 'https://www.jpl.nasa.gov/news/mars-climate-orbiter-team-finds-likely-cause-of-loss/', mapsTo: ['interfaces'],
  },
  {
    id: 'chandrayaan2-2019', agency: 'ISRO', title: 'Chandrayaan-2 Vikram lander hard landing', year: 2019,
    lesson: 'Reported cause was a software glitch; the failure analysis committee report was not made public.',
    safeguard: 'Every result lists its assumptions and is reproducible from sealed inputs, so reviews do not depend on an unpublished report.',
    url: 'https://www.npr.org/2019/11/26/782890646/2-months-after-failed-moon-landing-india-admits-its-craft-crashed', mapsTo: ['reproducibility'],
  },
  {
    id: 'chandrayaan3-2023', agency: 'ISRO', title: 'Chandrayaan-3 lander and rover without heaters through the lunar night', year: 2023,
    lesson: 'Press reports say the craft had no heaters and survival of the ~14-day lunar night was uncertain; they did not revive.',
    safeguard: 'Power and thermal checks size for the full dark period (354 h on the Moon) and compare solar+battery against fission.',
    url: 'https://www.space.com/india-chandrayaan-3-no-heaters-lunar-night-survival', mapsTo: ['power', 'thermal'],
  },
  {
    id: 'orion-heatshield-2024', agency: 'NASA OIG', title: 'Orion heat shield wore differently than predicted', year: 2024,
    lesson: 'Over 100 areas showed unexpected char loss on Artemis I; the OIG urged understanding the root cause before crew flight.',
    safeguard: 'Monte Carlo analysis shows how often a design that passes nominally fails when model assumptions are wrong.',
    url: 'https://oig.nasa.gov/wp-content/uploads/2024/05/ig-24-011.pdf', mapsTo: ['thermal', 'structure'],
  },
  {
    id: 'iss-prk-2024', agency: 'NASA OIG', title: 'ISS Zvezda PrK leak: cracks the models said should not occur', year: 2024,
    lesson: 'OIG named the leak the top ISS safety risk; modelled loads said cracking should not happen, and the agencies had not agreed a tolerable leak rate.',
    safeguard: 'Structural margin is tested against a strength knockdown for welds and residual stress, not only the nominal allowable.',
    url: 'https://www.space.com/iss-leak-safety-risk-nasa-oig-report', mapsTo: ['structure'],
  },
  {
    id: 'sls-cost-2020', agency: 'NASA OIG', title: 'SLS cost growth and schedule delay', year: 2020,
    lesson: 'OIG reported about $2 billion of cost increases and at least two years of delay on SLS core stage work.',
    safeguard: 'The pre-mortem prices rework: mass that must be added after the structure exists, versus designing it in.',
    url: 'https://oig.nasa.gov/docs/IG-20-012.pdf', mapsTo: ['cost'],
  },
  {
    id: 'gao-cyber-2024', agency: 'GAO', title: 'NASA spacecraft cybersecurity requirements are inconsistent', year: 2024,
    lesson: 'GAO found NASA lacks assurance of layered cyber defence across spacecraft and has not built these practices into acquisition policy.',
    safeguard: 'Each design gets cyber-physical attack scenarios with a computed time-to-critical, so security is judged against real physics.',
    url: 'https://www.gao.gov/products/gao-24-106624', mapsTo: ['security'],
  },
];
