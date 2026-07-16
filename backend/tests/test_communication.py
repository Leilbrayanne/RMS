def test_messages_exchange(client):
    # 1. Register Landlord & Tenant
    client.post(
        "/api/v1/auth/register",
        json={"email": "landlord6@rems.local", "password": "secretpass", "full_name": "L6", "role": "landlord"}
    )
    client.post(
        "/api/v1/auth/register",
        json={"email": "tenant7@rems.local", "password": "secretpass", "full_name": "T7", "role": "tenant"}
    )
    
    # 2. Login Landlord & Tenant
    l_login = client.post("/api/v1/auth/login", data={"username": "landlord6@rems.local", "password": "secretpass"})
    t_login = client.post("/api/v1/auth/login", data={"username": "tenant7@rems.local", "password": "secretpass"})
    
    l_token = l_login.json()["access_token"]
    t_token = t_login.json()["access_token"]
    
    l_id = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {l_token}"}).json()["id"]
    t_id = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {t_token}"}).json()["id"]
    
    # 3. Tenant sends message to Landlord
    msg_resp = client.post(
        "/api/v1/messages/send",
        json={
            "receiver_id": l_id,
            "content": "Hello landlord, is my plumbing request scheduled?"
        },
        headers={"Authorization": f"Bearer {t_token}"}
    )
    assert msg_resp.status_code == 201
    msg_data = msg_resp.json()
    assert msg_data["content"] == "Hello landlord, is my plumbing request scheduled?"
    assert msg_data["sender_id"] == t_id
    assert msg_data["receiver_id"] == l_id
    
    # 4. Landlord views conversation thread
    conv_resp = client.get(
        "/api/v1/messages/conversations",
        headers={"Authorization": f"Bearer {l_token}"}
    )
    assert conv_resp.status_code == 200
    conv = conv_resp.json()
    assert len(conv) == 1
    assert conv[0]["id"] == msg_data["id"]

def test_notifications_and_calendar(client):
    # 1. Register & Login Tenant & Admin
    client.post(
        "/api/v1/auth/register",
        json={"email": "tenant8@rems.local", "password": "secretpass", "full_name": "T8", "role": "tenant"}
    )
    client.post(
        "/api/v1/auth/register",
        json={"email": "admin3@rems.local", "password": "secretpass", "full_name": "Admin3", "role": "admin"}
    )
    t_login = client.post("/api/v1/auth/login", data={"username": "tenant8@rems.local", "password": "secretpass"})
    a_login = client.post("/api/v1/auth/login", data={"username": "admin3@rems.local", "password": "secretpass"})
    
    t_token = t_login.json()["access_token"]
    a_token = a_login.json()["access_token"]
    t_id = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {t_token}"}).json()["id"]
    
    # 2. Admin sends platform alert to Tenant
    notif_resp = client.post(
        "/api/v1/notifications/send",
        json={
            "user_id": t_id,
            "title": "Lease Agreement Pending Signature",
            "content": "Please review and sign your lease draft in the documents section."
        },
        headers={"Authorization": f"Bearer {a_token}"}
    )
    assert notif_resp.status_code == 201
    notif = notif_resp.json()
    assert notif["title"] == "Lease Agreement Pending Signature"
    
    # 3. Tenant views notifications
    my_notif_resp = client.get(
        "/api/v1/notifications/",
        headers={"Authorization": f"Bearer {t_token}"}
    )
    assert my_notif_resp.status_code == 200
    notifs = my_notif_resp.json()
    assert len(notifs) == 1
    assert notifs[0]["id"] == notif["id"]
    
    # 4. Tenant registers calendar appointment
    apt_resp = client.post(
        "/api/v1/notifications/calendar/appointments",
        json={
            "title": "Vendor plumbing check-up",
            "description": "Quick Plumbers visiting to fix water leak",
            "start_time": "2026-06-05T10:00:00",
            "end_time": "2026-06-05T12:00:00"
        },
        headers={"Authorization": f"Bearer {t_token}"}
    )
    assert apt_resp.status_code == 201
    apt = apt_resp.json()
    assert apt["title"] == "Vendor plumbing check-up"
    
    # 5. Tenant lists calendar appointments
    my_apt_resp = client.get(
        "/api/v1/notifications/calendar/appointments",
        headers={"Authorization": f"Bearer {t_token}"}
    )
    assert my_apt_resp.status_code == 200
    apts = my_apt_resp.json()
    assert len(apts) == 1
    assert apts[0]["id"] == apt["id"]
