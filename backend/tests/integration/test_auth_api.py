from datetime import UTC, datetime, timedelta

from app.core.security import create_access_token, hash_token
from app.models.auth import PasswordResetToken, UserSession


class TestAuthFlows:
    def test_rotas_de_tarefas_exigem_autenticacao(self, anonymous_client):
        resp = anonymous_client.get("/tasks/")
        assert resp.status_code == 401
        assert "Autenticação" in resp.json()["detail"]

    def test_cadastro_onboarding_e_isolamento_de_workspace(self, anonymous_client):
        # 1. Cadastro
        reg = anonymous_client.post(
            "/auth/register",
            json={
                "full_name": "Ana Silva",
                "email": "ana@empresa.com",
                "password": "Password123",
                "confirm_password": "Password123",
                "accept_terms": True,
            },
        )
        assert reg.status_code == 201
        reg_data = reg.json()
        assert reg_data["user"]["email"] == "ana@empresa.com"
        assert reg_data["user"]["onboarding_completed"] is False
        assert reg_data["workspaces"] == []
        token = reg_data["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Sem workspace ainda nao pode listar tarefas
        no_ws = anonymous_client.get("/tasks/", headers=headers)
        assert no_ws.status_code == 403

        # 2. Onboarding cria workspace, projeto, tarefa inicial e convite
        onb = anonymous_client.post(
            "/auth/onboarding",
            headers=headers,
            json={
                "workspace_name": "Produto Core",
                "workspace_description": "Squad de produto",
                "project_name": "API v2",
                "project_category": "backend",
                "invite_emails": ["colega@empresa.com"],
            },
        )
        assert onb.status_code == 201
        onb_data = onb.json()
        assert onb_data["user"]["onboarding_completed"] is True
        assert onb_data["workspace"]["name"] == "Produto Core"
        assert onb_data["project"]["name"] == "API v2"
        assert onb_data["invitations_sent"] == 1
        new_ws_id = onb_data["workspace"]["id"]

        # 3. Pode acessar tarefas do proprio workspace
        own_tasks = anonymous_client.get(
            "/tasks/",
            headers={**headers, "X-Workspace-Id": str(new_ws_id)},
        )
        assert own_tasks.status_code == 200
        assert len(own_tasks.json()) == 1
        assert "API v2" in own_tasks.json()[0]["title"]

        # 4. Bloqueia acesso ao workspace 1 (de outro usuario)
        forbidden = anonymous_client.get(
            "/tasks/",
            headers={**headers, "X-Workspace-Id": "1"},
        )
        assert forbidden.status_code == 403

        # 5. Bloqueia leitura de tarefa de outro workspace mesmo no proprio header
        hidden_task = anonymous_client.get(
            "/tasks/1",
            headers={**headers, "X-Workspace-Id": str(new_ws_id)},
        )
        assert hidden_task.status_code == 404

    def test_cadastro_rejeita_email_duplicado_e_termos_nao_aceitos(self, anonymous_client):
        bad_terms = anonymous_client.post(
            "/auth/register",
            json={
                "full_name": "Carlos Lima",
                "email": "carlos@empresa.com",
                "password": "Password123",
                "confirm_password": "Password123",
                "accept_terms": False,
            },
        )
        assert bad_terms.status_code == 422

        dup = anonymous_client.post(
            "/auth/register",
            json={
                "full_name": "Duplicado",
                "email": "teste@taskflow.dev",
                "password": "Password123",
                "confirm_password": "Password123",
                "accept_terms": True,
            },
        )
        assert dup.status_code == 409

    def test_login_logout_e_revogacao_real_da_sessao(self, anonymous_client):
        bad_login = anonymous_client.post(
            "/auth/login",
            json={"email": "teste@taskflow.dev", "password": "Errada123"},
        )
        assert bad_login.status_code == 401

        ok_login = anonymous_client.post(
            "/auth/login",
            json={
                "email": "teste@taskflow.dev",
                "password": "TaskFlow@2026",
                "remember_me": True,
            },
        )
        assert ok_login.status_code == 200
        token = ok_login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        me = anonymous_client.get("/auth/me", headers=headers)
        assert me.status_code == 200
        assert me.json()["user"]["email"] == "teste@taskflow.dev"

        out = anonymous_client.post("/auth/logout", headers=headers)
        assert out.status_code == 200

        # Mesmo reaproveitando o Bearer token, a sessao revogada e rejeitada
        after_logout = anonymous_client.get("/auth/me", headers=headers)
        assert after_logout.status_code == 401

    def test_sessao_expirada_retorna_401(self, anonymous_client, db_session):
        expired_session = UserSession(
            user_id=1,
            remember_me=False,
            expires_at=datetime.now(UTC) - timedelta(minutes=5),
        )
        db_session.add(expired_session)
        db_session.commit()
        db_session.refresh(expired_session)

        expired_token = create_access_token(
            user_id=1,
            session_id=expired_session.id,
            expires_delta=timedelta(seconds=-10),
        )
        resp = anonymous_client.get(
            "/auth/me",
            headers={"Authorization": f"Bearer {expired_token}"},
        )
        assert resp.status_code == 401
        assert "expirada" in resp.json()["detail"].lower()

    def test_fluxo_completo_de_recuperacao_de_senha_e_token_expirado(
        self,
        anonymous_client,
        db_session,
    ):
        # Solicita reset
        req = anonymous_client.post(
            "/auth/forgot-password",
            json={"email": "teste@taskflow.dev"},
        )
        assert req.status_code == 200
        body = req.json()
        assert body["dev_reset_token"]
        token = body["dev_reset_token"]

        # Valida token valido
        val = anonymous_client.get(f"/auth/reset-password/validate?token={token}")
        assert val.status_code == 200
        assert val.json()["valid"] is True

        # Redefine senha
        reset = anonymous_client.post(
            "/auth/reset-password",
            json={
                "token": token,
                "new_password": "NovaSenha2026",
                "confirm_password": "NovaSenha2026",
            },
        )
        assert reset.status_code == 200

        # Reuso do mesmo token deve falhar
        reuse = anonymous_client.post(
            "/auth/reset-password",
            json={
                "token": token,
                "new_password": "OutraSenha2026",
                "confirm_password": "OutraSenha2026",
            },
        )
        assert reuse.status_code == 400

        # Login com a nova senha funciona
        login = anonymous_client.post(
            "/auth/login",
            json={"email": "teste@taskflow.dev", "password": "NovaSenha2026"},
        )
        assert login.status_code == 200

        # Token expirado retorna invalido na validacao e 400 no reset
        raw_expired = "expired-token-value-123456"
        db_session.add(
            PasswordResetToken(
                user_id=1,
                token_hash=hash_token(raw_expired),
                expires_at=datetime.now(UTC) - timedelta(minutes=1),
            )
        )
        db_session.commit()

        val_exp = anonymous_client.get(f"/auth/reset-password/validate?token={raw_expired}")
        assert val_exp.status_code == 200
        assert val_exp.json()["valid"] is False
        assert "expirou" in val_exp.json()["reason"].lower()

        reset_exp = anonymous_client.post(
            "/auth/reset-password",
            json={
                "token": raw_expired,
                "new_password": "OutraSenha2026",
                "confirm_password": "OutraSenha2026",
            },
        )
        assert reset_exp.status_code == 400
