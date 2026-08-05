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
