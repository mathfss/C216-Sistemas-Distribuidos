def test_cors_allowed_origin(client):
    response = client.get("/health", headers={"Origin": "http://localhost:5173"})
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_cors_unallowed_origin(client):
    response = client.get("/health", headers={"Origin": "http://origem-desconhecida.com"})
    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers


def test_cors_preflight_allows_crud_methods(client):
    for method in ("PUT", "PATCH", "DELETE"):
        response = client.options(
            "/tasks/1",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": method,
                "Access-Control-Request-Headers": "Content-Type",
            },
        )
        assert response.status_code == 200
        assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
        assert method in response.headers.get("access-control-allow-methods", "")
