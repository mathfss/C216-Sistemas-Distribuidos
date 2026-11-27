from datetime import date, timedelta


def test_list_tasks_default_and_trailing_slash(client):
    for path in ("/tasks", "/tasks/"):
        response = client.get(path)
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 4


def test_list_tasks_with_filters_and_search(client):
    response = client.get("/tasks/?status=pending&category=frontend")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["id"] == 2

    search_res = client.get("/tasks/?search=pipeline")
    assert search_res.status_code == 200
    assert [item["id"] for item in search_res.json()] == [3]


def test_get_tasks_summary(client):
    response = client.get("/tasks/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 4
    assert data["by_status"]["done"] == 1
    assert data["by_status"]["in_progress"] == 1
    assert data["completion_rate"] == 25.0
    assert data["urgent_open"] == 1


def test_get_task_by_id_and_not_found(client):
    ok = client.get("/tasks/1")
    assert ok.status_code == 200
    assert ok.json()["title"] == "Configurar pool de conexoes"

    missing = client.get("/tasks/999")
    assert missing.status_code == 404

    invalid = client.get("/tasks/0")
    assert invalid.status_code == 422


def test_create_task_success_with_trailing_slash(client):
    due = (date.today() + timedelta(days=3)).isoformat()
    payload = {
        "title": "Criar rota de exportacao",
        "description": "Exportar tarefas filtradas em CSV",
        "category": "backend",
        "priority": "high",
        "due_date": due,
        "estimated_hours": 5,
    }
    response = client.post("/tasks/", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["id"] == 5
    assert data["status"] == "pending"
    assert data["title"] == payload["title"]


def test_create_task_duplicate_returns_409(client):
    payload = {
        "title": "Configurar pool de conexoes",
        "category": "backend",
        "priority": "medium",
    }
    response = client.post("/tasks/", json=payload)
    assert response.status_code == 409
    assert "Já existe uma tarefa ativa" in response.json()["detail"]


def test_create_urgent_task_without_due_date_returns_422(client):
    payload = {
        "title": "Corrigir queda do servico",
        "category": "devops",
        "priority": "urgent",
    }
    response = client.post("/tasks/", json=payload)
    assert response.status_code == 422
    assert "data limite" in response.json()["detail"]


def test_update_task_success_and_not_found(client):
    due = (date.today() + timedelta(days=7)).isoformat()
    payload = {
        "title": "Criar tela de filtros avancados",
        "description": "Adicionar busca por categoria e texto",
        "category": "frontend",
        "priority": "high",
        "status": "in_progress",
        "due_date": due,
        "estimated_hours": 6,
    }
    response = client.put("/tasks/2", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == payload["title"]
    assert data["status"] == "in_progress"

    missing = client.put("/tasks/999", json=payload)
    assert missing.status_code == 404


def test_patch_task_status_success_and_invalid_transition_returns_422(client):
    # Tarefa 4 esta cancelada -> nao pode ir direto para done
    blocked = client.patch("/tasks/4/status", json={"status": "done"})
    assert blocked.status_code == 422
    assert "reabertas" in blocked.json()["detail"]

    reopened = client.patch("/tasks/4/status", json={"status": "pending"})
    assert reopened.status_code == 200
    assert reopened.json()["status"] == "pending"


def test_delete_task_returns_204_and_removes_record(client):
    response = client.delete("/tasks/4")
    assert response.status_code == 204
    assert response.text == ""

    after = client.get("/tasks/4")
    assert after.status_code == 404

    missing = client.delete("/tasks/999")
    assert missing.status_code == 404
