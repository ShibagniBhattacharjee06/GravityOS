from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "HEALTHY"

def test_advise_engineering_provenance():
    payload = {
        "simulationRunId": "sim_8f2c1",
        "habitatVersion": "v3.4",
        "radiusMeters": 180.0,
        "rpm": 5.2,
        "gravityG": 1.2,
        "comfortScore": 60.0,
        "warnings": ["High RPM"]
    }
    response = client.post("/api/v1/ai/advise", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "provenance" in data
    assert data["provenance"]["simulationRunId"] == "sim_8f2c1"
    assert data["provenance"]["habitatVersion"] == "v3.4"
    assert len(data["provenance"]["supportingReferences"]) > 0

def test_compare_versions():
    payload = {
        "versionANumber": 1,
        "versionARadius": 50.0,
        "versionARpm": 5.8,
        "versionBNumber": 2,
        "versionBRadius": 100.0,
        "versionBRpm": 3.0
    }
    response = client.post("/api/v1/ai/compare-versions", json=payload)
    assert response.status_code == 200
    assert "provenance" in response.json()


def test_compare_prefers_compliant_version():
    r = client.post("/api/v1/ai/compare-versions", json={
        "versionANumber": 1, "versionARadius": 50, "versionARpm": 5.8,
        "versionBNumber": 2, "versionBRadius": 100, "versionBRpm": 3.0}).json()
    assert r["recommendation"].startswith("Prefer v2")
    # reversed order must flip the answer (old agent always approved B)
    r = client.post("/api/v1/ai/compare-versions", json={
        "versionANumber": 2, "versionARadius": 100, "versionARpm": 3.0,
        "versionBNumber": 1, "versionBRadius": 50, "versionBRpm": 5.8}).json()
    assert r["recommendation"].startswith("Prefer v2")


def test_planner_sizes_from_formula():
    r = client.get("/api/v1/ai/plan-mission", params={"missionType": "MARS_TRANSFER", "targetG": 0.38}).json()
    assert "radius 85.0 m" in r["recommendation"]  # 0.38*9.80665/(2*pi*2/60)^2


def test_advisor_radius_is_derived():
    r = client.post("/api/v1/ai/advise", json={
        "simulationRunId": "s", "habitatVersion": "v1", "radiusMeters": 50, "rpm": 6,
        "gravityG": 2.01, "comfortScore": 30, "warnings": []}).json()
    assert "3.5 RPM" in r["recommendation"]


def test_rag_degrades_honestly_without_db(monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)
    r = client.get("/api/v1/ai/rag/search", params={"query": "rpm"}).json()
    assert r["degraded"] is True and r["results"] == []


def test_report_needs_data_and_reflects_it():
    assert client.post("/api/v1/ai/report", json={"projectName": "p", "missionName": "m", "habitatVersion": "v", "simulationData": {}}).status_code == 422
    r = client.post("/api/v1/ai/report", json={"projectName": "p", "missionName": "m", "habitatVersion": "v", "simulationData": {"radiusMeters": 50, "rpm": 6}}).json()
    assert "ISSUE" in r["reportMarkdown"]
