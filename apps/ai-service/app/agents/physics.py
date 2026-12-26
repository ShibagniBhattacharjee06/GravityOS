"""Closed-form helpers so agents derive numbers instead of hard-coding them."""
import math

G0 = 9.80665
RPM_COMFORT_MAX = 4.0
GRADIENT_MAX = 0.15
CREW_HEIGHT_M = 1.83


def gravity_g(radius_m: float, rpm: float) -> float:
    return (2 * math.pi * rpm / 60) ** 2 * radius_m / G0


def radius_for(target_g: float, rpm: float) -> float:
    return target_g * G0 / (2 * math.pi * rpm / 60) ** 2


def gradient(radius_m: float) -> float:
    return CREW_HEIGHT_M / radius_m


def assess(radius_m: float, rpm: float) -> dict:
    """Pass/fail against the planning limits used by the physics engine."""
    grad = gradient(radius_m)
    issues = []
    if rpm > RPM_COMFORT_MAX:
        issues.append(f"{rpm:.2f} RPM exceeds {RPM_COMFORT_MAX} RPM comfort limit")
    if grad > GRADIENT_MAX:
        issues.append(f"head-to-foot gradient {grad * 100:.1f}% exceeds {GRADIENT_MAX * 100:.0f}%")
    return {"gravity_g": gravity_g(radius_m, rpm), "gradient": grad, "issues": issues}
